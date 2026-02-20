const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  name: {
    type: String,
    required: [true, 'Goal name is required'],
    trim: true,
    minlength: [2, 'Goal name must be at least 2 characters'],
    maxlength: [100, 'Goal name cannot exceed 100 characters']
  },
  targetAmount: {
    type: Number,
    required: [true, 'Target amount is required'],
    min: [0.01, 'Target amount must be greater than 0']
  },
  savedAmount: {
    type: Number,
    default: 0,
    min: [0, 'Saved amount cannot be negative']
  },
  status: {
    type: String,
    enum: ['active', 'completed'],
    default: 'active'
  }
}, {
  timestamps: true
});

// Indexes
goalSchema.index({ userId: 1, status: 1 });
goalSchema.index({ userId: 1, createdAt: -1 });

// Virtual for progress percentage
goalSchema.virtual('progress').get(function() {
  if (this.targetAmount === 0) return 0;
  const percentage = (this.savedAmount / this.targetAmount) * 100;
  return Math.min(percentage, 100); // Cap at 100%
});

// Pre-save hook to check if goal is completed
goalSchema.pre('save', function() {
  if (this.savedAmount >= this.targetAmount && this.status !== 'completed') {
    this.status = 'completed';
  }
});

// Remove version key from JSON output
goalSchema.methods.toJSON = function() {
  const goal = this.toObject({ virtuals: true });
  delete goal.__v;
  return goal;
};

module.exports = mongoose.model('Goal', goalSchema);
