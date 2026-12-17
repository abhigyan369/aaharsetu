import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { listingsApi } from '../services/api';
import {
  escapeHtml,
  formatQuantity,
  getCategoryMeta,
} from '../utils/listingDisplay';
import './DonationMapView.css';

// Custom markers matching the AaharSetu palette (forest-green listings, deep receiver pin)
const donorIcon = new L.divIcon({
  className: 'map-pin-marker',
  html: '<span class="map-pin"></span>',
  iconSize: [34, 34],
  iconAnchor: [17, 41],
  popupAnchor: [0, -40],
});

const receiverIcon = new L.divIcon({
  className: 'map-pin-marker',
  html: '<span class="map-pin map-pin--ink"></span>',
  iconSize: [34, 34],
  iconAnchor: [17, 41],
  popupAnchor: [0, -40],
});

export const DonationMapView = ({
  listings = [],
  receiverLat,
  receiverLng,
  receiverAddress,
  height = '480px',
}) => {
  const mapContainerRef = useRef(null);
  const leafletMapRef = useRef(null);
  const markersGroupRef = useRef(null);

  // The list endpoint returns lightweight summaries without coordinates, so
  // hydrate lat/lon from each listing's detail endpoint before plotting pins.
  const [coordsById, setCoordsById] = useState({});
  const attemptedIdsRef = useRef(new Set());

  useEffect(() => {
    const missing = listings.filter(
      (item) =>
        item.id != null &&
        (item.latitude == null || item.longitude == null) &&
        !attemptedIdsRef.current.has(item.id)
    );
    if (missing.length === 0) return undefined;

    let cancelled = false;
    missing.forEach((item) => attemptedIdsRef.current.add(item.id));

    Promise.all(
      missing.map(async (item) => {
        try {
          const detail = await listingsApi.getById(item.id);
          if (detail?.latitude != null && detail?.longitude != null) {
            return { id: item.id, latitude: detail.latitude, longitude: detail.longitude };
          }
        } catch {
          /* leave unplotted if the detail request fails */
        }
        return null;
      })
    ).then((results) => {
      if (cancelled) return;
      const resolved = results.filter(Boolean);
      if (resolved.length === 0) return;
      setCoordsById((prev) => {
        const next = { ...prev };
        resolved.forEach((entry) => {
          next[entry.id] = { latitude: entry.latitude, longitude: entry.longitude };
        });
        return next;
      });
    });

    return () => {
      cancelled = true;
    };
  }, [listings]);

  const mapListings = useMemo(
    () =>
      listings.map((item) => {
        const cached = coordsById[item.id];
        if (!cached) return item;
        return {
          ...item,
          latitude: item.latitude ?? cached.latitude,
          longitude: item.longitude ?? cached.longitude,
        };
      }),
    [listings, coordsById]
  );

  useEffect(
    () => () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
        markersGroupRef.current = null;
      }
    },
    []
  );

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Center map on receiver position if present, or first listing, or central India
    let centerLat = parseFloat(receiverLat);
    let centerLng = parseFloat(receiverLng);

    if (isNaN(centerLat) || isNaN(centerLng)) {
      const validListing = mapListings.find((item) => item.latitude && item.longitude);
      if (validListing) {
        centerLat = parseFloat(validListing.latitude);
        centerLng = parseFloat(validListing.longitude);
      } else {
        centerLat = 28.6139;
        centerLng = 77.209;
      }
    }

    if (!leafletMapRef.current) {
      const map = L.map(mapContainerRef.current).setView([centerLat, centerLng], 12);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);

      markersGroupRef.current = L.featureGroup().addTo(map);
      leafletMapRef.current = map;
    } else {
      leafletMapRef.current.setView([centerLat, centerLng], 12);
    }

    // Clear previous markers
    if (markersGroupRef.current) {
      markersGroupRef.current.clearLayers();
    }

    const bounds = L.latLngBounds([]);

    // Add receiver location marker if available
    if (!isNaN(parseFloat(receiverLat)) && !isNaN(parseFloat(receiverLng))) {
      const rLat = parseFloat(receiverLat);
      const rLng = parseFloat(receiverLng);
      const receiverMarker = L.marker([rLat, rLng], { icon: receiverIcon });
      const resolvedAddress =
        receiverAddress || `${rLat.toFixed(4)}, ${rLng.toFixed(4)}`;
      receiverMarker.bindPopup(`
        <div class="map-popup">
          <span class="map-popup__eyebrow">Search centre</span>
          <h4 class="map-popup__title">Your location (receiver)</h4>
          <div class="map-popup__address">${escapeHtml(resolvedAddress)}</div>
        </div>
      `);
      markersGroupRef.current.addLayer(receiverMarker);
      bounds.extend([rLat, rLng]);
    }

    // Add donor listing markers
    mapListings.forEach((item) => {
      if (item.latitude != null && item.longitude != null) {
        const itemLat = parseFloat(item.latitude);
        const itemLng = parseFloat(item.longitude);
        const marker = L.marker([itemLat, itemLng], { icon: donorIcon });
        const category = getCategoryMeta(item.food_type);

        const distanceText =
          item.distance_km !== undefined && item.distance_km !== null
            ? `<div class="map-popup__chip">${escapeHtml(String(item.distance_km))} km away</div>`
            : '';

        const popupContent = `
          <div class="map-popup">
            <span class="map-popup__eyebrow">${escapeHtml(category.label)}</span>
            <h4 class="map-popup__title">${escapeHtml(item.title)}</h4>
            ${distanceText}
            <div class="map-popup__meta">
              <strong>Quantity:</strong> ${escapeHtml(
                formatQuantity(item.quantity, item.quantity_unit) || '—'
              )}
            </div>
            ${
              item.address
                ? `<div class="map-popup__address">${escapeHtml(item.address)}</div>`
                : ''
            }
            <a href="/listing/${encodeURIComponent(item.id)}" class="map-popup__link">
              View details & claim
            </a>
          </div>
        `;

        marker.bindPopup(popupContent);
        markersGroupRef.current.addLayer(marker);
        bounds.extend([itemLat, itemLng]);
      }
    });

    // Fit bounds if markers exist
    if (markersGroupRef.current && markersGroupRef.current.getLayers().length > 0) {
      leafletMapRef.current.fitBounds(markersGroupRef.current.getBounds(), {
        padding: [40, 40],
        maxZoom: 14,
      });
    }
  }, [mapListings, receiverLat, receiverLng, receiverAddress]);

  return (
    <div className="map-shell">
      <div className="map-shell__bar">
        <div className="map-shell__legend">
          <span>
            <i className="map-dot map-dot--primary" aria-hidden="true" /> Food listings (
            {listings.length})
          </span>
          <span>
            <i className="map-dot map-dot--ink" aria-hidden="true" /> Your location
          </span>
        </div>
        <span className="map-shell__source">OpenStreetMap</span>
      </div>
      <div
        ref={mapContainerRef}
        className="map-shell__canvas"
        style={{ height }}
        aria-label="Map of nearby surplus food listings"
      />
    </div>
  );
};
