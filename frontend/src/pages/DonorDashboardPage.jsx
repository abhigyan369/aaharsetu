import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  MapPin,
  MapPinned,
  Package,
  Clock,
  CheckCircle2,
  HandHeart,
  ArrowRight,
  UtensilsCrossed,
} from 'lucide-react';
import { listingsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { LocationPickerModal } from '../components/LocationPickerModal';
import { SmartImage } from '../components/SmartImage';
import {
  deriveListingImage,
  formatDate,
  formatQuantity,
  formatStatus,
  getCategoryMeta,
} from '../utils/listingDisplay';
import './DonorDashboardPage.css';

export const DonorDashboardPage = () => {
  const { user, updateProfile } = useAuth();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);

  const fetchDonorListings = async () => {
    try {
      setLoading(true);
      const data = await listingsApi.getAll();
      const items = Array.isArray(data) ? data : data.items || [];
      const myItems = items.filter(
        (item) => item.donor_id === user?.id || item.donor?.id === user?.id
      );
      setListings(myItems);
    } catch (err) {
      setError(err.message || 'Failed to load your listings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonorListings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleMarkComplete = async (id) => {
    try {
      setActionSuccess('');
      setError('');
      await listingsApi.complete(id);
      setActionSuccess(`Listing #${id} marked as completed/picked up!`);
      fetchDonorListings();
    } catch (err) {
      setError(err.message || 'Failed to update listing status.');
    }
  };

  const handleSaveDefaultLocation = async (loc) => {
    try {
      setActionSuccess('');
      setError('');
      await updateProfile({
        latitude: loc.latitude,
        longitude: loc.longitude,
        address: loc.address,
      });
      setActionSuccess('Your default pickup location was updated successfully!');
    } catch (err) {
      setError(err.message || 'Failed to update default location.');
    }
  };

  const activeCount = listings.filter((l) => l.status === 'available').length;
  const claimedCount = listings.filter((l) => l.status === 'claimed').length;
  const completedCount = listings.filter(
    (l) => l.status === 'completed' || l.status === 'picked_up'
  ).length;

  const stats = [
    {
      label: 'Total posted',
      value: listings.length,
      icon: Package,
      tone: 'ink',
    },
    {
      label: 'Active listings',
      value: activeCount,
      icon: Clock,
      tone: 'primary',
    },
    {
      label: 'Claimed · awaiting pickup',
      value: claimedCount,
      icon: UtensilsCrossed,
      tone: 'soft',
    },
    {
      label: 'Completed pickups',
      value: completedCount,
      icon: CheckCircle2,
      tone: 'success',
    },
  ];

  return (
    <div className="container container--wide page-section donor-dashboard">
      <div className="page-header">
        <div>
          <p className="eyebrow">Host dashboard</p>
          <h1 className="page-title">Welcome back{user?.name ? `, ${user.name}` : ''}</h1>
          <p className="page-subtitle">
            Manage your surplus food postings, update your default pickup spot and track every
            completed distribution.
          </p>
        </div>
        <div className="donor-dashboard__header-actions">
          <Link to="/browse" className="btn btn-outline btn-pill">
            Browse food
          </Link>
          <Link to="/listings/new" className="btn btn-primary btn-pill">
            <Plus size={17} /> New listing
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}
      {actionSuccess && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Stats */}
      <div className="stat-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="stat-card card">
              <span className={`stat-card__icon stat-card__icon--${stat.tone}`} aria-hidden="true">
                <Icon size={19} />
              </span>
              <div>
                <span className="stat-card__label">{stat.label}</span>
                <span className="stat-card__value">{stat.value}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Default pickup location */}
      <div className="donor-location-card card">
        <span className="donor-location-card__icon" aria-hidden="true">
          <MapPin size={20} />
        </span>
        <div className="donor-location-card__copy">
          <span className="donor-location-card__label">Default pickup location</span>
          <strong>{user?.address || 'No default address set yet'}</strong>
          {user?.latitude && user?.longitude && (
            <span className="donor-location-card__coords">
              Lat {Number(user.latitude).toFixed(4)}, Lon {Number(user.longitude).toFixed(4)} ·
              OpenStreetMap coordinates
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => setIsLocationModalOpen(true)}
          className="btn btn-outline btn-pill btn-sm"
        >
          <MapPinned size={15} /> Edit on map
        </button>
      </div>

      {/* Listings */}
      <section className="donor-listings card">
        <div className="donor-listings__head">
          <div>
            <h2>Your food listings</h2>
            <p>
              {listings.length} listing{listings.length === 1 ? '' : 's'} shared with the community
            </p>
          </div>
        </div>

        {loading ? (
          <div className="loading-block">
            <span className="spinner" aria-hidden="true" />
            <span>Loading your listings…</span>
          </div>
        ) : listings.length === 0 ? (
          <div className="empty-state donor-empty">
            <span className="empty-state__icon" aria-hidden="true">
              <HandHeart size={24} />
            </span>
            <h3>You haven’t posted any food listings yet</h3>
            <p>
              Have extra trays, loaves or produce? Share them with nearby receivers before they go to
              waste.
            </p>
            <Link to="/listings/new" className="btn btn-primary btn-pill">
              <Plus size={16} /> Create your first listing
            </Link>
          </div>
        ) : (
          <div className="table-container donor-table-wrap">
            <table className="data-table donor-table">
              <thead>
                <tr>
                  <th>Listing</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Status</th>
                  <th>Posted</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {listings.map((item) => {
                  const category = getCategoryMeta(item.food_type);
                  return (
                    <tr key={item.id}>
                      <td>
                        <Link to={`/listing/${item.id}`} className="donor-table__food">
                          <span className="donor-table__thumb">
                            <SmartImage
                              src={deriveListingImage(item)}
                              fallbackSrc={category.images[0]}
                              alt=""
                            />
                          </span>
                          <span className="donor-table__title">
                            <strong>{item.title}</strong>
                            <span>#{item.id}</span>
                          </span>
                        </Link>
                      </td>
                      <td>{category.label}</td>
                      <td>{formatQuantity(item.quantity, item.quantity_unit) || '—'}</td>
                      <td>
                        <span className={`badge badge-soft badge-${item.status}`}>
                          {item.status === 'available' ? 'Available' : formatStatus(item.status)}
                        </span>
                      </td>
                      <td>{formatDate(item.created_at)}</td>
                      <td>
                        <div className="donor-table__actions">
                          <Link
                            to={`/listing/${item.id}`}
                            className="btn btn-ghost btn-sm donor-table__link"
                          >
                            View <ArrowRight size={14} />
                          </Link>
                          {item.status === 'available' || item.status === 'claimed' ? (
                            <button
                              type="button"
                              onClick={() => handleMarkComplete(item.id)}
                              className="btn btn-outline btn-sm"
                            >
                              Mark completed
                            </button>
                          ) : (
                            <span className="donor-table__done">
                              {formatStatus(item.status)}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <LocationPickerModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        onSave={handleSaveDefaultLocation}
        initialLat={user?.latitude || '28.6139'}
        initialLng={user?.longitude || '77.2090'}
        initialAddress={user?.address || ''}
        title="Set default donor pickup location"
      />
    </div>
  );
};
