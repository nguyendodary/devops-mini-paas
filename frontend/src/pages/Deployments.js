/**
 * Deployments Page Component
 * Shows deployment history with status and log viewer
 */

import React, { useState, useEffect } from 'react';
import { deployAPI, logAPI } from '../services/api';

const Deployments = () => {
  const [deployments, setDeployments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDeployment, setSelectedDeployment] = useState(null);
  const [logs, setLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDeployments();
    // Auto-refresh every 10 seconds to catch status changes
    const interval = setInterval(loadDeployments, 10000);
    return () => clearInterval(interval);
  }, []);

  const loadDeployments = async () => {
    try {
      const result = await deployAPI.getAll();
      setDeployments(result.data.deployments || []);
    } catch (err) {
      setError('Failed to load deployments');
    } finally {
      setLoading(false);
    }
  };

  const handleViewLogs = async (deploymentId) => {
    setSelectedDeployment(deploymentId);
    setLogsLoading(true);
    setLogs([]);
    try {
      const result = await logAPI.getDeploymentLogs(deploymentId);
      setLogs(result.data.logs || []);
    } catch (err) {
      setLogs(['Error: Failed to load logs']);
    } finally {
      setLogsLoading(false);
    }
  };

  const handleRefreshStatus = async (deploymentId) => {
    try {
      const result = await deployAPI.getStatus(deploymentId);
      setDeployments(deployments.map(d =>
        d.id === deploymentId ? result.data.deployment : d
      ));
    } catch (err) {
      setError('Failed to refresh status');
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

  const statusIcons = {
    pending: '⏳',
    queued: '⏳',
    running: '🔄',
    success: '✅',
    failed: '❌',
    cancelled: '🚫'
  };

  if (loading) {
    return <div style={styles.loading}>Loading deployments...</div>;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Deployments</h1>
          <p style={styles.subtitle}>{deployments.length} deployment{deployments.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={loadDeployments} style={styles.refreshButton}>
          ↻ Refresh
        </button>
      </div>

      {error && <div style={styles.errorBanner}>{error}</div>}

      {/* Deployments list */}
      {deployments.length === 0 ? (
        <div style={styles.emptyState}>
          <p style={styles.emptyIcon}>🚀</p>
          <p style={styles.emptyText}>No deployments yet</p>
          <p style={styles.emptySubtext}>Trigger a deployment from the Projects page</p>
        </div>
      ) : (
        <div style={styles.list}>
          {deployments.map(dep => (
            <div key={dep.id} style={styles.deployCard}>
              <div style={styles.deployMain}>
                <div style={styles.deployInfo}>
                  <div style={styles.deployHeader}>
                    <span style={styles.deployIcon}>{statusIcons[dep.status] || '📦'}</span>
                    <code style={styles.deployId}>{dep.id}</code>
                    <span style={{
                      ...styles.statusBadge,
                      background: `${statusColors[dep.status]}20`,
                      color: statusColors[dep.status]
                    }}>
                      {dep.status}
                    </span>
                  </div>
                  <div style={styles.deployMeta}>
                    <span style={styles.metaItem}>Project: <code>{dep.projectId?.slice(0, 14)}</code></span>
                    <span style={styles.metaItem}>Branch: {dep.metadata?.branch || 'main'}</span>
                    <span style={styles.metaItem}>Env: {dep.metadata?.environment || 'production'}</span>
                    {dep.duration && <span style={styles.metaItem}>Duration: {dep.duration}s</span>}
                  </div>
                  <div style={styles.deployTime}>
                    {dep.startedAt
                      ? `Started: ${new Date(dep.startedAt).toLocaleString()}`
                      : `Created: ${new Date().toLocaleString()}`
                    }
                    {dep.completedAt && ` → Completed: ${new Date(dep.completedAt).toLocaleString()}`}
                  </div>
                  {dep.error && (
                    <div style={styles.deployError}>
                      Error: {dep.error}
                    </div>
                  )}
                </div>
                <div style={styles.deployActions}>
                  <button
                    onClick={() => handleViewLogs(dep.id)}
                    style={selectedDeployment === dep.id ? styles.logButtonActive : styles.logButton}
                  >
                    📋 Logs
                  </button>
                  <button
                    onClick={() => handleRefreshStatus(dep.id)}
                    style={styles.refreshSmallButton}
                  >
                    ↻
                  </button>
                </div>
              </div>

              {/* Inline log viewer */}
              {selectedDeployment === dep.id && (
                <div style={styles.logViewer}>
                  <div style={styles.logHeader}>
                    <span style={styles.logTitle}>Deployment Logs</span>
                    <button
                      onClick={() => handleViewLogs(dep.id)}
                      style={styles.logRefreshButton}
                    >
                      ↻ Refresh
                    </button>
                  </div>
                  {logsLoading ? (
                    <div style={styles.logLoading}>Loading logs...</div>
                  ) : logs.length === 0 ? (
                    <div style={styles.logEmpty}>No logs available yet</div>
                  ) : (
                    <div style={styles.logContent}>
                      {logs.map((line, idx) => (
                        <div key={idx} style={styles.logLine}>
                          <span style={styles.lineNumber}>{idx + 1}</span>
                          <span style={{
                            ...styles.lineText,
                            color: line.includes('ERROR') || line.includes('failed') ? '#f87171'
                              : line.includes('SUCCESS') || line.includes('completed') ? '#10b981'
                              : line.includes('WARNING') ? '#fbbf24' : '#b0b0b0'
                          }}>
                            {line}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Styles ─────────────────────────────────────────────────

const styles = {
  container: { padding: '32px', maxWidth: '1200px', margin: '0 auto' },
  loading: { display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '400px', color: '#888', fontFamily: 'Inter, sans-serif' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  title: { color: '#e0e0e0', fontSize: '28px', fontWeight: '700', margin: 0, fontFamily: 'Inter, sans-serif' },
  subtitle: { color: '#888', fontSize: '14px', margin: '4px 0 0', fontFamily: 'Inter, sans-serif' },
  refreshButton: {
    background: 'rgba(102, 126, 234, 0.15)', border: '1px solid rgba(102, 126, 234, 0.3)',
    borderRadius: '8px', padding: '8px 16px', color: '#667eea', fontSize: '14px',
    cursor: 'pointer', fontFamily: 'Inter, sans-serif'
  },
  errorBanner: {
    background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)',
    borderRadius: '8px', padding: '12px 16px', marginBottom: '20px', color: '#f87171',
    fontSize: '14px', fontFamily: 'Inter, sans-serif'
  },
  emptyState: {
    background: '#1a1a2e', borderRadius: '12px', padding: '60px', textAlign: 'center',
    border: '1px solid rgba(255, 255, 255, 0.05)'
  },
  emptyIcon: { fontSize: '48px', margin: '0 0 16px' },
  emptyText: { color: '#e0e0e0', fontSize: '18px', fontWeight: '600', margin: '0 0 8px', fontFamily: 'Inter, sans-serif' },
  emptySubtext: { color: '#888', fontSize: '14px', margin: 0, fontFamily: 'Inter, sans-serif' },
  list: { display: 'flex', flexDirection: 'column', gap: '16px' },
  deployCard: {
    background: '#1a1a2e', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.05)',
    overflow: 'hidden'
  },
  deployMain: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '24px' },
  deployInfo: { flex: 1 },
  deployHeader: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' },
  deployIcon: { fontSize: '20px' },
  deployId: {
    background: 'rgba(255, 255, 255, 0.08)', padding: '3px 10px', borderRadius: '4px',
    fontSize: '14px', fontFamily: 'monospace', color: '#e0e0e0'
  },
  statusBadge: {
    padding: '4px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: '600',
    fontFamily: 'Inter, sans-serif', textTransform: 'capitalize'
  },
  deployMeta: { display: 'flex', gap: '16px', marginBottom: '8px', flexWrap: 'wrap' },
  metaItem: { color: '#999', fontSize: '13px', fontFamily: 'Inter, sans-serif' },
  deployTime: { color: '#666', fontSize: '12px', fontFamily: 'Inter, sans-serif' },
  deployError: {
    marginTop: '8px', padding: '8px 12px', background: 'rgba(239, 68, 68, 0.1)',
    borderRadius: '6px', color: '#f87171', fontSize: '13px', fontFamily: 'Inter, sans-serif'
  },
  deployActions: { display: 'flex', gap: '8px', alignItems: 'center' },
  logButton: {
    background: 'rgba(102, 126, 234, 0.15)', border: '1px solid rgba(102, 126, 234, 0.3)',
    borderRadius: '6px', padding: '6px 14px', color: '#667eea', fontSize: '13px',
    cursor: 'pointer', fontFamily: 'Inter, sans-serif'
  },
  logButtonActive: {
    background: 'rgba(102, 126, 234, 0.3)', border: '1px solid rgba(102, 126, 234, 0.5)',
    borderRadius: '6px', padding: '6px 14px', color: '#667eea', fontSize: '13px',
    cursor: 'pointer', fontFamily: 'Inter, sans-serif'
  },
  refreshSmallButton: {
    background: 'transparent', border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '6px', padding: '6px 10px', color: '#888', fontSize: '14px',
    cursor: 'pointer', fontFamily: 'Inter, sans-serif'
  },
  logViewer: {
    background: '#0d1117', borderTop: '1px solid rgba(255, 255, 255, 0.05)',
    padding: '16px 24px'
  },
  logHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' },
  logTitle: { color: '#888', fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px', fontFamily: 'Inter, sans-serif' },
  logRefreshButton: {
    background: 'transparent', border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '4px', padding: '4px 10px', color: '#888', fontSize: '12px',
    cursor: 'pointer', fontFamily: 'Inter, sans-serif'
  },
  logLoading: { color: '#888', fontSize: '14px', padding: '20px', fontFamily: 'Inter, sans-serif' },
  logEmpty: { color: '#666', fontSize: '14px', padding: '20px', fontFamily: 'Inter, sans-serif' },
  logContent: {
    maxHeight: '300px', overflowY: 'auto', fontFamily: 'monospace', fontSize: '13px',
    lineHeight: '1.6'
  },
  logLine: { display: 'flex', gap: '12px', padding: '2px 0' },
  lineNumber: { color: '#444', minWidth: '30px', textAlign: 'right', userSelect: 'none' },
  lineText: { whiteSpace: 'pre-wrap', wordBreak: 'break-all' }
};

export default Deployments;
