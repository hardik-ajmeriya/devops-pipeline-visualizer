const express = require('express');
const { body } = require('express-validator');
const integrationController = require('../controllers/integrationController');
const { authenticateToken } = require('../utils/auth');

const router = express.Router();

// Apply authentication to all integration routes
router.use(authenticateToken);

/**
 * @route GET /api/integrations
 * @desc Get all integrations for authenticated user
 * @access Private
 */
router.get('/', integrationController.getAllIntegrations);

/**
 * @route GET /api/integrations/:id
 * @desc Get a specific integration by ID
 * @access Private
 */
router.get('/:id', integrationController.getIntegrationById);

/**
 * @route POST /api/integrations
 * @desc Create a new integration
 * @access Private
 */
router.post('/', [
  body('type')
    .isIn(['github', 'jenkins', 'gitlab', 'azure-devops', 'bitbucket'])
    .withMessage('Invalid integration type'),
  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Name must be between 1 and 100 characters'),
  body('configuration')
    .isObject()
    .withMessage('Configuration must be an object'),
  body('configuration.url')
    .optional()
    .isURL()
    .withMessage('URL must be valid if provided'),
  body('configuration.username')
    .optional()
    .trim()
    .isLength({ min: 1 })
    .withMessage('Username cannot be empty if provided'),
  body('configuration.token')
    .optional()
    .trim()
    .isLength({ min: 1 })
    .withMessage('Token cannot be empty if provided'),
  body('isDefault')
    .optional()
    .isBoolean()
    .withMessage('isDefault must be a boolean')
], integrationController.createIntegration);

/**
 * @route PUT /api/integrations/:id
 * @desc Update an integration
 * @access Private
 */
router.put('/:id', [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Name must be between 1 and 100 characters'),
  body('configuration')
    .optional()
    .isObject()
    .withMessage('Configuration must be an object'),
  body('configuration.url')
    .optional()
    .isURL()
    .withMessage('URL must be valid if provided'),
  body('isDefault')
    .optional()
    .isBoolean()
    .withMessage('isDefault must be a boolean'),
  body('status')
    .optional()
    .isIn(['active', 'inactive', 'error', 'testing'])
    .withMessage('Invalid status')
], integrationController.updateIntegration);

/**
 * @route DELETE /api/integrations/:id
 * @desc Delete an integration
 * @access Private
 */
router.delete('/:id', integrationController.deleteIntegration);

/**
 * @route POST /api/integrations/:id/test
 * @desc Test integration connection
 * @access Private
 */
router.post('/:id/test', integrationController.testConnection);

/**
 * @route GET /api/integrations/:id/stats
 * @desc Get integration usage statistics
 * @access Private
 */
router.get('/:id/stats', integrationController.getIntegrationStats);

module.exports = router;
