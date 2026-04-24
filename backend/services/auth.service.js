/**
 * Authentication Service
 * Handles user authentication and JWT token generation
 */

const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

// In-memory user store (demo purposes - use proper database in production)
// Default admin user from environment variables
const users = [
  {
    id: 'admin-001',
    username: process.env.ADMIN_USERNAME || 'admin',
    password: process.env.ADMIN_PASSWORD_HASH || bcrypt.hashSync(process.env.ADMIN_PASSWORD || 'admin123', 10),
    role: 'admin',
    createdAt: new Date().toISOString()
  }
];

/**
 * Service for handling authentication operations
 */
class AuthService {
  /**
   * Authenticate user with username and password
   * @param {string} username - Username to authenticate
   * @param {string} password - Plain text password
   * @returns {Promise<Object>} - User object without password if successful
   * @throws {Error} - If authentication fails
   */
  async login(username, password) {
    // Find user by username (case-insensitive)
    const user = users.find(u => 
      u.username.toLowerCase() === username.toLowerCase()
    );
    
    if (!user) {
      throw new Error('Invalid credentials');
    }
    
    // Verify password using bcrypt
    const isValidPassword = await bcrypt.compare(password, user.password);
    
    if (!isValidPassword) {
      throw new Error('Invalid credentials');
    }
    
    // Return user without password
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
  
  /**
   * Generate JWT token for authenticated user
   * @param {Object} user - User object (must have id, username, role)
   * @returns {string} - Signed JWT token
   */
  generateToken(user) {
    const payload = {
      id: user.id,
      username: user.username,
      role: user.role
    };
    
    const options = {
      expiresIn: process.env.JWT_EXPIRES_IN || '24h',
      issuer: 'devops-mini-paas',
      audience: 'devops-mini-paas-client'
    };
    
    return jwt.sign(payload, process.env.JWT_SECRET, options);
  }
  
  /**
   * Verify and decode JWT token
   * @param {string} token - JWT token to verify
   * @returns {Object} - Decoded token payload
   */
  verifyToken(token) {
    return jwt.verify(token, process.env.JWT_SECRET);
  }
  
  /**
   * Register a new user (admin only in demo)
   * @param {string} username - New username
   * @param {string} password - Plain text password
   * @param {string} role - User role (default: 'user')
   * @returns {Object} - Created user without password
   */
  async register(username, password, role = 'user') {
    // Check if username already exists
    if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
      throw new Error('Username already exists');
    }
    
    // Hash password with bcrypt (10 rounds = good balance of security/performance)
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const newUser = {
      id: uuidv4(),
      username,
      password: hashedPassword,
      role,
      createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    
    const { password: _, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
  }
  
  /**
   * Get user by ID
   * @param {string} userId - User ID to find
   * @returns {Object|null} - User without password or null
   */
  getUserById(userId) {
    const user = users.find(u => u.id === userId);
    if (!user) return null;
    
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
  
  /**
   * Get all users (admin function)
   * @returns {Array} - Array of users without passwords
   */
  getAllUsers() {
    return users.map(user => {
      const { password: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });
  }
}

module.exports = new AuthService();
