const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    default: 'KES',
    enum: ['KES', 'USD'],
    uppercase: true
  },
  status: {
    type: String,
    enum: ['pending', 'succeeded', 'failed', 'refunded', 'cancelled'],
    default: 'pending'
  },
  // Stripe fields
  stripePaymentIntentId: {
    type: String,
    unique: true,
    sparse: true
  },
  stripeCustomerId: {
    type: String
  },
  // M-Pesa fields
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
  phoneNumber: {
    type: String,
    match: [/^254\d{9}$/, 'Phone number must be in format 254XXXXXXXXX']
  },
  paymentMethod: {
    type: String,
    enum: ['card', 'mpesa', 'bank_transfer'],
    default: 'mpesa'
  },
  paymentProvider: {
    type: String,
    enum: ['stripe', 'mpesa', 'manual'],
    default: 'mpesa'
  },
  description: {
    type: String,
    default: 'AquaHub Water Project Donation'
  },
  category: {
    type: String,
    enum: ['donation', 'monthly_contribution', 'one_time', 'emergency'],
    default: 'donation'
  },
  metadata: {
    type: Map,
    of: String,
    default: {}
  },
  failureReason: {
    type: String,
    default: null
  },
  // Reference to transaction for M-Pesa
  transaction: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Transaction'
  },
  // Processing timestamps
  processedAt: {
    type: Date,
    default: null
  },
  confirmedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Index for faster queries
paymentSchema.index({ user: 1, createdAt: -1 });
paymentSchema.index({ status: 1 });
paymentSchema.index({ paymentMethod: 1 });
paymentSchema.index({ paymentProvider: 1 });
paymentSchema.index({ stripePaymentIntentId: 1 });
paymentSchema.index({ mpesaReceiptNumber: 1 });
paymentSchema.index({ checkoutRequestId: 1 });

// Virtual for formatted amount
paymentSchema.virtual('formattedAmount').get(function() {
  if (this.currency === 'KES') {
    return `KES ${this.amount.toLocaleString()}`;
  }
  return `$${(this.amount / 100).toFixed(2)}`;
});

// Method to mark payment as successful
paymentSchema.methods.markSuccessful = function(receiptData = {}) {
  this.status = 'succeeded';
  this.confirmedAt = new Date();
  this.processedAt = new Date();
  
  if (receiptData.mpesaReceiptNumber) {
    this.mpesaReceiptNumber = receiptData.mpesaReceiptNumber;
  }
  
  return this.save();
};

// Method to mark payment as failed
paymentSchema.methods.markFailed = function(reason) {
  this.status = 'failed';
  this.failureReason = reason;
  this.processedAt = new Date();
  
  return this.save();
};

// Static method to get user payment stats
paymentSchema.statics.getUserStats = async function(userId) {
  const stats = await this.aggregate([
    { $match: { user: mongoose.Types.ObjectId(userId), status: 'succeeded' } },
    {
      $group: {
        _id: null,
        totalAmount: { $sum: '$amount' },
        totalPayments: { $sum: 1 },
        avgAmount: { $avg: '$amount' },
        lastPayment: { $max: '$createdAt' }
      }
    }
  ]);
  
  return stats[0] || {
    totalAmount: 0,
    totalPayments: 0,
    avgAmount: 0,
    lastPayment: null
  };
};

module.exports = mongoose.model('Payment', paymentSchema);
