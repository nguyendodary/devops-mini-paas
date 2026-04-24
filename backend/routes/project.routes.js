/**
 * Project Routes
 * Defines routes for project CRUD operations
 */

const express = require('express');
const router = express.Router();
const projectController = require('../controllers/project.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

// All project routes require authentication
router.use(authenticateToken);

/**
 * GET /api/projects
 * Get all projects (with optional filters)
 */
router.get('/', projectController.getAllProjects);

/**
 * GET /api/projects/stats
 * Get project statistics
 */
router.get('/stats', projectController.getStats);

/**
 * GET /api/projects/:id
 * Get single project by ID
 */
router.get('/:id', projectController.constructor.validateId(), projectController.getProject);

/**
 * POST /api/projects
 * Create new project
 */
router.post('/', projectController.constructor.validateCreate(), projectController.createProject);

/**
 * PUT /api/projects/:id
 * Update existing project
 */
router.put('/:id', projectController.constructor.validateUpdate(), projectController.updateProject);

/**
 * DELETE /api/projects/:id
 * Delete project
 */
router.delete('/:id', projectController.constructor.validateId(), projectController.deleteProject);

module.exports = router;
