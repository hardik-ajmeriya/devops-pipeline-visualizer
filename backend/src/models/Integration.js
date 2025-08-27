const mongoose = require('mongoose');

const integrationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: ['github', 'jenkins', 'gitlab', 'azure-devops', 'bitbucket']
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: [100, 'Integration name cannot exceed 100 characters']
  },
  configuration: {
    // Generic configuration object that varies by integration type
    url: {
      type: String,
      trim: true
    },
    username: {
      type: String,
      trim: true
    },
    token: {
      type: String,
      select: false // Don't include in queries by default for security
    },
    apiKey: {
      type: String,
      select: false
    },
    webhookSecret: {
      type: String,
      select: false
    },
    // GitHub specific
    organization: String,
    repositories: [String],
    // Jenkins specific
    jobPath: String,
    // Additional settings
    settings: {
      type: Map,
      of: mongoose.Schema.Types.Mixed
    }
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'error', 'testing'],
    default: 'inactive'
  },
  lastTestAt: Date,
  lastTestResult: {
    success: Boolean,
    message: String,
    responseTime: Number // in milliseconds
  },
  // Webhook configuration
  webhook: {
    enabled: {
      type: Boolean,
      default: false
    },
    url: String,
    events: [{
      type: String,
      enum: ['push', 'pull_request', 'release', 'deployment', 'build']
    }],
    secret: {
      type: String,
      select: false
    }
  },
  // Usage statistics
  stats: {
    totalRequests: {
      type: Number,
      default: 0
    },
    successfulRequests: {
      type: Number,
      default: 0
    },
    lastRequestAt: Date,
    rateLimitRemaining: Number,
    rateLimitResetAt: Date
  },
  // Access permissions
  permissions: {
    read: {
      type: Boolean,
      default: true
    },
    write: {
      type: Boolean,
      default: false
    },
    admin: {
      type: Boolean,
      default: false
    }
  },
  isDefault: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for performance
integrationSchema.index({ user: 1, type: 1 });
integrationSchema.index({ user: 1, isDefault: 1 });
integrationSchema.index({ status: 1 });
integrationSchema.index({ createdAt: -1 });

// Ensure only one default integration per type per user
integrationSchema.index(
  { user: 1, type: 1, isDefault: 1 },
  { 
    unique: true,
    partialFilterExpression: { isDefault: true }
  }
);

// Pre-save hook to ensure only one default integration per type per user
integrationSchema.pre('save', async function(next) {
  if (this.isDefault && this.isModified('isDefault')) {
    // Remove default flag from other integrations of the same type
    await this.constructor.updateMany(
      {
        user: this.user,
        type: this.type,
        _id: { $ne: this._id }
      },
      { isDefault: false }
    );
  }
  next();
});

// Method to test connection
integrationSchema.methods.testConnection = async function() {
  try {
    // This would be implemented based on the integration type
    // For now, return a mock result
    const testResult = {
      success: true,
      message: 'Connection successful',
      responseTime: Math.random() * 1000 + 100 // Mock response time
    };
    
    this.lastTestAt = new Date();
    this.lastTestResult = testResult;
    this.status = testResult.success ? 'active' : 'error';
    
    await this.save();
    return testResult;
  } catch (error) {
    const testResult = {
      success: false,
      message: error.message,
      responseTime: null
    };
    
    this.lastTestAt = new Date();
    this.lastTestResult = testResult;
    this.status = 'error';
    
    await this.save();
    return testResult;
  }
};

// Method to increment request stats
integrationSchema.methods.incrementStats = function(success = true) {
  this.stats.totalRequests++;
  if (success) {
    this.stats.successfulRequests++;
  }
  this.stats.lastRequestAt = new Date();
  return this.save();
};

// Static method to get user's default integration for a type
integrationSchema.statics.getDefault = function(userId, type) {
  return this.findOne({
    user: userId,
    type: type,
    isDefault: true,
    status: 'active'
  });
};

module.exports = mongoose.model('Integration', integrationSchema);
