'use client';

import React from 'react';
import { ThermometerSnowflake, Waves } from 'lucide-react';

interface CategoryServiceIconProps {
  iconName: string;
  className?: string;
}

export const CategoryServiceIcon: React.FC<CategoryServiceIconProps> = ({
  iconName,
  className = 'w-7 h-7',
}) => {
  switch (iconName) {
    case 'Sparkles': // House Cleaning (Home + sparkling broom stars)
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M9.5 18.5L18 9L26.5 18.5V28H9.5V18.5Z" fill="white" fillOpacity="0.24" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M6.5 19L18 7L29.5 19" stroke="#FDE047" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M27.5 6.5L28.5 9L31 10L28.5 11L27.5 13.5L26.5 11L24 10L26.5 9L27.5 6.5Z" fill="#FDE047" />
          <path d="M18 19V25M15 22H21" stroke="#BAE6FD" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'Zap': // Electricians
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <circle cx="18" cy="18" r="12" fill="white" fillOpacity="0.2" stroke="currentColor" strokeWidth="2.1" />
          <path d="M20 7.5L11 20H18L16 28.5L25 16H18L20 7.5Z" fill="#FDE047" stroke="white" strokeWidth="1.3" strokeLinejoin="round" />
        </svg>
      );

    case 'Droplets': // Plumbers (Tap + pipe wrench droplet)
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M7.5 15H23.5V20H18L14 23V20H7.5V15Z" fill="white" fillOpacity="0.24" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M11.5 10H19.5M15.5 10V15" stroke="#FDE047" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M26 20C26 20 30 24.2 30 27C30 29.2 28.2 31 26 31C23.8 31 22 29.2 22 27C22 24.2 26 20 26 20Z" fill="#BAE6FD" stroke="white" strokeWidth="1.4" />
        </svg>
      );

    case 'Snowflake': // AC Repair
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="5" y="9" width="26" height="12" rx="3.5" fill="white" fillOpacity="0.24" stroke="currentColor" strokeWidth="2.1" />
          <path d="M9 17.5H27" stroke="#FDE047" strokeWidth="2" strokeLinecap="round" />
          <path d="M12 24C11.5 26 12.5 27.5 11.5 29.5M18 24C17.5 26 18.5 27.5 17.5 29.5M24 24C23.5 26 24.5 27.5 23.5 29.5" stroke="#BAE6FD" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'Refrigerator': // Fridge Repair
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="9" y="6" width="18" height="24" rx="3" fill="white" fillOpacity="0.24" stroke="currentColor" strokeWidth="2.1" />
          <path d="M9 15H27" stroke="currentColor" strokeWidth="2.1" />
          <path d="M13 10V12.5M13 18.5V23.5" stroke="#FDE047" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'WashingMachine': // Washing Machine
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="7" y="6" width="22" height="24" rx="3.5" fill="white" fillOpacity="0.24" stroke="currentColor" strokeWidth="2.1" />
          <path d="M7 12H29" stroke="currentColor" strokeWidth="2" />
          <circle cx="11.5" cy="9" r="1.2" fill="#FDE047" />
          <circle cx="15" cy="9" r="1.2" fill="#A7F3D0" />
          <circle cx="18" cy="21" r="6" fill="white" fillOpacity="0.2" stroke="#FDE047" strokeWidth="2.1" />
          <path d="M13.5 21.5C15.5 19.5 20.5 23.5 22.5 20.5" stroke="#BAE6FD" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'Paintbrush': // Painters
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="7" y="7" width="18" height="7" rx="2.5" fill="#FDE047" stroke="currentColor" strokeWidth="2" />
          <path d="M25 10.5H28.5V16.5L18 19.5V29" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="15.5" y="24" width="5" height="6" rx="1.5" fill="white" fillOpacity="0.35" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );

    case 'Hammer': // Wood Works (Carpentry hammer + wood grain board)
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M12 10H24L27 14H15L12 10Z" fill="#FDE047" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <path d="M17.5 14V28.5C17.5 29.6 18.4 30.5 19.5 30.5C20.6 30.5 21.5 29.6 21.5 28.5V14" fill="white" fillOpacity="0.25" stroke="currentColor" strokeWidth="2" />
          <path d="M7 22H14M7 26H13" stroke="#BAE6FD" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'Truck': // Packers & Movers
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="4.5" y="10" width="17" height="13" rx="2" fill="white" fillOpacity="0.24" stroke="currentColor" strokeWidth="2.1" />
          <path d="M21.5 14H27.5L31 18V23H21.5V14Z" fill="#FDE047" fillOpacity="0.9" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="10.5" cy="25.5" r="2.8" fill="#FDE047" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="26" cy="25.5" r="2.8" fill="#FDE047" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );

    case 'Filter': // Water Purifier RO
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="10" y="7" width="16" height="22" rx="3.5" fill="white" fillOpacity="0.22" stroke="currentColor" strokeWidth="2.1" />
          <path d="M10 15H26" stroke="currentColor" strokeWidth="2" />
          <path d="M18 17.5C18 17.5 21.5 21 21.5 23.3C21.5 25.2 19.9 26.7 18 26.7C16.1 26.7 14.5 25.2 14.5 23.3C14.5 21 18 17.5 18 17.5Z" fill="#BAE6FD" stroke="white" strokeWidth="1.4" />
          <circle cx="18" cy="11" r="1.5" fill="#FDE047" />
        </svg>
      );

    case 'Bug': // Pest Control (Protective shield + target bug)
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M18 6L28 10V18C28 24 23.6 28.5 18 30.5C12.4 28.5 8 24 8 18V10L18 6Z" fill="white" fillOpacity="0.22" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />
          <circle cx="18" cy="18.5" r="4" fill="#FDE047" stroke="currentColor" strokeWidth="1.6" />
          <path d="M12.5 15.5L15 17M23.5 15.5L21 17M12.5 21.5L15 20M23.5 21.5L21 20" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );

    case 'Car': // Car Drivers (Steering Wheel)
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <circle cx="18" cy="18" r="11.5" fill="white" fillOpacity="0.18" stroke="currentColor" strokeWidth="2.3" />
          <circle cx="18" cy="18" r="3.2" fill="#FDE047" stroke="currentColor" strokeWidth="1.8" />
          <path d="M7.5 16.5H14.8M21.2 16.5H28.5M18 21.2V29.5" stroke="#BAE6FD" strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      );

    case 'Key': // Car Travels & Taxis (Taxi cab with top sign)
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="14" y="8" width="8" height="3.5" rx="1" fill="#FDE047" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8.5 17.5L11.5 12H24.5L27.5 17.5H8.5Z" fill="white" fillOpacity="0.3" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <rect x="6" y="17.5" width="24" height="7" rx="2.5" fill="white" fillOpacity="0.22" stroke="currentColor" strokeWidth="2.1" />
          <circle cx="11" cy="25.5" r="2.6" fill="#FDE047" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="25" cy="25.5" r="2.6" fill="#FDE047" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );

    case 'Wrench': // Bike Mechanic (Two-wheeler silhouette + spanner accent)
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <circle cx="10" cy="24" r="4.5" fill="white" fillOpacity="0.22" stroke="#FDE047" strokeWidth="2.2" />
          <circle cx="26" cy="24" r="4.5" fill="white" fillOpacity="0.22" stroke="#FDE047" strokeWidth="2.2" />
          <path d="M10 24L15.5 15H22L26 24M14 15L11.5 11.5H14.5M20 11L23 14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="17.5" cy="22" r="2" fill="#BAE6FD" />
        </svg>
      );

    case 'CarFront': // Car Mechanic (Car front + wrench badge)
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M8.5 16L11.5 10H24.5L27.5 16" fill="white" fillOpacity="0.25" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />
          <rect x="6.5" y="16" width="23" height="9" rx="3" fill="white" fillOpacity="0.22" stroke="currentColor" strokeWidth="2.1" />
          <circle cx="11" cy="20.5" r="1.8" fill="#FDE047" />
          <circle cx="25" cy="20.5" r="1.8" fill="#FDE047" />
          <path d="M15 20.5H21" stroke="#BAE6FD" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M9.5 25V28M26.5 25V28" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'Sun': // Purohith (Sacred Kalash / Sun Diya Flame)
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M18 7C18 7 21.5 11.2 21.5 14C21.5 15.9 19.9 17.5 18 17.5C16.1 17.5 14.5 15.9 14.5 14C14.5 11.2 18 7 18 7Z" fill="#FDE047" stroke="white" strokeWidth="1.4" />
          <path d="M8 20H28C27 25 23 28 18 28C13 28 9 25 8 20Z" fill="white" fillOpacity="0.28" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M10 12L11.5 13.5M26 12L24.5 13.5M18 4.5V5.5" stroke="#FDE047" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'Sparkle': // Beauty Services (Glowing Mirror + Beauty Stars)
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <circle cx="16.5" cy="15" r="8.5" fill="white" fillOpacity="0.24" stroke="currentColor" strokeWidth="2.1" />
          <path d="M16.5 23.5V30.5M13.5 27H19.5" stroke="#FDE047" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M27.5 8L28.5 10.5L31 11.5L28.5 12.5L27.5 15L26.5 12.5L24 11.5L26.5 10.5L27.5 8Z" fill="#FDE047" />
        </svg>
      );

    case 'Camera': // Photographers (DSLR Lens)
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M7 13.5C7 12.1 8.1 11 9.5 11H12.5L14.5 8.5H21.5L23.5 11H26.5C27.9 11 29 12.1 29 13.5V25.5C29 26.9 27.9 28 26.5 28H9.5C8.1 28 7 26.9 7 25.5V13.5Z" fill="white" fillOpacity="0.22" stroke="currentColor" strokeWidth="2.1" />
          <circle cx="18" cy="19.5" r="4.8" fill="#BAE6FD" fillOpacity="0.4" stroke="#FDE047" strokeWidth="2.2" />
          <circle cx="24.5" cy="14.5" r="1.2" fill="#FDE047" />
        </svg>
      );

    case 'Utensils': // Catering & Cooks (Serving Cloche)
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M8 23C8 16.9 12.5 12 18 12C23.5 12 28 16.9 28 23H8Z" fill="white" fillOpacity="0.26" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />
          <circle cx="18" cy="9.5" r="2" fill="#FDE047" stroke="white" strokeWidth="1.2" />
          <path d="M6 26.5H30" stroke="#FDE047" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'HardHat': // Builders & Contractors (Safety Helmet + Trowel Brick)
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M9 21C9 15 13 10.5 18 10.5C23 10.5 27 15 27 21H9Z" fill="#FDE047" fillOpacity="0.9" stroke="currentColor" strokeWidth="2" />
          <path d="M18 10.5V17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M6.5 22.5H29.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="11" y="25.5" width="14" height="4" rx="1.2" fill="white" fillOpacity="0.3" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );

    case 'Video': // CCTV Installation (Dome & Wall Security Camera)
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M7 13L23 8.5L26.5 18L10.5 22.5L7 13Z" fill="white" fillOpacity="0.26" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />
          <circle cx="25.5" cy="14" r="2.2" fill="#FDE047" />
          <path d="M15 21.5L13 27.5H8" stroke="#BAE6FD" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'Scissors': // Tailoring
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <circle cx="11" cy="24" r="3.8" fill="white" fillOpacity="0.25" stroke="#FDE047" strokeWidth="2.1" />
          <circle cx="25" cy="24" r="3.8" fill="white" fillOpacity="0.25" stroke="#FDE047" strokeWidth="2.1" />
          <path d="M13.5 21.2L24.5 9M22.5 21.2L11.5 9" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      );

    case 'Tv': // TV & Dish
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="6" y="10" width="24" height="15" rx="2.5" fill="white" fillOpacity="0.24" stroke="currentColor" strokeWidth="2.1" />
          <path d="M13 28.5H23M18 25V28.5" stroke="#FDE047" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M14 7.5L18 10L22 7.5" stroke="#BAE6FD" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'Flame': // Welders & Tiles (Torch Flame)
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M18 7C21.5 11.5 26 15.5 26 21C26 25.4 22.4 29 18 29C13.6 29 10 25.4 10 21C10 17.5 12.2 14.5 14 12.5C14.5 15 16 16 17 16C15.5 13 16.5 9.5 18 7Z" fill="#FDE047" stroke="white" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M18 20C19.5 21.5 20.5 23 20.5 24.5C20.5 25.9 19.4 27 18 27C16.6 27 15.5 25.9 15.5 24.5C15.5 23 16.5 21.5 18 20Z" fill="#BAE6FD" />
        </svg>
      );

    case 'Home': // Water Tank & Home Care
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="9" y="10" width="18" height="19" rx="3" fill="white" fillOpacity="0.24" stroke="currentColor" strokeWidth="2.1" />
          <path d="M12.5 7H23.5" stroke="#FDE047" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M18 14C18 14 22 18.2 22 21C22 23.2 20.2 25 18 25C15.8 25 14 23.2 14 21C14 18.2 18 14 18 14Z" fill="#BAE6FD" stroke="white" strokeWidth="1.4" />
        </svg>
      );

    default:
      return <ThermometerSnowflake className={className} strokeWidth={2.2} />;
  }
};

export interface CategoryVisualStyle {
  cardBg: string;
  iconGradient: string;
  iconShadow: string;
  ringColor: string;
  pillBg: string;
  accentBar: string;
  border: string;
}

const DEFAULT_STYLE: CategoryVisualStyle = {
  cardBg: 'bg-gradient-to-br from-blue-50/90 via-white to-slate-50',
  iconGradient: 'bg-gradient-to-br from-blue-500 to-indigo-600',
  iconShadow: 'shadow-lg shadow-blue-500/25',
  ringColor: 'ring-blue-100',
  pillBg: 'bg-blue-100/80 text-blue-700',
  accentBar: 'from-blue-500 to-indigo-600',
  border: 'border-blue-200/80 hover:border-blue-400',
};

export const CATEGORY_ICON_STYLES: Record<string, CategoryVisualStyle> = {
  Sparkles: {
    cardBg: 'bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/70',
    iconGradient: 'bg-gradient-to-br from-emerald-500 to-teal-600',
    iconShadow: 'shadow-lg shadow-emerald-500/30',
    ringColor: 'ring-emerald-100',
    pillBg: 'bg-emerald-100/80 text-emerald-700',
    accentBar: 'from-emerald-500 to-teal-600',
    border: 'border-emerald-200/80 hover:border-emerald-400',
  },
  Zap: {
    cardBg: 'bg-gradient-to-br from-amber-50/90 via-white to-orange-50/70',
    iconGradient: 'bg-gradient-to-br from-amber-500 to-orange-600',
    iconShadow: 'shadow-lg shadow-amber-500/30',
    ringColor: 'ring-amber-100',
    pillBg: 'bg-amber-100/80 text-amber-800',
    accentBar: 'from-amber-500 to-orange-600',
    border: 'border-amber-200/80 hover:border-amber-400',
  },
  Droplets: {
    cardBg: 'bg-gradient-to-br from-sky-50/90 via-white to-blue-50/70',
    iconGradient: 'bg-gradient-to-br from-sky-500 to-blue-600',
    iconShadow: 'shadow-lg shadow-sky-500/30',
    ringColor: 'ring-sky-100',
    pillBg: 'bg-sky-100/80 text-sky-800',
    accentBar: 'from-sky-500 to-blue-600',
    border: 'border-sky-200/80 hover:border-sky-400',
  },
  Snowflake: {
    cardBg: 'bg-gradient-to-br from-cyan-50/90 via-white to-teal-50/70',
    iconGradient: 'bg-gradient-to-br from-cyan-500 to-sky-600',
    iconShadow: 'shadow-lg shadow-cyan-500/30',
    ringColor: 'ring-cyan-100',
    pillBg: 'bg-cyan-100/80 text-cyan-800',
    accentBar: 'from-cyan-500 to-sky-600',
    border: 'border-cyan-200/80 hover:border-cyan-400',
  },
  Refrigerator: {
    cardBg: 'bg-gradient-to-br from-orange-50/90 via-white to-amber-50/70',
    iconGradient: 'bg-gradient-to-br from-orange-500 to-red-500',
    iconShadow: 'shadow-lg shadow-orange-500/30',
    ringColor: 'ring-orange-100',
    pillBg: 'bg-orange-100/80 text-orange-800',
    accentBar: 'from-orange-500 to-red-500',
    border: 'border-orange-200/80 hover:border-orange-400',
  },
  WashingMachine: {
    cardBg: 'bg-gradient-to-br from-lime-50/90 via-white to-emerald-50/70',
    iconGradient: 'bg-gradient-to-br from-lime-500 to-emerald-600',
    iconShadow: 'shadow-lg shadow-lime-500/30',
    ringColor: 'ring-lime-100',
    pillBg: 'bg-lime-100/80 text-lime-800',
    accentBar: 'from-lime-500 to-emerald-600',
    border: 'border-lime-200/80 hover:border-lime-400',
  },
  Paintbrush: {
    cardBg: 'bg-gradient-to-br from-pink-50/90 via-white to-fuchsia-50/70',
    iconGradient: 'bg-gradient-to-br from-pink-500 to-fuchsia-600',
    iconShadow: 'shadow-lg shadow-pink-500/30',
    ringColor: 'ring-pink-100',
    pillBg: 'bg-pink-100/80 text-pink-700',
    accentBar: 'from-pink-500 to-fuchsia-600',
    border: 'border-pink-200/80 hover:border-pink-400',
  },
  Hammer: {
    cardBg: 'bg-gradient-to-br from-amber-50/90 via-white to-yellow-50/70',
    iconGradient: 'bg-gradient-to-br from-amber-600 to-yellow-600',
    iconShadow: 'shadow-lg shadow-amber-500/30',
    ringColor: 'ring-amber-100',
    pillBg: 'bg-amber-100/80 text-amber-800',
    accentBar: 'from-amber-600 to-yellow-600',
    border: 'border-amber-200/80 hover:border-amber-400',
  },
  Truck: {
    cardBg: 'bg-gradient-to-br from-blue-50/90 via-white to-indigo-50/70',
    iconGradient: 'bg-gradient-to-br from-blue-500 to-indigo-600',
    iconShadow: 'shadow-lg shadow-blue-500/30',
    ringColor: 'ring-blue-100',
    pillBg: 'bg-blue-100/80 text-blue-700',
    accentBar: 'from-blue-500 to-indigo-600',
    border: 'border-blue-200/80 hover:border-blue-400',
  },
  Filter: {
    cardBg: 'bg-gradient-to-br from-teal-50/90 via-white to-cyan-50/70',
    iconGradient: 'bg-gradient-to-br from-teal-500 to-cyan-600',
    iconShadow: 'shadow-lg shadow-teal-500/30',
    ringColor: 'ring-teal-100',
    pillBg: 'bg-teal-100/80 text-teal-800',
    accentBar: 'from-teal-500 to-cyan-600',
    border: 'border-teal-200/80 hover:border-teal-400',
  },
  Bug: {
    cardBg: 'bg-gradient-to-br from-rose-50/90 via-white to-red-50/70',
    iconGradient: 'bg-gradient-to-br from-rose-500 to-red-600',
    iconShadow: 'shadow-lg shadow-rose-500/30',
    ringColor: 'ring-rose-100',
    pillBg: 'bg-rose-100/80 text-rose-700',
    accentBar: 'from-rose-500 to-red-600',
    border: 'border-rose-200/80 hover:border-rose-400',
  },
  Car: {
    cardBg: 'bg-gradient-to-br from-indigo-50/90 via-white to-violet-50/70',
    iconGradient: 'bg-gradient-to-br from-indigo-500 to-purple-600',
    iconShadow: 'shadow-lg shadow-indigo-500/30',
    ringColor: 'ring-indigo-100',
    pillBg: 'bg-indigo-100/80 text-indigo-700',
    accentBar: 'from-indigo-500 to-purple-600',
    border: 'border-indigo-200/80 hover:border-indigo-400',
  },
  Key: {
    cardBg: 'bg-gradient-to-br from-sky-50/90 via-white to-indigo-50/70',
    iconGradient: 'bg-gradient-to-br from-sky-600 to-indigo-600',
    iconShadow: 'shadow-lg shadow-sky-500/30',
    ringColor: 'ring-sky-100',
    pillBg: 'bg-sky-100/80 text-sky-800',
    accentBar: 'from-sky-600 to-indigo-600',
    border: 'border-sky-200/80 hover:border-sky-400',
  },
  Wrench: {
    cardBg: 'bg-gradient-to-br from-blue-50/90 via-white to-sky-50/70',
    iconGradient: 'bg-gradient-to-br from-blue-600 to-indigo-700',
    iconShadow: 'shadow-lg shadow-blue-500/30',
    ringColor: 'ring-blue-100',
    pillBg: 'bg-blue-100/80 text-blue-700',
    accentBar: 'from-blue-600 to-indigo-700',
    border: 'border-blue-200/80 hover:border-blue-400',
  },
  CarFront: {
    cardBg: 'bg-gradient-to-br from-violet-50/90 via-white to-purple-50/70',
    iconGradient: 'bg-gradient-to-br from-violet-600 to-purple-700',
    iconShadow: 'shadow-lg shadow-violet-500/30',
    ringColor: 'ring-violet-100',
    pillBg: 'bg-violet-100/80 text-violet-700',
    accentBar: 'from-violet-600 to-purple-700',
    border: 'border-violet-200/80 hover:border-violet-400',
  },
  Sun: {
    cardBg: 'bg-gradient-to-br from-amber-50/90 via-white to-orange-50/70',
    iconGradient: 'bg-gradient-to-br from-amber-500 to-orange-600',
    iconShadow: 'shadow-lg shadow-amber-500/30',
    ringColor: 'ring-amber-100',
    pillBg: 'bg-amber-100/80 text-amber-800',
    accentBar: 'from-amber-500 to-orange-600',
    border: 'border-amber-200/80 hover:border-amber-400',
  },
  Sparkle: {
    cardBg: 'bg-gradient-to-br from-pink-50/90 via-white to-rose-50/70',
    iconGradient: 'bg-gradient-to-br from-pink-500 to-rose-600',
    iconShadow: 'shadow-lg shadow-pink-500/30',
    ringColor: 'ring-pink-100',
    pillBg: 'bg-pink-100/80 text-pink-700',
    accentBar: 'from-pink-500 to-rose-600',
    border: 'border-pink-200/80 hover:border-pink-400',
  },
  Camera: {
    cardBg: 'bg-gradient-to-br from-purple-50/90 via-white to-fuchsia-50/70',
    iconGradient: 'bg-gradient-to-br from-purple-500 to-fuchsia-600',
    iconShadow: 'shadow-lg shadow-purple-500/30',
    ringColor: 'ring-purple-100',
    pillBg: 'bg-purple-100/80 text-purple-700',
    accentBar: 'from-purple-500 to-fuchsia-600',
    border: 'border-purple-200/80 hover:border-purple-400',
  },
  Utensils: {
    cardBg: 'bg-gradient-to-br from-orange-50/90 via-white to-amber-50/70',
    iconGradient: 'bg-gradient-to-br from-orange-500 to-amber-600',
    iconShadow: 'shadow-lg shadow-orange-500/30',
    ringColor: 'ring-orange-100',
    pillBg: 'bg-orange-100/80 text-orange-800',
    accentBar: 'from-orange-500 to-amber-600',
    border: 'border-orange-200/80 hover:border-orange-400',
  },
  HardHat: {
    cardBg: 'bg-gradient-to-br from-yellow-50/90 via-white to-amber-50/70',
    iconGradient: 'bg-gradient-to-br from-yellow-500 to-amber-600',
    iconShadow: 'shadow-lg shadow-yellow-500/30',
    ringColor: 'ring-yellow-100',
    pillBg: 'bg-yellow-100/80 text-yellow-800',
    accentBar: 'from-yellow-500 to-amber-600',
    border: 'border-yellow-200/80 hover:border-yellow-400',
  },
  Video: {
    cardBg: 'bg-gradient-to-br from-cyan-50/90 via-white to-blue-50/70',
    iconGradient: 'bg-gradient-to-br from-cyan-600 to-blue-600',
    iconShadow: 'shadow-lg shadow-cyan-500/30',
    ringColor: 'ring-cyan-100',
    pillBg: 'bg-cyan-100/80 text-cyan-800',
    accentBar: 'from-cyan-600 to-blue-600',
    border: 'border-cyan-200/80 hover:border-cyan-400',
  },
  Scissors: {
    cardBg: 'bg-gradient-to-br from-rose-50/90 via-white to-pink-50/70',
    iconGradient: 'bg-gradient-to-br from-rose-500 to-pink-600',
    iconShadow: 'shadow-lg shadow-rose-500/30',
    ringColor: 'ring-rose-100',
    pillBg: 'bg-rose-100/80 text-rose-700',
    accentBar: 'from-rose-500 to-pink-600',
    border: 'border-rose-200/80 hover:border-rose-400',
  },
  Tv: {
    cardBg: 'bg-gradient-to-br from-indigo-50/90 via-white to-blue-50/70',
    iconGradient: 'bg-gradient-to-br from-indigo-500 to-blue-600',
    iconShadow: 'shadow-lg shadow-indigo-500/30',
    ringColor: 'ring-indigo-100',
    pillBg: 'bg-indigo-100/80 text-indigo-700',
    accentBar: 'from-indigo-500 to-blue-600',
    border: 'border-indigo-200/80 hover:border-indigo-400',
  },
  Flame: {
    cardBg: 'bg-gradient-to-br from-red-50/90 via-white to-orange-50/70',
    iconGradient: 'bg-gradient-to-br from-red-600 to-orange-600',
    iconShadow: 'shadow-lg shadow-red-500/30',
    ringColor: 'ring-red-100',
    pillBg: 'bg-red-100/80 text-red-700',
    accentBar: 'from-red-600 to-orange-600',
    border: 'border-red-200/80 hover:border-red-400',
  },
  Home: {
    cardBg: 'bg-gradient-to-br from-teal-50/90 via-white to-cyan-50/70',
    iconGradient: 'bg-gradient-to-br from-teal-500 to-cyan-600',
    iconShadow: 'shadow-lg shadow-teal-500/30',
    ringColor: 'ring-teal-100',
    pillBg: 'bg-teal-100/80 text-teal-800',
    accentBar: 'from-teal-500 to-cyan-600',
    border: 'border-teal-200/80 hover:border-teal-400',
  },
};

export const getCategoryStyle = (iconName: string): CategoryVisualStyle =>
  CATEGORY_ICON_STYLES[iconName] || DEFAULT_STYLE;

export { CategoryServiceIcon as CategoryAutomotiveIcon, Waves };
