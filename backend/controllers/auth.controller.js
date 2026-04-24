/**
 * Authentication Controller
 * Handles HTTP requests for authentication endpoints
 */

const { body, validationResult } = require('express-validator');
const authService = require('../services/auth.service');
const logger = require('../utils/logger');

/**
 * Controller for authentication operations
 */
class AuthController {
  /**
   * POST /api/auth/login
   * Authenticate user and return JWT token
   */
  async login(req, res, next) {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          error: 'Validation failed', 
          details: errors.array() 
        });
      }
      
      const { username, password } = req.body;
      
      logger.info('Login attempt', { username });
      
      // Authenticate user
      const user = await authService.login(username, password);
      
      // Generate JWT token
      const token = authService.generateToken(user);
      
      logger.info('Login successful', { userId: user.id, username: user.username });
      
      // Return success response
      res.json({
        success: true,
        message: 'Login successful',
        data: {
          user: {
            id: user.id,
            username: user.username,
            role: user.role
          },
          token,
          expiresIn: process.env.JWT_EXPIRES_IN || '24h'
        }
      });
      
    } catch (error) {
      logger.warn('Login failed', { 
        username: req.body.username, 
        error: error.message 
      });
      
      // Don't reveal whether username or password was wrong
      res.status(401).json({
        error: 'Authentication failed',
        message: 'Invalid username or password'
      });
    }
  }
  
  /**
   * POST /api/auth/register
   * Register new user (admin only in demo)
   */
  async register(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          error: 'Validation failed', 
          details: errors.array() 
        });
      }
      
      const { username, password, role } = req.body;
      
      logger.info('Registration attempt', { username, role });
      
      // Create new user
      const newUser = await authService.register(username, password, role);
      
      logger.info('Registration successful', { userId: newUser.id });
      
      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: { user: newUser }
      });
      
    } catch (error) {
      logger.error('Registration failed', { 
        username: req.body.username, 
        error: error.message 
      });
      
      res.status(400).json({
        error: 'Registration failed',
        message: error.message
      });
    }
  }
  
  /**
   * GET /api/auth/me
   * Get current authenticated user info
   */
  async getCurrentUser(req, res) {
    // User info is attached by auth middleware
    const user = authService.getUserById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        error: 'User not found',
        message: 'Authenticated user no longer exists'
      });
    }
    
    res.json({
      success: true,
      data: { user }
    });
  }
  
  /**
   * POST /api/auth/logout
   * Logout user (client-side token removal)
   */
  async logout(req, res) {
    logger.info('Logout', { userId: req.user.id });
    
    // In JWT-based auth, logout is handled client-side by removing the token
    // Server-side can implement token blacklisting if needed
    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  }
  
  /**
   * Validation rules for login
   */
  static validateLogin() {
    return [
      body('username')
        .trim()
        .notEmpty()
        .withMessage('Username is required')
        .isLength({ min: 3, max: 50 })
        .withMessage('Username must be between 3 and 50 characters'),
      body('password')
        .notEmpty()
        .withMessage('Password is required')
        .isLength({ min: 4 })
        .withMessage('Password must be at least 4 characters')
    ];
  }
  
  /**
   * Validation rules for registration
   */
  static validateRegister() {
    return [
      body('username')
        .trim()
        .notEmpty()
        .withMessage('Username is required')
        .isLength({ min: 3, max: 50 })
        .withMessage('Username must be between 3 and 50 characters')
        .matches(/^[a-zA-Z0-9_-]+$/)
        .withMessage('Username can only contain letters, numbers, underscores and hyphens'),
      body('password')
        .notEmpty()
        .withMessage('Password is required')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters'),
      body('role')
        .optional()
        .isIn(['user', 'admin'])
        .withMessage('Role must be either "user" or "admin"')
    ];
  }
}

module.exports = new AuthController();
