'use client';

import React from 'react';

interface ColorfulRewardIconProps {
  className?: string;
  animated?: boolean;
}

export const ColorfulRewardIcon: React.FC<ColorfulRewardIconProps> = ({
  className = 'w-5 h-5',
  animated = false,
}) => {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`${animated ? 'animate-reward-icon ' : ''}${className}`}
    >
      {/* Golden Trophy / Gift Box Glow Base */}
      <rect x="4" y="13" width="24" height="15" rx="4" fill="url(#giftBoxBody)" />
      {/* Lid */}
      <rect x="2.5" y="9" width="27" height="5.5" rx="2.5" fill="url(#giftBoxLid)" />
      {/* Vertical Gold Ribbon */}
      <rect x="13.5" y="9" width="5" height="19" rx="1" fill="#FDE047" />
      {/* Ribbon Bow Loops */}
      <path
        d="M16 9C16 9 11.5 3.5 8.5 5C6 6.2 7.5 9.5 11.5 9.5H16V9Z"
        fill="#FACC15"
        stroke="#B45309"
        strokeWidth="0.9"
      />
      <path
        d="M16 9C16 9 20.5 3.5 23.5 5C26 6.2 24.5 9.5 20.5 9.5H16V9Z"
        fill="#FDE047"
        stroke="#B45309"
        strokeWidth="0.9"
      />
      {/* Sparkling Emerald / Gold Star Accent */}
      <circle cx="25.5" cy="6.5" r="3" fill="#10B981" />
      <path d="M25.5 4.8L26 6L27.2 6.5L26 7L25.5 8.2L25 7L23.8 6.5L25 6L25.5 4.8Z" fill="#FFFFFF" />
      <defs>
        <linearGradient id="giftBoxBody" x1="4" y1="13" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F43F5E" />
          <stop offset="1" stopColor="#BE123C" />
        </linearGradient>
        <linearGradient id="giftBoxLid" x1="2.5" y1="9" x2="29.5" y2="14.5" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FB7185" />
          <stop offset="1" stopColor="#E11D48" />
        </linearGradient>
      </defs>
    </svg>
  );
};
