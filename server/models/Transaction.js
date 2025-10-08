const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  payment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Payment',
    required: true
  },
  // M-Pesa specific fields
  mpesaReceiptNumber: {
    type: String,
    unique: true,
    sparse: true
  },
  checkoutRequestId: {
    type: String,
    unique: true,
    sparse: true
  },
  merchantRequestId: {
    type: String,
    unique: true,
    sparse: true
  },
  phoneNumber: {
    type: String,
    required: true,
    match: [/^254\d{9}$/, 'Phone number must be in format 254XXXXXXXXX']
  },
  amount: {
    type: Number,
    required: true,
    min: 1
  },
  currency: {
    type: String,
    default: 'KES',
    enum: ['KES']
  },
  status: {
    type: String,
    enum: ['pending', 'success', 'failed', 'cancelled', 'timeout'],
    default: 'pending'
  },
  transactionType: {
    type: String,
    enum: ['donation', 'contribution', 'payment'],
    default: 'donation'
  },
  description: {
    type: String,
    default: 'AquaHub Water Project Donation'
  },
  // Callback response data
  callbackData: {
    resultCode: Number,
    resultDesc: String,
    mpesaReceiptNumber: String,
    transactionDate: String,
    phoneNumber: String,
    amount: Number
  },
  // Additional metadata
  metadata: {
    type: Map,
    of: String,
    default: {}
  },
  // Error details if transaction fails
  errorCode: {
    type: String,
    default: null
  },
  errorMessage: {
    type: String,
    default: null
  },
  // Timestamps for tracking
  initiatedAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date,
    default: null
  },
  expiresAt: {
    type: Date,
    default: function() {
      return new Date(Date.now() + 5 * 60 * 1000); // 5 minutes from now
    }
  }
}, {
  timestamps: true
});

// Indexes for better performance
transactionSchema.index({ user: 1, createdAt: -1 });
transactionSchema.index({ status: 1 });
transactionSchema.index({ checkoutRequestId: 1 });
transactionSchema.index({ merchantRequestId: 1 });
transactionSchema.index({ mpesaReceiptNumber: 1 });
transactionSchema.index({ phoneNumber: 1 });
transactionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Virtual for transaction age
transactionSchema.virtual('age').get(function() {
  return Date.now() - this.initiatedAt;
});

// Method to check if transaction is expired
transactionSchema.methods.isExpired = function() {
  return new Date() > this.expiresAt;
};

// Method to mark transaction as completed
transactionSchema.methods.markCompleted = function(callbackData) {
  this.status = callbackData.resultCode === 0 ? 'success' : 'failed';
  this.completedAt = new Date();
  this.callbackData = callbackData;
  
  if (callbackData.resultCode === 0) {
    this.mpesaReceiptNumber = callbackData.mpesaReceiptNumber;
  } else {
    this.errorCode = callbackData.resultCode.toString();
    this.errorMessage = callbackData.resultDesc;
  }
};

// Static method to find pending transactions
transactionSchema.statics.findPending = function() {
  return this.find({ 
    status: 'pending',
    expiresAt: { $gt: new Date() }
  });
};

// Static method to find user transactions
transactionSchema.statics.findByUser = function(userId, limit = 10) {
  return this.find({ user: userId })
    .populate('payment')
    .sort({ createdAt: -1 })
    .limit(limit);
};

module.exports = mongoose.model('Transaction', transactionSchema);
