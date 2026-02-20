const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  period: {
    type: String,
    required: [true, 'Period is required'],
    match: [/^\d{4}-\d{2}$/, 'Period must be in YYYY-MM format']
  },
  scope: {
    type: String,
    enum: ['category', 'overall'],
    required: [true, 'Scope is required']
  },
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    default: null,
    // Required only if scope is 'category'
    validate: {
      validator: function(v) {
        if (this.scope === 'category') {
          return v != null;
        }
        return true;
      },
      message: 'CategoryId is required when scope is category'
    }
  },
  amount: {
    type: Number,
    required: [true, 'Budget amount is required'],
    min: [0.01, 'Budget amount must be greater than 0']
  }
}, {
  timestamps: true
});

// Compound unique index to prevent duplicate budgets
budgetSchema.index({ userId: 1, period: 1, scope: 1, categoryId: 1 }, { unique: true });
budgetSchema.index({ userId: 1, period: 1 });

// Virtual for tracking spent amount (calculated from transactions)
budgetSchema.virtual('spent', {
  ref: 'Transaction',
  localField: '_id',
  foreignField: 'budgetId',
  count: false
});

// Remove version key from JSON output
budgetSchema.methods.toJSON = function() {
  const budget = this.toObject();
  delete budget.__v;
  return budget;
};

module.exports = mongoose.model('Budget', budgetSchema);
