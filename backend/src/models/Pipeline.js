const mongoose = require('mongoose');

const pipelineSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Pipeline name is required'],
    trim: true,
    maxlength: [100, 'Pipeline name cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  source: {
    type: {
      type: String,
      required: true,
      enum: ['github', 'jenkins', 'gitlab', 'azure-devops'],
    },
    url: {
      type: String,
      required: true,
      trim: true
    },
    repository: {
      type: String,
      trim: true
    },
    branch: {
      type: String,
      default: 'main',
      trim: true
    }
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'archived'],
    default: 'active'
  },
  currentStatus: {
    type: String,
    enum: ['success', 'failed', 'running', 'pending', 'cancelled', 'unknown'],
    default: 'unknown'
  },
  configuration: {
    triggers: [{
      type: {
        type: String,
        enum: ['push', 'pull_request', 'scheduled', 'manual']
      },
      branches: [String],
      schedule: String // cron expression for scheduled triggers
    }],
    environment: {
      type: String,
      enum: ['development', 'staging', 'production'],
      default: 'development'
    },
    timeout: {
      type: Number,
      default: 3600 // in seconds
    }
  },
  metrics: {
    totalRuns: {
      type: Number,
      default: 0
    },
    successfulRuns: {
      type: Number,
      default: 0
    },
    failedRuns: {
      type: Number,
      default: 0
    },
    averageDuration: {
      type: Number,
      default: 0 // in seconds
    },
    lastRunAt: {
      type: Date
    }
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: 30
  }],
  isPublic: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for performance
pipelineSchema.index({ owner: 1, createdAt: -1 });
pipelineSchema.index({ 'source.type': 1 });
pipelineSchema.index({ currentStatus: 1 });
pipelineSchema.index({ tags: 1 });
pipelineSchema.index({ name: 'text', description: 'text' });

// Virtual for runs
pipelineSchema.virtual('runs', {
  ref: 'Run',
  localField: '_id',
  foreignField: 'pipeline'
});

// Method to update metrics after a run
pipelineSchema.methods.updateMetrics = function() {
  return mongoose.model('Run').aggregate([
    { $match: { pipeline: this._id } },
    {
      $group: {
        _id: null,
        totalRuns: { $sum: 1 },
        successfulRuns: {
          $sum: { $cond: [{ $eq: ['$status', 'success'] }, 1, 0] }
        },
        failedRuns: {
          $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] }
        },
        averageDuration: { $avg: '$duration' },
        lastRunAt: { $max: '$startedAt' }
      }
    }
  ]).then(results => {
    if (results.length > 0) {
      const metrics = results[0];
      this.metrics = {
        totalRuns: metrics.totalRuns,
        successfulRuns: metrics.successfulRuns,
        failedRuns: metrics.failedRuns,
        averageDuration: Math.round(metrics.averageDuration || 0),
        lastRunAt: metrics.lastRunAt
      };
      return this.save();
    }
  });
};

module.exports = mongoose.model('Pipeline', pipelineSchema);
