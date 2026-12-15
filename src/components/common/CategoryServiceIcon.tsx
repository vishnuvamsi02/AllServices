'use client';

import React from 'react';
import {
  Sparkles,
  Zap,
  Droplets,
  Snowflake,
  ThermometerSnowflake,
  Waves,
  Paintbrush,
  Hammer,
  Truck,
  Filter,
  Bug,
  Car,
  KeyRound,
  Bike,
  Wrench,
  Sun,
  Wand2,
  Camera,
  UtensilsCrossed,
  HardHat,
  Cctv,
  Scissors,
  Tv,
  Flame,
  Layers,
  Grid2X2,
} from 'lucide-react';

interface CategoryServiceIconProps {
  iconName: string;
  className?: string;
}

export const CategoryServiceIcon: React.FC<CategoryServiceIconProps> = ({
  iconName,
  className = 'w-7 h-7',
}) => {
  switch (iconName) {
    case 'Sparkles': // House Cleaning
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M10 19L18 9L26 19V28H10V19Z" fill="white" fillOpacity="0.24" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M6.5 19.5L18 7L29.5 19.5" stroke="#FDE047" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M27.5 6L28.5 8.5L31 9.5L28.5 10.5L27.5 13L26.5 10.5L24 9.5L26.5 8.5L27.5 6Z" fill="#FDE047" />
          <rect x="15.5" y="21" width="5" height="7" rx="1" fill="#FDE047" />
        </svg>
      );

    case 'Zap': // Electricians
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <circle cx="18" cy="18" r="12" fill="white" fillOpacity="0.2" stroke="currentColor" strokeWidth="2.2" />
          <path d="M20 7L11 20H18L16 29L25 16H18L20 7Z" fill="#FDE047" stroke="white" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      );

    case 'Droplets': // Plumbers
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M8 15H24V20H18L14 23V20H8V15Z" fill="white" fillOpacity="0.24" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M12 10H20M16 10V15" stroke="#FDE047" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M26 20C26 20 30 24.2 30 27C30 29.2 28.2 31 26 31C23.8 31 22 29.2 22 27C22 24.2 26 20 26 20Z" fill="#BAE6FD" stroke="white" strokeWidth="1.4" />
        </svg>
      );

    case 'Snowflake': // AC Repair
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="5" y="9" width="26" height="12" rx="3.5" fill="white" fillOpacity="0.24" stroke="currentColor" strokeWidth="2.2" />
          <path d="M9 17.5H27" stroke="#FDE047" strokeWidth="2" strokeLinecap="round" />
          <path d="M12 24C11.5 26 12.5 27.5 11.5 29.5M18 24C17.5 26 18.5 27.5 17.5 29.5M24 24C23.5 26 24.5 27.5 23.5 29.5" stroke="#BAE6FD" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'Refrigerator': // Fridge Repair
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="9" y="6" width="18" height="24" rx="3" fill="white" fillOpacity="0.24" stroke="currentColor" strokeWidth="2.2" />
          <path d="M9 15H27" stroke="currentColor" strokeWidth="2.2" />
          <path d="M13 10V12.5M13 18.5V23.5" stroke="#FDE047" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'WashingMachine': // Washing Machine
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="7" y="6" width="22" height="24" rx="3.5" fill="white" fillOpacity="0.24" stroke="currentColor" strokeWidth="2.2" />
          <path d="M7 12H29" stroke="currentColor" strokeWidth="2" />
          <circle cx="11.5" cy="9" r="1.2" fill="#FDE047" />
          <circle cx="15" cy="9" r="1.2" fill="#A7F3D0" />
          <circle cx="18" cy="21" r="6" fill="white" fillOpacity="0.2" stroke="#FDE047" strokeWidth="2.2" />
          <path d="M13.5 21.5C15.5 19.5 20.5 23.5 22.5 20.5" stroke="#BAE6FD" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'Paintbrush': // Painters
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="7" y="7" width="18" height="7" rx="2.5" fill="#FDE047" stroke="currentColor" strokeWidth="2" />
          <path d="M25 10.5H28.5V16.5L18 19.5V29" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="15.5" y="24" width="5" height="6" rx="1.5" fill="white" fillOpacity="0.3" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );

    case 'Hammer': // Wood Works
      return <Hammer className={className} strokeWidth={2.2} />;

    case 'Truck': // Packers & Movers
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="4.5" y="10" width="17" height="13" rx="2" fill="white" fillOpacity="0.24" stroke="currentColor" strokeWidth="2.2" />
          <path d="M21.5 14H27.5L31 18V23H21.5V14Z" fill="#FDE047" fillOpacity="0.85" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="10.5" cy="25.5" r="2.8" fill="#FDE047" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="26" cy="25.5" r="2.8" fill="#FDE047" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );

    case 'Filter': // Water Purifier RO
      return <Filter className={className} strokeWidth={2.2} />;

    case 'Bug': // Pest Control
      return <Bug className={className} strokeWidth={2.2} />;

    case 'Car': // Car Drivers
      return <Car className={className} strokeWidth={2.2} />;

    case 'Key': // Car Travels & Taxis
      return <KeyRound className={className} strokeWidth={2.2} />;

    case 'Wrench': // Bike & Scooter Care
      return <Bike className={className} strokeWidth={2.2} />;

    case 'CarFront': // Car Mechanic
      return <Wrench className={className} strokeWidth={2.2} />;

    case 'Sun': // Purohith
      return <Sun className={className} strokeWidth={2.2} />;

    case 'Sparkle': // Beauty Services
      return <Wand2 className={className} strokeWidth={2.2} />;

    case 'Camera': // Photographers
      return <Camera className={className} strokeWidth={2.2} />;

    case 'Utensils': // Catering & Cooks
      return <UtensilsCrossed className={className} strokeWidth={2.2} />;

    case 'HardHat': // Builders & Contractors
      return <HardHat className={className} strokeWidth={2.2} />;

    case 'Video': // CCTV Installation
      return <Cctv className={className} strokeWidth={2.2} />;

    case 'Scissors': // Tailoring
      return <Scissors className={className} strokeWidth={2.2} />;

    case 'Tv': // TV & Dish
      return <Tv className={className} strokeWidth={2.2} />;

    case 'Flame': // Welders & Iron
      return <Flame className={className} strokeWidth={2.2} />;

    case 'Layers': // Ceiling & POP
      return <Layers className={className} strokeWidth={2.2} />;

    case 'Grid': // Tiles & Marbles
      return <Grid2X2 className={className} strokeWidth={2.2} />;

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
};

export const getCategoryStyle = (iconName: string): CategoryVisualStyle =>
  CATEGORY_ICON_STYLES[iconName] || DEFAULT_STYLE;

export { CategoryServiceIcon as CategoryAutomotiveIcon, Waves };
