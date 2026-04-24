/**
 * Project Service
 * Handles CRUD operations for projects
 */

const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');

// In-memory project store (use database in production)
// Pre-populate with sample projects for demo
let projects = [
  {
    id: 'proj-001',
    name: 'Sample Web App',
    description: 'A sample React application for demonstration',
    repositoryUrl: 'https://github.com/example/sample-webapp',
    branch: 'main',
    buildCommand: 'npm run build',
    outputDirectory: 'build',
    dockerImage: 'sample-webapp:latest',
    containerPort: 3000,
    environmentVariables: { NODE_ENV: 'production' },
    createdBy: 'admin-001',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
    status: 'active'
  },
  {
    id: 'proj-002',
    name: 'API Backend',
    description: 'Node.js API backend service',
    repositoryUrl: 'https://github.com/example/api-backend',
    branch: 'develop',
    buildCommand: 'npm run build',
    outputDirectory: 'dist',
    dockerImage: 'api-backend:latest',
    containerPort: 8080,
    environmentVariables: { API_PORT: '8080', DB_HOST: 'db' },
    createdBy: 'admin-001',
    createdAt: '2024-01-16T14:30:00Z',
    updatedAt: '2024-01-20T09:15:00Z',
    status: 'active'
  }
];

/**
 * Service for managing projects
 */
class ProjectService {
  /**
   * Get all projects
   * @param {Object} filters - Optional filters (status, createdBy)
   * @returns {Array} - List of projects
   */
  getAllProjects(filters = {}) {
    let result = [...projects];
    
    if (filters.status) {
      result = result.filter(p => p.status === filters.status);
    }
    
    if (filters.createdBy) {
      result = result.filter(p => p.createdBy === filters.createdBy);
    }
    
    // Sort by updated date descending (most recent first)
    return result.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  }
  
  /**
   * Get project by ID
   * @param {string} projectId - Project ID
   * @returns {Object|null} - Project object or null
   */
  getProjectById(projectId) {
    return projects.find(p => p.id === projectId) || null;
  }
  
  /**
   * Create new project
   * @param {Object} projectData - Project details
   * @param {string} userId - ID of creating user
   * @returns {Object} - Created project
   */
  createProject(projectData, userId) {
    const newProject = {
      id: uuidv4(),
      name: projectData.name,
      description: projectData.description || '',
      repositoryUrl: projectData.repositoryUrl || '',
      branch: projectData.branch || 'main',
      buildCommand: projectData.buildCommand || 'npm run build',
      outputDirectory: projectData.outputDirectory || 'dist',
      dockerImage: projectData.dockerImage || '',
      containerPort: projectData.containerPort || 3000,
      environmentVariables: projectData.environmentVariables || {},
      createdBy: userId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'active'
    };
    
    projects.push(newProject);
    
    logger.info('Project created', { 
      projectId: newProject.id, 
      name: newProject.name,
      userId 
    });
    
    return newProject;
  }
  
  /**
   * Update existing project
   * @param {string} projectId - Project ID to update
   * @param {Object} updates - Fields to update
   * @returns {Object|null} - Updated project or null
   */
  updateProject(projectId, updates) {
    const projectIndex = projects.findIndex(p => p.id === projectId);
    
    if (projectIndex === -1) {
      return null;
    }
    
    // Don't allow updating certain fields
    const allowedUpdates = ['name', 'description', 'repositoryUrl', 'branch', 
                          'buildCommand', 'outputDirectory', 'dockerImage', 
                          'containerPort', 'environmentVariables', 'status'];
    
    const updatedProject = { ...projects[projectIndex] };
    
    allowedUpdates.forEach(field => {
      if (updates[field] !== undefined) {
        updatedProject[field] = updates[field];
      }
    });
    
    updatedProject.updatedAt = new Date().toISOString();
    projects[projectIndex] = updatedProject;
    
    logger.info('Project updated', { projectId, updatedFields: Object.keys(updates) });
    
    return updatedProject;
  }
  
  /**
   * Delete project (soft delete by setting status)
   * @param {string} projectId - Project ID to delete
   * @returns {boolean} - True if deleted, false if not found
   */
  deleteProject(projectId) {
    const projectIndex = projects.findIndex(p => p.id === projectId);
    
    if (projectIndex === -1) {
      return false;
    }
    
    // Soft delete - mark as inactive
    projects[projectIndex].status = 'deleted';
    projects[projectIndex].updatedAt = new Date().toISOString();
    
    logger.info('Project deleted', { projectId });
    
    return true;
  }
  
  /**
   * Hard delete project (use with caution)
   * @param {string} projectId - Project ID to permanently delete
   * @returns {boolean} - True if deleted
   */
  permanentlyDeleteProject(projectId) {
    const initialLength = projects.length;
    projects = projects.filter(p => p.id !== projectId);
    
    const deleted = projects.length < initialLength;
    if (deleted) {
      logger.info('Project permanently deleted', { projectId });
    }
    
    return deleted;
  }
  
  /**
   * Get project count
   * @returns {number} - Number of active projects
   */
  getProjectCount() {
    return projects.filter(p => p.status === 'active').length;
  }
}

module.exports = new ProjectService();
