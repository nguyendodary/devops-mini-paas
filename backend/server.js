/**
 * DevOps Mini PaaS - Main Server Entry Point
 * Express.js server with JWT authentication and deployment management
 */

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
// Priority: .env.<NODE_ENV> > .env.local > .env > system environment
const fs = require('fs');
const envFiles = [`.env.${process.env.NODE_ENV}`, '.env.local', '.env'];
let envLoaded = false;
for (const file of envFiles) {
  if (fs.existsSync(path.join(__dirname, file))) {
    dotenv.config({ path: path.join(__dirname, file) });
    envLoaded = true;
    break;
  }
}
if (!envLoaded) {
  dotenv.config(); // Fallback to default dotenv behavior
}

// Import routes
const authRoutes = require('./routes/auth.routes');
const projectRoutes = require('./routes/project.routes');
const deployRoutes = require('./routes/deploy.routes');
const logRoutes = require('./routes/log.routes');

// Import error handler middleware
const { errorHandler } = require('./middleware/error.middleware');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3001;

// Enable CORS for frontend communication
// In production, restrict to specific origins
const corsOptions = {
  origin: process.env.NODE_ENV === 'production' 
    ? ['http://localhost', 'http://localhost:80'] 
    : ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

// Apply middleware
app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging middleware (dev only)
if (process.env.NODE_ENV !== 'production') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
  });
}

// Health check endpoint (no auth required)
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/deploy', deployRoutes);
app.use('/api/logs', logRoutes);

// 404 handler - must be before error handler
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Not Found', 
    message: `Route ${req.originalUrl} not found` 
  });
});

// Global error handler - must be last
app.use(errorHandler);

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 DevOps Mini PaaS Backend running on port ${PORT}`);
  console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔧 Health check: http://localhost:${PORT}/api/health`);
});

module.exports = app; // Export for testing
