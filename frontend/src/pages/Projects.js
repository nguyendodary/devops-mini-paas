/**
 * Projects Page Component
 * Lists projects with CRUD operations and deploy trigger
 */

import React, { useState, useEffect } from 'react';
import { projectAPI, deployAPI } from '../services/api';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deployingId, setDeployingId] = useState(null);
  const [error, setError] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    repositoryUrl: '',
    branch: 'main',
    buildCommand: 'npm run build',
    outputDirectory: 'dist',
    dockerImage: '',
    containerPort: 3000
  });

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const result = await projectAPI.getAll();
      setProjects(result.data.projects || []);
    } catch (err) {
      setError('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingProject(null);
    setFormData({
      name: '', description: '', repositoryUrl: '', branch: 'main',
      buildCommand: 'npm run build', outputDirectory: 'dist',
      dockerImage: '', containerPort: 3000
    });
    setShowModal(true);
  };

  const handleEdit = (project) => {
    setEditingProject(project);
    setFormData({
      name: project.name,
      description: project.description,
      repositoryUrl: project.repositoryUrl,
      branch: project.branch,
      buildCommand: project.buildCommand,
      outputDirectory: project.outputDirectory,
      dockerImage: project.dockerImage,
      containerPort: project.containerPort
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    try {
      await projectAPI.delete(id);
      setProjects(projects.filter(p => p.id !== id));
    } catch (err) {
      setError('Failed to delete project');
    }
  };

  const handleDeploy = async (projectId) => {
    setDeployingId(projectId);
    setError('');
    try {
      const result = await deployAPI.trigger(projectId, {
        branch: 'main',
        environment: 'production'
      });
      alert(`Deployment triggered! ID: ${result.data.deployment.id}`);
    } catch (err) {
      setError('Failed to trigger deployment');
    } finally {
      setDeployingId(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (editingProject) {
        const result = await projectAPI.update(editingProject.id, formData);
        setProjects(projects.map(p => p.id === editingProject.id ? result.data.project : p));
      } else {
        const result = await projectAPI.create(formData);
        setProjects([result.data.project, ...projects]);
      }
      setShowModal(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save project');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  if (loading) {
    return <div style={styles.loading}>Loading projects...</div>;
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Projects</h1>
          <p style={styles.subtitle}>{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={handleCreate} style={styles.createButton}>
          + New Project
        </button>
      </div>

      {/* Error banner */}
      {error && <div style={styles.errorBanner}>{error}</div>}

      {/* Projects grid */}
      {projects.length === 0 ? (
        <div style={styles.emptyState}>
          <p style={styles.emptyIcon}>📦</p>
          <p style={styles.emptyText}>No projects yet</p>
          <p style={styles.emptySubtext}>Create your first project to get started</p>
          <button onClick={handleCreate} style={styles.createButton}>+ New Project</button>
        </div>
      ) : (
        <div style={styles.grid}>
          {projects.map(project => (
            <div key={project.id} style={styles.card}>
              <div style={styles.cardHeader}>
                <h3 style={styles.cardTitle}>{project.name}</h3>
                <span style={{
                  ...styles.statusDot,
                  background: project.status === 'active' ? '#10b981' : '#6b7280'
                }} />
              </div>
              <p style={styles.cardDescription}>{project.description || 'No description'}</p>
              <div style={styles.cardMeta}>
                <span style={styles.metaItem}>
                  <span style={styles.metaLabel}>Branch:</span> {project.branch}
                </span>
                <span style={styles.metaItem}>
                  <span style={styles.metaLabel}>Port:</span> {project.containerPort}
                </span>
              </div>
              {project.repositoryUrl && (
                <div style={styles.cardMeta}>
                  <span style={styles.metaItem}>
                    <span style={styles.metaLabel}>Repo:</span>{' '}
                    <span style={styles.truncate}>{project.repositoryUrl.replace('https://github.com/', '')}</span>
                  </span>
                </div>
              )}
              <div style={styles.cardActions}>
                <button
                  onClick={() => handleDeploy(project.id)}
                  style={deployingId === project.id ? styles.deployButtonDisabled : styles.deployButton}
                  disabled={deployingId === project.id}
                >
                  {deployingId === project.id ? '⏳ Deploying...' : '🚀 Deploy'}
                </button>
                <div style={styles.actionButtons}>
                  <button onClick={() => handleEdit(project)} style={styles.editButton}>Edit</button>
                  <button onClick={() => handleDelete(project.id)} style={styles.deleteButton}>Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div style={styles.overlay} onClick={() => setShowModal(false)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <h2 style={styles.modalTitle}>
              {editingProject ? 'Edit Project' : 'New Project'}
            </h2>
            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Project Name *</label>
                <input name="name" value={formData.name} onChange={handleChange}
                  style={styles.formInput} required placeholder="My Awesome App" />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Description</label>
                <textarea name="description" value={formData.description} onChange={handleChange}
                  style={{ ...styles.formInput, minHeight: '80px' }} placeholder="Project description..." />
              </div>
              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Repository URL</label>
                  <input name="repositoryUrl" value={formData.repositoryUrl} onChange={handleChange}
                    style={styles.formInput} placeholder="https://github.com/..." />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Branch</label>
                  <input name="branch" value={formData.branch} onChange={handleChange}
                    style={styles.formInput} placeholder="main" />
                </div>
              </div>
              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Build Command</label>
                  <input name="buildCommand" value={formData.buildCommand} onChange={handleChange}
                    style={styles.formInput} placeholder="npm run build" />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Output Directory</label>
                  <input name="outputDirectory" value={formData.outputDirectory} onChange={handleChange}
                    style={styles.formInput} placeholder="dist" />
                </div>
              </div>
              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Docker Image</label>
                  <input name="dockerImage" value={formData.dockerImage} onChange={handleChange}
                    style={styles.formInput} placeholder="myapp:latest" />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Container Port</label>
                  <input name="containerPort" type="number" value={formData.containerPort}
                    onChange={handleChange} style={styles.formInput} />
                </div>
              </div>
              <div style={styles.modalActions}>
                <button type="button" onClick={() => setShowModal(false)} style={styles.cancelButton}>
                  Cancel
                </button>
                <button type="submit" style={styles.submitButton}>
                  {editingProject ? 'Update Project' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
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
  createButton: {
    background: 'linear-gradient(135deg, #667eea, #764ba2)', border: 'none', borderRadius: '8px',
    padding: '10px 20px', color: '#fff', fontSize: '14px', fontWeight: '600', cursor: 'pointer',
    fontFamily: 'Inter, sans-serif'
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
  emptySubtext: { color: '#888', fontSize: '14px', margin: '0 0 24px', fontFamily: 'Inter, sans-serif' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '20px' },
  card: {
    background: '#1a1a2e', borderRadius: '12px', padding: '24px',
    border: '1px solid rgba(255, 255, 255, 0.05)', transition: 'border-color 0.2s'
  },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' },
  cardTitle: { color: '#e0e0e0', fontSize: '18px', fontWeight: '600', margin: 0, fontFamily: 'Inter, sans-serif' },
  statusDot: { width: '10px', height: '10px', borderRadius: '50%', display: 'inline-block' },
  cardDescription: { color: '#888', fontSize: '14px', margin: '0 0 16px', fontFamily: 'Inter, sans-serif', lineHeight: '1.5' },
  cardMeta: { display: 'flex', gap: '16px', marginBottom: '8px' },
  metaItem: { color: '#999', fontSize: '13px', fontFamily: 'Inter, sans-serif' },
  metaLabel: { color: '#666', fontWeight: '500' },
  truncate: { maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'inline-block' },
  cardActions: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', paddingTop: '16px', borderTop: '1px solid rgba(255, 255, 255, 0.05)' },
  deployButton: {
    background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)',
    borderRadius: '8px', padding: '8px 16px', color: '#10b981', fontSize: '14px',
    fontWeight: '600', cursor: 'pointer', fontFamily: 'Inter, sans-serif'
  },
  deployButtonDisabled: {
    background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.15)',
    borderRadius: '8px', padding: '8px 16px', color: '#6b7280', fontSize: '14px',
    cursor: 'not-allowed', fontFamily: 'Inter, sans-serif'
  },
  actionButtons: { display: 'flex', gap: '8px' },
  editButton: {
    background: 'rgba(102, 126, 234, 0.15)', border: '1px solid rgba(102, 126, 234, 0.3)',
    borderRadius: '6px', padding: '6px 12px', color: '#667eea', fontSize: '13px',
    cursor: 'pointer', fontFamily: 'Inter, sans-serif'
  },
  deleteButton: {
    background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)',
    borderRadius: '6px', padding: '6px 12px', color: '#ef4444', fontSize: '13px',
    cursor: 'pointer', fontFamily: 'Inter, sans-serif'
  },
  overlay: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(0, 0, 0, 0.7)', display: 'flex', alignItems: 'center',
    justifyContent: 'center', zIndex: 1000
  },
  modal: {
    background: '#16213e', borderRadius: '16px', padding: '32px', width: '100%',
    maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto',
    border: '1px solid rgba(255, 255, 255, 0.1)'
  },
  modalTitle: { color: '#e0e0e0', fontSize: '22px', fontWeight: '700', margin: '0 0 24px', fontFamily: 'Inter, sans-serif' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 },
  formLabel: { color: '#b0b0b0', fontSize: '13px', fontWeight: '500', fontFamily: 'Inter, sans-serif' },
  formInput: {
    background: '#1a1a2e', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px',
    padding: '10px 14px', color: '#e0e0e0', fontSize: '14px', fontFamily: 'Inter, sans-serif',
    outline: 'none'
  },
  formRow: { display: 'flex', gap: '16px' },
  modalActions: { display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' },
  cancelButton: {
    background: 'transparent', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px',
    padding: '10px 20px', color: '#888', fontSize: '14px', cursor: 'pointer',
    fontFamily: 'Inter, sans-serif'
  },
  submitButton: {
    background: 'linear-gradient(135deg, #667eea, #764ba2)', border: 'none', borderRadius: '8px',
    padding: '10px 20px', color: '#fff', fontSize: '14px', fontWeight: '600', cursor: 'pointer',
    fontFamily: 'Inter, sans-serif'
  }
};

export default Projects;
