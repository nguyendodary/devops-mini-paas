/**
 * Authentication Middleware
 * Verifies JWT tokens and protects routes
 */

const jwt = require('jsonwebtoken');

/**
 * Middleware to verify JWT token from Authorization header
 * Adds decoded user info to req.user
 */
const authenticateToken = (req, res, next) => {
  // Get token from Authorization header (Bearer <token>)
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Extract token after 'Bearer '
  
  if (!token) {
    return res.status(401).json({ 
      error: 'Access denied', 
      message: 'No token provided. Please login.' 
    });
  }
  
  try {
    // Verify token using JWT_SECRET from environment
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Attach user info to request object for downstream use
    req.user = {
      id: decoded.id,
      username: decoded.username,
      role: decoded.role
    };
    
    next();
  } catch (error) {
    console.error('Token verification failed:', error.message);
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        error: 'Token expired', 
        message: 'Your session has expired. Please login again.' 
      });
    }
    
    return res.status(403).json({ 
      error: 'Invalid token', 
      message: 'Token is invalid or malformed.' 
    });
  }
};

/**
 * Optional authentication middleware
 * Attaches user info if token is valid, but doesn't reject if no token
 */
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;
    } catch (error) {
      // Invalid token is ignored, request continues as unauthenticated
      req.user = null;
    }
  }
  
  next();
};

module.exports = { authenticateToken, optionalAuth };
