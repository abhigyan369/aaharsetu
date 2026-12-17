import React from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES } from '../utils/listingDisplay';
import './CategoryStrip.css';

/**
 * Category strip: illustrated glyph + label with a mint pill on the active
 * item. Works as links (home) or filter buttons (browse).
 */
export const CategoryStrip = ({ active = '', onSelect, linkTo = null, showAll = true }) => {
  const items = showAll ? [{ value: '', label: 'All food', icon: CATEGORIES[0].icon, isAll: true }, ...CATEGORIES] : CATEGORIES;

  return (
    <nav className="category-strip" aria-label="Food categories">
      <div className="category-strip__track">
        {items.map((cat) => {
          const Icon = cat.isAll ? null : cat.icon;
          const isActive = (active || '') === cat.value;
          const className = `category-tab ${isActive ? 'is-active' : ''}`;
          const content = (
            <>
              {cat.isAll ? (
                <span className="category-tab__glyph category-tab__glyph--all" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <span />
                </span>
              ) : (
                <Icon size={26} strokeWidth={1.6} className="category-tab__icon" aria-hidden="true" />
              )}
              <span className="category-tab__label">{cat.label}</span>
            </>
          );

          if (linkTo !== null) {
            const target = cat.value ? `${linkTo}?food_type=${cat.value}` : linkTo;
            return (
              <Link key={cat.value || 'all'} to={target} className={className}>
                {content}
              </Link>
            );
          }

          return (
            <button
              key={cat.value || 'all'}
              type="button"
              className={className}
              onClick={() => onSelect && onSelect(cat.value)}
              aria-pressed={isActive}
            >
              {content}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
