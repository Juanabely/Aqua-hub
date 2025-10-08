const express = require('express');
const { body, validationResult } = require('express-validator');
const { protect } = require('../middleware/auth');
const mpesaService = require('../utils/mpesaService');
const Payment = require('../models/Payment');
const Transaction = require('../models/Transaction');
const User = require('../models/User');

const router = express.Router();

/**
 * @route   POST /api/mpesa/stk-push
 * @desc    Initiate M-Pesa STK Push payment
 * @access  Private
 */
router.post('/stk-push', 
  protect,
  [
    body('phoneNumber')
      .notEmpty()
      .withMessage('Phone number is required')
      .matches(/^(254|0)[17]\d{8}$/)
      .withMessage('Invalid Kenyan phone number format'),
    body('amount')
      .isNumeric()
      .withMessage('Amount must be a number')
      .isFloat({ min: 1 })
      .withMessage('Amount must be at least KES 1'),
    body('description')
      .optional()
      .isLength({ max: 100 })
      .withMessage('Description must be less than 100 characters'),
    body('category')
      .optional()
      .isIn(['donation', 'monthly_contribution', 'one_time', 'emergency'])
      .withMessage('Invalid payment category')
  ],
  async (req, res) => {
    try {
      // Check validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array()
        });
      }

      const { phoneNumber, amount, description, category } = req.body;
      const userId = req.user.id;

      // Get user details
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Create payment record
      const payment = new Payment({
        user: userId,
        amount: Math.round(amount),
        currency: 'KES',
        phoneNumber: mpesaService.formatPhoneNumber(phoneNumber),
        paymentMethod: 'mpesa',
        paymentProvider: 'mpesa',
        description: description || 'AquaHub Water Project Donation',
        category: category || 'donation',
        status: 'pending'
      });

      await payment.save();

      // Create transaction record
      const transaction = new Transaction({
        user: userId,
        payment: payment._id,
        phoneNumber: mpesaService.formatPhoneNumber(phoneNumber),
        amount: Math.round(amount),
        currency: 'KES',
        transactionType: category || 'donation',
        description: description || 'AquaHub Water Project Donation',
        status: 'pending'
      });

      await transaction.save();

      // Link transaction to payment
      payment.transaction = transaction._id;
      await payment.save();

      // Initiate STK Push
      const stkResult = await mpesaService.initiateSTKPush(
        phoneNumber,
        amount,
        `AQUA-${payment._id.toString().slice(-8)}`, // Account reference
        description || 'AquaHub Water Project Donation'
      );

      if (stkResult.success) {
        // Update transaction with M-Pesa details
        transaction.checkoutRequestId = stkResult.checkoutRequestId;
        transaction.merchantRequestId = stkResult.merchantRequestId;
        await transaction.save();

        // Update payment with M-Pesa details
        payment.checkoutRequestId = stkResult.checkoutRequestId;
        await payment.save();

        res.json({
          success: true,
          message: 'STK Push initiated successfully',
          data: {
            paymentId: payment._id,
            transactionId: transaction._id,
            checkoutRequestId: stkResult.checkoutRequestId,
            merchantRequestId: stkResult.merchantRequestId,
            customerMessage: stkResult.customerMessage,
            amount: amount,
            phoneNumber: mpesaService.formatPhoneNumber(phoneNumber)
          }
        });
      } else {
        // Mark payment and transaction as failed
        await payment.markFailed(stkResult.errorMessage);
        transaction.status = 'failed';
        transaction.errorCode = stkResult.errorCode;
        transaction.errorMessage = stkResult.errorMessage;
        await transaction.save();

        res.status(400).json({
          success: false,
          message: 'Failed to initiate payment',
          error: stkResult.errorMessage,
          errorCode: stkResult.errorCode
        });
      }
    } catch (error) {
      console.error('STK Push error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
      });
    }
  }
);

/**
 * @route   POST /api/mpesa/callback
 * @desc    Handle M-Pesa STK Push callback
 * @access  Public (M-Pesa callback)
 */
router.post('/callback', async (req, res) => {
  try {
    console.log('M-Pesa Callback received:', JSON.stringify(req.body, null, 2));

    // Validate callback format
    const isValidCallback = mpesaService.validateCallback(req.body);
    console.log('Callback validation result:', isValidCallback);
    
    if (!isValidCallback) {
      console.error('Invalid callback format');
      return res.status(400).json({
        success: false,
        message: 'Invalid callback format'
      });
    }

    // Process callback data
    const callbackData = mpesaService.processCallback(req.body);
    console.log('Processed callback data:', callbackData);

    // Find transaction by checkout request ID
    console.log('Looking for transaction with checkoutRequestId:', callbackData.checkoutRequestId);
    const transaction = await Transaction.findOne({
      checkoutRequestId: callbackData.checkoutRequestId
    }).populate('payment user');

    if (!transaction) {
      console.error('Transaction not found for checkout request ID:', callbackData.checkoutRequestId);
      // Let's also check what transactions exist
      const allTransactions = await Transaction.find({}).select('checkoutRequestId status createdAt').limit(5);
      console.log('Recent transactions in DB:', allTransactions);
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    console.log('Found transaction:', {
      id: transaction._id,
      status: transaction.status,
      checkoutRequestId: transaction.checkoutRequestId
    });

    // Update transaction with callback data
    transaction.markCompleted(callbackData);
    await transaction.save();
    console.log('Transaction updated to status:', transaction.status);

    // Update payment status
    const payment = transaction.payment;
    if (callbackData.resultCode === 0) {
      // Payment successful
      console.log('Marking payment as successful with receipt:', callbackData.mpesaReceiptNumber);
      await payment.markSuccessful({
        mpesaReceiptNumber: callbackData.mpesaReceiptNumber
      });

      // Update user statistics
      const user = transaction.user;
      user.totalContributions += transaction.amount;
      user.lastPaymentDate = new Date();
      await user.save();

      console.log(`Payment successful: ${callbackData.mpesaReceiptNumber}`);
    } else {
      // Payment failed
      console.log('Marking payment as failed:', callbackData.resultDesc);
      await payment.markFailed(callbackData.resultDesc);
      
      // Special handling for timeout errors (1037) - these can be retried
      if (callbackData.resultCode === 1037) {
        console.log('Payment timeout detected - transaction can be retried');
        // Keep transaction in a retryable state
        transaction.canRetry = true;
        transaction.retryReason = 'Payment timeout - user may have completed payment after timeout window';
        await transaction.save();
      }
      
      console.log(`Payment failed: ${callbackData.resultDesc}`);
    }

    console.log('Final payment status:', payment.status);

    // Respond to M-Pesa
    res.json({
      ResultCode: 0,
      ResultDesc: 'Callback processed successfully'
    });

  } catch (error) {
    console.error('Callback processing error:', error);
    res.status(500).json({
      ResultCode: 1,
      ResultDesc: 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/mpesa/status/:transactionId
 * @desc    Check M-Pesa transaction status
 * @access  Private
 */
router.get('/status/:transactionId', protect, async (req, res) => {
  try {
    const { transactionId } = req.params;
    const userId = req.user.id;

    // Find transaction
    const transaction = await Transaction.findOne({
      _id: transactionId,
      user: userId
    }).populate('payment');

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    // If transaction is still pending and not expired, query M-Pesa
    if (transaction.status === 'pending' && !transaction.isExpired() && transaction.checkoutRequestId) {
      const statusResult = await mpesaService.querySTKPushStatus(transaction.checkoutRequestId);
      
      if (statusResult.success) {
        // Update transaction status based on query result
        if (statusResult.resultCode === 0) {
          transaction.status = 'success';
          transaction.completedAt = new Date();
        } else if (statusResult.resultCode !== 1032) { // 1032 means still pending
          transaction.status = 'failed';
          transaction.errorCode = statusResult.resultCode.toString();
          transaction.errorMessage = statusResult.resultDesc;
          transaction.completedAt = new Date();
        }
        await transaction.save();
      }
    }

    res.json({
      success: true,
      data: {
        transactionId: transaction._id,
        paymentId: transaction.payment._id,
        status: transaction.status,
        amount: transaction.amount,
        currency: transaction.currency,
        phoneNumber: transaction.phoneNumber,
        mpesaReceiptNumber: transaction.mpesaReceiptNumber,
        description: transaction.description,
        initiatedAt: transaction.initiatedAt,
        completedAt: transaction.completedAt,
        isExpired: transaction.isExpired(),
        statusText: mpesaService.getStatusText(transaction.callbackData?.resultCode || 1032)
      }
    });
  } catch (error) {
    console.error('Status check error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/mpesa/transactions
 * @desc    Get user's M-Pesa transactions
 * @access  Private
 */
router.get('/transactions', protect, async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10, status } = req.query;

    const query = { user: userId };
    if (status) {
      query.status = status;
    }

    const transactions = await Transaction.find(query)
      .populate('payment')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Transaction.countDocuments(query);

    res.json({
      success: true,
      data: {
        transactions,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

/**
 * @route   POST /api/mpesa/validate-phone
 * @desc    Validate and format phone number
 * @access  Private
 */
router.post('/validate-phone', 
  protect,
  [
    body('phoneNumber').notEmpty().withMessage('Phone number is required')
  ], 
  async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { phoneNumber } = req.body;

    try {
      const formattedPhone = mpesaService.formatPhoneNumber(phoneNumber);
      
      res.json({
        success: true,
        data: {
          originalPhone: phoneNumber,
          formattedPhone,
          isValid: true
        }
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
        data: {
          originalPhone: phoneNumber,
          formattedPhone: null,
          isValid: false
        }
      });
    }
  } catch (error) {
    console.error('Phone validation error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

module.exports = router;
