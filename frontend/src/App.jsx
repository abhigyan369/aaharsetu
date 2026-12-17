import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SavedListingsProvider } from './context/SavedListingsContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProtectedRoute } from './components/ProtectedRoute';

import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { BrowsePage } from './pages/BrowsePage';
import { ListingDetailPage } from './pages/ListingDetailPage';
import { DonorDashboardPage } from './pages/DonorDashboardPage';
import { CreateListingPage } from './pages/CreateListingPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { UnifiedChatWidget } from './components/Chat/UnifiedChatWidget';

/**
 * Restores scroll position on route change and smoothly scrolls to in-page
 * anchors such as /#faq or /#how-it-works.
 */
const ScrollManager = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetId = hash.slice(1);
      const timer = window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
};

export function App() {
  return (
    <Router>
      <AuthProvider>
        <SavedListingsProvider>
          <ScrollManager />
          <div className="app-shell">
            <Navbar />
            <main className="app-main">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                <Route path="/browse" element={<BrowsePage />} />
                {/* Canonical detail route avoids the backend's root-level
                    GET /listings/{id} JSON endpoint when served by FastAPI. */}
                <Route path="/listing/:id" element={<ListingDetailPage />} />
                {/* Alias kept for in-app dev navigation (Vite serves the SPA). */}
                <Route path="/listings/:id" element={<ListingDetailPage />} />

                {/* Donor Protected Routes */}
                <Route
                  path="/donor/dashboard"
                  element={
                    <ProtectedRoute requiredRole="donor">
                      <DonorDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/listings/new"
                  element={
                    <ProtectedRoute requiredRole="donor">
                      <CreateListingPage />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Protected Routes — /admin/analytics is canonical so the
                    FastAPI backend's /admin/dashboard page doesn't intercept reloads. */}
                <Route
                  path="/admin/analytics"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <AdminDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/dashboard"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <AdminDashboardPage />
                    </ProtectedRoute>
                  }
                />
              </Routes>
            </main>
            <Footer />
            <UnifiedChatWidget />
          </div>
        </SavedListingsProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
