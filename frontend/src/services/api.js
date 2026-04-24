/**
 * API Service Layer
 * Centralized Axios configuration and API call functions
 */

import axios from 'axios';

// Create Axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3001/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor - attach JWT token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle common errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Auto-logout on 401 (token expired/invalid)
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Only redirect if not already on login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ─── Auth API ───────────────────────────────────────────────

export const authAPI = {
  /** Authenticate user and store token */
  login: async (username, password) => {
    const response = await api.post('/auth/login', { username, password });
    const { token, user } = response.data.data;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    return response.data;
  },

  /** Register new user */
  register: async (username, password, role = 'user') => {
    const response = await api.post('/auth/register', { username, password, role });
    return response.data;
  },

  /** Get current authenticated user */
  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  /** Logout (client-side token removal) */
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};

// ─── Project API ────────────────────────────────────────────

export const projectAPI = {
  /** Get all projects */
  getAll: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    const response = await api.get(`/projects?${params.toString()}`);
    return response.data;
  },

  /** Get project by ID */
  getById: async (id) => {
    const response = await api.get(`/projects/${id}`);
    return response.data;
  },

  /** Create new project */
  create: async (projectData) => {
    const response = await api.post('/projects', projectData);
    return response.data;
  },

  /** Update existing project */
  update: async (id, updates) => {
    const response = await api.put(`/projects/${id}`, updates);
    return response.data;
  },

  /** Delete project */
  delete: async (id) => {
    const response = await api.delete(`/projects/${id}`);
    return response.data;
  },

  /** Get project statistics */
  getStats: async () => {
    const response = await api.get('/projects/stats');
    return response.data;
  }
};

// ─── Deploy API ─────────────────────────────────────────────

export const deployAPI = {
  /** Trigger deployment for a project */
  trigger: async (projectId, options = {}) => {
    const response = await api.post(`/deploy/${projectId}`, options);
    return response.data;
  },

  /** Get deployment status */
  getStatus: async (deploymentId) => {
    const response = await api.get(`/deploy/${deploymentId}`);
    return response.data;
  },

  /** Get all deployments for a project */
  getByProject: async (projectId) => {
    const response = await api.get(`/deploy/project/${projectId}`);
    return response.data;
  },

  /** Get all deployments */
  getAll: async () => {
    const response = await api.get('/deploy');
    return response.data;
  },

  /** Get deployment statistics */
  getStats: async () => {
    const response = await api.get('/deploy/stats');
    return response.data;
  }
};

// ─── Log API ────────────────────────────────────────────────

export const logAPI = {
  /** Get deployment logs */
  getDeploymentLogs: async (deploymentId) => {
    const response = await api.get(`/logs/deploy/${deploymentId}`);
    return response.data;
  },

  /** Get latest project logs */
  getLatestProjectLogs: async (projectId) => {
    const response = await api.get(`/logs/project/${projectId}/latest`);
    return response.data;
  },

  /** Get system logs (admin) */
  getSystemLogs: async (params = {}) => {
    const response = await api.get('/logs/system', { params });
    return response.data;
  }
};

export default api;
