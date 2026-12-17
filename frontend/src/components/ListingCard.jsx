import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Clock } from 'lucide-react';
import { SmartImage } from './SmartImage';
import { useSavedListings } from '../context/SavedListingsContext';
import {
  deriveListingImage,
  formatQuantity,
  formatStatus,
  getCategoryMeta,
  getExpiryInfo,
} from '../utils/listingDisplay';
import './ListingCard.css';

export const ListingCard = ({
  listing,
  onClaim,
  claimDisabled = false,
  showStatusBadge = true,
  showClaimButton = true,
  showExpiry = false,
  footerAction = null,
}) => {
  const { isSaved, toggleSaved } = useSavedListings();
  const category = getCategoryMeta(listing.food_type);
  const saved = isSaved(listing.id);
  const expiry = getExpiryInfo(listing.expiry_time);
  const image = deriveListingImage(listing);
  const fallback = category.images[(Math.abs(Number(listing.id) || 0) + 1) % category.images.length];
  const status = listing.status || 'available';
  const hasDistance = listing.distance_km !== undefined && listing.distance_km !== null;
  const isAvailable = status === 'available';

  return (
    <article className="listing-card">
      <div className="listing-card__media">
        <Link
          to={`/listing/${listing.id}`}
          className="listing-card__media-link"
          aria-label={`View ${listing.title}`}
        >
          <SmartImage
            src={image}
            fallbackSrc={fallback}
            alt={listing.title}
            className="listing-card__image"
          />
        </Link>

        {showStatusBadge && (
          <span className={`badge badge-floating listing-card__badge badge-${status}`}>
            {status === 'available' ? 'Available now' : formatStatus(status)}
          </span>
        )}

        <button
          type="button"
          className={`listing-card__heart ${saved ? 'is-saved' : ''}`}
          onClick={(e) => {
            e.preventDefault();
            toggleSaved(listing.id);
          }}
          aria-label={saved ? `Remove ${listing.title} from saved` : `Save ${listing.title}`}
          aria-pressed={saved}
          title={saved ? 'Saved' : 'Save'}
        >
          <Heart size={18} strokeWidth={2} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="listing-card__body">
        <div className="listing-card__top">
          <Link to={`/listing/${listing.id}`} className="listing-card__title">
            {listing.title}
          </Link>
          <span className="listing-card__price">Free</span>
        </div>

        <p className="listing-card__meta">
          {category.label} · {formatQuantity(listing.quantity, listing.quantity_unit)}
        </p>

        <p className="listing-card__meta listing-card__meta--clamp">
          {listing.address || 'Pickup point shared by the donor'}
        </p>

        <div className="listing-card__foot">
          {hasDistance ? (
            <span className="listing-card__distance">
              <MapPin size={13} /> {listing.distance_km} km away
            </span>
          ) : showExpiry ? (
            <span className={`listing-card__expiry listing-card__expiry--${expiry.tone}`}>
              <Clock size={13} /> {expiry.label}
            </span>
          ) : (
            <span className="listing-card__distance">
              <MapPin size={13} /> Pickup available
            </span>
          )}

          {footerAction}

          {onClaim && isAvailable && showClaimButton && (
            <button
              type="button"
              className="listing-card__claim"
              onClick={() => onClaim(listing)}
              disabled={claimDisabled}
            >
              Claim
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export const ListingCardSkeleton = () => (
  <div className="listing-card listing-card--skeleton" aria-hidden="true">
    <div className="skeleton listing-card__skeleton-media" />
    <div className="listing-card__body">
      <div className="skeleton listing-card__skeleton-line" style={{ width: '70%' }} />
      <div className="skeleton listing-card__skeleton-line" style={{ width: '45%' }} />
      <div className="skeleton listing-card__skeleton-line" style={{ width: '60%' }} />
    </div>
  </div>
);
