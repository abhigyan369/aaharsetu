import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

const STORAGE_KEY = 'aahar_saved_listings';
const SavedListingsContext = createContext(null);

function readSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(Number) : [];
  } catch {
    return [];
  }
}

export const SavedListingsProvider = ({ children }) => {
  const [savedIds, setSavedIds] = useState(readSaved);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      /* storage unavailable — keep in-memory state */
    }
  }, [savedIds]);

  const toggleSaved = useCallback((id) => {
    const numericId = Number(id);
    setSavedIds((prev) =>
      prev.includes(numericId) ? prev.filter((item) => item !== numericId) : [...prev, numericId]
    );
  }, []);

  const isSaved = useCallback((id) => savedIds.includes(Number(id)), [savedIds]);

  return (
    <SavedListingsContext.Provider value={{ savedIds, toggleSaved, isSaved }}>
      {children}
    </SavedListingsContext.Provider>
  );
};

export const useSavedListings = () => {
  const ctx = useContext(SavedListingsContext);
  if (!ctx) {
    return { savedIds: [], toggleSaved: () => {}, isSaved: () => false };
  }
  return ctx;
};
