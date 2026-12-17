import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, HandHeart, HandPlatter, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SmartImage } from '../components/SmartImage';
import { FEATURE_IMAGES } from '../utils/listingDisplay';
import './AuthPages.css';

const ROLE_OPTIONS = [
  {
    value: 'receiver',
    label: 'Receiver',
    blurb: 'NGO, shelter, community kitchen or individual collecting food',
    icon: HandPlatter,
  },
  {
    value: 'donor',
    label: 'Donor',
    blurb: 'Restaurant, bakery, grocery store or individual sharing surplus',
    icon: HandHeart,
  },
];

export const SignupPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'receiver',
    phone: '',
  });

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { signup, login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await signup(formData);
      // Automatically log user in after registration
      await login(formData.email, formData.password);
      if (formData.role === 'donor') {
        navigate('/donor/dashboard');
      } else {
        navigate('/browse');
      }
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="container">
        <div className="auth-card auth-card--wide card card--elevated">
          <aside className="auth-visual" aria-hidden="true">
            <SmartImage
              src={FEATURE_IMAGES.community}
              fallbackSrc={FEATURE_IMAGES.receiver}
              alt=""
              className="auth-visual__image"
            />
            <div className="auth-visual__scrim" />
            <div className="auth-visual__content">
              <span className="auth-visual__badge">
                <Sparkles size={14} /> Join AaharSetu
              </span>
              <h2>Share what’s extra. Pick up what’s needed.</h2>
              <p>Create a free account as a donor or receiver in under a minute.</p>
            </div>
          </aside>

          <div className="auth-panel">
            <Link to="/" className="auth-back">
              <ArrowLeft size={15} /> Back to home
            </Link>

            <div className="auth-heading">
              <p className="eyebrow">Get started</p>
              <h1>Create your account</h1>
              <p>Join AaharSetu to donate surplus food or collect it for your community.</p>
            </div>

            {error && (
              <div className="alert alert-error" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label className="form-label" htmlFor="name">
                  Full name / organisation
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  className="form-input"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  autoComplete="name"
                  placeholder="e.g. Green Bakery or John Doe"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="email">
                    Email address
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    className="form-input"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    autoComplete="email"
                    placeholder="name@example.com"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="password">
                    Password
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    className="form-input"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                  />
                </div>
              </div>

              <fieldset className="form-group role-fieldset">
                <legend className="form-label">Account type</legend>
                <div className="role-grid">
                  {ROLE_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    const checked = formData.role === option.value;
                    return (
                      <label
                        key={option.value}
                        className={`role-option ${checked ? 'is-selected' : ''}`}
                      >
                        <input
                          id={option.value === 'receiver' ? 'role' : undefined}
                          type="radio"
                          name="role"
                          value={option.value}
                          checked={checked}
                          onChange={handleChange}
                        />
                        <span className="role-option__icon" aria-hidden="true">
                          <Icon size={19} />
                        </span>
                        <span className="role-option__copy">
                          <strong>{option.label}</strong>
                          <span>{option.blurb}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="form-group">
                <label className="form-label" htmlFor="phone">
                  Phone number <span className="optional">(optional)</span>
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  className="form-input"
                  value={formData.phone}
                  onChange={handleChange}
                  autoComplete="tel"
                  placeholder="+91 98765 43210"
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg btn-block"
                disabled={submitting}
              >
                {submitting ? 'Creating account…' : 'Create account'}
              </button>
            </form>

            <p className="auth-switch">
              Already have an account? <Link to="/login">Log in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
