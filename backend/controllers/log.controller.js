/**
 * Log Controller
 * Handles HTTP requests for log retrieval
 */

const { param, validationResult } = require('express-validator');
const { deployService } = require('../services/deploy.service');
const projectService = require('../services/project.service');
const logger = require('../utils/logger');
const fs = require('fs').promises;
const path = require('path');

/**
 * Controller for log operations
 */
class LogController {
  constructor() {
    this.logsPath = process.env.LOGS_PATH || './logs';
  }
  
  /**
   * GET /api/logs/deploy/:deploymentId
   * Get deployment logs by deployment ID
   */
  async getDeploymentLogs(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          error: 'Validation failed', 
          details: errors.array() 
        });
      }
      
      const { deploymentId } = req.params;
      
      // Get deployment to check permissions
      const deployment = deployService.getDeployment(deploymentId);
      if (!deployment) {
        return res.status(404).json({
          error: 'Deployment not found',
          message: `Deployment with ID ${deploymentId} does not exist`
        });
      }
      
      // Check ownership through project
      const project = projectService.getProjectById(deployment.projectId);
      if (req.user.role !== 'admin' && project && project.createdBy !== req.user.id) {
        return res.status(403).json({
          error: 'Access denied',
          message: 'You do not have permission to view these logs'
        });
      }
      
      // Get logs from memory first, then try file
      let logs = deployService.getDeploymentLogs(deploymentId);
      
      // If no logs in memory, try reading from file
      if (logs.length === 0) {
        try {
          const logFile = path.join(this.logsPath, `${deploymentId}.log`);
          const fileContent = await fs.readFile(logFile, 'utf8');
          logs = fileContent.split('\n').filter(line => line.trim());
        } catch (fileError) {
          // File might not exist yet, that's okay
          logger.debug('Log file not found', { deploymentId });
        }
      }
      
      res.json({
        success: true,
        data: { 
          deploymentId,
          logs,
          lineCount: logs.length,
          deployment: {
            status: deployment.status,
            startedAt: deployment.startedAt,
            completedAt: deployment.completedAt
          }
        }
      });
      
    } catch (error) {
      logger.error('Failed to get deployment logs', { 
        deploymentId: req.params.deploymentId, 
        error: error.message 
      });
      res.status(500).json({
        error: 'Failed to retrieve logs',
        message: error.message
      });
    }
  }
  
  /**
   * GET /api/logs/deploy/:deploymentId/stream
   * Stream deployment logs (Server-Sent Events)
   */
  async streamLogs(req, res) {
    try {
      const { deploymentId } = req.params;
      
      const deployment = deployService.getDeployment(deploymentId);
      if (!deployment) {
        return res.status(404).json({
          error: 'Deployment not found',
          message: `Deployment with ID ${deploymentId} does not exist`
        });
      }
      
      // Check ownership
      const project = projectService.getProjectById(deployment.projectId);
      if (req.user.role !== 'admin' && project && project.createdBy !== req.user.id) {
        return res.status(403).json({
          error: 'Access denied',
          message: 'You do not have permission to view these logs'
        });
      }
      
      // Set up SSE headers
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      
      // Send initial logs
      const logs = deployService.getDeploymentLogs(deploymentId);
      res.write(`data: ${JSON.stringify({ type: 'init', logs })}\n\n`);
      
      // If deployment is still running, we could set up polling here
      // For simplicity, we send current logs and end
      if (deployment.status !== 'running') {
        res.write(`data: ${JSON.stringify({ type: 'complete' })}\n\n`);
        res.end();
      }
      
    } catch (error) {
      logger.error('Failed to stream logs', { 
        deploymentId: req.params.deploymentId, 
        error: error.message 
      });
      res.status(500).json({
        error: 'Failed to stream logs',
        message: error.message
      });
    }
  }
  
  /**
   * GET /api/logs/project/:projectId/latest
   * Get latest deployment logs for a project
   */
  async getLatestProjectLogs(req, res) {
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
          message: 'You do not have permission to view these logs'
        });
      }
      
      // Get latest deployment
      const deployments = deployService.getDeploymentsByProject(projectId);
      if (deployments.length === 0) {
        return res.json({
          success: true,
          data: { 
            projectId,
            message: 'No deployments found for this project',
            logs: []
          }
        });
      }
      
      const latestDeployment = deployments[0];
      const logs = deployService.getDeploymentLogs(latestDeployment.id);
      
      res.json({
        success: true,
        data: { 
          projectId,
          deploymentId: latestDeployment.id,
          status: latestDeployment.status,
          logs,
          lineCount: logs.length
        }
      });
      
    } catch (error) {
      logger.error('Failed to get latest project logs', { 
        projectId: req.params.projectId, 
        error: error.message 
      });
      res.status(500).json({
        error: 'Failed to retrieve logs',
        message: error.message
      });
    }
  }
  
  /**
   * GET /api/logs/system
   * Get system logs (admin only)
   */
  async getSystemLogs(req, res) {
    try {
      // Only admin can access system logs
      if (req.user.role !== 'admin') {
        return res.status(403).json({
          error: 'Access denied',
          message: 'Admin access required'
        });
      }
      
      const { lines = 100, level } = req.query;
      const maxLines = Math.min(parseInt(lines) || 100, 1000);
      
      // In a real app, read from log files or logging service
      // For demo, return mock system logs
      const systemLogs = [
        `[${new Date().toISOString()}] INFO: Server started`,
        `[${new Date().toISOString()}] INFO: Connected to services`,
        `[${new Date().toISOString()}] DEBUG: Health check passed`,
      ];
      
      res.json({
        success: true,
        data: { 
          logs: systemLogs.slice(0, maxLines),
          lineCount: systemLogs.length
        }
      });
      
    } catch (error) {
      logger.error('Failed to get system logs', { error: error.message });
      res.status(500).json({
        error: 'Failed to retrieve system logs',
        message: error.message
      });
    }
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

module.exports = new LogController();
