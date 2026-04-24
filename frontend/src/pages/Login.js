/**
 * Login Page Component
 * Authenticates users with username/password
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [localError, setLocalError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setIsLoading(true);

    try {
      await login(username, password);
      navigate('/dashboard');
    } catch (err) {
      setLocalError(err.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.logo}>
            <span style={styles.logoIcon}>⚡</span>
          </div>
          <h1 style={styles.title}>DevOps Mini PaaS</h1>
          <p style={styles.subtitle}>Sign in to manage your deployments</p>
        </div>

        {/* Error message */}
        {localError && (
          <div style={styles.errorBanner}>
            <span style={styles.errorIcon}>⚠</span> {localError}
          </div>
        )}

        {/* Login form */}
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.fieldGroup}>
            <label style={styles.label}>Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              style={styles.input}
              required
              autoFocus
              disabled={isLoading}
            />
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              style={styles.input}
              required
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            style={isLoading ? { ...styles.button, ...styles.buttonDisabled } : styles.button}
            disabled={isLoading}
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {/* Demo credentials hint */}
        <div style={styles.hint}>
          <p style={styles.hintTitle}>Demo Credentials:</p>
          <p style={styles.hintText}>Username: <code style={styles.code}>admin</code></p>
          <p style={styles.hintText}>Password: <code style={styles.code}>admin123</code></p>
        </div>
      </div>
    </div>
  );
};

// ─── Styles ─────────────────────────────────────────────────

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
    padding: '20px'
  },
  card: {
    background: '#1a1a2e',
    borderRadius: '16px',
    padding: '40px',
    width: '100%',
    maxWidth: '420px',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
    border: '1px solid rgba(255, 255, 255, 0.05)'
  },
  header: {
    textAlign: 'center',
    marginBottom: '32px'
  },
  logo: {
    width: '64px',
    height: '64px',
    margin: '0 auto 16px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    borderRadius: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  logoIcon: {
    fontSize: '32px'
  },
  title: {
    color: '#e0e0e0',
    fontSize: '24px',
    fontWeight: '700',
    margin: '0 0 8px',
    fontFamily: 'Inter, sans-serif'
  },
  subtitle: {
    color: '#888',
    fontSize: '14px',
    margin: 0,
    fontFamily: 'Inter, sans-serif'
  },
  errorBanner: {
    background: 'rgba(239, 68, 68, 0.15)',
    border: '1px solid rgba(239, 68, 68, 0.3)',
    borderRadius: '8px',
    padding: '12px 16px',
    marginBottom: '20px',
    color: '#f87171',
    fontSize: '14px',
    fontFamily: 'Inter, sans-serif'
  },
  errorIcon: {
    marginRight: '8px'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },
  label: {
    color: '#b0b0b0',
    fontSize: '13px',
    fontWeight: '500',
    fontFamily: 'Inter, sans-serif'
  },
  input: {
    background: '#16213e',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '8px',
    padding: '12px 16px',
    color: '#e0e0e0',
    fontSize: '15px',
    fontFamily: 'Inter, sans-serif',
    outline: 'none',
    transition: 'border-color 0.2s'
  },
  button: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    border: 'none',
    borderRadius: '8px',
    padding: '14px',
    color: '#fff',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    fontFamily: 'Inter, sans-serif',
    marginTop: '8px',
    transition: 'opacity 0.2s'
  },
  buttonDisabled: {
    opacity: 0.6,
    cursor: 'not-allowed'
  },
  hint: {
    marginTop: '28px',
    padding: '16px',
    background: 'rgba(102, 126, 234, 0.1)',
    borderRadius: '8px',
    border: '1px solid rgba(102, 126, 234, 0.2)',
    textAlign: 'center'
  },
  hintTitle: {
    color: '#667eea',
    fontSize: '13px',
    fontWeight: '600',
    margin: '0 0 8px',
    fontFamily: 'Inter, sans-serif'
  },
  hintText: {
    color: '#999',
    fontSize: '13px',
    margin: '2px 0',
    fontFamily: 'Inter, sans-serif'
  },
  code: {
    background: 'rgba(255, 255, 255, 0.1)',
    padding: '2px 6px',
    borderRadius: '4px',
    fontSize: '12px',
    fontFamily: 'monospace'
  }
};

export default Login;
