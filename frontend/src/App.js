/**
 * App Component - Main application with routing
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import Deployments from './pages/Deployments';
import './App.css';

/**
 * App layout with navbar (shown only when authenticated)
 */
const AppLayout = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div style={appStyles.layout}>
      {isAuthenticated && <Navbar />}
      <main style={appStyles.main}>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />

          {/* Protected routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute><Dashboard /></ProtectedRoute>
          } />
          <Route path="/projects" element={
            <ProtectedRoute><Projects /></ProtectedRoute>
          } />
          <Route path="/deployments" element={
            <ProtectedRoute><Deployments /></ProtectedRoute>
          } />

          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  );
};

/**
 * Root App component with AuthProvider
 */
function App() {
  return (
    <Router>
      <AuthProvider>
        <AppLayout />
      </AuthProvider>
    </Router>
  );
}

const appStyles = {
  layout: {
    minHeight: '100vh',
    background: '#0f0c29'
  },
  main: {
    flex: 1
  }
};

export default App;
