import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  Check,
  UtensilsCrossed,
  HeartHandshake,
  PackageCheck,
  MapPin,
  Clock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { listingsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { CategoryStrip } from '../components/CategoryStrip';
import { ListingCard, ListingCardSkeleton } from '../components/ListingCard';
import { SmartImage } from '../components/SmartImage';
import { FaqSection } from '../components/FaqSection';
import {
  CATEGORIES,
  FEATURE_IMAGES,
  deriveListingImage,
  getCategoryMeta,
} from '../utils/listingDisplay';
import './HomePage.css';

const RADIUS_OPTIONS = [
  { value: '2', label: 'Within 2 km' },
  { value: '5', label: 'Within 5 km' },
  { value: '10', label: 'Within 10 km' },
  { value: '25', label: 'Within 25 km' },
  { value: '50', label: 'Within 50 km' },
  { value: 'all', label: 'Any distance' },
];

export const HomePage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [where, setWhere] = useState('');
  const [foodType, setFoodType] = useState('');
  const [radius, setRadius] = useState('10');

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const loadListings = async () => {
      try {
        setLoading(true);
        setLoadError('');
        const data = await listingsApi.getAll({ status: 'available', limit: 8 });
        const items = Array.isArray(data) ? data : data.items || [];
        if (!cancelled) setListings(items.slice(0, 8));
      } catch (err) {
        if (!cancelled) {
          setLoadError(err.message || 'Could not load live listings.');
          setListings([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadListings();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (where.trim()) params.set('q', where.trim());
    if (foodType) params.set('food_type', foodType);
    if (radius) params.set('radius', radius);
    const qs = params.toString();
    navigate(`/browse${qs ? `?${qs}` : ''}`);
  };

  const donateTarget = user?.role === 'donor' ? '/listings/new' : '/signup';
  const donateLabel =
    user?.role === 'donor' ? 'Post surplus food' : user ? 'Switch to a donor account' : 'Become a donor';

  return (
    <div className="home-page">
      {/* ── Hero + signature search pill ─────────────────────────────────── */}
      <section className="home-hero">
        <div className="container">
          <div className="home-hero__intro">
            <p className="eyebrow">AaharSetu · Community food marketplace</p>
            <h1 className="home-hero__title">Share surplus food. Feed your community.</h1>
            <p className="home-hero__subtitle">
              Good meals from nearby kitchens, bakeries and stores — free to claim before they go to
              waste.
            </p>
          </div>

          <form className="search-pill" onSubmit={handleSearch} role="search">
            <div className="search-pill__segment search-pill__segment--where">
              <label htmlFor="home-where">Where</label>
              <input
                id="home-where"
                type="text"
                value={where}
                onChange={(e) => setWhere(e.target.value)}
                placeholder="Search an area, street or donor"
                autoComplete="off"
              />
            </div>
            <span className="search-pill__divider" aria-hidden="true" />
            <div className="search-pill__segment">
              <label htmlFor="home-what">What</label>
              <select
                id="home-what"
                value={foodType}
                onChange={(e) => setFoodType(e.target.value)}
              >
                <option value="">Any surplus food</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
            <span className="search-pill__divider" aria-hidden="true" />
            <div className="search-pill__segment search-pill__segment--distance">
              <label htmlFor="home-radius">How far</label>
              <select id="home-radius" value={radius} onChange={(e) => setRadius(e.target.value)}>
                {RADIUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="search-orb" aria-label="Search available food">
              <Search size={20} strokeWidth={2.4} />
              <span className="search-orb__label">Search food</span>
            </button>
          </form>

          <div className="home-categories">
            <CategoryStrip active="" linkTo="/browse" />
          </div>
        </div>
      </section>

      {/* ── Fresh listings near you ──────────────────────────────────────── */}
      <section className="section-block">
        <div className="container container--wide">
          <div className="section-heading-row">
            <div>
              <h2 className="section-title">Fresh surplus, ready to collect</h2>
              <p className="section-subtitle">
                Live listings from donors in the community — claim what your kitchen or shelter needs.
              </p>
            </div>
            <Link to="/browse" className="home-see-all">
              Browse all listings <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="listing-grid listing-grid--4" aria-busy="true">
              {[0, 1, 2, 3].map((n) => (
                <ListingCardSkeleton key={n} />
              ))}
            </div>
          ) : listings.length > 0 ? (
            <div className="listing-grid listing-grid--4">
              {listings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} showExpiry />
              ))}
            </div>
          ) : (
            <div className="home-empty-band">
              <div className="home-empty-band__copy">
                <span className="home-empty-band__icon">
                  <UtensilsCrossed size={22} />
                </span>
                <div>
                  <h3>Nothing is waiting on the shelf right now</h3>
                  <p>
                    {loadError
                      ? 'Live listings could not be loaded at the moment. You can still browse all listings or try again shortly.'
                      : 'Be the first to share today’s extra trays, loaves or produce — someone nearby is ready to collect.'}
                  </p>
                </div>
              </div>
              <div className="home-empty-band__actions">
                <Link to={donateTarget} className="btn btn-primary btn-pill">
                  {donateLabel}
                </Link>
                <Link to="/browse" className="btn btn-secondary btn-pill">
                  Explore listings
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── Explore by category (photo cards) ────────────────────────────── */}
      <section className="section-block home-category-section">
        <div className="container container--wide">
          <div className="section-heading-row">
            <div>
              <h2 className="section-title">Explore by category</h2>
              <p className="section-subtitle">From freshly cooked meals to bakery boxes and produce.</p>
            </div>
          </div>

          <div className="category-showcase">
            {CATEGORIES.map((cat, idx) => {
              const cover = cat.images[idx % cat.images.length];
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.value}
                  to={`/browse?food_type=${cat.value}`}
                  className="category-showcase__card"
                >
                  <SmartImage
                    src={cover}
                    fallbackSrc={cat.images[0]}
                    alt={cat.label}
                    className="category-showcase__image"
                  />
                  <div className="category-showcase__scrim" aria-hidden="true" />
                  <span className="category-showcase__badge">
                    <Icon size={14} /> {cat.label}
                  </span>
                  <div className="category-showcase__caption">
                    <span className="category-showcase__title">{cat.label}</span>
                    <span className="category-showcase__blurb">{cat.blurb}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── How it works (three editorial cards) ─────────────────────────── */}
      <section className="section-block" id="how-it-works">
        <div className="container">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">How AaharSetu works</p>
              <h2 className="section-title">Three neighbours. One shared table.</h2>
              <p className="section-subtitle">
                A simple, real-time handshake between surplus food and community need.
              </p>
            </div>
          </div>

          <div className="way-grid">
            <article className="way-card">
              <Link to={donateTarget} className="way-card__media">
                <SmartImage
                  src={FEATURE_IMAGES.donor}
                  fallbackSrc={FEATURE_IMAGES.receiver}
                  alt="A chef preparing surplus meals to share"
                  className="way-card__image"
                />
                <span className="way-card__tag">For donors</span>
              </Link>
              <div className="way-card__body">
                <h3 className="way-card__title">Share what you can’t sell or finish</h3>
                <p className="way-card__text">
                  List extra prepared food, bread or produce in under a minute with quantity, pickup
                  address and an expiry window.
                </p>
                <Link to={donateTarget} className="way-card__link">
                  Start a listing <ArrowRight size={15} />
                </Link>
              </div>
            </article>

            <article className="way-card">
              <Link to="/browse" className="way-card__media">
                <SmartImage
                  src={FEATURE_IMAGES.receiver}
                  fallbackSrc={FEATURE_IMAGES.community}
                  alt="Volunteers packing food donations"
                  className="way-card__image"
                />
                <span className="way-card__tag">For receivers</span>
              </Link>
              <div className="way-card__body">
                <h3 className="way-card__title">Find nearby food before it expires</h3>
                <p className="way-card__text">
                  Filter by food type and distance on the map, connect with the donor and claim what
                  your community needs today.
                </p>
                <Link to="/browse" className="way-card__link">
                  Browse food nearby <ArrowRight size={15} />
                </Link>
              </div>
            </article>

            <article className="way-card">
              <Link to={user?.role === 'admin' ? '/admin/analytics' : '/#impact'} className="way-card__media">
                <SmartImage
                  src={FEATURE_IMAGES.community}
                  fallbackSrc={FEATURE_IMAGES.donate}
                  alt="Hands of community members coming together"
                  className="way-card__image"
                />
                <span className="way-card__tag">For the community</span>
              </Link>
              <div className="way-card__body">
                <h3 className="way-card__title">See every meal kept out of the bin</h3>
                <p className="way-card__text">
                  Transparent tracking of redistributions, food categories saved and the donors and
                  receivers making it happen.
                </p>
                <Link
                  to={user?.role === 'admin' ? '/admin/analytics' : '/#impact'}
                  className="way-card__link"
                >
                  View community impact <ArrowRight size={15} />
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ── Impact band + donor callout ──────────────────────────────────── */}
      <section className="section-block" id="impact">
        <div className="container">
          <div className="impact-band">
            <div className="impact-band__copy">
              <p className="eyebrow">Community impact</p>
              <h2 className="impact-band__title">Good food deserves a second table.</h2>
              <p className="impact-band__text">
                Every listing on AaharSetu is free to share and free to claim. We simply connect the
                kitchen with extra trays to the shelter, family or community fridge nearby — before
                the expiry clock runs out.
              </p>

              <ul className="impact-points">
                <li>
                  <Check size={17} /> Real-time nearby listings sorted by distance
                </li>
                <li>
                  <Check size={17} /> Direct donor–receiver connections and private chat
                </li>
                <li>
                  <Check size={17} /> Automatic expiry so only safe, fresh food is shown
                </li>
              </ul>

              <div className="impact-band__actions">
                <Link to={donateTarget} className="btn btn-primary btn-pill">
                  {donateLabel}
                </Link>
                <Link to="/browse" className="btn btn-secondary btn-pill">
                  Find food near you
                </Link>
              </div>
            </div>

            <div className="impact-band__visual">
              <div className="impact-photo impact-photo--main">
                <SmartImage
                  src={FEATURE_IMAGES.donate}
                  fallbackSrc={FEATURE_IMAGES.receiver}
                  alt="Boxes of donated food being packed"
                />
              </div>
              <div className="impact-photo impact-photo--secondary">
                <SmartImage
                  src={FEATURE_IMAGES.kitchen}
                  fallbackSrc={FEATURE_IMAGES.donor}
                  alt="A cook plating fresh meals"
                />
              </div>
              <div className="impact-float-card">
                <span className="impact-float-card__icon">
                  <Sparkles size={16} />
                </span>
                <div>
                  <strong>{listings.length > 0 ? `${listings.length}+ live listings` : 'Always free'}</strong>
                  <span>
                    {listings.length > 0
                      ? 'Ready for pickup right now'
                      : 'No fees for donors or receivers'}
                  </span>
                </div>
              </div>
              <div className="impact-float-card impact-float-card--second">
                <span className="impact-float-card__icon impact-float-card__icon--ink">
                  <ShieldCheck size={16} />
                </span>
                <div>
                  <strong>Safety first</strong>
                  <span>Expired listings vanish automatically</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Trust row ────────────────────────────────────────────────────── */}
      <section className="home-trust">
        <div className="container">
          <div className="home-trust__grid">
            <div className="home-trust__item">
              <MapPin size={20} />
              <div>
                <strong>OpenStreetMap distances</strong>
                <span>Haversine radius sorting from your location</span>
              </div>
            </div>
            <div className="home-trust__item">
              <HeartHandshake size={20} />
              <div>
                <strong>Verified connections</strong>
                <span>Donors approve receivers before claims</span>
              </div>
            </div>
            <div className="home-trust__item">
              <Clock size={20} />
              <div>
                <strong>Freshness windows</strong>
                <span>Every listing carries an expiry countdown</span>
              </div>
            </div>
            <div className="home-trust__item">
              <PackageCheck size={20} />
              <div>
                <strong>Simple pickup</strong>
                <span>Coordinate directly in real-time chat</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────────────────── */}
      <section className="section-block" id="faq">
        <div className="container">
          <FaqSection />
        </div>
      </section>
    </div>
  );
};
