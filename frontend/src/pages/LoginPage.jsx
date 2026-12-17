import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SmartImage } from '../components/SmartImage';
import { FEATURE_IMAGES } from '../utils/listingDisplay';
import './AuthPages.css';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/browse';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const userProfile = await login(email, password);
      if (userProfile.role === 'donor') {
        navigate('/donor/dashboard', { replace: true });
      } else if (userProfile.role === 'admin') {
        navigate('/admin/analytics', { replace: true });
      } else {
        navigate(from, { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="container">
        <div className="auth-card card card--elevated">
          <aside className="auth-visual" aria-hidden="true">
            <SmartImage
              src={FEATURE_IMAGES.auth}
              fallbackSrc={FEATURE_IMAGES.receiver}
              alt=""
              className="auth-visual__image"
            />
            <div className="auth-visual__scrim" />
            <div className="auth-visual__content">
              <span className="auth-visual__badge">
                <Sparkles size={14} /> AaharSetu
              </span>
              <h2>Good food belongs on plates, not in bins.</h2>
              <p>Sign in to claim surplus food nearby or share your kitchen’s extra trays.</p>
            </div>
          </aside>

          <div className="auth-panel">
            <Link to="/" className="auth-back">
              <ArrowLeft size={15} /> Back to home
            </Link>

            <div className="auth-heading">
              <p className="eyebrow">Welcome back</p>
              <h1>Log in to your account</h1>
              <p>Browse nearby surplus food, manage listings and chat with your community.</p>
            </div>

            {error && (
              <div className="alert alert-error" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label className="form-label" htmlFor="email">
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  className="form-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  placeholder="e.g. donor@example.com"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="password">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  className="form-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg btn-block"
                disabled={submitting}
              >
                {submitting ? 'Signing in…' : 'Log in'}
              </button>
            </form>

            <p className="auth-switch">
              Don’t have an account? <Link to="/signup">Create one</Link>
            </p>

            <Link to="/browse" className="auth-guest-link">
              Just browsing? Explore food nearby
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
