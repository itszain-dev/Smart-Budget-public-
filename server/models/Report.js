const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: ['weekly', 'monthly', 'yearly', 'custom'],
    required: [true, 'Report type is required']
  },
  periodStart: {
    type: Date,
    required: [true, 'Period start date is required']
  },
  periodEnd: {
    type: Date,
    required: [true, 'Period end date is required']
  },
  format: {
    type: String,
    enum: ['csv', 'pdf', 'xlsx', 'excel'],
    required: [true, 'Report format is required']
  },
  fileName: {
    type: String,
    required: true
  },
  filePath: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'ready', 'failed'],
    default: 'pending'
  },
  errorMessage: {
    type: String,
    default: null
  }
}, {
  timestamps: true
});

// Index for efficient queries
reportSchema.index({ userId: 1, createdAt: -1 });
reportSchema.index({ userId: 1, status: 1 });

// Virtual for download URL
reportSchema.virtual('downloadUrl').get(function() {
  if (this.status === 'ready') {
    return `/api/reports/${this._id}/download`;
  }
  return null;
});

// Remove version key from JSON output
reportSchema.methods.toJSON = function() {
  const report = this.toObject({ virtuals: true });
  delete report.__v;
  delete report.filePath; // Don't expose internal file path
  
  // Only include errorMessage if status is failed
  if (this.status !== 'failed') {
    delete report.errorMessage;
  }
  
  return report;
};

module.exports = mongoose.model('Report', reportSchema);
