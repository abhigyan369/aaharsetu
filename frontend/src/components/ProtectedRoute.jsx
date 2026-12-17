/**
 * src/components/ProtectedRoute.jsx — Route Guard Component
 * ==========================================================
 * Restricts access to specific routes based on login state and optional role.
 */

import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Lock, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="container">
        <div className="loading-block" role="status" aria-live="polite">
          <span className="spinner" aria-hidden="true" />
          <span>Checking your account…</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return (
      <div className="container container--narrow page-section">
        <div className="access-denied card card--elevated">
          <span className="empty-state__icon" aria-hidden="true">
            <Lock size={24} />
          </span>
          <p className="eyebrow">Access restricted</p>
          <h1>This area is for {requiredRole} accounts</h1>
          <p>
            You’re signed in as <strong>{user.role}</strong>. Switch to an account with{' '}
            <strong>{requiredRole}</strong> access to continue, or head back to browsing.
          </p>
          <div className="access-denied__actions">
            <Link to="/browse" className="btn btn-primary btn-pill">
              Browse food
            </Link>
            <Link to="/" className="btn btn-secondary btn-pill">
              <ArrowLeft size={16} /> Back home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
};
