/**
 * Project Controller
 * Handles HTTP requests for project CRUD operations
 */

const { body, param, validationResult } = require('express-validator');
const projectService = require('../services/project.service');
const logger = require('../utils/logger');

/**
 * Controller for project operations
 */
class ProjectController {
  /**
   * GET /api/projects
   * Get all projects (filtered by query params)
   */
  async getAllProjects(req, res) {
    try {
      const filters = {
        status: req.query.status,
        createdBy: req.query.createdBy || req.user.id
      };
      
      // Admin can see all projects, users only see their own
      if (req.user.role !== 'admin') {
        filters.createdBy = req.user.id;
      }
      
      const projects = projectService.getAllProjects(filters);
      
      res.json({
        success: true,
        count: projects.length,
        data: { projects }
      });
      
    } catch (error) {
      logger.error('Failed to get projects', { error: error.message });
      res.status(500).json({
        error: 'Failed to retrieve projects',
        message: error.message
      });
    }
  }
  
  /**
   * GET /api/projects/:id
   * Get single project by ID
   */
  async getProject(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          error: 'Validation failed', 
          details: errors.array() 
        });
      }
      
      const { id } = req.params;
      const project = projectService.getProjectById(id);
      
      if (!project) {
        return res.status(404).json({
          error: 'Project not found',
          message: `Project with ID ${id} does not exist`
        });
      }
      
      // Check ownership (admin can view all)
      if (req.user.role !== 'admin' && project.createdBy !== req.user.id) {
        return res.status(403).json({
          error: 'Access denied',
          message: 'You do not have permission to view this project'
        });
      }
      
      res.json({
        success: true,
        data: { project }
      });
      
    } catch (error) {
      logger.error('Failed to get project', { 
        projectId: req.params.id, 
        error: error.message 
      });
      res.status(500).json({
        error: 'Failed to retrieve project',
        message: error.message
      });
    }
  }
  
  /**
   * POST /api/projects
   * Create new project
   */
  async createProject(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          error: 'Validation failed', 
          details: errors.array() 
        });
      }
      
      const projectData = req.body;
      const project = projectService.createProject(projectData, req.user.id);
      
      logger.info('Project created via API', { 
        projectId: project.id, 
        userId: req.user.id 
      });
      
      res.status(201).json({
        success: true,
        message: 'Project created successfully',
        data: { project }
      });
      
    } catch (error) {
      logger.error('Failed to create project', { 
        userId: req.user.id, 
        error: error.message 
      });
      res.status(500).json({
        error: 'Failed to create project',
        message: error.message
      });
    }
  }
  
  /**
   * PUT /api/projects/:id
   * Update existing project
   */
  async updateProject(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          error: 'Validation failed', 
          details: errors.array() 
        });
      }
      
      const { id } = req.params;
      const project = projectService.getProjectById(id);
      
      if (!project) {
        return res.status(404).json({
          error: 'Project not found',
          message: `Project with ID ${id} does not exist`
        });
      }
      
      // Check ownership
      if (req.user.role !== 'admin' && project.createdBy !== req.user.id) {
        return res.status(403).json({
          error: 'Access denied',
          message: 'You do not have permission to update this project'
        });
      }
      
      const updates = req.body;
      const updatedProject = projectService.updateProject(id, updates);
      
      logger.info('Project updated via API', { 
        projectId: id, 
        userId: req.user.id 
      });
      
      res.json({
        success: true,
        message: 'Project updated successfully',
        data: { project: updatedProject }
      });
      
    } catch (error) {
      logger.error('Failed to update project', { 
        projectId: req.params.id, 
        error: error.message 
      });
      res.status(500).json({
        error: 'Failed to update project',
        message: error.message
      });
    }
  }
  
  /**
   * DELETE /api/projects/:id
   * Delete project (soft delete)
   */
  async deleteProject(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          error: 'Validation failed', 
          details: errors.array() 
        });
      }
      
      const { id } = req.params;
      const project = projectService.getProjectById(id);
      
      if (!project) {
        return res.status(404).json({
          error: 'Project not found',
          message: `Project with ID ${id} does not exist`
        });
      }
      
      // Check ownership
      if (req.user.role !== 'admin' && project.createdBy !== req.user.id) {
        return res.status(403).json({
          error: 'Access denied',
          message: 'You do not have permission to delete this project'
        });
      }
      
      const deleted = projectService.deleteProject(id);
      
      if (deleted) {
        logger.info('Project deleted via API', { 
          projectId: id, 
          userId: req.user.id 
        });
        
        res.json({
          success: true,
          message: 'Project deleted successfully'
        });
      } else {
        res.status(500).json({
          error: 'Delete failed',
          message: 'Failed to delete project'
        });
      }
      
    } catch (error) {
      logger.error('Failed to delete project', { 
        projectId: req.params.id, 
        error: error.message 
      });
      res.status(500).json({
        error: 'Failed to delete project',
        message: error.message
      });
    }
  }
  
  /**
   * GET /api/projects/stats
   * Get project statistics
   */
  async getStats(req, res) {
    try {
      const count = projectService.getProjectCount();
      
      res.json({
        success: true,
        data: { 
          totalProjects: count,
          activeProjects: count
        }
      });
      
    } catch (error) {
      logger.error('Failed to get project stats', { error: error.message });
      res.status(500).json({
        error: 'Failed to get statistics',
        message: error.message
      });
    }
  }
  
  /**
   * Validation rules for create
   */
  static validateCreate() {
    return [
      body('name')
        .trim()
        .notEmpty()
        .withMessage('Project name is required')
        .isLength({ min: 2, max: 100 })
        .withMessage('Project name must be between 2 and 100 characters'),
      body('description')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Description must not exceed 500 characters'),
      body('repositoryUrl')
        .optional()
        .trim()
        .isURL()
        .withMessage('Repository URL must be a valid URL'),
      body('containerPort')
        .optional()
        .isInt({ min: 1, max: 65535 })
        .withMessage('Port must be between 1 and 65535')
    ];
  }
  
  /**
   * Validation rules for update
   */
  static validateUpdate() {
    return [
      param('id').notEmpty().withMessage('Project ID is required'),
      body('name')
        .optional()
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Project name must be between 2 and 100 characters'),
      body('repositoryUrl')
        .optional({ nullable: true })
        .trim()
        .isURL()
        .withMessage('Repository URL must be a valid URL'),
      body('status')
        .optional()
        .isIn(['active', 'inactive', 'deleted'])
        .withMessage('Status must be active, inactive, or deleted')
    ];
  }
  
  /**
   * Validation rules for ID param
   */
  static validateId() {
    return [
      param('id').notEmpty().withMessage('Project ID is required')
    ];
  }
}

module.exports = new ProjectController();
