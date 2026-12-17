import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Clock,
  Package,
  CalendarDays,
  ShieldCheck,
  UserCheck,
  UserPlus,
  MessageSquare,
  AlertCircle,
  Heart,
  ExternalLink,
  Leaf,
  Info,
  CheckCircle2,
} from 'lucide-react';
import { listingsApi, connectionsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSavedListings } from '../context/SavedListingsContext';
import { SmartImage } from '../components/SmartImage';
import {
  deriveListingImage,
  fallbackAvatar,
  formatDate,
  formatDateTime,
  formatQuantity,
  formatStatus,
  getCategoryMeta,
  getExpiryInfo,
} from '../utils/listingDisplay';
import './ListingDetailPage.css';

export const ListingDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isSaved, toggleSaved } = useSavedListings();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState({ type: '', text: '' });
  const [actionLoading, setActionLoading] = useState(false);

  // Connection state for receivers viewing donor's listing
  const [connStatus, setConnStatus] = useState({ status: 'none', connection_id: null });
  const [connLoading, setConnLoading] = useState(false);

  const fetchConnectionStatus = async (donorId) => {
    try {
      const res = await connectionsApi.getStatus(donorId);
      setConnStatus(res);
    } catch (e) {
      console.error('Failed to fetch connection status:', e);
    }
  };

  const fetchListing = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await listingsApi.getById(id);
      setListing(data);

      const donorId = data.donor_id || data.donor?.id;
      if (user && donorId && user.id !== donorId) {
        fetchConnectionStatus(donorId);
      }
    } catch (err) {
      setError(err.message || 'Listing not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListing();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, user?.id]);

  const handleSendConnectionRequest = async () => {
    const donorId = listing.donor_id || listing.donor?.id;
    if (!donorId) return;

    try {
      setConnLoading(true);
      setActionMsg({ type: '', text: '' });
      await connectionsApi.sendRequest(donorId);
      setActionMsg({ type: 'success', text: 'Connection request sent to donor!' });
      await fetchConnectionStatus(donorId);
    } catch (err) {
      setActionMsg({ type: 'error', text: err.message || 'Failed to send connection request.' });
    } finally {
      setConnLoading(false);
    }
  };

  const handleAcceptConnection = async () => {
    if (!connStatus.connection_id) return;
    try {
      setConnLoading(true);
      await connectionsApi.acceptRequest(connStatus.connection_id);
      setActionMsg({
        type: 'success',
        text: 'Connection accepted! You can now claim food from this donor.',
      });
      const donorId = listing.donor_id || listing.donor?.id;
      await fetchConnectionStatus(donorId);
    } catch (err) {
      setActionMsg({ type: 'error', text: err.message || 'Failed to accept connection.' });
    } finally {
      setConnLoading(false);
    }
  };

  const handleClaim = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      setActionLoading(true);
      setActionMsg({ type: '', text: '' });
      await listingsApi.claim(id);
      setActionMsg({
        type: 'success',
        text: 'Listing successfully claimed! Please coordinate pickup with the donor.',
      });
      fetchListing();
    } catch (err) {
      setActionMsg({ type: 'error', text: err.message || 'Failed to claim listing.' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleComplete = async () => {
    try {
      setActionLoading(true);
      setActionMsg({ type: '', text: '' });
      await listingsApi.complete(id);
      setActionMsg({ type: 'success', text: 'Listing marked as completed/picked up.' });
      fetchListing();
    } catch (err) {
      setActionMsg({ type: 'error', text: err.message || 'Failed to complete listing.' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenPrivateChat = () => {
    const donorId = listing.donor_id || listing.donor?.id;
    const receiverId = user.id;
    const channelId = `private_${donorId}_${receiverId}`;
    const chatTrigger = document.querySelector('.chat-trigger-btn');
    if (chatTrigger) {
      chatTrigger.click();
      window.dispatchEvent(
        new CustomEvent('open_private_chat', {
          detail: { channelId, peerName: listing.donor?.name || 'Donor' },
        })
      );
    }
  };

  if (loading) {
    return (
      <div className="container page-section">
        <div className="loading-block" role="status" aria-live="polite">
          <span className="spinner" aria-hidden="true" />
          <span>Loading food listing details…</span>
        </div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="container container--narrow page-section">
        <div className="empty-state">
          <span className="empty-state__icon" aria-hidden="true">
            <AlertCircle size={24} />
          </span>
          <h3>Listing unavailable</h3>
          <p>{error || 'Listing not found.'}</p>
          <Link to="/browse" className="btn btn-primary btn-pill">
            <ArrowLeft size={16} /> Back to browse
          </Link>
        </div>
      </div>
    );
  }

  const isOwner = user && (user.id === listing.donor_id || user.id === listing.donor?.id);
  const isReceiver = user && user.role === 'receiver';
  const isAvailable = listing.status === 'available';
  const status = listing.status || 'available';
  const saved = isSaved(listing.id);

  const category = getCategoryMeta(listing.food_type);
  const CategoryIcon = category.icon;
  const fallbackImage = category.images[(Math.abs(Number(listing.id) || 0) + 1) % category.images.length];
  const expiry = getExpiryInfo(listing.expiry_time);
  const donor = listing.donor;
  const donorName = donor?.name || 'Community donor';
  const canShowConnectionBox = isReceiver && !isOwner && isAvailable;
  const claimLocked = isReceiver && connStatus.status !== 'accepted';

  const connectionCopy = {
    accepted: {
      title: 'Connected with the donor',
      text: 'You are connected with this donor. You can claim this food and chat directly to arrange pickup.',
      tone: 'success',
    },
    pending_sent: {
      title: 'Connection request sent',
      text: 'Waiting for the donor to accept your connection request before you can claim.',
      tone: 'pending',
    },
    pending_received: {
      title: 'The donor sent you a request',
      text: 'Accept the connection to unlock claiming this listing and private chat.',
      tone: 'pending',
    },
    none: {
      title: 'Connect before claiming',
      text: 'AaharSetu asks receivers to connect with the donor first so pickups stay safe and reliable.',
      tone: 'info',
    },
  }[connStatus.status] || {
    title: 'Connect before claiming',
    text: 'Connect with the donor before claiming this food listing.',
    tone: 'info',
  };

  const osmUrl =
    listing.latitude && listing.longitude
      ? `https://www.openstreetmap.org/?mlat=${listing.latitude}&mlon=${listing.longitude}#map=16/${listing.latitude}/${listing.longitude}`
      : null;

  return (
    <div className="container page-section listing-detail">
      <div className="listing-detail__topbar">
        <Link to="/browse" className="listing-detail__back">
          <ArrowLeft size={16} /> Back to all listings
        </Link>
        <button
          type="button"
          className={`listing-detail__save ${saved ? 'is-saved' : ''}`}
          onClick={() => toggleSaved(listing.id)}
          aria-pressed={saved}
        >
          <Heart size={16} fill={saved ? 'currentColor' : 'none'} />
          {saved ? 'Saved' : 'Save'}
        </button>
      </div>

      {/* Hero photo */}
      <div className="listing-detail__hero">
        <SmartImage
          src={deriveListingImage(listing)}
          fallbackSrc={fallbackImage}
          alt={listing.title}
          className="listing-detail__hero-image"
        />
        <div className="listing-detail__hero-badges">
          <span className={`badge badge-floating badge-${status}`}>
            {isAvailable ? 'Available now' : formatStatus(status)}
          </span>
          <span className="badge badge-floating listing-detail__category-badge">
            <CategoryIcon size={13} /> {category.label}
          </span>
        </div>
      </div>

      {/* Title block */}
      <header className="listing-detail__header">
        <div>
          <p className="eyebrow">Free community listing · #{listing.id}</p>
          <h1 className="listing-detail__title">{listing.title}</h1>
          <p className="listing-detail__subtitle">
            {category.label} · {formatQuantity(listing.quantity, listing.quantity_unit)} · Shared{' '}
            {formatDate(listing.created_at)}
          </p>
        </div>
      </header>

      {actionMsg.text && (
        <div className={`alert alert-${actionMsg.type}`} role="status">
          {actionMsg.type === 'success' ? (
            <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          ) : (
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          )}
          <span>{actionMsg.text}</span>
        </div>
      )}

      <div className="listing-detail__layout">
        {/* Main column */}
        <div className="listing-detail__main">
          <section className="detail-section">
            <div className="detail-section__head">
              <div>
                <h2>About this food</h2>
                <p className="detail-section__meta">
                  Shared by {donorName}
                  {listing.donor?.email ? ` · ${listing.donor.email}` : ''}
                </p>
              </div>
              <span className="detail-section__icon" aria-hidden="true">
                <CategoryIcon size={20} />
              </span>
            </div>
            <p className="detail-description">
              {listing.description || 'No additional description provided by the donor.'}
            </p>
          </section>

          <hr className="divider" />

          <section className="detail-section">
            <h2>Pickup & freshness</h2>
            <div className="detail-facts">
              <div className="detail-fact">
                <span className="detail-fact__icon" aria-hidden="true">
                  <Package size={18} />
                </span>
                <div>
                  <span className="detail-fact__label">Quantity</span>
                  <span className="detail-fact__value">
                    {formatQuantity(listing.quantity, listing.quantity_unit) || 'Not specified'}
                  </span>
                </div>
              </div>

              <div className="detail-fact">
                <span className="detail-fact__icon" aria-hidden="true">
                  <Clock size={18} />
                </span>
                <div>
                  <span className="detail-fact__label">Best before</span>
                  <span className={`detail-fact__value detail-fact__value--${expiry.tone}`}>
                    {listing.expiry_time ? formatDateTime(listing.expiry_time) : 'Not specified'}
                  </span>
                </div>
              </div>

              <div className="detail-fact">
                <span className="detail-fact__icon" aria-hidden="true">
                  <CalendarDays size={18} />
                </span>
                <div>
                  <span className="detail-fact__label">Posted on</span>
                  <span className="detail-fact__value">{formatDate(listing.created_at)}</span>
                </div>
              </div>

              <div className="detail-fact">
                <span className="detail-fact__icon" aria-hidden="true">
                  <MapPin size={18} />
                </span>
                <div>
                  <span className="detail-fact__label">Pickup address</span>
                  <span className="detail-fact__value detail-fact__value--wrap">
                    {listing.address || 'Pickup address provided upon claim'}
                  </span>
                </div>
              </div>
            </div>

            {listing.latitude && listing.longitude && (
              <div className="detail-coords">
                <div>
                  <span className="detail-fact__label">OpenStreetMap coordinates</span>
                  <span className="detail-coords__value">
                    Lat {Number(listing.latitude).toFixed(4)}, Lon {Number(listing.longitude).toFixed(4)}
                  </span>
                </div>
                {osmUrl && (
                  <a href={osmUrl} target="_blank" rel="noopener noreferrer" className="link-inline">
                    View on map <ExternalLink size={13} style={{ verticalAlign: '-2px' }} />
                  </a>
                )}
              </div>
            )}
          </section>

          <hr className="divider" />

          <section className="detail-section">
            <h2>Shared by</h2>
            <div className="detail-host">
              <span className="detail-host__avatar" aria-hidden="true">
                {fallbackAvatar(donorName)}
              </span>
              <div className="detail-host__copy">
                <strong>{donorName}</strong>
                <span>
                  {donor?.role ? `${donor.role} on AaharSetu` : 'Verified community donor'}
                  {donor?.address ? ` · ${donor.address}` : ''}
                </span>
              </div>
              {donor?.email && (
                <a href={`mailto:${donor.email}`} className="btn btn-outline btn-pill btn-sm">
                  Contact
                </a>
              )}
            </div>
          </section>

          <hr className="divider" />

          <section className="detail-safety">
            <span className="detail-safety__icon" aria-hidden="true">
              <ShieldCheck size={20} />
            </span>
            <div>
              <h3>Freshness & safety</h3>
              <p>
                Listings automatically expire and disappear once their best-before window passes.
                Inspect packaging, smell and temperature at pickup, and coordinate directly with the
                donor in chat if anything is unclear.
              </p>
            </div>
          </section>
        </div>

        {/* Sticky claim card */}
        <aside className="listing-detail__aside">
          <div className="claim-card card card--elevated">
            <div className="claim-card__price-row">
              <div>
                <span className="claim-card__price">Free</span>
                <span className="claim-card__price-note">No fees, ever</span>
              </div>
              <span className={`badge badge-soft badge-${status}`}>
                {isAvailable ? 'Available now' : formatStatus(status)}
              </span>
            </div>

            <div className="claim-card__facts">
              <div className="claim-card__fact">
                <Package size={16} aria-hidden="true" />
                <div>
                  <span>Quantity</span>
                  <strong>{formatQuantity(listing.quantity, listing.quantity_unit) || '—'}</strong>
                </div>
              </div>
              <div className="claim-card__fact">
                <Clock size={16} aria-hidden="true" />
                <div>
                  <span>Best before</span>
                  <strong className={expiry.tone === 'danger' ? 'is-danger' : ''}>
                    {expiry.label}
                  </strong>
                </div>
              </div>
              <div className="claim-card__fact">
                <Leaf size={16} aria-hidden="true" />
                <div>
                  <span>Category</span>
                  <strong>{category.label}</strong>
                </div>
              </div>
            </div>

            {/* Connection requirement for receivers */}
            {canShowConnectionBox && (
              <div className={`claim-connection claim-connection--${connectionCopy.tone}`}>
                <div className="claim-connection__head">
                  {connStatus.status === 'accepted' ? (
                    <UserCheck size={18} aria-hidden="true" />
                  ) : (
                    <Info size={18} aria-hidden="true" />
                  )}
                  <strong>{connectionCopy.title}</strong>
                </div>
                <p>{connectionCopy.text}</p>

                {connStatus.status === 'none' && (
                  <button
                    type="button"
                    onClick={handleSendConnectionRequest}
                    disabled={connLoading}
                    className="btn btn-secondary btn-pill btn-sm btn-block"
                  >
                    <UserPlus size={15} /> {connLoading ? 'Sending…' : 'Connect with donor'}
                  </button>
                )}

                {connStatus.status === 'pending_received' && (
                  <button
                    type="button"
                    onClick={handleAcceptConnection}
                    disabled={connLoading}
                    className="btn btn-primary btn-pill btn-sm btn-block"
                  >
                    {connLoading ? 'Accepting…' : 'Accept request'}
                  </button>
                )}

                {connStatus.status === 'accepted' && (
                  <button
                    type="button"
                    onClick={handleOpenPrivateChat}
                    className="btn btn-secondary btn-pill btn-sm btn-block"
                  >
                    <MessageSquare size={15} /> Private chat
                  </button>
                )}
              </div>
            )}

            {/* Primary actions */}
            <div className="claim-card__actions">
              {isAvailable && !isOwner && (
                <>
                  <button
                    type="button"
                    onClick={handleClaim}
                    className="btn btn-primary btn-lg btn-block"
                    disabled={actionLoading || claimLocked}
                    title={
                      claimLocked ? 'Connect with the donor before claiming this food' : undefined
                    }
                  >
                    {actionLoading
                      ? 'Claiming…'
                      : !user
                      ? 'Log in to claim'
                      : 'Claim surplus food'}
                  </button>
                  {claimLocked && (
                    <p className="claim-card__hint">
                      {connStatus.status === 'pending_sent'
                        ? 'Your connection request is pending donor approval.'
                        : connStatus.status === 'pending_received'
                        ? 'Accept the donor’s connection request above to continue.'
                        : 'Send a connection request above to unlock claiming.'}
                    </p>
                  )}
                </>
              )}

              {(isAvailable || status === 'claimed') && isOwner && (
                <button
                  type="button"
                  onClick={handleComplete}
                  className="btn btn-secondary btn-lg btn-block"
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Updating…' : 'Mark as completed / picked up'}
                </button>
              )}

              {isOwner && (
                <Link to="/donor/dashboard" className="btn btn-outline btn-pill btn-block">
                  Go to donor dashboard
                </Link>
              )}

              {!isOwner && !isAvailable && (
                <div className="claim-card__closed">
                  <strong>This listing is no longer available.</strong>
                  <p>It has been {formatStatus(status).toLowerCase()}. Explore other fresh food nearby.</p>
                  <Link to="/browse" className="btn btn-primary btn-pill btn-block">
                    Browse other listings
                  </Link>
                </div>
              )}

              {!user && isAvailable && (
                <Link to="/signup" className="btn btn-outline btn-pill btn-block">
                  New here? Create an account
                </Link>
              )}
            </div>

            <p className="claim-card__footnote">
              <ShieldCheck size={14} aria-hidden="true" /> Every AaharSetu listing is 100% free. Never
              pay for surplus food.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
