const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { protect, authorize } = require('../middleware/auth');
const Payment = require('../models/Payment');
const User = require('../models/User');
const { sendPaymentConfirmationEmail } = require('../utils/emailService');

// @route   POST /api/payments/create-payment-intent
// @desc    Create Stripe payment intent for monthly contribution
// @access  Private
router.post('/create-payment-intent', [
  protect,
  body('amount').isNumeric().withMessage('Amount must be a number'),
  body('currency').optional().isAlpha().withMessage('Invalid currency')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { amount, currency = 'usd' } = req.body;
    const userId = req.user.id;

    // Get user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Convert amount to cents for Stripe
    const amountInCents = Math.round(amount * 100);

    // Create or retrieve Stripe customer
    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name
      });
      customerId = customer.id;
      user.stripeCustomerId = customerId;
      await user.save();
    }

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInCents,
      currency: currency.toLowerCase(),
      customer: customerId,
      metadata: {
        userId: userId.toString(),
        userEmail: user.email,
        description: 'Monthly contribution to Aqua Reach Hub'
      }
    });

    // Create payment record in database
    const payment = await Payment.create({
      user: userId,
      amount: amountInCents,
      currency: currency.toLowerCase(),
      stripePaymentIntentId: paymentIntent.id,
      stripeCustomerId: customerId,
      status: 'pending'
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
      paymentId: payment._id,
      amount: amountInCents,
      currency: currency.toLowerCase()
    });
  } catch (error) {
    console.error('Create payment intent error:', error);
    res.status(500).json({ error: 'Failed to create payment intent' });
  }
});

// @route   POST /api/payments/webhook
// @desc    Handle Stripe webhook events
// @access  Public (Stripe webhook)
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'payment_intent.succeeded':
        const paymentIntent = event.data.object;

        // Update payment status
        await Payment.findOneAndUpdate(
          { stripePaymentIntentId: paymentIntent.id },
          {
            status: 'succeeded',
            stripeCustomerId: paymentIntent.customer
          }
        );

        // Update user totals
        const payment = await Payment.findOne({ stripePaymentIntentId: paymentIntent.id });
        if (payment) {
          await User.findByIdAndUpdate(payment.user, {
            $inc: {
              totalContributions: payment.amount / 100 // Convert cents back to dollars
            },
            lastPaymentDate: new Date()
          });
        }

        // Send confirmation email
        const user = await User.findById(payment.user);
        if (user) {
          await sendPaymentConfirmationEmail(
            user.email,
            user.name,
            payment.amount,
            payment.currency
          );
        }
        break;

      case 'payment_intent.payment_failed':
        const failedPaymentIntent = event.data.object;

        // Update payment status
        await Payment.findOneAndUpdate(
          { stripePaymentIntentId: failedPaymentIntent.id },
          {
            status: 'failed',
            failureReason: failedPaymentIntent.last_payment_error?.message || 'Payment failed'
          }
        );
        break;

      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook processing error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

// @route   GET /api/payments/history
// @desc    Get user's payment history
// @access  Private
router.get('/history', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const payments = await Payment.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('amount currency status createdAt');

    const total = await Payment.countDocuments({ user: req.user.id });

    res.json({
      payments,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get payment history error:', error);
    res.status(500).json({ error: 'Failed to fetch payment history' });
  }
});

// @route   POST /api/payments/update-monthly-contribution
// @desc    Update user's monthly contribution amount
// @access  Private
router.post('/update-monthly-contribution', [
  protect,
  body('amount').isNumeric().withMessage('Amount must be a number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { amount } = req.body;

    await User.findByIdAndUpdate(req.user.id, {
      monthlyContribution: amount
    });

    res.json({
      message: 'Monthly contribution updated successfully',
      monthlyContribution: amount
    });
  } catch (error) {
    console.error('Update monthly contribution error:', error);
    res.status(500).json({ error: 'Failed to update monthly contribution' });
  }
});

// @route   GET /api/payments/stats
// @desc    Get payment statistics for user
// @access  Private
router.get('/stats', protect, async (req, res) => {
  try {
    const userId = req.user.id;

    // Get total contributions (include both 'succeeded' and 'success' status)
    const totalContributions = await Payment.aggregate([
      { $match: { user: userId, status: { $in: ['succeeded', 'success'] } } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    // Get payment counts by status
    const paymentCount = await Payment.countDocuments({
      user: userId,
      status: { $in: ['succeeded', 'success'] }
    });

    const successfulPayments = await Payment.countDocuments({
      user: userId,
      status: { $in: ['succeeded', 'success'] }
    });

    const failedPayments = await Payment.countDocuments({
      user: userId,
      status: { $in: ['failed', 'timeout', 'cancelled'] }
    });

    // Get last payment date
    const lastPayment = await Payment.findOne({ user: userId })
      .sort({ createdAt: -1 })
      .select('createdAt');

    const stats = {
      totalContributions: totalContributions[0]?.total || 0, // Keep in cents for KES
      paymentCount,
      successfulPayments,
      failedPayments,
      lastPaymentDate: lastPayment?.createdAt || null,
      monthlyContribution: req.user.monthlyContribution
    };

    res.json(stats);
  } catch (error) {
    console.error('Get payment stats error:', error);
    res.status(500).json({ error: 'Failed to fetch payment statistics' });
  }
});

module.exports = router;
