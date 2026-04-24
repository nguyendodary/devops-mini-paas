/**
 * Deployment Routes
 * Defines routes for deployment operations
 */

const express = require('express');
const router = express.Router();
const deployController = require('../controllers/deploy.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

// All deploy routes require authentication
router.use(authenticateToken);

/**
 * GET /api/deploy
 * Get all deployments (admin view)
 */
router.get('/', deployController.getAllDeployments);

/**
 * GET /api/deploy/stats
 * Get deployment statistics
 */
router.get('/stats', deployController.getStats);

/**
 * POST /api/deploy/:projectId
 * Trigger deployment for a project
 */
router.post('/:projectId', deployController.constructor.validateTrigger(), deployController.triggerDeployment);

/**
 * GET /api/deploy/:deploymentId
 * Get deployment status
 */
router.get('/:deploymentId', deployController.constructor.validateDeploymentId(), deployController.getDeploymentStatus);

/**
 * GET /api/deploy/project/:projectId
 * Get all deployments for a project
 */
router.get('/project/:projectId', deployController.constructor.validateProjectId(), deployController.getProjectDeployments);

module.exports = router;
