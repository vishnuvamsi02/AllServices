'use client';

import React, { useState, useEffect } from 'react';

const FALLBACK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1E3A8A"/>
          <stop offset="50%" stop-color="#0F766E"/>
          <stop offset="100%" stop-color="#0F172A"/>
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#g)"/>
      <circle cx="660" cy="110" r="140" fill="#F59E0B" fill-opacity="0.16"/>
      <circle cx="140" cy="400" r="160" fill="#38BDF8" fill-opacity="0.14"/>
      <g fill="none" stroke="#FFFFFF" stroke-opacity="0.88" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" transform="translate(340,175)">
        <path d="M22 72h76l-10-32H32L22 72Z"/>
        <rect x="10" y="72" width="100" height="32" rx="10"/>
        <circle cx="32" cy="108" r="12" fill="#FBBF24"/>
        <circle cx="88" cy="108" r="12" fill="#FBBF24"/>
      </g>
      <text x="400" y="345" font-family="system-ui, sans-serif" font-size="24" font-weight="700" fill="#FFFFFF" text-anchor="middle" opacity="0.9">SevaSetu Marketplace</text>
    </svg>`
  );

interface SmartImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  fallbackSrc?: string;
}

export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  alt,
  fallbackSrc = FALLBACK_SVG,
  className = '',
  ...rest
}) => {
  const [imgSrc, setImgSrc] = useState<string>(src || fallbackSrc);

  useEffect(() => {
    setImgSrc(src || fallbackSrc);
  }, [src, fallbackSrc]);

  return (
    <img
      src={imgSrc}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => {
        if (imgSrc !== fallbackSrc) {
          setImgSrc(fallbackSrc);
        }
      }}
      className={className}
      {...rest}
    />
  );
};
