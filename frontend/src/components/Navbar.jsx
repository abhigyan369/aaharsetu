import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Sprout,
  Menu,
  X,
  MessageSquare,
  Users,
  Search,
  HandHeart,
  TrendingUp,
  Sparkles,
  LayoutDashboard,
  LogOut,
  CircleHelp,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ConnectionsModal } from './Connections/ConnectionsModal';
import { connectionsApi } from '../services/api';
import { fallbackAvatar } from '../utils/listingDisplay';
import './Navbar.css';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isConnectionsOpen, setIsConnectionsOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const accountRef = useRef(null);

  const closeMenu = () => setIsMobileMenuOpen(false);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsAccountOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (accountRef.current && !accountRef.current.contains(event.target)) {
        setIsAccountOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsAccountOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleLogout = () => {
    setIsMobileMenuOpen(false);
    setIsAccountOpen(false);
    logout();
    navigate('/');
  };

  const fetchPendingConnections = async () => {
    if (!user) return;
    try {
      const conns = await connectionsApi.getConnections();
      const pending = conns.filter(
        (c) => c.status === 'pending' && c.addressee_id === user.id
      );
      setPendingCount(pending.length);
    } catch (e) {
      /* badge is best-effort */
    }
  };

  useEffect(() => {
    if (user) {
      fetchPendingConnections();
      const interval = setInterval(fetchPendingConnections, 15000);
      return () => clearInterval(interval);
    }
    setPendingCount(0);
  }, [user]);

  const openChat = () => {
    closeMenu();
    const chatTrigger = document.querySelector('.chat-trigger-btn');
    if (chatTrigger) chatTrigger.click();
  };

  const handleOpenPrivateChat = (channelId, peerName) => {
    const chatTrigger = document.querySelector('.chat-trigger-btn');
    if (chatTrigger) {
      chatTrigger.click();
      window.dispatchEvent(
        new CustomEvent('open_private_chat', { detail: { channelId, peerName } })
      );
    }
  };

  const pathname = location.pathname;
  const hash = location.hash;

  const isBrowseActive =
    pathname.startsWith('/browse') ||
    pathname.startsWith('/listing/') ||
    (pathname.startsWith('/listings/') && pathname !== '/listings/new');
  const isDonateActive = pathname === '/listings/new' || pathname === '/donor/dashboard';
  const isImpactActive =
    pathname === '/admin/analytics' ||
    pathname === '/admin/dashboard' ||
    (pathname === '/' && hash === '#impact');
  const isHowActive = pathname === '/' && hash === '#how-it-works';

  const tabs = [
    { key: 'browse', to: '/browse', label: 'Browse food', icon: Search, active: isBrowseActive },
  ];

  if (!user || user.role === 'donor') {
    tabs.push({
      key: 'donate',
      to: user ? '/listings/new' : '/signup',
      label: 'Donate food',
      icon: HandHeart,
      isNew: true,
      active: isDonateActive,
    });
  }

  if (user?.role === 'admin') {
    tabs.push({
      key: 'impact',
      to: '/admin/analytics',
      label: 'Community impact',
      icon: TrendingUp,
      active: isImpactActive,
    });
  } else {
    tabs.push({
      key: 'impact',
      to: user?.role === 'receiver' ? '/#how-it-works' : '/#impact',
      label: user?.role === 'receiver' ? 'How it works' : 'Community impact',
      icon: user?.role === 'receiver' ? Sparkles : TrendingUp,
      active: user?.role === 'receiver' ? isHowActive : isImpactActive,
    });
  }

  const dashboardLink =
    user?.role === 'donor'
      ? { to: '/donor/dashboard', label: 'Donor dashboard', icon: HandHeart }
      : user?.role === 'admin'
      ? { to: '/admin/analytics', label: 'Admin dashboard', icon: LayoutDashboard }
      : null;

  return (
    <>
      <header className="site-header">
        <div className="site-header__inner container container--wide">
          {/* Brand */}
          <Link to="/" className="brand" onClick={closeMenu} aria-label="AaharSetu home">
            <span className="brand__mark" aria-hidden="true">
              <Sprout size={20} strokeWidth={2.4} />
            </span>
            <span className="brand__word">AaharSetu</span>
          </Link>

          {/* Center product tabs */}
          <nav className="product-tabs" aria-label="Primary navigation">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <Link
                  key={tab.key}
                  to={tab.to}
                  className={`product-tab ${tab.active ? 'is-active' : ''}`}
                >
                  <span className="product-tab__icon-wrap">
                    <Icon size={26} strokeWidth={1.7} aria-hidden="true" />
                    {tab.isNew && <span className="new-tag">NEW</span>}
                  </span>
                  <span className="product-tab__label">{tab.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right utilities */}
          <div className="header-actions">
            {!user && (
              <Link to="/signup" className="header-host-link">
                List your surplus
              </Link>
            )}

            {user && (
              <>
                <button
                  type="button"
                  className="header-icon-btn"
                  onClick={() => setIsConnectionsOpen(true)}
                  aria-label={`Connections${pendingCount > 0 ? `, ${pendingCount} pending` : ''}`}
                  title="Connections"
                >
                  <Users size={18} />
                  <span className="header-icon-btn__label">Connections</span>
                  {pendingCount > 0 && <span className="pending-dot">{pendingCount}</span>}
                </button>
                <button
                  type="button"
                  className="header-icon-btn"
                  onClick={openChat}
                  aria-label="Open live chat"
                  title="Live chat"
                >
                  <MessageSquare size={18} />
                  <span className="header-icon-btn__label">Messages</span>
                </button>
              </>
            )}

            {!user && (
              <Link to="/login" className="header-login-link">
                Log in
              </Link>
            )}

            {!user && (
              <Link to="/signup" className="btn btn-primary btn-pill header-signup-btn">
                Sign up
              </Link>
            )}

            {user && (
              <div className="account-menu" ref={accountRef}>
                <button
                  type="button"
                  className="account-pill"
                  onClick={() => setIsAccountOpen((open) => !open)}
                  aria-haspopup="menu"
                  aria-expanded={isAccountOpen}
                >
                  <Menu size={18} strokeWidth={2} aria-hidden="true" />
                  <span className="account-pill__avatar" aria-hidden="true">
                    {fallbackAvatar(user.name)}
                  </span>
                </button>

                {isAccountOpen && (
                  <div className="account-dropdown" role="menu">
                    <div className="account-dropdown__head">
                      <div className="account-dropdown__name">{user.name}</div>
                      <div className="account-dropdown__email">{user.email}</div>
                      <span className="account-dropdown__role">{user.role}</span>
                    </div>
                    <div className="account-dropdown__divider" />
                    {dashboardLink && (
                      <Link to={dashboardLink.to} className="account-dropdown__item" role="menuitem">
                        <dashboardLink.icon size={16} />
                        <span>{dashboardLink.label}</span>
                      </Link>
                    )}
                    <Link to="/browse" className="account-dropdown__item" role="menuitem">
                      <Search size={16} />
                      <span>Browse food</span>
                    </Link>
                    <button
                      type="button"
                      className="account-dropdown__item"
                      role="menuitem"
                      onClick={() => {
                        setIsAccountOpen(false);
                        setIsConnectionsOpen(true);
                      }}
                    >
                      <Users size={16} />
                      <span>Connections</span>
                      {pendingCount > 0 && <span className="pending-dot pending-dot--inline">{pendingCount}</span>}
                    </button>
                    <button
                      type="button"
                      className="account-dropdown__item"
                      role="menuitem"
                      onClick={() => {
                        setIsAccountOpen(false);
                        openChat();
                      }}
                    >
                      <MessageSquare size={16} />
                      <span>Live chat</span>
                    </button>
                    <Link to="/#faq" className="account-dropdown__item" role="menuitem">
                      <CircleHelp size={16} />
                      <span>Help & FAQ</span>
                    </Link>
                    <div className="account-dropdown__divider" />
                    <button
                      type="button"
                      className="account-dropdown__item account-dropdown__item--danger"
                      role="menuitem"
                      onClick={handleLogout}
                    >
                      <LogOut size={16} />
                      <span>Log out</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Mobile toggle */}
            <button
              type="button"
              className="mobile-toggle"
              onClick={() => setIsMobileMenuOpen((open) => !open)}
              aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile sheet */}
        {isMobileMenuOpen && (
          <div className="mobile-sheet">
            <div className="mobile-sheet__inner container">
              <nav className="mobile-tabs" aria-label="Mobile navigation">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <Link
                      key={tab.key}
                      to={tab.to}
                      onClick={closeMenu}
                      className={`mobile-tab ${tab.active ? 'is-active' : ''}`}
                    >
                      <Icon size={22} strokeWidth={1.8} />
                      <span>{tab.label}</span>
                      {tab.isNew && <span className="new-tag new-tag--static">NEW</span>}
                    </Link>
                  );
                })}
              </nav>

              <div className="mobile-sheet__divider" />

              {user ? (
                <div className="mobile-account">
                  <div className="mobile-account__identity">
                    <span className="account-pill__avatar">{fallbackAvatar(user.name)}</span>
                    <div>
                      <div className="mobile-account__name">{user.name}</div>
                      <div className="mobile-account__role">Signed in as {user.role}</div>
                    </div>
                  </div>
                  <div className="mobile-account__actions">
                    {dashboardLink && (
                      <Link to={dashboardLink.to} onClick={closeMenu} className="mobile-action">
                        <dashboardLink.icon size={18} />
                        <span>{dashboardLink.label}</span>
                      </Link>
                    )}
                    <button
                      type="button"
                      className="mobile-action"
                      onClick={() => {
                        closeMenu();
                        setIsConnectionsOpen(true);
                      }}
                    >
                      <Users size={18} />
                      <span>Connections</span>
                      {pendingCount > 0 && <span className="pending-dot pending-dot--inline">{pendingCount}</span>}
                    </button>
                    <button type="button" className="mobile-action" onClick={openChat}>
                      <MessageSquare size={18} />
                      <span>Live chat</span>
                    </button>
                    <button type="button" className="mobile-action mobile-action--danger" onClick={handleLogout}>
                      <LogOut size={18} />
                      <span>Log out</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mobile-auth">
                  <Link to="/login" onClick={closeMenu} className="btn btn-secondary btn-block">
                    Log in
                  </Link>
                  <Link to="/signup" onClick={closeMenu} className="btn btn-primary btn-block">
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <ConnectionsModal
        isOpen={isConnectionsOpen}
        onClose={() => setIsConnectionsOpen(false)}
        onOpenPrivateChat={handleOpenPrivateChat}
      />
    </>
  );
};
