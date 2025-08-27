const express = require('express');
const { body } = require('express-validator');
const aiController = require('../controllers/aiController');
const { authenticateToken } = require('../utils/auth');

const router = express.Router();

// Apply authentication to all AI suggestion routes
router.use(authenticateToken);

/**
 * @route POST /api/ai-suggestions/pipeline-optimizations
 * @desc Get AI-powered pipeline optimization suggestions
 * @access Private
 */
router.post('/pipeline-optimizations', [
  body('pipelineId')
    .notEmpty()
    .isMongoId()
    .withMessage('Valid pipeline ID is required')
], aiController.getPipelineOptimizations);

/**
 * @route POST /api/ai-suggestions/failure-analysis
 * @desc Get AI analysis for failed pipeline runs
 * @access Private
 */
router.post('/failure-analysis', [
  body('runId')
    .notEmpty()
    .withMessage('Run ID is required')
], aiController.getFailureAnalysis);

/**
 * @route POST /api/ai-suggestions/log-insights
 * @desc Get AI-powered log insights and analysis
 * @access Private
 */
router.post('/log-insights', [
  body('runId')
    .notEmpty()
    .withMessage('Run ID is required'),
  body('logLevel')
    .optional()
    .isIn(['all', 'error', 'warning', 'info', 'debug'])
    .withMessage('Invalid log level')
], aiController.getLogInsights);

/**
 * @route POST /api/ai-suggestions/security
 * @desc Get AI suggestions for pipeline security improvements
 * @access Private
 */
router.post('/security', [
  body('pipelineId')
    .notEmpty()
    .isMongoId()
    .withMessage('Valid pipeline ID is required')
], aiController.getSecuritySuggestions);

/**
 * @route POST /api/ai-suggestions/performance
 * @desc Get AI-powered performance recommendations
 * @access Private
 */
router.post('/performance', [
  body('pipelineId')
    .notEmpty()
    .isMongoId()
    .withMessage('Valid pipeline ID is required'),
  body('timeframe')
    .optional()
    .isInt({ min: 1, max: 365 })
    .withMessage('Timeframe must be between 1 and 365 days')
], aiController.getPerformanceRecommendations);

module.exports = router;
