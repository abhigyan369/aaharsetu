import React, { useMemo, useState } from 'react';
import { ChevronDown, Search, HelpCircle, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import './FaqSection.css';

const FAQ_DATA = [
  {
    id: 1,
    category: 'General',
    question: 'What is AaharSetu and how does it work?',
    answer:
      'AaharSetu is a real-time food waste redistribution platform bridging surplus food sources with community need. Restaurants, caterers, grocery stores, and individuals post edible surplus food. Receivers and local charities browse and claim active listings nearby to collect edible food before it goes to waste.',
  },
  {
    id: 2,
    category: 'General',
    question: 'Is AaharSetu free to use for everyone?',
    answer:
      'Yes, 100% free! AaharSetu is a non-profit community initiative created to eliminate food waste and fight hunger. Neither donors nor receivers are charged any fee to post, browse, or claim food items.',
  },
  {
    id: 3,
    category: 'For donors',
    question: 'How do donors post surplus food listings?',
    answer:
      'Registered donors can log in, click "Donate food", and fill out a quick form detailing the item name, quantity, category (cooked, raw, bakery, packaged), expiry window, and pickup location. Listings go live immediately to nearby receivers.',
  },
  {
    id: 4,
    category: 'For receivers',
    question: 'How do receivers claim available food?',
    answer:
      'Receivers can visit the "Browse food" page to view active listings near their location. Clicking "Claim" reserves the food listing and enables direct communication with the donor to organize pickup.',
  },
  {
    id: 5,
    category: 'Safety & quality',
    question: 'How is food safety and freshness maintained?',
    answer:
      'Donors are required to disclose accurate preparation time, storage requirements, and expiry limits. Listings must meet basic hygiene standards. Furthermore, our platform automatically hides expired listings from the public feed.',
  },
  {
    id: 6,
    category: 'For receivers',
    question: 'Who can register as a receiver?',
    answer:
      'Local NGOs, orphanages, old-age homes, community kitchens, shelter homes, and individuals experiencing food insecurity can register as receivers on AaharSetu.',
  },
  {
    id: 7,
    category: 'Safety & quality',
    question: 'What happens when a food listing reaches its expiry time?',
    answer:
      'AaharSetu automatically tracks listing timestamps. Once the specified expiry time is reached, the listing is automatically marked as expired and removed from active search results to ensure safety.',
  },
  {
    id: 8,
    category: 'General',
    question: 'How do donors and receivers coordinate pickup?',
    answer:
      'Once connected, an in-app real-time chat is available for both donor and receiver. They can exchange messages and coordinate exact pickup times and location details effortlessly.',
  },
];

const CATEGORIES = ['All', 'General', 'For donors', 'For receivers', 'Safety & quality'];

export const FaqSection = () => {
  const [openId, setOpenId] = useState(1);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FAQ_DATA.filter((faq) => {
      const matchesCategory = activeCategory === 'All' || faq.category === activeCategory;
      const matchesSearch =
        !q ||
        faq.question.toLowerCase().includes(q) ||
        faq.answer.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  const toggleFaq = (id) => setOpenId((prev) => (prev === id ? null : id));

  return (
    <section className="faq" aria-labelledby="faq-heading">
      <div className="faq__header">
        <p className="eyebrow">Support</p>
        <h2 id="faq-heading" className="faq__title">
          Frequently asked questions
        </h2>
        <p className="faq__subtitle">
          Everything you need to know about sharing surplus, claiming food and keeping pickups safe.
        </p>
      </div>

      <div className="faq__controls">
        <div className="faq-search">
          <Search size={18} className="faq-search__icon" aria-hidden="true" />
          <input
            type="search"
            placeholder="Search questions — e.g. food safety, pickup, donor"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search frequently asked questions"
          />
          {searchQuery && (
            <button
              type="button"
              className="faq-search__clear"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="faq-categories" role="group" aria-label="FAQ categories">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`chip ${activeCategory === cat ? 'is-active' : ''}`}
              onClick={() => setActiveCategory(cat)}
              aria-pressed={activeCategory === cat}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="faq-list">
        {filteredFaqs.length > 0 ? (
          filteredFaqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div key={faq.id} className={`faq-item ${isOpen ? 'is-open' : ''}`}>
                <button
                  type="button"
                  className="faq-item__trigger"
                  onClick={() => toggleFaq(faq.id)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${faq.id}`}
                >
                  <span className="faq-item__text">
                    <span className="faq-item__category">{faq.category}</span>
                    <span className="faq-item__question">{faq.question}</span>
                  </span>
                  <span className="faq-item__chevron" aria-hidden="true">
                    <ChevronDown size={18} />
                  </span>
                </button>
                {isOpen && (
                  <div className="faq-item__panel" id={`faq-panel-${faq.id}`}>
                    <p>{faq.answer}</p>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="empty-state">
            <span className="empty-state__icon">
              <HelpCircle size={24} />
            </span>
            <h3>No matching questions found</h3>
            <p>Try a different search term or choose another category.</p>
            <button
              type="button"
              className="btn btn-secondary btn-pill"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('All');
              }}
            >
              Show all questions
            </button>
          </div>
        )}
      </div>

      <div className="faq-cta">
        <div>
          <h3 className="faq-cta__title">Still have a question?</h3>
          <p className="faq-cta__text">
            Join AaharSetu free to start donating surplus food or collecting for your community.
          </p>
        </div>
        <div className="faq-cta__actions">
          <Link to="/signup" className="btn btn-primary btn-pill">
            Get started free
          </Link>
          <Link to="/browse" className="btn btn-secondary btn-pill">
            Browse food
          </Link>
        </div>
      </div>
    </section>
  );
};
