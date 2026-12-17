/**
 * Shared display helpers for listings, categories and imagery.
 * Everything here is presentation-only — API contracts live in services/api.js.
 */
import { CookingPot, Salad, Croissant, Package, UtensilsCrossed } from 'lucide-react';

const UNSPLASH = (id, w = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;

export const CATEGORY_META = {
  cooked: {
    value: 'cooked',
    label: 'Cooked food',
    blurb: 'Freshly prepared meals, curries, rice & tiffins',
    icon: CookingPot,
    images: [
      UNSPLASH('photo-1504674900247-0877df9cc836'),
      UNSPLASH('photo-1547592180-85f173990554'),
      UNSPLASH('photo-1512058564366-18510be2db19'),
    ],
  },
  raw: {
    value: 'raw',
    label: 'Fresh produce & raw',
    blurb: 'Fruit, vegetables, grains & uncooked ingredients',
    icon: Salad,
    images: [
      UNSPLASH('photo-1610832958506-aa56368176cf'),
      UNSPLASH('photo-1542838132-92c53300491e'),
      UNSPLASH('photo-1518843875459-f738682238a6'),
    ],
  },
  bakery: {
    value: 'bakery',
    label: 'Bakery',
    blurb: 'Bread, pastries, cakes & freshly baked goods',
    icon: Croissant,
    images: [
      UNSPLASH('photo-1509440159596-0249088772ff'),
      UNSPLASH('photo-1555507036-ab1f4038808a'),
      UNSPLASH('photo-1578985545062-69928b1d9587'),
    ],
  },
  packaged: {
    value: 'packaged',
    label: 'Packaged food',
    blurb: 'Sealed pantry staples, snacks, boxes & cans',
    icon: Package,
    images: [
      UNSPLASH('photo-1573246123716-6b1782bfc499'),
      UNSPLASH('photo-1604719312566-8912e9227c6a'),
      UNSPLASH('photo-1583258292688-d0213dc5a3a8'),
    ],
  },
  other: {
    value: 'other',
    label: 'Other essentials',
    blurb: 'Dairy, beverages and anything else worth sharing',
    icon: UtensilsCrossed,
    images: [
      UNSPLASH('photo-1550583724-b2692b85b150'),
      UNSPLASH('photo-1544145945-f90425340c7e'),
      UNSPLASH('photo-1495474472287-4d71bcdd2085'),
    ],
  },
};

export const CATEGORIES = Object.values(CATEGORY_META);

export const CATEGORY_IMAGE_BY_TYPE = {
  cooked: CATEGORY_META.cooked.images[0],
  raw: CATEGORY_META.raw.images[0],
  bakery: CATEGORY_META.bakery.images[0],
  packaged: CATEGORY_META.packaged.images[0],
  other: CATEGORY_META.other.images[0],
};

export const FEATURE_IMAGES = {
  donor: UNSPLASH('photo-1556910103-1c02745aae4d'),
  receiver: UNSPLASH('photo-1593113598332-cd288d649433'),
  community: UNSPLASH('photo-1469571486292-0ba58a3f068b'),
  kitchen: UNSPLASH('photo-1577219491135-ce391730fb2c'),
  donate: UNSPLASH('photo-1594708767771-a7502209ff51'),
  auth: UNSPLASH('photo-1488459716781-31db52582fe9'),
};

export function getCategoryMeta(foodType) {
  return CATEGORY_META[foodType] || CATEGORY_META.other;
}

export function deriveListingImage(listing) {
  if (listing?.image_url) return listing.image_url;
  const meta = getCategoryMeta(listing?.food_type);
  const idx = Math.abs(Number(listing?.id) || 0) % meta.images.length;
  return meta.images[idx];
}

export function formatQuantity(quantity, unit) {
  if (quantity === null || quantity === undefined) return '';
  const num = Number(quantity);
  const clean = Number.isFinite(num) ? (Number.isInteger(num) ? String(num) : String(Number(num.toFixed(2)))) : quantity;
  return unit ? `${clean} ${unit}` : clean;
}

export function formatStatus(status) {
  const map = {
    available: 'Available now',
    claimed: 'Claimed',
    picked_up: 'Picked up',
    completed: 'Completed',
    expired: 'Expired',
    cancelled: 'Cancelled',
  };
  return map[status] || status || '';
}

export function formatDateTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
}

export function getExpiryInfo(expiryTime) {
  if (!expiryTime) return { label: 'No expiry set', tone: 'neutral' };
  const date = new Date(expiryTime);
  if (Number.isNaN(date.getTime())) return { label: 'No expiry set', tone: 'neutral' };
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  const hours = diffMs / 36e5;
  const time = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const day = date.toLocaleDateString([], { month: 'short', day: 'numeric' });

  if (diffMs <= 0) return { label: 'Expired', tone: 'danger' };
  if (hours <= 3) return { label: `Ends soon · ${time}`, tone: 'warning' };
  if (hours <= 24) return { label: `Today · ${time}`, tone: 'warning' };
  return { label: `Best before ${day}, ${time}`, tone: 'neutral' };
}

export function fallbackAvatar(name) {
  const trimmed = (name || '').trim();
  if (!trimmed) return 'U';
  return trimmed.charAt(0).toUpperCase();
}

/** Escape user-provided strings before embedding in Leaflet HTML popups. */
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
