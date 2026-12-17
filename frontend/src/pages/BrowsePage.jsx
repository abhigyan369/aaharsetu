import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  MapPin,
  LocateFixed,
  MapPinned,
  LayoutGrid,
  Map,
  X,
  UtensilsCrossed,
  ArrowRight,
  Info,
  SlidersHorizontal,
  Leaf,
} from 'lucide-react';
import { listingsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { LocationPickerModal } from '../components/LocationPickerModal';
import { DonationMapView } from '../components/DonationMapView';
import { CategoryStrip } from '../components/CategoryStrip';
import { ListingCard, ListingCardSkeleton } from '../components/ListingCard';
import { getCategoryMeta } from '../utils/listingDisplay';
import './BrowsePage.css';

const RADIUS_VALUES = ['2', '5', '10', '25', '50', 'all'];

const RADIUS_OPTIONS = [
  { value: '2', label: 'Within 2 km' },
  { value: '5', label: 'Within 5 km' },
  { value: '10', label: 'Within 10 km' },
  { value: '25', label: 'Within 25 km' },
  { value: '50', label: 'Within 50 km' },
  { value: 'all', label: 'Any distance' },
];

export const BrowsePage = () => {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [claimStatusMsg, setClaimStatusMsg] = useState({ type: '', text: '' });

  // Location state (initialized from user profile if available, or default central India)
  const [receiverLat, setReceiverLat] = useState(user?.latitude ? String(user.latitude) : '28.6139');
  const [receiverLng, setReceiverLng] = useState(user?.longitude ? String(user.longitude) : '77.2090');
  const [receiverAddress, setReceiverAddress] = useState(user?.address || 'Default Location');
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);

  // Filters (seeded from the landing-page search pill / category strip links)
  const [foodTypeFilter, setFoodTypeFilter] = useState(searchParams.get('food_type') || '');
  const [statusFilter, setStatusFilter] = useState('available');
  const initialRadius = searchParams.get('radius');
  const [radiusFilter, setRadiusFilter] = useState(
    initialRadius && RADIUS_VALUES.includes(initialRadius) ? initialRadius : '10'
  );
  const [searchTerm, setSearchTerm] = useState(searchParams.get('q') || '');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'map'

  // Keep category synced if the URL changes (footer/category links, back/forward)
  useEffect(() => {
    const paramType = searchParams.get('food_type') || '';
    setFoodTypeFilter((prev) => (prev === paramType ? prev : paramType));
  }, [searchParams]);

  // Update receiver state when user profile loads
  useEffect(() => {
    if (user?.latitude && user?.longitude) {
      setReceiverLat(String(user.latitude));
      setReceiverLng(String(user.longitude));
      if (user.address) setReceiverAddress(user.address);
    }
  }, [user]);

  const applyFoodType = (value) => {
    setFoodTypeFilter(value);
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set('food_type', value);
        else next.delete('food_type');
        return next;
      },
      { replace: true }
    );
  };

  const fetchListings = async () => {
    try {
      setLoading(true);
      setError('');
      const params = {};
      if (foodTypeFilter) params.food_type = foodTypeFilter;
      if (statusFilter) params.status = statusFilter;

      // Pass proximity params for Haversine calculation & nearest donor sorting
      if (receiverLat && receiverLng) {
        params.lat = receiverLat;
        params.lon = receiverLng;
        if (radiusFilter !== 'all') {
          params.max_distance_km = radiusFilter;
        }
      }

      const data = await listingsApi.getAll(params);
      const items = Array.isArray(data) ? data : data.items || [];
      setListings(items);
    } catch (err) {
      setError(err.message || 'Failed to fetch listings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [foodTypeFilter, statusFilter, radiusFilter, receiverLat, receiverLng]);

  const handleSaveLocation = async (loc) => {
    if (loc.latitude) setReceiverLat(String(loc.latitude));
    if (loc.longitude) setReceiverLng(String(loc.longitude));
    if (loc.address) setReceiverAddress(loc.address);

    // Persist to DB if user is logged in
    if (user) {
      try {
        await updateProfile({
          latitude: loc.latitude,
          longitude: loc.longitude,
          address: loc.address,
        });
      } catch (err) {
        console.warn('Could not persist user location profile:', err);
      }
    }
  };

  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      setClaimStatusMsg({
        type: 'error',
        text: 'Geolocation is not supported by your browser. Pick your location on the map instead.',
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const latVal = String(pos.coords.latitude);
        const lngVal = String(pos.coords.longitude);
        setReceiverLat(latVal);
        setReceiverLng(lngVal);

        let resolvedAddr = `GPS (${parseFloat(latVal).toFixed(4)}, ${parseFloat(lngVal).toFixed(4)})`;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latVal}&lon=${lngVal}`
          );
          if (res.ok) {
            const data = await res.json();
            if (data?.display_name) resolvedAddr = data.display_name;
          }
        } catch (e) {
          // ignore geocoding failure — coordinates alone still work
        }

        setReceiverAddress(resolvedAddr);

        if (user) {
          try {
            await updateProfile({
              latitude: parseFloat(latVal),
              longitude: parseFloat(lngVal),
              address: resolvedAddr,
            });
          } catch (err) {
            console.warn(err);
          }
        }
      },
      () => {
        setClaimStatusMsg({
          type: 'error',
          text: 'Could not retrieve your current location. Please choose a location on the map instead.',
        });
      }
    );
  };

  const handleClaim = async (listingId) => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (user.role === 'donor') {
      setClaimStatusMsg({
        type: 'error',
        text: 'Only Receiver accounts can claim food listings. Please sign in as a receiver.',
      });
      return;
    }

    try {
      setClaimStatusMsg({ type: '', text: '' });
      await listingsApi.claim(listingId);
      setClaimStatusMsg({
        type: 'success',
        text: `Success! You have claimed listing #${listingId}. Open its details for pickup instructions.`,
      });
      fetchListings();
    } catch (err) {
      setClaimStatusMsg({
        type: 'error',
        text: err.message || 'Failed to claim listing. It may already be claimed.',
      });
    }
  };

  const resetFilters = () => {
    setFoodTypeFilter('');
    setStatusFilter('available');
    setRadiusFilter('10');
    setSearchTerm('');
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilters =
    Boolean(foodTypeFilter) || statusFilter !== 'available' || radiusFilter !== '10' || Boolean(searchTerm);

  const visibleListings = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return listings;
    return listings.filter((item) =>
      [item.title, item.description, item.address, item.food_type, item.donor?.name]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q))
    );
  }, [listings, searchTerm]);

  const activeCategory = foodTypeFilter ? getCategoryMeta(foodTypeFilter) : null;
  const radiusLabel = radiusFilter === 'all' ? 'any distance' : `within ${radiusFilter} km`;
  const latNumber = parseFloat(receiverLat);
  const lngNumber = parseFloat(receiverLng);
  const coordsLabel =
    Number.isFinite(latNumber) && Number.isFinite(lngNumber)
      ? `${latNumber.toFixed(4)}, ${lngNumber.toFixed(4)}`
      : '—';

  return (
    <div className="browse-page">
      {/* Category strip (pill-style category tabs) */}
      <div className="browse-categories">
        <div className="container container--wide">
          <CategoryStrip active={foodTypeFilter} onSelect={applyFoodType} />
        </div>
      </div>

      <div className="container container--wide page-section browse-page__body">
        <div className="browse-head">
          <div className="browse-head__copy">
            <p className="eyebrow">Search results</p>
            <h1 className="page-title">
              {activeCategory ? activeCategory.label : 'Surplus food'} near you
            </h1>
            <p className="page-subtitle">
              {loading
                ? 'Calculating distances and finding fresh listings…'
                : `${visibleListings.length} listing${visibleListings.length === 1 ? '' : 's'} ${
                    statusFilter === 'available' ? 'available now' : statusFilter ? `marked ${statusFilter}` : 'in total'
                  } · ${radiusLabel}`}
            </p>
          </div>

          <div className="view-toggle" role="group" aria-label="Results view">
            <button
              type="button"
              className={`view-toggle__btn ${viewMode === 'grid' ? 'is-active' : ''}`}
              onClick={() => setViewMode('grid')}
              aria-pressed={viewMode === 'grid'}
            >
              <LayoutGrid size={16} /> Grid
            </button>
            <button
              type="button"
              className={`view-toggle__btn ${viewMode === 'map' ? 'is-active' : ''}`}
              onClick={() => setViewMode('map')}
              aria-pressed={viewMode === 'map'}
            >
              <Map size={16} /> Map
            </button>
          </div>
        </div>

        {/* Search center / location bar */}
        <div className="location-bar">
          <span className="location-bar__icon" aria-hidden="true">
            <MapPin size={19} />
          </span>
          <div className="location-bar__copy">
            <span className="location-bar__label">Distance centre</span>
            <span className="location-bar__address">{receiverAddress}</span>
            <span className="location-bar__coords">
              Lat {coordsLabel} · OpenStreetMap Haversine distance
            </span>
          </div>
          <div className="location-bar__actions">
            <button type="button" onClick={handleUseGPS} className="btn btn-outline btn-pill btn-sm">
              <LocateFixed size={15} /> Use my location
            </button>
            <button
              type="button"
              onClick={() => setIsLocationModalOpen(true)}
              className="btn btn-secondary btn-pill btn-sm"
            >
              <MapPinned size={15} /> Pick on map
            </button>
          </div>
        </div>

        {/* Filter bar */}
        <div className="browse-filters" role="search">
          <div className="browse-filters__search">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search listings by dish, donor or street"
              aria-label="Search within results"
            />
            {searchTerm && (
              <button
                type="button"
                className="browse-filters__clear"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="browse-filters__group">
            <label className="filter-field">
              <span>Status</span>
              <select
                id="statusFilter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="available">Available now</option>
                <option value="claimed">Claimed</option>
                <option value="">All listings</option>
              </select>
            </label>

            <label className="filter-field">
              <span>Distance</span>
              <select
                id="radiusFilter"
                value={radiusFilter}
                onChange={(e) => setRadiusFilter(e.target.value)}
              >
                {RADIUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              className="filter-reset"
              onClick={resetFilters}
              disabled={!hasActiveFilters}
            >
              <X size={14} /> Reset
            </button>
          </div>
        </div>

        {claimStatusMsg.text && (
          <div className={`alert alert-${claimStatusMsg.type}`} role="status">
            <Info size={17} aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{claimStatusMsg.text}</span>
          </div>
        )}

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {/* Results */}
        {loading ? (
          <div className="listing-grid" aria-busy="true" aria-label="Loading listings">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
              <ListingCardSkeleton key={n} />
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="empty-state browse-empty">
            <span className="empty-state__icon" aria-hidden="true">
              <UtensilsCrossed size={24} />
            </span>
            <h3>
              No listings found{' '}
              {activeCategory ? `in ${activeCategory.label.toLowerCase()}` : ''} {radiusLabel}.
            </h3>
            <p>
              Try widening your distance radius, switching the category, or moving the search centre
              closer to a donor.
            </p>
            <div className="browse-empty__actions">
              {radiusFilter !== 'all' && (
                <button
                  type="button"
                  className="btn btn-primary btn-pill"
                  onClick={() => setRadiusFilter('all')}
                >
                  Expand to any distance
                </button>
              )}
              <button type="button" className="btn btn-secondary btn-pill" onClick={resetFilters}>
                Clear all filters
              </button>
              {(user?.role === 'donor' || !user) && (
                <Link
                  to={user?.role === 'donor' ? '/listings/new' : '/signup'}
                  className="btn btn-outline btn-pill"
                >
                  <Leaf size={15} /> Share surplus food
                </Link>
              )}
            </div>
          </div>
        ) : visibleListings.length === 0 ? (
          <div className="empty-state browse-empty">
            <span className="empty-state__icon" aria-hidden="true">
              <SlidersHorizontal size={24} />
            </span>
            <h3>No listings match “{searchTerm}”</h3>
            <p>
              We found {listings.length} listing{listings.length === 1 ? '' : 's'} nearby, but none
              matched your search text. Try a shorter keyword or clear the search.
            </p>
            <div className="browse-empty__actions">
              <button
                type="button"
                className="btn btn-primary btn-pill"
                onClick={() => setSearchTerm('')}
              >
                Clear search
              </button>
              <button type="button" className="btn btn-secondary btn-pill" onClick={resetFilters}>
                Reset filters
              </button>
            </div>
          </div>
        ) : viewMode === 'map' ? (
          <DonationMapView
            listings={visibleListings}
            receiverLat={receiverLat}
            receiverLng={receiverLng}
            receiverAddress={receiverAddress}
            height="560px"
          />
        ) : (
          <>
            <div className="browse-grid-head">
              <span>
                Showing <strong>{visibleListings.length}</strong> of {listings.length} nearby
                listing{listings.length === 1 ? '' : 's'}
              </span>
              {user?.role === 'donor' && (
                <Link to="/listings/new" className="browse-inline-cta">
                  Have surplus? List it <ArrowRight size={14} />
                </Link>
              )}
            </div>

            <div className="listing-grid">
              {visibleListings.map((item) => (
                <ListingCard
                  key={item.id}
                  listing={item}
                  showExpiry
                  onClaim={(listing) => handleClaim(listing.id)}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Location Picker Modal */}
      <LocationPickerModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        onSave={handleSaveLocation}
        initialLat={receiverLat}
        initialLng={receiverLng}
        initialAddress={receiverAddress}
        title="Set your search location"
      />
    </div>
  );
};
