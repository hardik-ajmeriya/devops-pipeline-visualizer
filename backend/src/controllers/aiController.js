const Run = require('../models/Run');
const Pipeline = require('../models/Pipeline');

/**
 * Get AI-powered pipeline optimization suggestions
 */
const getPipelineOptimizations = async (req, res) => {
  try {
    const { pipelineId } = req.body;

    if (!pipelineId) {
      return res.status(400).json({
        error: 'Pipeline ID is required'
      });
    }

    // Verify pipeline ownership
    const pipeline = await Pipeline.findOne({
      _id: pipelineId,
      owner: req.user._id
    });

    if (!pipeline) {
      return res.status(404).json({
        error: 'Pipeline not found'
      });
    }

    // Get recent runs for analysis
    const recentRuns = await Run.find({ pipeline: pipelineId })
      .sort({ startedAt: -1 })
      .limit(50);

    // Mock AI suggestions (in production, this would call OpenAI/Claude)
    const suggestions = generateMockOptimizations(pipeline, recentRuns);

    res.json({
      pipelineId,
      pipelineName: pipeline.name,
      analysisDate: new Date().toISOString(),
      suggestions,
      metadata: {
        runsAnalyzed: recentRuns.length,
        analysisType: 'pipeline_optimization',
        confidence: 0.85
      }
    });

  } catch (error) {
    console.error('Get pipeline optimizations error:', error);
    res.status(500).json({
      error: 'Failed to generate pipeline optimizations'
    });
  }
};

/**
 * Get AI suggestions for failed pipeline runs
 */
const getFailureAnalysis = async (req, res) => {
  try {
    const { runId } = req.body;

    if (!runId) {
      return res.status(400).json({
        error: 'Run ID is required'
      });
    }

    // Find the run and verify ownership
    const run = await Run.findOne({ runId }).populate('pipeline');

    if (!run) {
      return res.status(404).json({
        error: 'Run not found'
      });
    }

    if (!run.pipeline.owner.equals(req.user._id)) {
      return res.status(403).json({
        error: 'Access denied'
      });
    }

    // Mock AI failure analysis
    const analysis = generateMockFailureAnalysis(run);

    res.json({
      runId: run.runId,
      pipelineName: run.pipeline.name,
      analysisDate: new Date().toISOString(),
      analysis,
      metadata: {
        runStatus: run.status,
        analysisType: 'failure_analysis',
        confidence: 0.78
      }
    });

  } catch (error) {
    console.error('Get failure analysis error:', error);
    res.status(500).json({
      error: 'Failed to generate failure analysis'
    });
  }
};

/**
 * Get AI-powered log insights
 */
const getLogInsights = async (req, res) => {
  try {
    const { runId, logLevel = 'all' } = req.body;

    if (!runId) {
      return res.status(400).json({
        error: 'Run ID is required'
      });
    }

    // Find the run and verify ownership
    const run = await Run.findOne({ runId }).populate('pipeline');

    if (!run) {
      return res.status(404).json({
        error: 'Run not found'
      });
    }

    if (!run.pipeline.owner.equals(req.user._id)) {
      return res.status(403).json({
        error: 'Access denied'
      });
    }

    // Mock AI log insights
    const insights = generateMockLogInsights(run, logLevel);

    res.json({
      runId: run.runId,
      pipelineName: run.pipeline.name,
      analysisDate: new Date().toISOString(),
      insights,
      metadata: {
        logLevel,
        analysisType: 'log_insights',
        confidence: 0.82
      }
    });

  } catch (error) {
    console.error('Get log insights error:', error);
    res.status(500).json({
      error: 'Failed to generate log insights'
    });
  }
};

/**
 * Get AI suggestions for pipeline security improvements
 */
const getSecuritySuggestions = async (req, res) => {
  try {
    const { pipelineId } = req.body;

    if (!pipelineId) {
      return res.status(400).json({
        error: 'Pipeline ID is required'
      });
    }

    // Verify pipeline ownership
    const pipeline = await Pipeline.findOne({
      _id: pipelineId,
      owner: req.user._id
    });

    if (!pipeline) {
      return res.status(404).json({
        error: 'Pipeline not found'
      });
    }

    // Mock AI security analysis
    const suggestions = generateMockSecuritySuggestions(pipeline);

    res.json({
      pipelineId,
      pipelineName: pipeline.name,
      analysisDate: new Date().toISOString(),
      suggestions,
      metadata: {
        analysisType: 'security_analysis',
        confidence: 0.91
      }
    });

  } catch (error) {
    console.error('Get security suggestions error:', error);
    res.status(500).json({
      error: 'Failed to generate security suggestions'
    });
  }
};

/**
 * Get AI-powered performance recommendations
 */
const getPerformanceRecommendations = async (req, res) => {
  try {
    const { pipelineId, timeframe = 30 } = req.body;

    if (!pipelineId) {
      return res.status(400).json({
        error: 'Pipeline ID is required'
      });
    }

    // Verify pipeline ownership
    const pipeline = await Pipeline.findOne({
      _id: pipelineId,
      owner: req.user._id
    });

    if (!pipeline) {
      return res.status(404).json({
        error: 'Pipeline not found'
      });
    }

    // Get runs for the specified timeframe
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - timeframe);

    const runs = await Run.find({
      pipeline: pipelineId,
      startedAt: { $gte: startDate }
    }).sort({ startedAt: -1 });

    // Mock AI performance analysis
    const recommendations = generateMockPerformanceRecommendations(pipeline, runs);

    res.json({
      pipelineId,
      pipelineName: pipeline.name,
      analysisDate: new Date().toISOString(),
      timeframe: `${timeframe} days`,
      recommendations,
      metadata: {
        runsAnalyzed: runs.length,
        analysisType: 'performance_analysis',
        confidence: 0.87
      }
    });

  } catch (error) {
    console.error('Get performance recommendations error:', error);
    res.status(500).json({
      error: 'Failed to generate performance recommendations'
    });
  }
};

/**
 * Generate mock pipeline optimizations
 */
function generateMockOptimizations(pipeline, runs) {
  const suggestions = [
    {
      type: 'caching',
      priority: 'high',
      title: 'Implement Build Caching',
      description: 'Add dependency caching to reduce build times by up to 40%',
      impact: 'Estimated time savings: 2-5 minutes per run',
      implementation: {
        steps: [
          'Add cache action to your workflow',
          'Cache node_modules directory',
          'Use cache key based on package-lock.json hash'
        ],
        effort: 'low'
      },
      estimatedSavings: {
        time: '40%',
        cost: '$15/month'
      }
    },
    {
      type: 'parallelization',
      priority: 'medium',
      title: 'Parallelize Test Execution',
      description: 'Run test suites in parallel to reduce overall pipeline duration',
      impact: 'Reduce testing phase duration by 50-60%',
      implementation: {
        steps: [
          'Split test suite into logical groups',
          'Configure parallel job execution',
          'Merge test results after completion'
        ],
        effort: 'medium'
      },
      estimatedSavings: {
        time: '3-4 minutes',
        cost: 'Minimal increase due to parallel runners'
      }
    },
    {
      type: 'optimization',
      priority: 'low',
      title: 'Optimize Docker Image Layers',
      description: 'Restructure Dockerfile to improve layer caching efficiency',
      impact: 'Reduce image build time by 20-30%',
      implementation: {
        steps: [
          'Move dependency installation before source code copy',
          'Use multi-stage builds',
          'Minimize layer count'
        ],
        effort: 'low'
      },
      estimatedSavings: {
        time: '1-2 minutes',
        cost: 'Negligible'
      }
    }
  ];

  // Add success rate based suggestions
  const successfulRuns = runs.filter(run => run.status === 'success');
  const successRate = runs.length > 0 ? (successfulRuns.length / runs.length) * 100 : 0;

  if (successRate < 80) {
    suggestions.unshift({
      type: 'reliability',
      priority: 'critical',
      title: 'Improve Pipeline Reliability',
      description: `Current success rate is ${successRate.toFixed(1)}%. Consider adding retry mechanisms and better error handling.`,
      impact: 'Increase success rate to 90%+',
      implementation: {
        steps: [
          'Add retry logic for flaky tests',
          'Implement better error handling',
          'Add health checks before deployment'
        ],
        effort: 'medium'
      },
      estimatedSavings: {
        time: 'Prevent failed deployments',
        cost: 'Reduce rollback costs'
      }
    });
  }

  return suggestions;
}

/**
 * Generate mock failure analysis
 */
function generateMockFailureAnalysis(run) {
  const failedStep = run.steps.find(step => step.status === 'failed');
  
  return {
    summary: `Pipeline failed during the ${failedStep?.name || 'unknown'} step`,
    rootCause: {
      category: 'build_error',
      confidence: 0.85,
      description: 'Compilation error in TypeScript files',
      details: 'Type mismatch in user authentication module'
    },
    suggestions: [
      {
        priority: 'high',
        action: 'Fix Type Errors',
        description: 'Update type definitions in src/auth/types.ts',
        commands: [
          'npm run type-check',
          'Fix reported type errors',
          'Update interface definitions'
        ]
      },
      {
        priority: 'medium',
        action: 'Add Pre-commit Hooks',
        description: 'Prevent type errors from reaching CI/CD pipeline',
        commands: [
          'npm install --save-dev husky',
          'Add pre-commit type checking',
          'Configure lint-staged'
        ]
      }
    ],
    prevention: {
      title: 'Prevent Similar Failures',
      recommendations: [
        'Enable strict TypeScript mode',
        'Add type checking to pre-commit hooks',
        'Set up IDE type checking',
        'Regular dependency updates'
      ]
    },
    relatedIssues: [
      {
        runId: 'run-123456',
        date: '2024-01-15',
        similarity: 0.92,
        description: 'Similar TypeScript compilation error'
      }
    ]
  };
}

/**
 * Generate mock log insights
 */
function generateMockLogInsights(run, logLevel) {
  return {
    summary: `Analyzed ${logLevel} level logs for run ${run.runId}`,
    keyFindings: [
      {
        type: 'performance',
        severity: 'info',
        title: 'Slow Database Queries Detected',
        description: '3 queries took longer than 2 seconds to complete',
        occurrences: 3,
        suggestions: [
          'Add database indexes for frequently queried fields',
          'Consider query optimization',
          'Monitor database performance'
        ]
      },
      {
        type: 'warning',
        severity: 'medium',
        title: 'Deprecated API Usage',
        description: 'Using deprecated API endpoints that will be removed in v3.0',
        occurrences: 7,
        suggestions: [
          'Update to new API endpoints',
          'Review API documentation',
          'Plan migration timeline'
        ]
      },
      {
        type: 'security',
        severity: 'high',
        title: 'Potential Security Issue',
        description: 'Sensitive information might be logged in production',
        occurrences: 1,
        suggestions: [
          'Review logging configuration',
          'Implement log sanitization',
          'Use structured logging'
        ]
      }
    ],
    patterns: [
      {
        pattern: 'Retry attempts for external API calls',
        frequency: 12,
        context: 'Network resilience working as expected'
      },
      {
        pattern: 'Cache miss for user sessions',
        frequency: 8,
        context: 'Consider warming up cache or increasing TTL'
      }
    ],
    recommendations: [
      'Implement structured logging with correlation IDs',
      'Add more detailed error context',
      'Consider log aggregation and monitoring',
      'Set up alerting for critical log patterns'
    ]
  };
}

/**
 * Generate mock security suggestions
 */
function generateMockSecuritySuggestions(pipeline) {
  return [
    {
      category: 'secrets_management',
      severity: 'high',
      title: 'Improve Secrets Management',
      description: 'Migrate hardcoded secrets to secure secret management system',
      findings: [
        'Database connection strings in environment files',
        'API keys in configuration files',
        'SSH keys in repository'
      ],
      recommendations: [
        'Use encrypted secret management (HashiCorp Vault, AWS Secrets Manager)',
        'Implement secret rotation policies',
        'Add secrets scanning to CI/CD pipeline',
        'Remove historical secrets from git history'
      ],
      priority: 1
    },
    {
      category: 'dependency_security',
      severity: 'medium',
      title: 'Update Vulnerable Dependencies',
      description: 'Several dependencies have known security vulnerabilities',
      findings: [
        '3 high severity vulnerabilities in npm packages',
        '7 medium severity vulnerabilities',
        'Dependencies are 6 months behind latest versions'
      ],
      recommendations: [
        'Run npm audit and fix vulnerabilities',
        'Set up automated dependency updates',
        'Implement dependency scanning in pipeline',
        'Establish regular update schedule'
      ],
      priority: 2
    },
    {
      category: 'pipeline_security',
      severity: 'medium',
      title: 'Harden Pipeline Security',
      description: 'Improve pipeline security configuration and access controls',
      findings: [
        'Pipeline runs with elevated permissions',
        'No approval process for production deployments',
        'Logs may contain sensitive information'
      ],
      recommendations: [
        'Implement least-privilege access principles',
        'Add manual approval gates for production',
        'Sanitize logs to remove sensitive data',
        'Enable audit logging for all pipeline activities'
      ],
      priority: 3
    }
  ];
}

/**
 * Generate mock performance recommendations
 */
function generateMockPerformanceRecommendations(pipeline, runs) {
  const avgDuration = runs.reduce((sum, run) => sum + (run.duration || 0), 0) / runs.length;
  
  return {
    currentMetrics: {
      averageDuration: Math.round(avgDuration),
      successRate: Math.round((runs.filter(r => r.status === 'success').length / runs.length) * 100),
      totalRuns: runs.length,
      timeframe: '30 days'
    },
    bottlenecks: [
      {
        stage: 'testing',
        impact: 'high',
        currentDuration: Math.round(avgDuration * 0.4),
        improvementPotential: '40-50%',
        description: 'Test execution is the longest stage in your pipeline',
        solutions: [
          'Parallelize test suites',
          'Use test result caching',
          'Split integration and unit tests',
          'Implement test selection based on code changes'
        ]
      },
      {
        stage: 'build',
        impact: 'medium',
        currentDuration: Math.round(avgDuration * 0.3),
        improvementPotential: '20-30%',
        description: 'Build process has optimization opportunities',
        solutions: [
          'Implement build caching',
          'Use incremental builds',
          'Optimize Docker layer caching',
          'Reduce bundle size'
        ]
      }
    ],
    recommendations: [
      {
        title: 'Implement Smart Caching Strategy',
        impact: 'high',
        effort: 'medium',
        description: 'Add multi-level caching for dependencies, builds, and test results',
        expectedImprovement: '30-40% faster builds',
        implementation: [
          'Cache node_modules between runs',
          'Use Docker layer caching',
          'Implement build artifact caching',
          'Cache test results for unchanged code'
        ]
      },
      {
        title: 'Optimize Test Execution',
        impact: 'high',
        effort: 'low',
        description: 'Reorganize and parallelize test execution',
        expectedImprovement: '50% faster test phase',
        implementation: [
          'Group tests by execution time',
          'Run unit and integration tests in parallel',
          'Use test impact analysis',
          'Skip tests for unrelated changes'
        ]
      },
      {
        title: 'Resource Right-sizing',
        impact: 'medium',
        effort: 'low',
        description: 'Optimize compute resources for different pipeline stages',
        expectedImprovement: '15-20% cost reduction',
        implementation: [
          'Use larger instances for build-heavy tasks',
          'Scale down for simple deployment tasks',
          'Implement dynamic resource allocation',
          'Monitor resource utilization'
        ]
      }
    ]
  };
}

module.exports = {
  getPipelineOptimizations,
  getFailureAnalysis,
  getLogInsights,
  getSecuritySuggestions,
  getPerformanceRecommendations
};
