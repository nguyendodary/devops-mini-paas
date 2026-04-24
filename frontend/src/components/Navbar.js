/**
 * Navigation Bar Component
 * Top navigation with user info and logout
 */

import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Navigation links
  const navLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/projects', label: 'Projects', icon: '📦' },
    { path: '/deployments', label: 'Deployments', icon: '🚀' }
  ];

  return (
    <nav style={styles.navbar}>
      <div style={styles.navContent}>
        {/* Logo / Brand */}
        <Link to="/dashboard" style={styles.brand}>
          <span style={styles.brandIcon}>⚡</span>
          <span style={styles.brandText}>DevOps PaaS</span>
        </Link>

        {/* Navigation links */}
        <div style={styles.navLinks}>
          {navLinks.map(link => (
            <Link
              key={link.path}
              to={link.path}
              style={
                location.pathname === link.path
                  ? { ...styles.navLink, ...styles.navLinkActive }
                  : styles.navLink
              }
            >
              <span style={styles.navIcon}>{link.icon}</span>
              <span>{link.label}</span>
            </Link>
          ))}
        </div>

        {/* User section */}
        <div style={styles.userSection}>
          <div style={styles.userInfo}>
            <div style={styles.userAvatar}>
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div style={styles.userDetails}>
              <span style={styles.userName}>{user?.username || 'User'}</span>
              <span style={styles.userRole}>{isAdmin ? 'Admin' : 'User'}</span>
            </div>
          </div>
          <button onClick={handleLogout} style={styles.logoutButton} title="Logout">
            ↗
          </button>
        </div>
      </div>
    </nav>
  );
};

// ─── Styles ─────────────────────────────────────────────────

const styles = {
  navbar: {
    background: '#16213e',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    position: 'sticky',
    top: 0,
    zIndex: 100
  },
  navContent: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '0 32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: '64px'
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    textDecoration: 'none'
  },
  brandIcon: {
    fontSize: '24px'
  },
  brandText: {
    color: '#e0e0e0',
    fontSize: '18px',
    fontWeight: '700',
    fontFamily: 'Inter, sans-serif'
  },
  navLinks: {
    display: 'flex',
    gap: '4px'
  },
  navLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 16px',
    borderRadius: '8px',
    color: '#888',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: '500',
    fontFamily: 'Inter, sans-serif',
    transition: 'background 0.2s, color 0.2s'
  },
  navLinkActive: {
    background: 'rgba(102, 126, 234, 0.15)',
    color: '#667eea'
  },
  navIcon: {
    fontSize: '16px'
  },
  userSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  },
  userAvatar: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    fontSize: '16px',
    fontWeight: '600',
    fontFamily: 'Inter, sans-serif'
  },
  userDetails: {
    display: 'flex',
    flexDirection: 'column'
  },
  userName: {
    color: '#e0e0e0',
    fontSize: '14px',
    fontWeight: '500',
    fontFamily: 'Inter, sans-serif'
  },
  userRole: {
    color: '#888',
    fontSize: '11px',
    fontFamily: 'Inter, sans-serif',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  logoutButton: {
    background: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    borderRadius: '8px',
    padding: '8px 12px',
    color: '#ef4444',
    fontSize: '16px',
    cursor: 'pointer',
    transition: 'background 0.2s'
  }
};

export default Navbar;
