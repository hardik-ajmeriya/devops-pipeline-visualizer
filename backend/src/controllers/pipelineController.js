const Pipeline = require('../models/Pipeline');
const Run = require('../models/Run');
const Integration = require('../models/Integration');

/**
 * Get all pipelines for the authenticated user
 */
const getAllPipelines = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      status, 
      source, 
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter
    const filter = { owner: req.user._id };
    
    if (status && status !== 'all') {
      filter.currentStatus = status;
    }
    
    if (source && source !== 'all') {
      filter['source.type'] = source;
    }
    
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Build sort
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Execute query with pagination
    const pipelines = await Pipeline.find(filter)
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Pipeline.countDocuments(filter);

    res.json({
      pipelines,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Get pipelines error:', error);
    res.status(500).json({
      error: 'Failed to fetch pipelines'
    });
  }
};

/**
 * Get a specific pipeline by ID
 */
const getPipelineById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const pipeline = await Pipeline.findOne({
      _id: id,
      owner: req.user._id
    });

    if (!pipeline) {
      return res.status(404).json({
        error: 'Pipeline not found'
      });
    }

    // Get recent runs
    const recentRuns = await Run.find({ pipeline: id })
      .sort({ startedAt: -1 })
      .limit(10)
      .select('runId status startedAt finishedAt duration triggerType');

    res.json({
      pipeline,
      recentRuns
    });

  } catch (error) {
    console.error('Get pipeline error:', error);
    res.status(500).json({
      error: 'Failed to fetch pipeline'
    });
  }
};

/**
 * Create a new pipeline
 */
const createPipeline = async (req, res) => {
  try {
    const {
      name,
      description,
      source,
      configuration,
      tags
    } = req.body;

    // Validate required fields
    if (!name || !source || !source.type || !source.url) {
      return res.status(400).json({
        error: 'Name, source type, and source URL are required'
      });
    }

    // Verify user has an integration for the source type
    const integration = await Integration.findOne({
      user: req.user._id,
      type: source.type,
      status: 'active'
    });

    if (!integration) {
      return res.status(400).json({
        error: `No active ${source.type} integration found. Please configure integration first.`
      });
    }

    const pipeline = new Pipeline({
      name,
      description,
      source,
      owner: req.user._id,
      configuration: configuration || {},
      tags: tags || []
    });

    await pipeline.save();

    res.status(201).json({
      message: 'Pipeline created successfully',
      pipeline
    });

  } catch (error) {
    console.error('Create pipeline error:', error);
    res.status(500).json({
      error: 'Failed to create pipeline'
    });
  }
};

/**
 * Update a pipeline
 */
const updatePipeline = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      description,
      source,
      configuration,
      tags,
      status
    } = req.body;

    const pipeline = await Pipeline.findOne({
      _id: id,
      owner: req.user._id
    });

    if (!pipeline) {
      return res.status(404).json({
        error: 'Pipeline not found'
      });
    }

    // Update fields if provided
    if (name) pipeline.name = name;
    if (description !== undefined) pipeline.description = description;
    if (source) pipeline.source = { ...pipeline.source, ...source };
    if (configuration) pipeline.configuration = { ...pipeline.configuration, ...configuration };
    if (tags) pipeline.tags = tags;
    if (status) pipeline.status = status;

    await pipeline.save();

    res.json({
      message: 'Pipeline updated successfully',
      pipeline
    });

  } catch (error) {
    console.error('Update pipeline error:', error);
    res.status(500).json({
      error: 'Failed to update pipeline'
    });
  }
};

/**
 * Delete a pipeline
 */
const deletePipeline = async (req, res) => {
  try {
    const { id } = req.params;

    const pipeline = await Pipeline.findOne({
      _id: id,
      owner: req.user._id
    });

    if (!pipeline) {
      return res.status(404).json({
        error: 'Pipeline not found'
      });
    }

    // Delete associated runs
    await Run.deleteMany({ pipeline: id });
    
    // Delete pipeline
    await Pipeline.findByIdAndDelete(id);

    res.json({
      message: 'Pipeline deleted successfully'
    });

  } catch (error) {
    console.error('Delete pipeline error:', error);
    res.status(500).json({
      error: 'Failed to delete pipeline'
    });
  }
};

/**
 * Get pipeline runs
 */
const getPipelineRuns = async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      page = 1, 
      limit = 20,
      status,
      triggerType
    } = req.query;

    // Verify pipeline ownership
    const pipeline = await Pipeline.findOne({
      _id: id,
      owner: req.user._id
    });

    if (!pipeline) {
      return res.status(404).json({
        error: 'Pipeline not found'
      });
    }

    // Build filter
    const filter = { pipeline: id };
    
    if (status && status !== 'all') {
      filter.status = status;
    }
    
    if (triggerType && triggerType !== 'all') {
      filter.triggerType = triggerType;
    }

    // Get runs
    const runs = await Run.find(filter)
      .sort({ startedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('runId status startedAt finishedAt duration triggerType triggerData steps')
      .exec();

    const total = await Run.countDocuments(filter);

    res.json({
      runs,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Get pipeline runs error:', error);
    res.status(500).json({
      error: 'Failed to fetch pipeline runs'
    });
  }
};

/**
 * Trigger a manual pipeline run (mock implementation)
 */
const triggerPipelineRun = async (req, res) => {
  try {
    const { id } = req.params;
    const { branch = 'main' } = req.body;

    const pipeline = await Pipeline.findOne({
      _id: id,
      owner: req.user._id
    });

    if (!pipeline) {
      return res.status(404).json({
        error: 'Pipeline not found'
      });
    }

    // Create a mock run (in real implementation, this would trigger the actual pipeline)
    const run = new Run({
      runId: `run-${Date.now()}`,
      pipeline: id,
      triggerType: 'manual',
      triggerData: {
        user: req.user.name,
        branch: branch
      },
      status: 'running',
      steps: [
        { name: 'Checkout', status: 'running', order: 1, startedAt: new Date() },
        { name: 'Build', status: 'pending', order: 2 },
        { name: 'Test', status: 'pending', order: 3 },
        { name: 'Deploy', status: 'pending', order: 4 }
      ]
    });

    await run.save();

    // Update pipeline metrics
    await pipeline.updateMetrics();

    res.json({
      message: 'Pipeline run triggered successfully',
      run: {
        runId: run.runId,
        status: run.status,
        startedAt: run.startedAt
      }
    });

  } catch (error) {
    console.error('Trigger pipeline error:', error);
    res.status(500).json({
      error: 'Failed to trigger pipeline'
    });
  }
};

/**
 * Get pipeline statistics
 */
const getPipelineStats = async (req, res) => {
  try {
    const { id } = req.params;
    const { days = 30 } = req.query;

    const pipeline = await Pipeline.findOne({
      _id: id,
      owner: req.user._id
    });

    if (!pipeline) {
      return res.status(404).json({
        error: 'Pipeline not found'
      });
    }

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    // Get statistics
    const stats = await Run.aggregate([
      {
        $match: {
          pipeline: pipeline._id,
          startedAt: { $gte: startDate }
        }
      },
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
          avgDuration: { $avg: '$duration' },
          totalDuration: { $sum: '$duration' }
        }
      }
    ]);

    const result = stats[0] || {
      totalRuns: 0,
      successfulRuns: 0,
      failedRuns: 0,
      avgDuration: 0,
      totalDuration: 0
    };

    // Calculate success rate
    const successRate = result.totalRuns > 0 
      ? Math.round((result.successfulRuns / result.totalRuns) * 100) 
      : 0;

    res.json({
      stats: {
        ...result,
        successRate,
        avgDuration: Math.round(result.avgDuration || 0),
        period: `${days} days`
      }
    });

  } catch (error) {
    console.error('Get pipeline stats error:', error);
    res.status(500).json({
      error: 'Failed to fetch pipeline statistics'
    });
  }
};

module.exports = {
  getAllPipelines,
  getPipelineById,
  createPipeline,
  updatePipeline,
  deletePipeline,
  getPipelineRuns,
  triggerPipelineRun,
  getPipelineStats
};
