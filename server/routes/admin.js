const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Payment = require('../models/Payment');
const Invite = require('../models/Invite');
const { sendInviteEmail } = require('../utils/emailService');
const crypto = require('crypto');

// @route   GET /api/admin/users
// @desc    Get all users (admin only)
// @access  Private/Admin
router.get('/users', [protect, authorize('admin')], async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const skip = (page - 1) * limit;

    // Build query
    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .select('-password -otp -otpExpires')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments(query);

    res.json({
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// @route   PUT /api/admin/users/:id/deactivate
// @desc    Deactivate user account (admin only)
// @access  Private/Admin
router.put('/users/:id/deactivate', [protect, authorize('admin')], async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      message: 'User deactivated successfully',
      user
    });
  } catch (error) {
    console.error('Deactivate user error:', error);
    res.status(500).json({ error: 'Failed to deactivate user' });
  }
});

// @route   PUT /api/admin/users/:id/activate
// @desc    Reactivate user account (admin only)
// @access  Private/Admin
router.put('/users/:id/activate', [protect, authorize('admin')], async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: true },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      message: 'User activated successfully',
      user
    });
  } catch (error) {
    console.error('Activate user error:', error);
    res.status(500).json({ error: 'Failed to activate user' });
  }
});

// @route   GET /api/admin/payments
// @desc    Get all payments (admin only)
// @access  Private/Admin
router.get('/payments', [protect, authorize('admin')], async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const payments = await Payment.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Payment.countDocuments();

    // Calculate totals
    const totals = await Payment.aggregate([
      { $match: { status: 'succeeded' } },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      payments,
      totals: totals[0] || { totalAmount: 0, count: 0 },
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get payments error:', error);
    res.status(500).json({ error: 'Failed to fetch payments' });
  }
});

// @route   GET /api/admin/locations
// @desc    Get all user locations (admin only)
// @access  Private/Admin
router.get('/locations', [protect, authorize('admin')], async (req, res) => {
  try {
    const users = await User.find({
      location: { $ne: null },
      'location.coordinates': { $ne: [0, 0] }
    }).select('name email location');

    res.json({ locations: users });
  } catch (error) {
    console.error('Get locations error:', error);
    res.status(500).json({ error: 'Failed to fetch locations' });
  }
});

// @route   GET /api/admin/stats
// @desc    Get admin dashboard statistics
// @access  Private/Admin
router.get('/stats', [protect, authorize('admin')], async (req, res) => {
  try {
    // User statistics
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const usersByRole = await User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } }
    ]);

    // Payment statistics
    const paymentStats = await Payment.aggregate([
      {
        $group: {
          _id: null,
          totalAmount: { $sum: '$amount' },
          totalPayments: { $sum: 1 },
          successfulPayments: {
            $sum: { $cond: [{ $eq: ['$status', 'succeeded'] }, 1, 0] }
          }
        }
      }
    ]);

    // Water reach percentage (mock calculation)
    const waterReachPercentage = Math.min(95, Math.floor((paymentStats[0]?.totalAmount / 100000) * 100)); // Mock formula

    // Recent activity
    const recentPayments = await Payment.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(5)
      .select('amount currency status createdAt');

    res.json({
      users: {
        total: totalUsers,
        active: activeUsers,
        byRole: usersByRole.reduce((acc, item) => ({ ...acc, [item._id]: item.count }), {})
      },
      payments: paymentStats[0] || { totalAmount: 0, totalPayments: 0, successfulPayments: 0 },
      waterReachPercentage,
      recentPayments,
      generatedAt: new Date()
    });
  } catch (error) {
    console.error('Get admin stats error:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// @route   POST /api/admin/invite
// @desc    Send invitation to sponsor or admin (admin only)
// @access  Private/Admin
router.post('/invite', [
  protect,
  authorize('admin'),
  body('email').isEmail().normalizeEmail(),
  body('role').isIn(['sponsor', 'admin']).withMessage('Role must be sponsor or admin')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, role } = req.body;
    const invitedBy = req.user.id;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists with this email' });
    }

    // Check if there's already a pending invite for this email
    const existingInvite = await Invite.findOne({
      email,
      status: 'pending'
    });

    if (existingInvite) {
      return res.status(400).json({ error: 'Pending invitation already exists for this email' });
    }

    // Generate invite token
    const token = crypto.randomBytes(32).toString('hex');

    // Create invite
    const invite = await Invite.create({
      email,
      role,
      token,
      invitedBy
    });

    // Send invite email
    const emailSent = await sendInviteEmail(email, token, role, req.user.name);
    if (!emailSent) {
      return res.status(500).json({ error: 'Failed to send invitation email' });
    }

    res.status(201).json({
      message: 'Invitation sent successfully',
      inviteId: invite._id
    });
  } catch (error) {
    console.error('Send invite error:', error);
    res.status(500).json({ error: 'Failed to send invitation' });
  }
});

// @route   GET /api/admin/invites
// @desc    Get all invitations (admin only)
// @access  Private/Admin
router.get('/invites', [protect, authorize('admin')], async (req, res) => {
  try {
    const invites = await Invite.find()
      .populate('invitedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ invites });
  } catch (error) {
    console.error('Get invites error:', error);
    res.status(500).json({ error: 'Failed to fetch invitations' });
  }
});

module.exports = router;
