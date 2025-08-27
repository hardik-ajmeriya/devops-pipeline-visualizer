const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('../models/User');
const Pipeline = require('../models/Pipeline');
const Run = require('../models/Run');
const Integration = require('../models/Integration');

/**
 * Seed the database with sample data for development and testing
 */
async function seedDatabase() {
  try {
    console.log('🌱 Starting database seed...');
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/devops-visualizer');
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Pipeline.deleteMany({});
    await Run.deleteMany({});
    await Integration.deleteMany({});

    // Create sample users
    console.log('👥 Creating sample users...');
    const users = await createSampleUsers();

    // Create sample integrations
    console.log('🔧 Creating sample integrations...');
    const integrations = await createSampleIntegrations(users);

    // Create sample pipelines
    console.log('🚀 Creating sample pipelines...');
    const pipelines = await createSamplePipelines(users);

    // Create sample runs
    console.log('📊 Creating sample runs...');
    await createSampleRuns(pipelines);

    // Update pipeline metrics
    console.log('📈 Updating pipeline metrics...');
    for (const pipeline of pipelines) {
      await pipeline.updateMetrics();
    }

    console.log('✅ Database seeding completed successfully!');
    console.log(`Created:
    - ${users.length} users
    - ${integrations.length} integrations  
    - ${pipelines.length} pipelines
    - Multiple runs per pipeline`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Database seeding failed:', error);
    process.exit(1);
  }
}

/**
 * Create sample users
 */
async function createSampleUsers() {
  const users = [
    {
      name: 'John Doe',
      email: 'john@example.com',
      passwordHash: 'password123',
      role: 'admin',
      preferences: {
        theme: 'dark',
        notifications: {
          email: true,
          push: true
        }
      }
    },
    {
      name: 'Jane Smith',
      email: 'jane@example.com',
      passwordHash: 'password123',
      role: 'user',
      preferences: {
        theme: 'light',
        notifications: {
          email: true,
          push: false
        }
      }
    },
    {
      name: 'Bob Wilson',
      email: 'bob@example.com',
      passwordHash: 'password123',
      role: 'user',
      preferences: {
        theme: 'system',
        notifications: {
          email: false,
          push: true
        }
      }
    }
  ];

  const createdUsers = [];
  for (const userData of users) {
    const user = new User(userData);
    await user.save();
    createdUsers.push(user);
  }

  return createdUsers;
}

/**
 * Create sample integrations
 */
async function createSampleIntegrations(users) {
  const integrations = [];

  for (const user of users) {
    // GitHub integration
    const githubIntegration = new Integration({
      user: user._id,
      type: 'github',
      name: 'Personal GitHub',
      configuration: {
        url: 'https://api.github.com',
        token: 'ghp_sample_token_12345',
        organization: 'sample-org',
        repositories: ['repo1', 'repo2', 'repo3']
      },
      status: 'active',
      isDefault: true,
      lastTestAt: new Date(),
      lastTestResult: {
        success: true,
        message: 'Connection successful',
        responseTime: 245
      }
    });
    await githubIntegration.save();
    integrations.push(githubIntegration);

    // Jenkins integration
    if (user.role === 'admin' || Math.random() > 0.5) {
      const jenkinsIntegration = new Integration({
        user: user._id,
        type: 'jenkins',
        name: 'Production Jenkins',
        configuration: {
          url: 'https://jenkins.company.com',
          username: 'jenkins-user',
          token: 'jenkins_api_token_67890',
          jobPath: '/job/production/'
        },
        status: 'active',
        isDefault: false,
        lastTestAt: new Date(Date.now() - 86400000), // 1 day ago
        lastTestResult: {
          success: true,
          message: 'Connected to Jenkins server',
          responseTime: 156
        }
      });
      await jenkinsIntegration.save();
      integrations.push(jenkinsIntegration);
    }
  }

  return integrations;
}

/**
 * Create sample pipelines
 */
async function createSamplePipelines(users) {
  const pipelineTemplates = [
    {
      name: 'Frontend Build & Deploy',
      description: 'React application build and deployment pipeline',
      sourceType: 'github',
      repository: 'frontend-app',
      branch: 'main',
      environment: 'production',
      tags: ['frontend', 'react', 'production']
    },
    {
      name: 'Backend API Tests',
      description: 'Node.js API testing and quality checks',
      sourceType: 'github',
      repository: 'backend-api',
      branch: 'develop',
      environment: 'development',
      tags: ['backend', 'nodejs', 'testing']
    },
    {
      name: 'Mobile App Release',
      description: 'React Native mobile app build and release',
      sourceType: 'github',
      repository: 'mobile-app',
      branch: 'release',
      environment: 'production',
      tags: ['mobile', 'react-native', 'release']
    },
    {
      name: 'Database Migration',
      description: 'Database schema migration pipeline',
      sourceType: 'jenkins',
      repository: 'db-migrations',
      branch: 'main',
      environment: 'staging',
      tags: ['database', 'migration', 'staging']
    },
    {
      name: 'Security Scan',
      description: 'Security vulnerability scanning pipeline',
      sourceType: 'github',
      repository: 'security-tools',
      branch: 'main',
      environment: 'development',
      tags: ['security', 'scanning', 'tools']
    }
  ];

  const pipelines = [];

  for (const user of users) {
    const numPipelines = user.role === 'admin' ? 5 : Math.floor(Math.random() * 3) + 2;
    
    for (let i = 0; i < numPipelines; i++) {
      const template = pipelineTemplates[i % pipelineTemplates.length];
      
      const pipeline = new Pipeline({
        name: `${template.name} - ${user.name}`,
        description: template.description,
        source: {
          type: template.sourceType,
          url: `https://github.com/sample-org/${template.repository}`,
          repository: template.repository,
          branch: template.branch
        },
        owner: user._id,
        currentStatus: getRandomStatus(),
        configuration: {
          triggers: [
            {
              type: 'push',
              branches: [template.branch]
            },
            {
              type: 'pull_request',
              branches: ['main']
            }
          ],
          environment: template.environment,
          timeout: 3600
        },
        tags: template.tags
      });

      await pipeline.save();
      pipelines.push(pipeline);
    }
  }

  return pipelines;
}

/**
 * Create sample runs for pipelines
 */
async function createSampleRuns(pipelines) {
  for (const pipeline of pipelines) {
    const numRuns = Math.floor(Math.random() * 10) + 5; // 5-15 runs per pipeline
    
    for (let i = 0; i < numRuns; i++) {
      const startDate = new Date(Date.now() - (Math.random() * 30 * 24 * 60 * 60 * 1000)); // Last 30 days
      const duration = Math.floor(Math.random() * 1800) + 120; // 2-32 minutes
      const finishDate = new Date(startDate.getTime() + duration * 1000);
      const status = getRandomRunStatus();
      
      const run = new Run({
        runId: `run-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        pipeline: pipeline._id,
        triggerType: getRandomTriggerType(),
        triggerData: {
          user: 'developer',
          commit: {
            sha: Math.random().toString(36).substr(2, 8),
            message: getRandomCommitMessage(),
            author: 'Developer',
            url: 'https://github.com/sample-org/repo/commit/abc123'
          },
          branch: pipeline.source.branch || 'main'
        },
        status: status,
        startedAt: startDate,
        finishedAt: status !== 'running' ? finishDate : null,
        duration: status !== 'running' ? duration : null,
        environment: pipeline.configuration.environment,
        steps: generateSteps(status),
        metrics: {
          testResults: {
            total: Math.floor(Math.random() * 50) + 10,
            passed: 0,
            failed: 0,
            skipped: Math.floor(Math.random() * 3)
          }
        }
      });

      // Calculate test results based on status
      if (status === 'success') {
        run.metrics.testResults.passed = run.metrics.testResults.total - run.metrics.testResults.skipped;
      } else if (status === 'failed') {
        run.metrics.testResults.failed = Math.floor(Math.random() * 5) + 1;
        run.metrics.testResults.passed = run.metrics.testResults.total - run.metrics.testResults.failed - run.metrics.testResults.skipped;
      }

      await run.save();
    }
  }
}

/**
 * Generate pipeline steps based on status
 */
function generateSteps(status) {
  const allSteps = [
    { name: 'Checkout', order: 1 },
    { name: 'Install Dependencies', order: 2 },
    { name: 'Build', order: 3 },
    { name: 'Run Tests', order: 4 },
    { name: 'Security Scan', order: 5 },
    { name: 'Deploy', order: 6 }
  ];

  const steps = allSteps.map(stepTemplate => {
    let stepStatus;
    
    if (status === 'success') {
      stepStatus = 'success';
    } else if (status === 'failed') {
      // Fail at a random step
      stepStatus = stepTemplate.order <= 3 ? 'success' : (Math.random() > 0.7 ? 'failed' : 'success');
      if (stepStatus === 'failed' && stepTemplate.order < 6) {
        // Skip remaining steps after failure
        return null;
      }
    } else if (status === 'running') {
      stepStatus = stepTemplate.order <= 2 ? 'success' : (stepTemplate.order === 3 ? 'running' : 'pending');
    } else {
      stepStatus = 'pending';
    }

    return {
      ...stepTemplate,
      status: stepStatus,
      startedAt: stepStatus !== 'pending' ? new Date() : undefined,
      finishedAt: stepStatus === 'success' || stepStatus === 'failed' ? new Date() : undefined,
      duration: stepStatus === 'success' || stepStatus === 'failed' ? Math.floor(Math.random() * 300) + 30 : undefined
    };
  }).filter(Boolean);

  return steps;
}

/**
 * Helper functions for generating random data
 */
function getRandomStatus() {
  const statuses = ['success', 'failed', 'running', 'pending'];
  const weights = [0.6, 0.2, 0.1, 0.1]; // Higher chance of success
  
  const random = Math.random();
  let cumulativeWeight = 0;
  
  for (let i = 0; i < statuses.length; i++) {
    cumulativeWeight += weights[i];
    if (random < cumulativeWeight) {
      return statuses[i];
    }
  }
  
  return 'success';
}

function getRandomRunStatus() {
  const statuses = ['success', 'failed', 'running', 'cancelled'];
  const weights = [0.7, 0.2, 0.05, 0.05];
  
  const random = Math.random();
  let cumulativeWeight = 0;
  
  for (let i = 0; i < statuses.length; i++) {
    cumulativeWeight += weights[i];
    if (random < cumulativeWeight) {
      return statuses[i];
    }
  }
  
  return 'success';
}

function getRandomTriggerType() {
  const types = ['push', 'pull_request', 'manual', 'scheduled'];
  const weights = [0.5, 0.3, 0.15, 0.05];
  
  const random = Math.random();
  let cumulativeWeight = 0;
  
  for (let i = 0; i < types.length; i++) {
    cumulativeWeight += weights[i];
    if (random < cumulativeWeight) {
      return types[i];
    }
  }
  
  return 'push';
}

function getRandomCommitMessage() {
  const messages = [
    'Fix critical bug in authentication',
    'Add new feature for user dashboard',
    'Update dependencies and security patches',
    'Refactor database connection logic',
    'Improve error handling and logging',
    'Add unit tests for payment processing',
    'Update README and documentation',
    'Fix merge conflicts and formatting',
    'Optimize query performance',
    'Add support for dark mode'
  ];
  
  return messages[Math.floor(Math.random() * messages.length)];
}

// Run the seed script
if (require.main === module) {
  seedDatabase();
}

module.exports = {
  seedDatabase
};
