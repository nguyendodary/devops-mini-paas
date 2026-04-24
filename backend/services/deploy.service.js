/**
 * Deployment Service
 * Manages deployment operations, status tracking, and execution
 */

const { spawn, exec } = require('child_process');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs').promises;
const logger = require('../utils/logger');

// In-memory deployment tracking (use database in production)
const deployments = new Map();
const deploymentLogs = new Map();

// Deployment status constants
const DeploymentStatus = {
  PENDING: 'pending',
  QUEUED: 'queued',
  RUNNING: 'running',
  SUCCESS: 'success',
  FAILED: 'failed',
  CANCELLED: 'cancelled'
};

/**
 * Service for managing deployments
 */
class DeployService {
  constructor() {
    this.deployScriptPath = process.env.DEPLOY_SCRIPT_PATH || './scripts/deploy.sh';
    this.logsPath = process.env.LOGS_PATH || './logs';
    this.runningDeployments = new Set();
  }
  
  /**
   * Initialize logs directory
   */
  async init() {
    try {
      await fs.mkdir(this.logsPath, { recursive: true });
      logger.info('Deploy service initialized', { logsPath: this.logsPath });
    } catch (error) {
      logger.error('Failed to create logs directory', { error: error.message });
    }
  }
  
  /**
   * Trigger new deployment for a project
   * @param {string} projectId - Project ID to deploy
   * @param {string} userId - User triggering deployment
   * @param {Object} options - Deployment options
   * @returns {Object} - Deployment record
   */
  async triggerDeployment(projectId, userId, options = {}) {
    const deploymentId = `deploy-${uuidv4().slice(0, 8)}`;
    
    const deployment = {
      id: deploymentId,
      projectId,
      triggeredBy: userId,
      status: DeploymentStatus.PENDING,
      startedAt: null,
      completedAt: null,
      duration: null,
      version: options.version || 'latest',
      commitHash: options.commitHash || null,
      error: null,
      metadata: {
        branch: options.branch || 'main',
        environment: options.environment || 'production'
      }
    };
    
    deployments.set(deploymentId, deployment);
    deploymentLogs.set(deploymentId, []);
    
    logger.deployment(deploymentId, 'Deployment triggered', { 
      projectId, 
      userId,
      version: deployment.version 
    });
    
    // Execute deployment asynchronously
    this.executeDeployment(deploymentId, projectId, options);
    
    return deployment;
  }
  
  /**
   * Execute deployment process
   * @param {string} deploymentId - Deployment ID
   * @param {string} projectId - Project ID
   * @param {Object} options - Deployment options
   */
  async executeDeployment(deploymentId, projectId, options) {
    const deployment = deployments.get(deploymentId);
    if (!deployment) return;
    
    deployment.status = DeploymentStatus.RUNNING;
    deployment.startedAt = new Date().toISOString();
    this.runningDeployments.add(deploymentId);
    
    const logs = deploymentLogs.get(deploymentId);
    
    // Log start
    const startLog = `[${new Date().toISOString()}] Starting deployment for project ${projectId}`;
    logs.push(startLog);
    logger.deployment(deploymentId, 'Deployment started');
    
    try {
      // Check if deploy script exists
      const scriptPath = path.resolve(this.deployScriptPath);
      
      // For demo purposes, simulate deployment with delay
      // In production, this would execute the actual deploy script
      await this.simulateDeployment(deploymentId, projectId, logs, options);
      
      // Alternative: Execute actual deploy script
      // await this.executeDeployScript(scriptPath, deploymentId, projectId, logs);
      
      deployment.status = DeploymentStatus.SUCCESS;
      deployment.completedAt = new Date().toISOString();
      
      // Calculate duration in seconds
      const startTime = new Date(deployment.startedAt);
      const endTime = new Date(deployment.completedAt);
      deployment.duration = Math.round((endTime - startTime) / 1000);
      
      const successLog = `[${deployment.completedAt}] Deployment completed successfully in ${deployment.duration}s`;
      logs.push(successLog);
      logger.deployment(deploymentId, 'Deployment successful', { duration: deployment.duration });
      
    } catch (error) {
      deployment.status = DeploymentStatus.FAILED;
      deployment.completedAt = new Date().toISOString();
      deployment.error = error.message;
      
      const errorLog = `[${deployment.completedAt}] Deployment failed: ${error.message}`;
      logs.push(errorLog);
      logger.deployment(deploymentId, 'Deployment failed', { error: error.message });
    } finally {
      this.runningDeployments.delete(deploymentId);
      
      // Save logs to file
      await this.saveDeploymentLogs(deploymentId);
    }
  }
  
  /**
   * Simulate deployment process (for demo)
   */
  async simulateDeployment(deploymentId, projectId, logs, options) {
    const steps = [
      'Cloning repository...',
      'Installing dependencies...',
      'Building project...',
      'Creating Docker image...',
      'Pushing to registry...',
      'Stopping old container...',
      'Starting new container...',
      'Running health checks...'
    ];
    
    for (const step of steps) {
      const timestamp = new Date().toISOString();
      logs.push(`[${timestamp}] ${step}`);
      logger.deployment(deploymentId, step);
      
      // Simulate processing time (1-3 seconds per step)
      await this.delay(1000 + Math.random() * 2000);
      
      // Random chance of failure (5% for demo)
      if (Math.random() < 0.05) {
        throw new Error(`Failed at step: ${step}`);
      }
    }
  }
  
  /**
   * Execute actual deploy script
   */
  async executeDeployScript(scriptPath, deploymentId, projectId, logs) {
    return new Promise((resolve, reject) => {
      const child = spawn('bash', [scriptPath, projectId, deploymentId], {
        env: { ...process.env, DEPLOYMENT_ID: deploymentId, PROJECT_ID: projectId }
      });
      
      child.stdout.on('data', (data) => {
        const line = data.toString().trim();
        logs.push(`[${new Date().toISOString()}] ${line}`);
      });
      
      child.stderr.on('data', (data) => {
        const line = data.toString().trim();
        logs.push(`[${new Date().toISOString()}] ERROR: ${line}`);
      });
      
      child.on('close', (code) => {
        if (code === 0) {
          resolve();
        } else {
          reject(new Error(`Deploy script exited with code ${code}`));
        }
      });
      
      child.on('error', (error) => {
        reject(error);
      });
    });
  }
  
  /**
   * Save deployment logs to file
   */
  async saveDeploymentLogs(deploymentId) {
    try {
      const logs = deploymentLogs.get(deploymentId);
      if (!logs) return;
      
      const logFile = path.join(this.logsPath, `${deploymentId}.log`);
      await fs.writeFile(logFile, logs.join('\n'), 'utf8');
      
      logger.deployment(deploymentId, 'Logs saved to file', { file: logFile });
    } catch (error) {
      logger.error('Failed to save deployment logs', { deploymentId, error: error.message });
    }
  }
  
  /**
   * Get deployment by ID
   * @param {string} deploymentId - Deployment ID
   * @returns {Object|null} - Deployment record
   */
  getDeployment(deploymentId) {
    return deployments.get(deploymentId) || null;
  }
  
  /**
   * Get all deployments for a project
   * @param {string} projectId - Project ID
   * @returns {Array} - List of deployments
   */
  getDeploymentsByProject(projectId) {
    return Array.from(deployments.values())
      .filter(d => d.projectId === projectId)
      .sort((a, b) => new Date(b.startedAt || b.createdAt) - new Date(a.startedAt || a.createdAt));
  }
  
  /**
   * Get all deployments
   * @returns {Array} - List of all deployments
   */
  getAllDeployments() {
    return Array.from(deployments.values())
      .sort((a, b) => new Date(b.startedAt || b.createdAt) - new Date(a.startedAt || a.createdAt));
  }
  
  /**
   * Get deployment logs
   * @param {string} deploymentId - Deployment ID
   * @returns {Array} - Array of log lines
   */
  getDeploymentLogs(deploymentId) {
    return deploymentLogs.get(deploymentId) || [];
  }
  
  /**
   * Get deployment statistics
   * @returns {Object} - Deployment stats
   */
  getStats() {
    const allDeployments = Array.from(deployments.values());
    return {
      total: allDeployments.length,
      running: allDeployments.filter(d => d.status === DeploymentStatus.RUNNING).length,
      successful: allDeployments.filter(d => d.status === DeploymentStatus.SUCCESS).length,
      failed: allDeployments.filter(d => d.status === DeploymentStatus.FAILED).length
    };
  }
  
  /**
   * Utility: delay promise
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Export singleton instance
const deployService = new DeployService();
deployService.init();

module.exports = {
  deployService,
  DeploymentStatus
};
