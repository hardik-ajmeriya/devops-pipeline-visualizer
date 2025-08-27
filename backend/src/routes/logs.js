const express = require('express');
const { query } = require('express-validator');
const logController = require('../controllers/logController');
const { authenticateToken } = require('../utils/auth');

const router = express.Router();

// Apply authentication to all log routes
router.use(authenticateToken);

/**
 * @route GET /api/logs/:runId
 * @desc Get logs for a specific run
 * @access Private
 */
router.get('/:runId', [
  query('format')
    .optional()
    .isIn(['raw', 'formatted'])
    .withMessage('Format must be either raw or formatted')
], logController.getRunLogs);

/**
 * @route GET /api/logs/:runId/details
 * @desc Get run details including steps and metadata
 * @access Private
 */
router.get('/:runId/details', logController.getRunDetails);

/**
 * @route GET /api/logs/:runId/stream
 * @desc Stream logs in real-time (Server-Sent Events)
 * @access Private
 */
router.get('/:runId/stream', logController.streamLogs);

/**
 * @route GET /api/logs/:runId/search
 * @desc Search within logs
 * @access Private
 */
router.get('/:runId/search', [
  query('query')
    .notEmpty()
    .withMessage('Search query is required'),
  query('caseSensitive')
    .optional()
    .isBoolean()
    .withMessage('caseSensitive must be a boolean')
], logController.searchLogs);

/**
 * @route GET /api/logs/:runId/download
 * @desc Download logs as a file
 * @access Private
 */
router.get('/:runId/download', [
  query('format')
    .optional()
    .isIn(['raw', 'formatted'])
    .withMessage('Format must be either raw or formatted')
], logController.downloadLogs);

/**
 * @route GET /api/logs/:runId/stats
 * @desc Get log statistics and analysis
 * @access Private
 */
router.get('/:runId/stats', logController.getLogStats);

module.exports = router;
