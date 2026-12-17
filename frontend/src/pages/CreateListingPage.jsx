import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  MapPinned,
  ImagePlus,
  X,
  Clock,
  ShieldCheck,
  Leaf,
  Sparkles,
  Info,
} from 'lucide-react';
import { listingsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { LocationPickerModal } from '../components/LocationPickerModal';
import { CATEGORIES, getCategoryMeta } from '../utils/listingDisplay';
import './CreateListingPage.css';

const toLocalInputValue = (date) => {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
};

export const CreateListingPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [foodType, setFoodType] = useState('cooked');
  const [quantity, setQuantity] = useState('');
  const [quantityUnit, setQuantityUnit] = useState('portions');
  const [address, setAddress] = useState(user?.address || '');
  const [expiryTime, setExpiryTime] = useState('');
  const [latitude, setLatitude] = useState(user?.latitude ? String(user.latitude) : '28.6139');
  const [longitude, setLongitude] = useState(user?.longitude ? String(user.longitude) : '77.2090');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  const [isMapModalOpen, setIsMapModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      if (user.address) setAddress(user.address);
      if (user.latitude) setLatitude(String(user.latitude));
      if (user.longitude) setLongitude(String(user.longitude));
    }
  }, [user]);

  useEffect(() => {
    if (!imageFile) {
      setImagePreview('');
      return undefined;
    }
    const objectUrl = URL.createObjectURL(imageFile);
    setImagePreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleLocationSaved = (loc) => {
    if (loc.latitude) setLatitude(String(loc.latitude));
    if (loc.longitude) setLongitude(String(loc.longitude));
    if (loc.address) setAddress(loc.address);
  };

  const setExpiryInHours = (hours) => {
    const d = new Date(Date.now() + hours * 36e5);
    d.setMinutes(Math.round(d.getMinutes() / 5) * 5, 0, 0);
    setExpiryTime(toLocalInputValue(d));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      let finalLat = latitude;
      let finalLng = longitude;

      // Auto-geocode address if lat/lon are missing or default
      if (address && (finalLat === '28.6139' || finalLat === '37.7749' || !finalLat)) {
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`
          );
          if (res.ok) {
            const data = await res.json();
            if (data && data.length > 0) {
              finalLat = String(data[0].lat);
              finalLng = String(data[0].lon);
            }
          }
        } catch (err) {
          console.warn('Auto-geocode failed:', err);
        }
      }

      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('food_type', foodType);
      formData.append('quantity', quantity);
      formData.append('quantity_unit', quantityUnit);
      formData.append('address', address);
      formData.append('latitude', finalLat);
      formData.append('longitude', finalLng);

      if (expiryTime) {
        formData.append('expiry_time', new Date(expiryTime).toISOString());
      }

      if (imageFile) {
        formData.append('image', imageFile);
      }

      await listingsApi.create(formData);
      navigate('/donor/dashboard');
    } catch (err) {
      setError(err.message || 'Failed to create listing. Please check form fields.');
    } finally {
      setSubmitting(false);
    }
  };

  const category = getCategoryMeta(foodType);
  const CategoryIcon = category.icon;

  return (
    <div className="container page-section create-listing">
      <Link to="/donor/dashboard" className="create-listing__back">
        <ArrowLeft size={16} /> Back to donor dashboard
      </Link>

      <div className="page-header create-listing__header">
        <div>
          <p className="eyebrow">New listing</p>
          <h1 className="page-title">Share surplus food</h1>
          <p className="page-subtitle">
            A few details help nearby receivers find, trust and collect your food before it expires.
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <Info size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="create-listing__layout">
        <div className="create-listing__main">
          {/* Basics */}
          <section className="form-section card">
            <div className="form-section__head">
              <span className="form-section__step">1</span>
              <div>
                <h2>The basics</h2>
                <p>Give receivers a clear name and description of what’s available.</p>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="title">
                Listing title *
              </label>
              <input
                id="title"
                type="text"
                className="form-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="e.g. 15 trays of fresh rice & curry"
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="description">
                Description
              </label>
              <textarea
                id="description"
                className="form-textarea"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Share details such as dietary info (veg/non-veg), packaging, storage and pickup instructions."
              />
              <p className="form-hint">
                Mention allergens, preparation time and whether containers are included.
              </p>
            </div>
          </section>

          {/* Category & quantity */}
          <section className="form-section card">
            <div className="form-section__head">
              <span className="form-section__step">2</span>
              <div>
                <h2>Category & quantity</h2>
                <p>Choose the closest food category so receivers can filter accurately.</p>
              </div>
            </div>

            <div className="category-picker" role="group" aria-label="Food category">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const selected = foodType === cat.value;
                return (
                  <button
                    key={cat.value}
                    type="button"
                    className={`category-option ${selected ? 'is-selected' : ''}`}
                    onClick={() => setFoodType(cat.value)}
                    aria-pressed={selected}
                  >
                    <span className="category-option__icon" aria-hidden="true">
                      <Icon size={20} />
                    </span>
                    <span className="category-option__copy">
                      <strong>{cat.label}</strong>
                      <span>{cat.blurb}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="form-row" style={{ marginTop: 20 }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="quantity">
                  Quantity *
                </label>
                <input
                  id="quantity"
                  type="number"
                  step="any"
                  min="0.1"
                  className="form-input"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  required
                  placeholder="e.g. 20"
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="quantityUnit">
                  Unit *
                </label>
                <input
                  id="quantityUnit"
                  type="text"
                  className="form-input"
                  value={quantityUnit}
                  onChange={(e) => setQuantityUnit(e.target.value)}
                  required
                  placeholder="e.g. portions / kg / boxes"
                />
              </div>
            </div>
          </section>

          {/* Photo */}
          <section className="form-section card">
            <div className="form-section__head">
              <span className="form-section__step">3</span>
              <div>
                <h2>Food photo</h2>
                <p>Optional — listings with a clear photo get claimed faster.</p>
              </div>
            </div>

            {imagePreview ? (
              <div className="photo-preview">
                <img src={imagePreview} alt="Selected food preview" />
                <div className="photo-preview__meta">
                  <div>
                    <strong>{imageFile?.name}</strong>
                    <span>{Math.max(1, Math.round((imageFile?.size || 0) / 1024))} KB</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline btn-pill btn-sm"
                    onClick={handleRemoveImage}
                  >
                    <X size={14} /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <label className="photo-dropzone" htmlFor="image">
                <span className="photo-dropzone__icon" aria-hidden="true">
                  <ImagePlus size={22} />
                </span>
                <strong>Add a photo of the food</strong>
                <span>JPG, PNG or WebP · up to a few MB</span>
                <input
                  ref={fileInputRef}
                  id="image"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                />
              </label>
            )}
          </section>

          {/* Pickup & freshness */}
          <section className="form-section card">
            <div className="form-section__head">
              <span className="form-section__step">4</span>
              <div>
                <h2>Pickup & freshness</h2>
                <p>Tell receivers where and until when the food can be collected.</p>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="expiryTime">
                Best before / expiry time
              </label>
              <input
                id="expiryTime"
                type="datetime-local"
                className="form-input"
                value={expiryTime}
                onChange={(e) => setExpiryTime(e.target.value)}
              />
              <div className="expiry-presets">
                <button type="button" className="chip" onClick={() => setExpiryInHours(4)}>
                  <Clock size={13} /> In 4 hours
                </button>
                <button type="button" className="chip" onClick={() => setExpiryInHours(8)}>
                  <Clock size={13} /> In 8 hours
                </button>
                <button type="button" className="chip" onClick={() => setExpiryInHours(24)}>
                  <Clock size={13} /> In 24 hours
                </button>
              </div>
            </div>

            <div className="pickup-box">
              <div className="pickup-box__head">
                <div>
                  <span className="form-label" style={{ marginBottom: 2 }}>
                    <MapPin size={14} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                    Pickup location & coordinates *
                  </span>
                  <p className="form-hint" style={{ marginTop: 0 }}>
                    Search an address or click directly on the OpenStreetMap to place a pin.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-pill btn-sm"
                  onClick={() => setIsMapModalOpen(true)}
                >
                  <MapPinned size={15} /> Pick on map
                </button>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="address">
                  Full pickup address *
                </label>
                <input
                  id="address"
                  type="text"
                  className="form-input"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                  placeholder="e.g. 123 Main St, Community Centre"
                />
              </div>

              <div className="form-row">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="latitude">
                    Latitude
                  </label>
                  <input
                    id="latitude"
                    type="number"
                    step="any"
                    className="form-input"
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" htmlFor="longitude">
                    Longitude
                  </label>
                  <input
                    id="longitude"
                    type="number"
                    step="any"
                    className="form-input"
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value)}
                  />
                </div>
              </div>
              <p className="form-hint">
                <Info size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                If coordinates are left at the default, we’ll try to auto-locate your typed address with
                OpenStreetMap.
              </p>
            </div>
          </section>

          <div className="create-listing__submit">
            <Link to="/donor/dashboard" className="btn btn-secondary btn-lg">
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
              {submitting ? 'Publishing listing…' : 'Publish listing'}
            </button>
          </div>
        </div>

        {/* Sidebar preview */}
        <aside className="create-listing__aside">
          <div className="preview-card card card--elevated">
            <span className="preview-card__eyebrow">Live preview</span>
            <div className="preview-card__media">
              {imagePreview ? (
                <img src={imagePreview} alt="" />
              ) : (
                <CategoryIcon size={26} />
              )}
            </div>
            <div className="preview-card__body">
              <div className="preview-card__title-row">
                <strong>{title.trim() || 'Your listing title'}</strong>
                <span>Free</span>
              </div>
              <p>
                {category.label}
                {quantity ? ` · ${quantity} ${quantityUnit || ''}`.trim() : ''}
              </p>
              <p className="preview-card__address">
                <MapPin size={13} /> {address.trim() || 'Pickup address will appear here'}
              </p>
            </div>
          </div>

          <div className="tips-card">
            <h3>
              <Sparkles size={16} /> Tips for a quick pickup
            </h3>
            <ul>
              <li>
                <Leaf size={15} />
                <span>Use a realistic best-before time so the listing stays trustworthy.</span>
              </li>
              <li>
                <ShieldCheck size={15} />
                <span>Only share food stored safely and in good condition.</span>
              </li>
              <li>
                <MapPin size={15} />
                <span>Pin the exact entrance so receivers don’t search around.</span>
              </li>
            </ul>
          </div>
        </aside>
      </form>

      <LocationPickerModal
        isOpen={isMapModalOpen}
        onClose={() => setIsMapModalOpen(false)}
        onSave={handleLocationSaved}
        initialLat={latitude}
        initialLng={longitude}
        initialAddress={address}
        title="Select exact pickup location"
      />
    </div>
  );
};
