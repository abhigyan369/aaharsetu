import React, { useEffect, useState } from 'react';

/**
 * Image with graceful fallback: if the remote photo fails, swap to a curated
 * fallback once, then hide it so the gradient placeholder underneath shows.
 */
export const SmartImage = ({ src, fallbackSrc, alt = '', className = '', ...rest }) => {
  const [currentSrc, setCurrentSrc] = useState(src || fallbackSrc || '');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setCurrentSrc(src || fallbackSrc || '');
    setFailed(false);
  }, [src, fallbackSrc]);

  if (failed || !currentSrc) {
    return <div className={`img-placeholder ${className}`} aria-label={alt} role="img" />;
  }

  return (
    <img
      src={currentSrc}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => {
        if (fallbackSrc && currentSrc !== fallbackSrc) {
          setCurrentSrc(fallbackSrc);
        } else {
          setFailed(true);
        }
      }}
      {...rest}
    />
  );
};
