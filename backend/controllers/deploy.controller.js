/**
 * Deployment Controller
 * Handles HTTP requests for deployment operations
 */

const { body, param, validationResult } = require('express-validator');
const { deployService } = require('../services/deploy.service');
const projectService = require('../services/project.service');
const logger = require('../utils/logger');

/**
 * Controller for deployment operations
 */
class DeployController {
  /**
   * POST /api/deploy/:projectId
   * Trigger deployment for a project
   */
  async triggerDeployment(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          error: 'Validation failed', 
          details: errors.array() 
        });
      }
      
      const { projectId } = req.params;
      const { version, commitHash, branch, environment } = req.body || {};
      
      // Verify project exists
      const project = projectService.getProjectById(projectId);
      if (!project) {
        return res.status(404).json({
          error: 'Project not found',
          message: `Project with ID ${projectId} does not exist`
        });
      }
      
      // Check ownership
      if (req.user.role !== 'admin' && project.createdBy !== req.user.id) {
        return res.status(403).json({
          error: 'Access denied',
          message: 'You do not have permission to deploy this project'
        });
      }
      
      // Trigger deployment
      const deployment = await deployService.triggerDeployment(
        projectId,
        req.user.id,
        { version, commitHash, branch, environment }
      );
      
      res.status(202).json({
        success: true,
        message: 'Deployment triggered successfully',
        data: { deployment }
      });
      
    } catch (error) {
      logger.error('Failed to trigger deployment', { 
        projectId: req.params.projectId, 
        error: error.message 
      });
      res.status(500).json({
        error: 'Failed to trigger deployment',
        message: error.message
      });
    }
  }
  
  /**
   * GET /api/deploy/:deploymentId
   * Get deployment status
   */
  async getDeploymentStatus(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          error: 'Validation failed', 
          details: errors.array() 
        });
      }
      
      const { deploymentId } = req.params;
      const deployment = deployService.getDeployment(deploymentId);
      
      if (!deployment) {
        return res.status(404).json({
          error: 'Deployment not found',
          message: `Deployment with ID ${deploymentId} does not exist`
        });
      }
      
      res.json({
        success: true,
        data: { deployment }
      });
      
    } catch (error) {
      logger.error('Failed to get deployment status', { 
        deploymentId: req.params.deploymentId, 
        error: error.message 
      });
      res.status(500).json({
        error: 'Failed to get deployment status',
        message: error.message
      });
    }
  }
  
  /**
   * GET /api/deploy/project/:projectId
   * Get all deployments for a project
   */
  async getProjectDeployments(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          error: 'Validation failed', 
          details: errors.array() 
        });
      }
      
      const { projectId } = req.params;
      
      // Verify project exists
      const project = projectService.getProjectById(projectId);
      if (!project) {
        return res.status(404).json({
          error: 'Project not found',
          message: `Project with ID ${projectId} does not exist`
        });
      }
      
      // Check ownership
      if (req.user.role !== 'admin' && project.createdBy !== req.user.id) {
        return res.status(403).json({
          error: 'Access denied',
          message: 'You do not have permission to view these deployments'
        });
      }
      
      const deployments = deployService.getDeploymentsByProject(projectId);
      
      res.json({
        success: true,
        count: deployments.length,
        data: { deployments }
      });
      
    } catch (error) {
      logger.error('Failed to get project deployments', { 
        projectId: req.params.projectId, 
        error: error.message 
      });
      res.status(500).json({
        error: 'Failed to get deployments',
        message: error.message
      });
    }
  }
  
  /**
   * GET /api/deploy
   * Get all deployments (admin only)
   */
  async getAllDeployments(req, res) {
    try {
      const deployments = deployService.getAllDeployments();
      
      res.json({
        success: true,
        count: deployments.length,
        data: { deployments }
      });
      
    } catch (error) {
      logger.error('Failed to get all deployments', { error: error.message });
      res.status(500).json({
        error: 'Failed to get deployments',
        message: error.message
      });
    }
  }
  
  /**
   * GET /api/deploy/stats
   * Get deployment statistics
   */
  async getStats(req, res) {
    try {
      const stats = deployService.getStats();
      
      res.json({
        success: true,
        data: { stats }
      });
      
    } catch (error) {
      logger.error('Failed to get deployment stats', { error: error.message });
      res.status(500).json({
        error: 'Failed to get statistics',
        message: error.message
      });
    }
  }
  
  /**
   * Validation rules for trigger deployment
   */
  static validateTrigger() {
    return [
      param('projectId').notEmpty().withMessage('Project ID is required'),
      body('version').optional().trim(),
      body('commitHash').optional().trim(),
      body('branch').optional().trim(),
      body('environment').optional().isIn(['production', 'staging', 'development'])
    ];
  }
  
  /**
   * Validation rules for deployment ID
   */
  static validateDeploymentId() {
    return [
      param('deploymentId').notEmpty().withMessage('Deployment ID is required')
    ];
  }
  
  /**
   * Validation rules for project ID
   */
  static validateProjectId() {
    return [
      param('projectId').notEmpty().withMessage('Project ID is required')
    ];
  }
}

module.exports = new DeployController();
