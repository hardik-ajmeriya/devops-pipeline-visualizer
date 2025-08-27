const Integration = require('../models/Integration');
const axios = require('axios');

/**
 * Get all integrations for the authenticated user
 */
const getAllIntegrations = async (req, res) => {
  try {
    const integrations = await Integration.find({ user: req.user._id })
      .sort({ createdAt: -1 });

    res.json({
      integrations: integrations.map(integration => ({
        ...integration.toObject(),
        // Remove sensitive data
        configuration: {
          ...integration.configuration,
          token: integration.configuration.token ? '***masked***' : undefined,
          apiKey: integration.configuration.apiKey ? '***masked***' : undefined,
          webhookSecret: integration.configuration.webhookSecret ? '***masked***' : undefined
        }
      }))
    });

  } catch (error) {
    console.error('Get integrations error:', error);
    res.status(500).json({
      error: 'Failed to fetch integrations'
    });
  }
};

/**
 * Get a specific integration by ID
 */
const getIntegrationById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const integration = await Integration.findOne({
      _id: id,
      user: req.user._id
    });

    if (!integration) {
      return res.status(404).json({
        error: 'Integration not found'
      });
    }

    // Remove sensitive data
    const response = {
      ...integration.toObject(),
      configuration: {
        ...integration.configuration,
        token: integration.configuration.token ? '***masked***' : undefined,
        apiKey: integration.configuration.apiKey ? '***masked***' : undefined,
        webhookSecret: integration.configuration.webhookSecret ? '***masked***' : undefined
      }
    };

    res.json({
      integration: response
    });

  } catch (error) {
    console.error('Get integration error:', error);
    res.status(500).json({
      error: 'Failed to fetch integration'
    });
  }
};

/**
 * Create a new integration
 */
const createIntegration = async (req, res) => {
  try {
    const {
      type,
      name,
      configuration,
      isDefault = false
    } = req.body;

    // Validate required fields
    if (!type || !name || !configuration) {
      return res.status(400).json({
        error: 'Type, name, and configuration are required'
      });
    }

    // Validate configuration based on type
    const validationResult = validateIntegrationConfig(type, configuration);
    if (!validationResult.isValid) {
      return res.status(400).json({
        error: 'Invalid configuration',
        details: validationResult.errors
      });
    }

    const integration = new Integration({
      user: req.user._id,
      type,
      name,
      configuration,
      isDefault,
      status: 'inactive' // Will be set to active after test
    });

    await integration.save();

    res.status(201).json({
      message: 'Integration created successfully',
      integration: {
        ...integration.toObject(),
        configuration: {
          ...integration.configuration,
          token: integration.configuration.token ? '***masked***' : undefined,
          apiKey: integration.configuration.apiKey ? '***masked***' : undefined,
          webhookSecret: integration.configuration.webhookSecret ? '***masked***' : undefined
        }
      }
    });

  } catch (error) {
    console.error('Create integration error:', error);
    res.status(500).json({
      error: 'Failed to create integration'
    });
  }
};

/**
 * Update an integration
 */
const updateIntegration = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      configuration,
      isDefault,
      status
    } = req.body;

    const integration = await Integration.findOne({
      _id: id,
      user: req.user._id
    }).select('+configuration.token +configuration.apiKey +configuration.webhookSecret');

    if (!integration) {
      return res.status(404).json({
        error: 'Integration not found'
      });
    }

    // Update fields if provided
    if (name) integration.name = name;
    if (isDefault !== undefined) integration.isDefault = isDefault;
    if (status) integration.status = status;
    
    if (configuration) {
      // Merge configuration, keeping existing sensitive values if not provided
      integration.configuration = {
        ...integration.configuration,
        ...configuration,
        token: configuration.token || integration.configuration.token,
        apiKey: configuration.apiKey || integration.configuration.apiKey,
        webhookSecret: configuration.webhookSecret || integration.configuration.webhookSecret
      };

      // Validate updated configuration
      const validationResult = validateIntegrationConfig(integration.type, integration.configuration);
      if (!validationResult.isValid) {
        return res.status(400).json({
          error: 'Invalid configuration',
          details: validationResult.errors
        });
      }
    }

    await integration.save();

    res.json({
      message: 'Integration updated successfully',
      integration: {
        ...integration.toObject(),
        configuration: {
          ...integration.configuration,
          token: integration.configuration.token ? '***masked***' : undefined,
          apiKey: integration.configuration.apiKey ? '***masked***' : undefined,
          webhookSecret: integration.configuration.webhookSecret ? '***masked***' : undefined
        }
      }
    });

  } catch (error) {
    console.error('Update integration error:', error);
    res.status(500).json({
      error: 'Failed to update integration'
    });
  }
};

/**
 * Delete an integration
 */
const deleteIntegration = async (req, res) => {
  try {
    const { id } = req.params;

    const integration = await Integration.findOne({
      _id: id,
      user: req.user._id
    });

    if (!integration) {
      return res.status(404).json({
        error: 'Integration not found'
      });
    }

    await Integration.findByIdAndDelete(id);

    res.json({
      message: 'Integration deleted successfully'
    });

  } catch (error) {
    console.error('Delete integration error:', error);
    res.status(500).json({
      error: 'Failed to delete integration'
    });
  }
};

/**
 * Test integration connection
 */
const testConnection = async (req, res) => {
  try {
    const { id } = req.params;

    const integration = await Integration.findOne({
      _id: id,
      user: req.user._id
    }).select('+configuration.token +configuration.apiKey');

    if (!integration) {
      return res.status(404).json({
        error: 'Integration not found'
      });
    }

    // Test connection based on integration type
    let testResult;
    try {
      switch (integration.type) {
        case 'github':
          testResult = await testGitHubConnection(integration.configuration);
          break;
        case 'jenkins':
          testResult = await testJenkinsConnection(integration.configuration);
          break;
        case 'gitlab':
          testResult = await testGitLabConnection(integration.configuration);
          break;
        default:
          testResult = {
            success: true,
            message: 'Mock connection test successful',
            responseTime: Math.random() * 500 + 100
          };
      }

      // Update integration status and test result
      integration.lastTestAt = new Date();
      integration.lastTestResult = testResult;
      integration.status = testResult.success ? 'active' : 'error';
      await integration.save();

      res.json({
        message: 'Connection test completed',
        result: testResult
      });

    } catch (testError) {
      const errorResult = {
        success: false,
        message: testError.message || 'Connection test failed',
        responseTime: null
      };

      integration.lastTestAt = new Date();
      integration.lastTestResult = errorResult;
      integration.status = 'error';
      await integration.save();

      res.json({
        message: 'Connection test completed',
        result: errorResult
      });
    }

  } catch (error) {
    console.error('Test connection error:', error);
    res.status(500).json({
      error: 'Failed to test connection'
    });
  }
};

/**
 * Get integration statistics
 */
const getIntegrationStats = async (req, res) => {
  try {
    const { id } = req.params;

    const integration = await Integration.findOne({
      _id: id,
      user: req.user._id
    });

    if (!integration) {
      return res.status(404).json({
        error: 'Integration not found'
      });
    }

    res.json({
      stats: integration.stats,
      status: integration.status,
      lastTestAt: integration.lastTestAt,
      lastTestResult: integration.lastTestResult
    });

  } catch (error) {
    console.error('Get integration stats error:', error);
    res.status(500).json({
      error: 'Failed to fetch integration statistics'
    });
  }
};

/**
 * Validate integration configuration
 */
function validateIntegrationConfig(type, config) {
  const errors = [];

  switch (type) {
    case 'github':
      if (!config.token) errors.push('GitHub token is required');
      if (!config.url) config.url = 'https://api.github.com';
      break;
      
    case 'jenkins':
      if (!config.url) errors.push('Jenkins URL is required');
      if (!config.username) errors.push('Jenkins username is required');
      if (!config.token) errors.push('Jenkins API token is required');
      break;
      
    case 'gitlab':
      if (!config.token) errors.push('GitLab token is required');
      if (!config.url) config.url = 'https://gitlab.com/api/v4';
      break;
      
    default:
      errors.push('Unsupported integration type');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Test GitHub connection
 */
async function testGitHubConnection(config) {
  const startTime = Date.now();
  
  try {
    const response = await axios.get(`${config.url}/user`, {
      headers: {
        'Authorization': `token ${config.token}`,
        'User-Agent': 'DevOps-Pipeline-Visualizer'
      },
      timeout: 5000
    });
    
    const responseTime = Date.now() - startTime;
    
    return {
      success: true,
      message: `Connected as ${response.data.login || 'GitHub User'}`,
      responseTime,
      details: {
        username: response.data.login,
        name: response.data.name,
        rateLimitRemaining: response.headers['x-ratelimit-remaining']
      }
    };
  } catch (error) {
    const responseTime = Date.now() - startTime;
    
    if (error.response?.status === 401) {
      throw new Error('Invalid GitHub token');
    }
    
    throw new Error(error.message || 'GitHub connection failed');
  }
}

/**
 * Test Jenkins connection
 */
async function testJenkinsConnection(config) {
  const startTime = Date.now();
  
  try {
    const auth = Buffer.from(`${config.username}:${config.token}`).toString('base64');
    
    const response = await axios.get(`${config.url}/api/json`, {
      headers: {
        'Authorization': `Basic ${auth}`
      },
      timeout: 5000
    });
    
    const responseTime = Date.now() - startTime;
    
    return {
      success: true,
      message: `Connected to Jenkins server`,
      responseTime,
      details: {
        version: response.data.version || 'Unknown'
      }
    };
  } catch (error) {
    const responseTime = Date.now() - startTime;
    
    if (error.response?.status === 401) {
      throw new Error('Invalid Jenkins credentials');
    }
    
    throw new Error(error.message || 'Jenkins connection failed');
  }
}

/**
 * Test GitLab connection
 */
async function testGitLabConnection(config) {
  const startTime = Date.now();
  
  try {
    const response = await axios.get(`${config.url}/user`, {
      headers: {
        'Authorization': `Bearer ${config.token}`
      },
      timeout: 5000
    });
    
    const responseTime = Date.now() - startTime;
    
    return {
      success: true,
      message: `Connected as ${response.data.username || 'GitLab User'}`,
      responseTime,
      details: {
        username: response.data.username,
        name: response.data.name
      }
    };
  } catch (error) {
    const responseTime = Date.now() - startTime;
    
    if (error.response?.status === 401) {
      throw new Error('Invalid GitLab token');
    }
    
    throw new Error(error.message || 'GitLab connection failed');
  }
}

module.exports = {
  getAllIntegrations,
  getIntegrationById,
  createIntegration,
  updateIntegration,
  deleteIntegration,
  testConnection,
  getIntegrationStats
};
