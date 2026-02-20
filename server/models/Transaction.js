const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: ['income', 'expense'],
    required: [true, 'Transaction type is required']
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0.01, 'Amount must be greater than 0']
  },
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: false,
    index: true
  },
  description: {
    type: String,
    trim: true,
    maxlength: [280, 'Description cannot exceed 280 characters'],
    default: ''
  },
  timestamp: {
    type: Date,
    required: true,
    default: Date.now,
    index: true
  }
}, {
  timestamps: true
});

// Compound indexes for efficient queries
transactionSchema.index({ userId: 1, timestamp: -1, createdAt: -1 }); // Most recent first with creation time as tiebreaker
transactionSchema.index({ userId: 1, categoryId: 1, timestamp: -1 });
transactionSchema.index({ userId: 1, type: 1, timestamp: -1 });

// Text index for search functionality (optional)
transactionSchema.index({ description: 'text' });

// Virtual for formatted amount in PKR
transactionSchema.virtual('formattedAmount').get(function() {
  return `PKR ${this.amount.toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
});

// Remove version key from JSON output
transactionSchema.methods.toJSON = function() {
  const transaction = this.toObject({ virtuals: false });
  delete transaction.__v;
  return transaction;
};

module.exports = mongoose.model('Transaction', transactionSchema);
