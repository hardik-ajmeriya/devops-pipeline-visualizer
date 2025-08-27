const mongoose = require('mongoose');

const stepSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  status: {
    type: String,
    enum: ['pending', 'running', 'success', 'failed', 'skipped', 'cancelled'],
    default: 'pending'
  },
  startedAt: Date,
  finishedAt: Date,
  duration: Number, // in seconds
  output: String,
  errorMessage: String,
  order: {
    type: Number,
    required: true
  }
});

const runSchema = new mongoose.Schema({
  runId: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  pipeline: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Pipeline',
    required: true
  },
  triggerType: {
    type: String,
    enum: ['push', 'pull_request', 'scheduled', 'manual', 'webhook'],
    required: true
  },
  triggerData: {
    user: String,
    commit: {
      sha: String,
      message: String,
      author: String,
      url: String
    },
    branch: String,
    pullRequest: {
      number: Number,
      title: String,
      url: String
    }
  },
  status: {
    type: String,
    enum: ['pending', 'running', 'success', 'failed', 'cancelled'],
    default: 'pending'
  },
  startedAt: {
    type: Date,
    default: Date.now
  },
  finishedAt: Date,
  duration: Number, // in seconds
  environment: {
    type: String,
    enum: ['development', 'staging', 'production'],
    default: 'development'
  },
  steps: [stepSchema],
  logs: {
    raw: String,
    formatted: String,
    size: {
      type: Number,
      default: 0
    }
  },
  artifacts: [{
    name: String,
    url: String,
    size: Number,
    type: String
  }],
  metrics: {
    cpuUsage: Number,
    memoryUsage: Number,
    testResults: {
      total: Number,
      passed: Number,
      failed: Number,
      skipped: Number
    },
    codeQuality: {
      coverage: Number,
      bugs: Number,
      vulnerabilities: Number,
      codeSmells: Number
    }
  },
  externalId: String, // ID from external system (GitHub, Jenkins, etc.)
  externalUrl: String // URL to view in external system
}, {
  timestamps: true
});

// Indexes for performance
runSchema.index({ pipeline: 1, startedAt: -1 });
runSchema.index({ runId: 1 });
runSchema.index({ status: 1 });
runSchema.index({ triggerType: 1 });
runSchema.index({ createdAt: -1 });

// Pre-save hook to calculate duration
runSchema.pre('save', function(next) {
  if (this.startedAt && this.finishedAt) {
    this.duration = Math.round((this.finishedAt - this.startedAt) / 1000);
  }
  
  // Calculate step durations
  this.steps.forEach(step => {
    if (step.startedAt && step.finishedAt) {
      step.duration = Math.round((step.finishedAt - step.startedAt) / 1000);
    }
  });
  
  next();
});

// Method to get formatted duration
runSchema.methods.getFormattedDuration = function() {
  if (!this.duration) return 'N/A';
  
  const hours = Math.floor(this.duration / 3600);
  const minutes = Math.floor((this.duration % 3600) / 60);
  const seconds = this.duration % 60;
  
  if (hours > 0) {
    return `${hours}h ${minutes}m ${seconds}s`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  } else {
    return `${seconds}s`;
  }
};

// Method to get success rate
runSchema.statics.getSuccessRate = function(pipelineId, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  return this.aggregate([
    {
      $match: {
        pipeline: pipelineId,
        startedAt: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        successful: {
          $sum: { $cond: [{ $eq: ['$status', 'success'] }, 1, 0] }
        }
      }
    },
    {
      $project: {
        successRate: {
          $cond: [
            { $eq: ['$total', 0] },
            0,
            { $multiply: [{ $divide: ['$successful', '$total'] }, 100] }
          ]
        }
      }
    }
  ]);
};

module.exports = mongoose.model('Run', runSchema);
