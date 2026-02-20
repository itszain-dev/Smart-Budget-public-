const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  name: {
    type: String,
    required: [true, 'Category name is required'],
    trim: true,
    minlength: [2, 'Category name must be at least 2 characters'],
    maxlength: [50, 'Category name cannot exceed 50 characters']
  },
  type: {
    type: String,
    enum: ['income', 'expense', 'both'],
    default: 'both'
  },
  isSystem: {
    type: Boolean,
    default: false
  },
  monthlyBudget: {
    type: Number,
    min: [0, 'Monthly budget cannot be negative'],
    default: null
  },
  icon: {
    type: String,
    default: 'FaFolder' // Default icon name
  },
  color: {
    type: String,
    default: '#6B7280' // Default gray color
  }
}, {
  timestamps: true
});

// Compound unique index: each user can't have duplicate category names
categorySchema.index({ userId: 1, name: 1 }, { unique: true });

// Remove version key from JSON output
categorySchema.methods.toJSON = function() {
  const category = this.toObject();
  delete category.__v;
  return category;
};

module.exports = mongoose.model('Category', categorySchema);
