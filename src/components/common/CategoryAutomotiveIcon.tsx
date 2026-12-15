'use client';

import React from 'react';

interface CategoryAutomotiveIconProps {
  iconName: string;
  className?: string;
}

export const CategoryAutomotiveIcon: React.FC<CategoryAutomotiveIconProps> = ({
  iconName,
  className = 'w-8 h-8',
}) => {
  switch (iconName) {
    case 'Bike':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <circle cx="8.5" cy="24.5" r="5.5" stroke="currentColor" strokeWidth="2.5" fill="white" fillOpacity="0.18" />
          <circle cx="8.5" cy="24.5" r="2" fill="#FDE047" />
          <circle cx="27.5" cy="24.5" r="5.5" stroke="currentColor" strokeWidth="2.5" fill="white" fillOpacity="0.18" />
          <circle cx="27.5" cy="24.5" r="2" fill="#FDE047" />
          <path d="M8.5 24.5L15 14H22.5L27.5 24.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12.5 14L17 22H23.5" stroke="#BFDBFE" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M21 10.5H25.5L27 14" stroke="#FDE047" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M13 11.5H17.5" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );

    case 'Car':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path
            d="M7 18L10.2 10.5C10.8 9.2 12.1 8.5 13.5 8.5H22.5C23.9 8.5 25.2 9.2 25.8 10.5L29 18"
            fill="white"
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <rect x="4.5" y="17.5" width="27" height="8.5" rx="3.5" fill="white" fillOpacity="0.2" stroke="currentColor" strokeWidth="2.3" />
          <circle cx="9.5" cy="26.5" r="3" fill="#FDE047" stroke="currentColor" strokeWidth="2" />
          <circle cx="26.5" cy="26.5" r="3" fill="#FDE047" stroke="currentColor" strokeWidth="2" />
          <path d="M9 21.5H12.5M23.5 21.5H27" stroke="#FDE047" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="28" cy="9" r="4.5" fill="#10B981" stroke="white" strokeWidth="1.5" />
          <path d="M26.2 9L27.5 10.3L29.8 7.8" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'Droplets': // Engine Oil Change
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path
            d="M7 18H21L27.5 13.5L30.5 16L22.5 25.5H8.5C7.1 25.5 6 24.4 6 23V19C6 18.4 6.4 18 7 18Z"
            fill="white"
            fillOpacity="0.25"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <path d="M6 19.5H3.5V22.5H6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M11.5 14.5H16.5M14 14.5V18" stroke="#FDE047" strokeWidth="2.4" strokeLinecap="round" />
          <path
            d="M30 22C30 22 33 25.5 33 27.5C33 29.2 31.7 30.5 30 30.5C28.3 30.5 27 29.2 27 27.5C27 25.5 30 22 30 22Z"
            fill="#FDE047"
            stroke="white"
            strokeWidth="1.3"
          />
        </svg>
      );

    case 'Sparkles': // Water Wash & Detailing
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path
            d="M7 22L9.5 16.5C10 15.4 11.1 14.8 12.3 14.8H21.7C22.9 14.8 24 15.4 24.5 16.5L27 22H7Z"
            fill="white"
            fillOpacity="0.2"
          />
          <rect x="5.5" y="21.5" width="25" height="6.5" rx="3" fill="white" fillOpacity="0.25" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="10.5" cy="28" r="2.5" fill="#FDE047" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="25.5" cy="28" r="2.5" fill="#FDE047" stroke="currentColor" strokeWidth="1.8" />
          {/* Spray Water Jets */}
          <path d="M11 8L13 12M18 6.5V11.5M25 8L23 12" stroke="#BAE6FD" strokeWidth="2.4" strokeLinecap="round" />
          {/* Star Sparkles */}
          <path d="M29 6L29.8 8.2L32 9L29.8 9.8L29 12L28.2 9.8L26 9L28.2 8.2L29 6Z" fill="#FDE047" />
          <circle cx="7.5" cy="10.5" r="2" fill="#A7F3D0" />
        </svg>
      );

    case 'Snowflake': // AC Cleaning & Gas Refill
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M18 5V31M6.8 11.5L29.2 24.5M29.2 11.5L6.8 24.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M14.5 8L18 11L21.5 8M14.5 28L18 25L21.5 28" stroke="#BAE6FD" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9.5 16L11.5 12.5L7.5 11.5M26.5 20L24.5 23.5L28.5 24.5" stroke="#BAE6FD" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="18" cy="18" r="4" fill="#FDE047" stroke="white" strokeWidth="1.8" />
        </svg>
      );

    case 'BatteryCharging': // Battery Replacement
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="8" y="8" width="5" height="3.5" rx="1" fill="#FDE047" />
          <rect x="23" y="8" width="5" height="3.5" rx="1" fill="#FDE047" />
          <rect x="5.5" y="11.5" width="25" height="17" rx="3.5" fill="white" fillOpacity="0.22" stroke="currentColor" strokeWidth="2.3" />
          <path d="M10.5 17H13.5M12 15.5V18.5" stroke="#A7F3D0" strokeWidth="2" strokeLinecap="round" />
          <path d="M22.5 17H25.5" stroke="#FCA5A5" strokeWidth="2" strokeLinecap="round" />
          {/* Lightning Bolt */}
          <path d="M19.5 14L15.5 20.5H18.5L17 26L21.5 19H18.5L19.5 14Z" fill="#FDE047" stroke="white" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      );

    case 'Disc': // Tyre Services & Alignment
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <circle cx="18" cy="18" r="12" stroke="currentColor" strokeWidth="3.5" fill="white" fillOpacity="0.15" />
          <circle cx="18" cy="18" r="6.5" stroke="#FDE047" strokeWidth="2" />
          <circle cx="18" cy="18" r="2.2" fill="white" />
          <path d="M18 11.5V15.5M18 20.5V24.5M11.5 18H15.5M20.5 18H24.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M6 29.5H30" stroke="#FDE047" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="3 3" />
        </svg>
      );

    case 'AlertCircle': // Brake Rotor & Caliper
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <circle cx="17" cy="18.5" r="10.5" fill="white" fillOpacity="0.2" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="17" cy="18.5" r="4" fill="#FDE047" stroke="currentColor" strokeWidth="2" />
          <circle cx="12" cy="14" r="1" fill="white" />
          <circle cx="12" cy="23" r="1" fill="white" />
          <circle cx="21" cy="23" r="1" fill="white" />
          {/* Red Brake Caliper */}
          <path
            d="M21.5 7.5C26 9 29.5 13 30 18L25 19.5C24.5 16 22.5 13.5 19.5 12.2L21.5 7.5Z"
            fill="#F43F5E"
            stroke="white"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'Paintbrush': // Denting & Painting
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          {/* Spray Gun Body */}
          <path d="M8 14.5H20V19.5H14L12.5 28H9L10.5 19.5H8V14.5Z" fill="white" fillOpacity="0.25" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
          {/* Paint Cup */}
          <path d="M11 7.5H17L16 14.5H12L11 7.5Z" fill="#FDE047" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          {/* Spray Mist Dots */}
          <circle cx="24.5" cy="17" r="1.4" fill="#FDE047" />
          <circle cx="28.5" cy="14.5" r="1.6" fill="#FDE047" />
          <circle cx="29" cy="19.5" r="1.6" fill="#A7F3D0" />
          <circle cx="31.5" cy="17" r="1.3" fill="white" />
        </svg>
      );

    case 'Wrench': // General Repairs & Engine Tuning
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path
            d="M23.5 7.5C20.8 7.5 18.6 9.7 18.6 12.4C18.6 13.1 18.8 13.8 19 14.4L9.2 24.2C8.2 25.2 8.2 26.8 9.2 27.8C10.2 28.8 11.8 28.8 12.8 27.8L22.6 18C23.2 18.2 23.9 18.4 24.6 18.4C27.3 18.4 29.5 16.2 29.5 13.5C29.5 12.6 29.2 11.8 28.8 11.1L25.5 14.4L22.6 11.5L25.9 8.2C25.2 7.8 24.4 7.5 23.5 7.5Z"
            fill="white"
            fillOpacity="0.24"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="26.5" cy="26" r="4.5" fill="#FDE047" stroke="white" strokeWidth="1.5" />
          <circle cx="26.5" cy="26" r="1.6" fill="#4338CA" />
        </svg>
      );

    case 'ClipboardCheck': // Vehicle Inspection & Fitness
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="8" y="8" width="20" height="23" rx="3.5" fill="white" fillOpacity="0.22" stroke="currentColor" strokeWidth="2.2" />
          <rect x="13" y="5.5" width="10" height="4.5" rx="1.8" fill="#FDE047" stroke="currentColor" strokeWidth="1.8" />
          <path d="M13 18.5L16.5 22L23.5 14.5" stroke="#FDE047" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12.5 26H23.5" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
        </svg>
      );

    case 'Truck': // 24/7 Emergency Breakdown & Towing
    default:
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="4.5" y="18" width="16" height="5" rx="1.5" fill="white" fillOpacity="0.25" stroke="currentColor" strokeWidth="2" />
          <path d="M20.5 13H26.8L30.5 17.5V23H20.5V13Z" fill="white" fillOpacity="0.28" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="10.5" cy="25.5" r="3" fill="#FDE047" stroke="currentColor" strokeWidth="2" />
          <circle cx="26" cy="25.5" r="3" fill="#FDE047" stroke="currentColor" strokeWidth="2" />
          {/* Beacon Siren Light */}
          <rect x="22" y="8.5" width="4" height="3.5" rx="1.2" fill="#FDE047" stroke="white" strokeWidth="1.2" />
          <path d="M9 17.5L14 11H18.5" stroke="#FDE047" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
};
