const express = require('express');
const { body, query } = require('express-validator');
const pipelineController = require('../controllers/pipelineController');
const { authenticateToken } = require('../utils/auth');

const router = express.Router();

// Apply authentication to all pipeline routes
router.use(authenticateToken);

/**
 * @route GET /api/pipelines
 * @desc Get all pipelines for authenticated user
 * @access Private
 */
router.get('/', [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('status')
    .optional()
    .isIn(['success', 'failed', 'running', 'pending', 'cancelled', 'unknown', 'all'])
    .withMessage('Invalid status filter'),
  query('source')
    .optional()
    .isIn(['github', 'jenkins', 'gitlab', 'azure-devops', 'all'])
    .withMessage('Invalid source filter')
], pipelineController.getAllPipelines);

/**
 * @route GET /api/pipelines/:id
 * @desc Get a specific pipeline by ID
 * @access Private
 */
router.get('/:id', pipelineController.getPipelineById);

/**
 * @route POST /api/pipelines
 * @desc Create a new pipeline
 * @access Private
 */
router.post('/', [
  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Pipeline name must be between 1 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('source.type')
    .isIn(['github', 'jenkins', 'gitlab', 'azure-devops'])
    .withMessage('Invalid source type'),
  body('source.url')
    .isURL()
    .withMessage('Source URL must be a valid URL'),
  body('source.repository')
    .optional()
    .trim()
    .isLength({ min: 1 })
    .withMessage('Repository must be a string'),
  body('source.branch')
    .optional()
    .trim()
    .isLength({ min: 1 })
    .withMessage('Branch must be a string'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('tags.*')
    .optional()
    .trim()
    .isLength({ max: 30 })
    .withMessage('Each tag must be at most 30 characters')
], pipelineController.createPipeline);

/**
 * @route PUT /api/pipelines/:id
 * @desc Update a pipeline
 * @access Private
 */
router.put('/:id', [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Pipeline name must be between 1 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('status')
    .optional()
    .isIn(['active', 'inactive', 'archived'])
    .withMessage('Invalid status'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array')
], pipelineController.updatePipeline);

/**
 * @route DELETE /api/pipelines/:id
 * @desc Delete a pipeline
 * @access Private
 */
router.delete('/:id', pipelineController.deletePipeline);

/**
 * @route GET /api/pipelines/:id/runs
 * @desc Get pipeline runs
 * @access Private
 */
router.get('/:id/runs', [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('status')
    .optional()
    .isIn(['pending', 'running', 'success', 'failed', 'cancelled', 'all'])
    .withMessage('Invalid status filter'),
  query('triggerType')
    .optional()
    .isIn(['push', 'pull_request', 'scheduled', 'manual', 'webhook', 'all'])
    .withMessage('Invalid trigger type filter')
], pipelineController.getPipelineRuns);

/**
 * @route POST /api/pipelines/:id/trigger
 * @desc Trigger a manual pipeline run
 * @access Private
 */
router.post('/:id/trigger', [
  body('branch')
    .optional()
    .trim()
    .isLength({ min: 1 })
    .withMessage('Branch name cannot be empty if provided')
], pipelineController.triggerPipelineRun);

/**
 * @route GET /api/pipelines/:id/stats
 * @desc Get pipeline statistics
 * @access Private
 */
router.get('/:id/stats', [
  query('days')
    .optional()
    .isInt({ min: 1, max: 365 })
    .withMessage('Days must be between 1 and 365')
], pipelineController.getPipelineStats);

module.exports = router;
