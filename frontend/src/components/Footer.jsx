import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Globe } from 'lucide-react';
import './Footer.css';

const INSPIRATION_LINKS = [
  { title: 'Cooked meals', sub: 'Curries, rice & tiffins', to: '/browse?food_type=cooked' },
  { title: 'Bakery', sub: 'Bread, cakes & pastries', to: '/browse?food_type=bakery' },
  { title: 'Fresh produce', sub: 'Fruit, vegetables & grains', to: '/browse?food_type=raw' },
  { title: 'Packaged food', sub: 'Pantry staples & snacks', to: '/browse?food_type=packaged' },
  { title: 'Other essentials', sub: 'Dairy, drinks & more', to: '/browse?food_type=other' },
  { title: 'Community impact', sub: 'See what we have saved', to: '/#impact' },
];

const FOOTER_COLUMNS = [
  {
    heading: 'Support',
    links: [
      { label: 'Help & FAQ', to: '/#faq' },
      { label: 'How AaharSetu works', to: '/#how-it-works' },
      { label: 'Browse available food', to: '/browse' },
    ],
  },
  {
    heading: 'Donating',
    links: [
      { label: 'List your surplus food', to: '/listings/new' },
      { label: 'Donor dashboard', to: '/donor/dashboard' },
      { label: 'Create an account', to: '/signup' },
    ],
  },
  {
    heading: 'AaharSetu',
    links: [
      { label: 'Community impact', to: '/admin/analytics' },
      { label: 'Sign in', to: '/login' },
      { label: 'OpenStreetMap pickup map', to: '/browse' },
    ],
  },
];

export const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="container container--wide">
        {/* Inspiration grid */}
        <section className="footer-inspiration" aria-label="Browse by food category">
          <h2 className="footer-inspiration__title">Inspiration for your next pickup</h2>
          <div className="footer-inspiration__grid">
            {INSPIRATION_LINKS.map((item) => (
              <Link key={item.title} to={item.to} className="footer-inspiration__cell">
                <span className="footer-inspiration__cell-title">{item.title}</span>
                <span className="footer-inspiration__cell-sub">{item.sub}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Link columns */}
        <section className="footer-columns" aria-label="Footer">
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.heading} className="footer-column">
              <h3 className="footer-column__heading">{col.heading}</h3>
              <ul className="footer-column__list">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to} className="footer-column__link">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        {/* Legal band */}
        <div className="footer-legal">
          <div className="footer-legal__text">
            <span>
              © {new Date().getFullYear()} AaharSetu Food Waste Redistribution Platform. All rights
              reserved.
            </span>
            <span className="footer-legal__dot" aria-hidden="true">
              ·
            </span>
            <span className="footer-legal__muted">Connecting surplus food with communities in need.</span>
          </div>

          <div className="footer-legal__right">
            <span className="footer-legal__locale">
              <Globe size={15} /> English (IN)
            </span>
            <a
              href="https://www.linkedin.com/in/abhigyan369/"
              target="_blank"
              rel="noopener noreferrer"
              className="developer-badge-link"
              title="View Abhigyan Kumar's LinkedIn Profile"
            >
              <svg
                className="linkedin-badge-icon"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <rect width="24" height="24" rx="5" fill="#0A66C2" />
                <path
                  d="M19 19H16V13.8824C16 12.4353 14.8 11.5294 13.6 11.5294C12.4 11.5294 11.5 12.4353 11.5 13.8824V19H8.5V9.5H11.5V10.8706C12.1 9.88235 13.3 9.25882 14.7 9.25882C17.2 9.25882 19 10.9765 19 14.2353V19Z"
                  fill="white"
                />
                <path
                  d="M6.5 7.5C7.32843 7.5 8 6.82843 8 6C8 5.17157 7.32843 4.5 6.5 4.5C5.67157 4.5 5 5.17157 5 6C5 6.82843 5.67157 7.5 6.5 7.5Z"
                  fill="white"
                />
                <path d="M5 9.5H8V19H5V9.5Z" fill="white" />
              </svg>
              <span className="badge-text">
                Developed by <strong>Abhigyan Kumar</strong>
              </span>
              <ExternalLink size={14} className="external-link-icon" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
