/**
 * Dashboard Page Component
 * Shows overview statistics and recent activity
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { projectAPI, deployAPI } from '../services/api';

const Dashboard = () => {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState({
    projects: 0,
    deployments: { total: 0, running: 0, successful: 0, failed: 0 },
    recentDeployments: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [projectStats, deployStats, deployments] = await Promise.all([
        projectAPI.getStats().catch(() => ({ data: { totalProjects: 0 } })),
        deployAPI.getStats().catch(() => ({ data: { stats: { total: 0, running: 0, successful: 0, failed: 0 } } })),
        deployAPI.getAll().catch(() => ({ data: { deployments: [] } }))
      ]);

      setStats({
        projects: projectStats.data.totalProjects || 0,
        deployments: deployStats.data.stats || { total: 0, running: 0, successful: 0, failed: 0 },
        recentDeployments: (deployments.data.deployments || []).slice(0, 5)
      });
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Status color mapping
  const statusColors = {
    pending: '#fbbf24',
    queued: '#fbbf24',
    running: '#3b82f6',
    success: '#10b981',
    failed: '#ef4444',
    cancelled: '#6b7280'
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}>Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Welcome header */}
      <div style={styles.welcomeSection}>
        <h1 style={styles.welcomeTitle}>
          Welcome back, <span style={styles.highlight}>{user?.username || 'User'}</span>
        </h1>
        <p style={styles.welcomeSubtitle}>
          Here's an overview of your DevOps platform
        </p>
      </div>

      {/* Stats cards */}
      <div style={styles.statsGrid}>
        <div style={{ ...styles.statCard, borderLeft: '4px solid #667eea' }}>
          <div style={styles.statLabel}>Total Projects</div>
          <div style={styles.statValue}>{stats.projects}</div>
          <Link to="/projects" style={styles.statLink}>View all →</Link>
        </div>

        <div style={{ ...styles.statCard, borderLeft: '4px solid #3b82f6' }}>
          <div style={styles.statLabel}>Running</div>
          <div style={styles.statValue}>{stats.deployments.running || 0}</div>
          <div style={styles.statSubtext}>Active deployments</div>
        </div>

        <div style={{ ...styles.statCard, borderLeft: '4px solid #10b981' }}>
          <div style={styles.statLabel}>Successful</div>
          <div style={styles.statValue}>{stats.deployments.successful || 0}</div>
          <div style={styles.statSubtext}>Completed deployments</div>
        </div>

        <div style={{ ...styles.statCard, borderLeft: '4px solid #ef4444' }}>
          <div style={styles.statLabel}>Failed</div>
          <div style={styles.statValue}>{stats.deployments.failed || 0}</div>
          <div style={styles.statSubtext}>Need attention</div>
        </div>
      </div>

      {/* Quick actions */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Quick Actions</h2>
        <div style={styles.actionsGrid}>
          <Link to="/projects" style={styles.actionCard}>
            <span style={styles.actionIcon}>📦</span>
            <span style={styles.actionText}>Manage Projects</span>
          </Link>
          <Link to="/deployments" style={styles.actionCard}>
            <span style={styles.actionIcon}>🚀</span>
            <span style={styles.actionText}>View Deployments</span>
          </Link>
          <Link to="/projects" style={styles.actionCard}>
            <span style={styles.actionIcon}>➕</span>
            <span style={styles.actionText}>New Project</span>
          </Link>
          <Link to="/deployments" style={styles.actionCard}>
            <span style={styles.actionIcon}>📋</span>
            <span style={styles.actionText}>View Logs</span>
          </Link>
        </div>
      </div>

      {/* Recent deployments */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Recent Deployments</h2>
        {stats.recentDeployments.length === 0 ? (
          <div style={styles.emptyState}>
            <p style={styles.emptyText}>No deployments yet</p>
            <Link to="/projects" style={styles.emptyLink}>Deploy your first project →</Link>
          </div>
        ) : (
          <div style={styles.tableContainer}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>ID</th>
                  <th style={styles.th}>Project</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Started</th>
                  <th style={styles.th}>Duration</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentDeployments.map((dep) => (
                  <tr key={dep.id} style={styles.tr}>
                    <td style={styles.td}>
                      <code style={styles.code}>{dep.id.slice(0, 14)}</code>
                    </td>
                    <td style={styles.td}>{dep.projectId?.slice(0, 12) || '—'}</td>
                    <td style={styles.td}>
                      <span style={{
                        ...styles.statusBadge,
                        background: `${statusColors[dep.status]}20`,
                        color: statusColors[dep.status]
                      }}>
                        {dep.status}
                      </span>
                    </td>
                    <td style={styles.td}>{dep.startedAt ? new Date(dep.startedAt).toLocaleString() : '—'}</td>
                    <td style={styles.td}>{dep.duration ? `${dep.duration}s` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Styles ─────────────────────────────────────────────────

const styles = {
  container: {
    padding: '32px',
    maxWidth: '1200px',
    margin: '0 auto'
  },
  loadingContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '400px',
    color: '#888'
  },
  spinner: {
    fontSize: '16px',
    fontFamily: 'Inter, sans-serif'
  },
  welcomeSection: {
    marginBottom: '32px'
  },
  welcomeTitle: {
    color: '#e0e0e0',
    fontSize: '28px',
    fontWeight: '700',
    margin: '0 0 8px',
    fontFamily: 'Inter, sans-serif'
  },
  highlight: {
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent'
  },
  welcomeSubtitle: {
    color: '#888',
    fontSize: '16px',
    margin: 0,
    fontFamily: 'Inter, sans-serif'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '20px',
    marginBottom: '32px'
  },
  statCard: {
    background: '#1a1a2e',
    borderRadius: '12px',
    padding: '24px',
    border: '1px solid rgba(255, 255, 255, 0.05)'
  },
  statLabel: {
    color: '#888',
    fontSize: '13px',
    fontWeight: '500',
    marginBottom: '8px',
    fontFamily: 'Inter, sans-serif',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  statValue: {
    color: '#e0e0e0',
    fontSize: '36px',
    fontWeight: '700',
    fontFamily: 'Inter, sans-serif'
  },
  statSubtext: {
    color: '#666',
    fontSize: '12px',
    marginTop: '4px',
    fontFamily: 'Inter, sans-serif'
  },
  statLink: {
    color: '#667eea',
    fontSize: '13px',
    textDecoration: 'none',
    fontFamily: 'Inter, sans-serif',
    display: 'inline-block',
    marginTop: '8px'
  },
  section: {
    marginBottom: '32px'
  },
  sectionTitle: {
    color: '#e0e0e0',
    fontSize: '20px',
    fontWeight: '600',
    margin: '0 0 16px',
    fontFamily: 'Inter, sans-serif'
  },
  actionsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '16px'
  },
  actionCard: {
    background: '#1a1a2e',
    borderRadius: '12px',
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
    textDecoration: 'none',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    transition: 'border-color 0.2s, transform 0.2s',
    cursor: 'pointer'
  },
  actionIcon: {
    fontSize: '28px'
  },
  actionText: {
    color: '#b0b0b0',
    fontSize: '14px',
    fontWeight: '500',
    fontFamily: 'Inter, sans-serif'
  },
  emptyState: {
    background: '#1a1a2e',
    borderRadius: '12px',
    padding: '40px',
    textAlign: 'center',
    border: '1px solid rgba(255, 255, 255, 0.05)'
  },
  emptyText: {
    color: '#888',
    fontSize: '16px',
    margin: '0 0 12px',
    fontFamily: 'Inter, sans-serif'
  },
  emptyLink: {
    color: '#667eea',
    fontSize: '14px',
    textDecoration: 'none',
    fontFamily: 'Inter, sans-serif'
  },
  tableContainer: {
    background: '#1a1a2e',
    borderRadius: '12px',
    overflow: 'hidden',
    border: '1px solid rgba(255, 255, 255, 0.05)'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse'
  },
  th: {
    color: '#888',
    fontSize: '12px',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    padding: '14px 16px',
    textAlign: 'left',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    fontFamily: 'Inter, sans-serif'
  },
  tr: {
    borderBottom: '1px solid rgba(255, 255, 255, 0.03)'
  },
  td: {
    color: '#b0b0b0',
    fontSize: '14px',
    padding: '12px 16px',
    fontFamily: 'Inter, sans-serif'
  },
  code: {
    background: 'rgba(255, 255, 255, 0.08)',
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize: '13px',
    fontFamily: 'monospace'
  },
  statusBadge: {
    padding: '4px 10px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '600',
    fontFamily: 'Inter, sans-serif',
    textTransform: 'capitalize'
  }
};

export default Dashboard;
