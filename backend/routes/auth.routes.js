/**
 * Authentication Routes
 * Defines routes for user authentication
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

/**
 * POST /api/auth/login
 * Authenticate user and return JWT token
 */
router.post('/login', authController.constructor.validateLogin(), authController.login);

/**
 * POST /api/auth/register
 * Register new user (demo purposes)
 */
router.post('/register', authController.constructor.validateRegister(), authController.register);

/**
 * GET /api/auth/me
 * Get current authenticated user (requires auth)
 */
router.get('/me', authenticateToken, authController.getCurrentUser);

/**
 * POST /api/auth/logout
 * Logout user (requires auth)
 */
router.post('/logout', authenticateToken, authController.logout);

module.exports = router;
