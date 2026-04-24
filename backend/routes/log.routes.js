/**
 * Log Routes
 * Defines routes for log retrieval
 */

const express = require('express');
const router = express.Router();
const logController = require('../controllers/log.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

// All log routes require authentication
router.use(authenticateToken);

/**
 * GET /api/logs/deploy/:deploymentId
 * Get deployment logs by deployment ID
 */
router.get('/deploy/:deploymentId', logController.constructor.validateDeploymentId(), logController.getDeploymentLogs);

/**
 * GET /api/logs/deploy/:deploymentId/stream
 * Stream deployment logs via Server-Sent Events
 */
router.get('/deploy/:deploymentId/stream', logController.streamLogs);

/**
 * GET /api/logs/project/:projectId/latest
 * Get latest deployment logs for a project
 */
router.get('/project/:projectId/latest', logController.constructor.validateProjectId(), logController.getLatestProjectLogs);

/**
 * GET /api/logs/system
 * Get system logs (admin only)
 */
router.get('/system', logController.getSystemLogs);

module.exports = router;
