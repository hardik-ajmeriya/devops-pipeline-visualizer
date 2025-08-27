const Run = require('../models/Run');
const Pipeline = require('../models/Pipeline');

/**
 * Get logs for a specific run
 */
const getRunLogs = async (req, res) => {
  try {
    const { runId } = req.params;
    const { format = 'raw' } = req.query;

    // Find the run
    const run = await Run.findOne({ runId }).populate('pipeline');

    if (!run) {
      return res.status(404).json({
        error: 'Run not found'
      });
    }

    // Check if user owns the pipeline
    if (!run.pipeline.owner.equals(req.user._id)) {
      return res.status(403).json({
        error: 'Access denied'
      });
    }

    // Return logs based on format
    const logs = format === 'formatted' ? run.logs.formatted : run.logs.raw;

    res.json({
      runId: run.runId,
      pipelineName: run.pipeline.name,
      status: run.status,
      startedAt: run.startedAt,
      finishedAt: run.finishedAt,
      duration: run.duration,
      format,
      logs: logs || generateMockLogs(run),
      logSize: run.logs.size || 0,
      steps: run.steps
    });

  } catch (error) {
    console.error('Get run logs error:', error);
    res.status(500).json({
      error: 'Failed to fetch logs'
    });
  }
};

/**
 * Get run details
 */
const getRunDetails = async (req, res) => {
  try {
    const { runId } = req.params;

    const run = await Run.findOne({ runId }).populate('pipeline');

    if (!run) {
      return res.status(404).json({
        error: 'Run not found'
      });
    }

    // Check if user owns the pipeline
    if (!run.pipeline.owner.equals(req.user._id)) {
      return res.status(403).json({
        error: 'Access denied'
      });
    }

    res.json({
      run: {
        ...run.toObject(),
        formattedDuration: run.getFormattedDuration()
      }
    });

  } catch (error) {
    console.error('Get run details error:', error);
    res.status(500).json({
      error: 'Failed to fetch run details'
    });
  }
};

/**
 * Stream logs (mock implementation for real-time logs)
 */
const streamLogs = async (req, res) => {
  try {
    const { runId } = req.params;

    const run = await Run.findOne({ runId }).populate('pipeline');

    if (!run) {
      return res.status(404).json({
        error: 'Run not found'
      });
    }

    // Check if user owns the pipeline
    if (!run.pipeline.owner.equals(req.user._id)) {
      return res.status(403).json({
        error: 'Access denied'
      });
    }

    // Set headers for Server-Sent Events
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*');

    // Send initial data
    res.write(`data: ${JSON.stringify({
      type: 'init',
      runId: run.runId,
      status: run.status
    })}\n\n`);

    // Mock streaming logs for demonstration
    if (run.status === 'running') {
      const logLines = [
        'Starting pipeline execution...',
        'Checking out code from repository...',
        'Installing dependencies...',
        'Running tests...',
        'Building application...',
        'Running security scans...',
        'Deploying to staging environment...',
        'Pipeline completed successfully!'
      ];

      let index = 0;
      const interval = setInterval(() => {
        if (index < logLines.length) {
          res.write(`data: ${JSON.stringify({
            type: 'log',
            timestamp: new Date().toISOString(),
            message: logLines[index],
            level: 'info'
          })}\n\n`);
          index++;
        } else {
          res.write(`data: ${JSON.stringify({
            type: 'complete',
            status: 'success'
          })}\n\n`);
          clearInterval(interval);
          res.end();
        }
      }, 1000);

      // Clean up on client disconnect
      req.on('close', () => {
        clearInterval(interval);
      });
    } else {
      // Send existing logs for completed runs
      const logs = run.logs.raw || generateMockLogs(run);
      const lines = logs.split('\n');
      
      lines.forEach((line, index) => {
        setTimeout(() => {
          res.write(`data: ${JSON.stringify({
            type: 'log',
            timestamp: new Date().toISOString(),
            message: line,
            level: 'info'
          })}\n\n`);
          
          if (index === lines.length - 1) {
            res.write(`data: ${JSON.stringify({
              type: 'complete',
              status: run.status
            })}\n\n`);
            res.end();
          }
        }, index * 50);
      });
    }

  } catch (error) {
    console.error('Stream logs error:', error);
    res.status(500).json({
      error: 'Failed to stream logs'
    });
  }
};

/**
 * Search logs
 */
const searchLogs = async (req, res) => {
  try {
    const { runId } = req.params;
    const { query, caseSensitive = false } = req.query;

    if (!query) {
      return res.status(400).json({
        error: 'Search query is required'
      });
    }

    const run = await Run.findOne({ runId }).populate('pipeline');

    if (!run) {
      return res.status(404).json({
        error: 'Run not found'
      });
    }

    // Check if user owns the pipeline
    if (!run.pipeline.owner.equals(req.user._id)) {
      return res.status(403).json({
        error: 'Access denied'
      });
    }

    const logs = run.logs.raw || generateMockLogs(run);
    const lines = logs.split('\n');
    const flags = caseSensitive ? 'g' : 'gi';
    const regex = new RegExp(query, flags);

    const matches = lines
      .map((line, index) => ({
        lineNumber: index + 1,
        content: line,
        matches: (line.match(regex) || []).length
      }))
      .filter(item => item.matches > 0);

    res.json({
      query,
      caseSensitive: caseSensitive === 'true',
      totalMatches: matches.reduce((sum, item) => sum + item.matches, 0),
      matchingLines: matches.length,
      results: matches
    });

  } catch (error) {
    console.error('Search logs error:', error);
    res.status(500).json({
      error: 'Failed to search logs'
    });
  }
};

/**
 * Download logs
 */
const downloadLogs = async (req, res) => {
  try {
    const { runId } = req.params;
    const { format = 'raw' } = req.query;

    const run = await Run.findOne({ runId }).populate('pipeline');

    if (!run) {
      return res.status(404).json({
        error: 'Run not found'
      });
    }

    // Check if user owns the pipeline
    if (!run.pipeline.owner.equals(req.user._id)) {
      return res.status(403).json({
        error: 'Access denied'
      });
    }

    const logs = format === 'formatted' ? run.logs.formatted : run.logs.raw || generateMockLogs(run);
    const filename = `${run.pipeline.name}-${runId}-${format}-logs.txt`;

    res.setHeader('Content-Type', 'text/plain');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(logs);

  } catch (error) {
    console.error('Download logs error:', error);
    res.status(500).json({
      error: 'Failed to download logs'
    });
  }
};

/**
 * Get log statistics
 */
const getLogStats = async (req, res) => {
  try {
    const { runId } = req.params;

    const run = await Run.findOne({ runId }).populate('pipeline');

    if (!run) {
      return res.status(404).json({
        error: 'Run not found'
      });
    }

    // Check if user owns the pipeline
    if (!run.pipeline.owner.equals(req.user._id)) {
      return res.status(403).json({
        error: 'Access denied'
      });
    }

    const logs = run.logs.raw || generateMockLogs(run);
    const lines = logs.split('\n');

    // Count log levels (mock analysis)
    const stats = {
      totalLines: lines.length,
      totalSize: logs.length,
      logLevels: {
        error: lines.filter(line => line.toLowerCase().includes('error')).length,
        warning: lines.filter(line => line.toLowerCase().includes('warn')).length,
        info: lines.filter(line => line.toLowerCase().includes('info')).length,
        debug: lines.filter(line => line.toLowerCase().includes('debug')).length
      },
      timestamps: {
        first: run.startedAt,
        last: run.finishedAt || new Date()
      }
    };

    res.json({
      runId: run.runId,
      pipelineName: run.pipeline.name,
      stats
    });

  } catch (error) {
    console.error('Get log stats error:', error);
    res.status(500).json({
      error: 'Failed to fetch log statistics'
    });
  }
};

/**
 * Generate mock logs for demonstration
 */
function generateMockLogs(run) {
  const timestamp = new Date(run.startedAt).toISOString();
  const mockLogs = [
    `${timestamp} [INFO] Starting pipeline: ${run.pipeline.name}`,
    `${timestamp} [INFO] Run ID: ${run.runId}`,
    `${timestamp} [INFO] Trigger: ${run.triggerType}`,
    `${timestamp} [INFO] Environment: ${run.environment}`,
    `${timestamp} [INFO] ======================================`,
    `${timestamp} [INFO] Step 1: Checkout`,
    `${timestamp} [INFO] Cloning repository...`,
    `${timestamp} [INFO] Switched to branch: ${run.triggerData?.branch || 'main'}`,
    `${timestamp} [INFO] ======================================`,
    `${timestamp} [INFO] Step 2: Build`,
    `${timestamp} [INFO] Installing dependencies...`,
    `${timestamp} [INFO] npm install completed successfully`,
    `${timestamp} [INFO] Building application...`,
    run.status === 'failed' 
      ? `${timestamp} [ERROR] Build failed: Compilation error in src/main.js`
      : `${timestamp} [INFO] Build completed successfully`,
    `${timestamp} [INFO] ======================================`,
    `${timestamp} [INFO] Step 3: Test`,
    run.status !== 'failed'
      ? `${timestamp} [INFO] Running test suite...`
      : `${timestamp} [WARN] Skipping tests due to build failure`,
    run.status !== 'failed'
      ? `${timestamp} [INFO] All tests passed (15/15)`
      : '',
    `${timestamp} [INFO] ======================================`,
    `${timestamp} [INFO] Step 4: Deploy`,
    run.status === 'success'
      ? `${timestamp} [INFO] Deploying to ${run.environment} environment...`
      : `${timestamp} [WARN] Skipping deployment due to previous failures`,
    run.status === 'success'
      ? `${timestamp} [INFO] Deployment completed successfully`
      : '',
    `${timestamp} [INFO] ======================================`,
    `${timestamp} [INFO] Pipeline ${run.status}: Duration ${run.getFormattedDuration()}`
  ].filter(Boolean).join('\n');

  return mockLogs;
}

module.exports = {
  getRunLogs,
  getRunDetails,
  streamLogs,
  searchLogs,
  downloadLogs,
  getLogStats
};
