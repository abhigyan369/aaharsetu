import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { X, Search, LocateFixed, LoaderCircle, MapPin, Info } from 'lucide-react';
import './LocationPickerModal.css';

// Fix default Leaflet icon assets in Webpack/Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Forest-green location pin matching the AaharSetu palette
const pickerPinIcon = new L.divIcon({
  className: 'map-pin-marker',
  html: '<span class="map-pin"></span>',
  iconSize: [34, 34],
  iconAnchor: [17, 41],
});

export const LocationPickerModal = ({
  isOpen,
  onClose,
  onSave,
  initialLat,
  initialLng,
  initialAddress,
  title = 'Select location on OpenStreetMap',
}) => {
  const mapRef = useRef(null);
  const leafletMap = useRef(null);
  const markerRef = useRef(null);

  // Default to New Delhi/India central if no lat/lng, or user provided coords
  const defaultLat = parseFloat(initialLat) || 28.6139;
  const defaultLng = parseFloat(initialLng) || 77.209;

  const [lat, setLat] = useState(defaultLat);
  const [lng, setLng] = useState(defaultLng);
  const [address, setAddress] = useState(initialAddress || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [geocoding, setGeocoding] = useState(false);
  const [searchError, setSearchError] = useState('');

  useEffect(() => {
    if (initialLat && !isNaN(parseFloat(initialLat))) setLat(parseFloat(initialLat));
    if (initialLng && !isNaN(parseFloat(initialLng))) setLng(parseFloat(initialLng));
    if (initialAddress) setAddress(initialAddress);
  }, [initialLat, initialLng, initialAddress, isOpen]);

  // Close on Escape and lock background scroll while open
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previousOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Reverse geocode lat/lng to human readable address using OpenStreetMap Nominatim
  const reverseGeocode = async (latitude, longitude) => {
    try {
      setGeocoding(true);
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
      );
      if (response.ok) {
        const data = await response.json();
        if (data && data.display_name) {
          setAddress(data.display_name);
        }
      }
    } catch (err) {
      console.warn('Reverse geocode error:', err);
    } finally {
      setGeocoding(false);
    }
  };

  // Initialize Leaflet map on modal open
  useEffect(() => {
    if (!isOpen || !mapRef.current) return undefined;

    const map = L.map(mapRef.current).setView([lat, lng], 14);

    // OpenStreetMap Tile Layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    const marker = L.marker([lat, lng], { draggable: true, icon: pickerPinIcon }).addTo(map);

    marker.on('dragend', async () => {
      const position = marker.getLatLng();
      setLat(position.lat);
      setLng(position.lng);
      await reverseGeocode(position.lat, position.lng);
    });

    map.on('click', async (e) => {
      const { lat: clickLat, lng: clickLng } = e.latlng;
      marker.setLatLng([clickLat, clickLng]);
      setLat(clickLat);
      setLng(clickLng);
      await reverseGeocode(clickLat, clickLng);
    });

    leafletMap.current = map;
    markerRef.current = marker;

    // Trigger map resize invalidation after modal renders
    const resizeTimer = setTimeout(() => {
      map.invalidateSize();
    }, 180);

    return () => {
      clearTimeout(resizeTimer);
      map.remove();
      leafletMap.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Handle manual address search via OpenStreetMap Nominatim
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    try {
      setIsSearching(true);
      setSearchError('');
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`
      );
      if (res.ok) {
        const results = await res.json();
        if (results && results.length > 0) {
          const first = results[0];
          const newLat = parseFloat(first.lat);
          const newLng = parseFloat(first.lon);

          setLat(newLat);
          setLng(newLng);
          setAddress(first.display_name);

          if (leafletMap.current) {
            leafletMap.current.setView([newLat, newLng], 15);
          }
          if (markerRef.current) {
            markerRef.current.setLatLng([newLat, newLng]);
          }
        } else {
          setSearchError('No results found. Try a nearby landmark or click directly on the map.');
        }
      }
    } catch (err) {
      console.error('Location search error:', err);
      setSearchError('Search failed. Check your connection or click directly on the map.');
    } finally {
      setIsSearching(false);
    }
  };

  // Browser Geolocation API
  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setSearchError('Geolocation is not supported by your browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const myLat = position.coords.latitude;
        const myLng = position.coords.longitude;

        setLat(myLat);
        setLng(myLng);
        setSearchError('');

        if (leafletMap.current) {
          leafletMap.current.setView([myLat, myLng], 15);
        }
        if (markerRef.current) {
          markerRef.current.setLatLng([myLat, myLng]);
        }

        await reverseGeocode(myLat, myLng);
      },
      () => {
        setSearchError('Could not retrieve current location. Please pick the location on the map.');
      }
    );
  };

  const handleSave = () => {
    onSave({
      latitude: parseFloat(Number(lat).toFixed(6)),
      longitude: parseFloat(Number(lng).toFixed(6)),
      address: address || `Lat: ${lat.toFixed(4)}, Lon: ${lng.toFixed(4)}`,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="modal-overlay"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="loc-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="location-modal-title"
      >
        <header className="loc-modal__header">
          <div className="loc-modal__title">
            <span className="loc-modal__title-icon" aria-hidden="true">
              <MapPin size={19} />
            </span>
            <div>
              <h2 id="location-modal-title">{title}</h2>
              <p>Search, click or drag the pin on OpenStreetMap</p>
            </div>
          </div>
          <button
            type="button"
            className="loc-modal__close"
            onClick={onClose}
            aria-label="Close location picker"
          >
            <X size={19} />
          </button>
        </header>

        <div className="loc-modal__body">
          {/* Search & actions */}
          <form className="loc-search" onSubmit={handleSearch}>
            <div className="loc-search__input">
              <Search size={16} aria-hidden="true" />
              <input
                type="text"
                placeholder="Search an address, area or landmark…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search address on OpenStreetMap"
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary btn-pill btn-sm"
              disabled={isSearching}
            >
              {isSearching ? 'Searching…' : 'Search'}
            </button>
            <button
              type="button"
              onClick={handleUseMyLocation}
              className="btn btn-outline btn-pill btn-sm"
              title="Use current GPS location"
            >
              <LocateFixed size={14} /> My location
            </button>
          </form>

          {searchError && (
            <p className="loc-search__error" role="alert">
              {searchError}
            </p>
          )}

          {/* Leaflet map canvas */}
          <div className="loc-map-shell">
            <div ref={mapRef} className="loc-map" />
          </div>

          {/* Address & coords */}
          <div className="loc-fields">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="loc-address">
                Selected address{' '}
                {geocoding && (
                  <span className="loc-geocoding">
                    <LoaderCircle size={12} className="is-spinning" /> updating…
                  </span>
                )}
              </label>
              <input
                id="loc-address"
                type="text"
                className="form-input form-input--compact"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. 123 MG Road, Sector 4, Bengaluru"
              />
            </div>

            <div className="form-row">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="loc-lat">
                  Latitude
                </label>
                <input
                  id="loc-lat"
                  type="number"
                  step="any"
                  className="form-input form-input--compact"
                  value={lat}
                  onChange={(e) => setLat(parseFloat(e.target.value) || 0)}
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="loc-lng">
                  Longitude
                </label>
                <input
                  id="loc-lng"
                  type="number"
                  step="any"
                  className="form-input form-input--compact"
                  value={lng}
                  onChange={(e) => setLng(parseFloat(e.target.value) || 0)}
                />
              </div>
            </div>
          </div>
        </div>

        <footer className="loc-modal__footer">
          <span className="loc-modal__hint">
            <Info size={14} aria-hidden="true" /> Click anywhere on the map or drag the marker to
            pinpoint the exact spot.
          </span>
          <div className="loc-modal__actions">
            <button type="button" onClick={onClose} className="btn btn-secondary btn-pill">
              Cancel
            </button>
            <button type="button" onClick={handleSave} className="btn btn-primary btn-pill">
              Confirm & save location
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};
