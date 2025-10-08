const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Payment = require('../models/Payment');
const { protect } = require('../middleware/auth');

// @route   GET /api/users/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password -otp -otpExpires');
    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, location } = req.body;
    
    const updateData = {};
    if (name) updateData.name = name;
    if (location) updateData.location = location;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password -otp -otpExpires');

    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/users/location
// @desc    Update user location
// @access  Private
router.put('/location', [
  protect,
  body('longitude').isFloat({ min: -180, max: 180 }),
  body('latitude').isFloat({ min: -90, max: 90 }),
  body('address').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { longitude, latitude, address } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        location: {
          type: 'Point',
          coordinates: [longitude, latitude],
          address: address || ''
        }
      },
      { new: true }
    ).select('-password');

    res.json({
      message: 'Location updated successfully',
      location: user.location
    });
  } catch (error) {
    console.error('Update location error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/users/locations
// @desc    Get all user locations for mapping
// @access  Private
router.get('/locations', protect, async (req, res) => {
  try {
    // Get all users with location data
    const users = await User.find({
      location: { $exists: true, $ne: null }
    }).select('name location address hasWaterAccess connectionStatus locationUpdatedAt');

    const locations = users.map(user => ({
      _id: user._id,
      name: user.name,
      location: user.location,
      address: user.address,
      hasWaterAccess: user.hasWaterAccess || false,
      connectionStatus: user.connectionStatus || 'disconnected',
      lastUpdated: user.locationUpdatedAt || user.updatedAt
    }));

    res.json({
      success: true,
      locations
    });
  } catch (error) {
    console.error('Get locations error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/users/nearby
// @desc    Get nearby users within specified radius
// @access  Private
router.get('/nearby', protect, async (req, res) => {
  try {
    const { longitude, latitude, radius = 5000 } = req.query; // radius in meters, default 5km
    const userId = req.user.id;

    if (!longitude || !latitude) {
      return res.status(400).json({ message: 'Longitude and latitude are required' });
    }

    // Find nearby users using MongoDB geospatial query
    const nearbyUsers = await User.find({
      _id: { $ne: userId }, // Exclude current user
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          $maxDistance: parseInt(radius)
        }
      }
    }).select('name location address hasWaterAccess connectionStatus locationUpdatedAt');

    const locations = nearbyUsers.map(user => ({
      _id: user._id,
      name: user.name,
      location: user.location,
      address: user.address,
      hasWaterAccess: user.hasWaterAccess || false,
      connectionStatus: user.connectionStatus || 'disconnected',
      lastUpdated: user.locationUpdatedAt || user.updatedAt,
      distance: null // We could calculate this if needed
    }));

    res.json({
      success: true,
      locations,
      count: locations.length
    });
  } catch (error) {
    console.error('Get nearby users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/users/payments
// @desc    Get user payment history
// @access  Private
router.get('/payments', protect, async (req, res) => {
  try {
    const payments = await Payment.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .limit(50);
    
    const totalContributions = await Payment.aggregate([
      { 
        $match: { 
          user: req.user._id,
          status: 'succeeded'
        } 
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' }
        }
      }
    ]);

    res.json({
      payments,
      totalContributions: totalContributions[0]?.total || 0
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/users/stats
// @desc    Get user statistics
// @access  Private
router.get('/stats', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('totalContributions monthlyContribution connectionStatus');
    
    const paymentCount = await Payment.countDocuments({ 
      user: req.user.id,
      status: 'succeeded'
    });

    res.json({
      totalContributions: user.totalContributions,
      monthlyContribution: user.monthlyContribution,
      connectionStatus: user.connectionStatus,
      paymentCount
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;