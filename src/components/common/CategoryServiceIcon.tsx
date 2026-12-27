'use client';

import React from 'react';
import { Waves } from 'lucide-react';

interface CategoryServiceIconProps {
  iconName: string;
  className?: string;
}

/**
 * Bespoke A2Z Minimalist Soft-Editorial Duotone Icon Set (48x48 unified viewBox).
 * Clean geometric silhouettes, soft pastel halos, subtle two-tone gradients, and
 * delicate micro-accents designed for airy squircle category tiles.
 */
export const CategoryServiceIcon: React.FC<CategoryServiceIconProps> = ({
  iconName,
  className = 'w-10 h-10',
}) => {
  switch (iconName) {
    case 'Sparkles': // House Cleaning: minimalist spray bottle + sparkling diamond stars
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="a2z_clean_body" x1="16" y1="20" x2="31" y2="40" gradientUnits="userSpaceOnUse">
              <stop stopColor="#2DD4BF" />
              <stop offset="1" stopColor="#0D9488" />
            </linearGradient>
          </defs>
          <circle cx="24" cy="25" r="16" fill="#CCFBF1" fillOpacity="0.65" />
          <ellipse cx="23" cy="40" rx="10" ry="2.2" fill="#0F766E" fillOpacity="0.14" />
          {/* Spray nozzle */}
          <path d="M19 14H28L31.5 11.5H20.5L19 14Z" fill="#0F172A" />
          <path d="M26 14L29 18.5" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="20.5" y="14" width="5" height="6" rx="1.5" fill="#FDE68A" />
          {/* Bottle */}
          <path d="M17.5 24C17.5 21.2 19.8 19.5 23 19.5C26.2 19.5 28.5 21.2 28.5 24L30 35C30 37.5 28 39.5 25.5 39.5H20.5C18 39.5 16 37.5 16 35L17.5 24Z" fill="url(#a2z_clean_body)" />
          <rect x="19" y="26.5" width="8" height="7" rx="2" fill="white" fillOpacity="0.88" />
          <path d="M21 30H25" stroke="#0D9488" strokeWidth="1.8" strokeLinecap="round" />
          {/* Sparkles & mist */}
          <path d="M35.5 10L36.7 13L39.7 14.2L36.7 15.4L35.5 18.4L34.3 15.4L31.3 14.2L34.3 13L35.5 10Z" fill="#F59E0B" />
          <path d="M11 19L11.8 21L13.8 21.8L11.8 22.6L11 24.6L10.2 22.6L8.2 21.8L10.2 21L11 19Z" fill="#14B8A6" />
          <circle cx="34.5" cy="21" r="1.4" fill="#0D9488" fillOpacity="0.55" />
          <circle cx="37.5" cy="24" r="1.1" fill="#0D9488" fillOpacity="0.4" />
        </svg>
      );

    case 'Zap': // Electricians: luminous power ring + sculpted lightning bolt + circuit node
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="a2z_zap_bolt" x1="18" y1="9" x2="30" y2="39" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FDE047" />
              <stop offset="0.55" stopColor="#F59E0B" />
              <stop offset="1" stopColor="#EA580C" />
            </linearGradient>
          </defs>
          <circle cx="24" cy="24" r="16" fill="#FEF3C7" fillOpacity="0.75" />
          <circle cx="24" cy="24" r="12.5" stroke="#F59E0B" strokeWidth="1.6" strokeDasharray="3.5 3.5" strokeOpacity="0.55" />
          <ellipse cx="24" cy="40" rx="9" ry="2" fill="#B45309" fillOpacity="0.14" />
          {/* Plug pins at top-left accent */}
          <path d="M12 14L15 17" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.7" />
          <circle cx="11" cy="13" r="1.8" fill="#0EA5E9" />
          <circle cx="37" cy="34" r="2" fill="#F59E0B" fillOpacity="0.7" />
          {/* Sculpted bolt */}
          <path d="M26.5 8.5L13.5 25.5H23L20.5 39.5L34.5 21.5H24.5L26.5 8.5Z" fill="url(#a2z_zap_bolt)" stroke="#FFFBEB" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M25.5 12L17 23H22.5" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.7" />
        </svg>
      );

    case 'Droplets': // Plumbers: sleek brushed-steel faucet + translucent layered drop
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="a2z_pl_pipe" x1="8" y1="16" x2="32" y2="26" gradientUnits="userSpaceOnUse">
              <stop stopColor="#475569" />
              <stop offset="0.5" stopColor="#94A3B8" />
              <stop offset="1" stopColor="#334155" />
            </linearGradient>
            <linearGradient id="a2z_pl_drop" x1="29" y1="25" x2="36" y2="41" gradientUnits="userSpaceOnUse">
              <stop stopColor="#7DD3FC" />
              <stop offset="0.6" stopColor="#0EA5E9" />
              <stop offset="1" stopColor="#0369A1" />
            </linearGradient>
          </defs>
          <circle cx="24" cy="25" r="16" fill="#E0F2FE" fillOpacity="0.75" />
          <ellipse cx="24" cy="40.5" rx="11" ry="2" fill="#0369A1" fillOpacity="0.14" />
          {/* Valve handle */}
          <rect x="14" y="11" width="11" height="3.2" rx="1.6" fill="#F97316" />
          <rect x="18" y="14.2" width="3" height="4.5" fill="#64748B" />
          {/* Pipe body */}
          <path d="M8 18.5H27C30.3 18.5 33 21.2 33 24.5V26H27V24.5C27 24.2 26.8 24 26.5 24H8V18.5Z" fill="url(#a2z_pl_pipe)" />
          <rect x="8" y="17" width="3.2" height="8.5" rx="1.4" fill="#1E293B" />
          {/* Water drop */}
          <path d="M30 27.5C30 27.5 36.2 33.4 36.2 36.9C36.2 39.8 33.5 41.8 30 41.8C26.5 41.8 23.8 39.8 23.8 36.9C23.8 33.4 30 27.5 30 27.5Z" fill="url(#a2z_pl_drop)" />
          <path d="M27.8 35.8C27.8 34.4 28.6 33.2 29.4 32.3" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.8" />
          <circle cx="15" cy="32" r="2.2" fill="#38BDF8" fillOpacity="0.35" />
          <circle cx="19" cy="36" r="1.4" fill="#0EA5E9" fillOpacity="0.4" />
        </svg>
      );

    case 'Snowflake': // AC Repair: minimal wall-mount split AC + cool breeze waves + snowflake
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="a2z_ac_unit" x1="7" y1="12" x2="41" y2="25" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFFFFF" />
              <stop offset="1" stopColor="#BAE6FD" />
            </linearGradient>
          </defs>
          <circle cx="24" cy="25" r="16" fill="#ECFEFF" fillOpacity="0.85" />
          <rect x="6.5" y="12.5" width="35" height="14" rx="5" fill="url(#a2z_ac_unit)" stroke="#0284C7" strokeWidth="1.4" />
          <rect x="11" y="21.5" width="26" height="2.4" rx="1.2" fill="#0369A1" />
          <rect x="12" y="16.5" width="8" height="2" rx="1" fill="#BAE6FD" />
          <circle cx="35.5" cy="17.2" r="1.8" fill="#10B981" />
          {/* Cool breeze arcs */}
          <path d="M14 29.5C12.5 32.5 14.5 35 13 38" stroke="#06B6D4" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M24 29.5C22.5 32.5 24.5 35 23 38" stroke="#0284C7" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M34 29.5C32.5 32.5 34.5 35 33 38" stroke="#06B6D4" strokeWidth="2.2" strokeLinecap="round" />
          {/* Crisp mini snowflake */}
          <path d="M24 31.5V37.5M21.4 33L26.6 36M26.6 33L21.4 36" stroke="#38BDF8" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.0" />
          <circle cx="18.8" cy="34" r="1.3" fill="#7DD3FC" />
          <circle cx="29.2" cy="34" r="1.3" fill="#7DD3FC" />
        </svg>
      );

    case 'Refrigerator': // Fridge Repair: sleek matte-slate double door fridge + ice glint
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="a2z_fr_body" x1="13" y1="8" x2="34" y2="40" gradientUnits="userSpaceOnUse">
              <stop stopColor="#E2E8F0" />
              <stop offset="0.5" stopColor="#CBD5E1" />
              <stop offset="1" stopColor="#64748B" />
            </linearGradient>
          </defs>
          <circle cx="24" cy="25" r="16" fill="#FFEDD5" fillOpacity="0.6" />
          <ellipse cx="24" cy="40.5" rx="10" ry="2" fill="#475569" fillOpacity="0.18" />
          <rect x="13" y="8" width="22" height="31.5" rx="5" fill="url(#a2z_fr_body)" stroke="#475569" strokeWidth="1.2" />
          <path d="M13 20.5H35" stroke="#475569" strokeWidth="1.6" />
          {/* Handles */}
          <rect x="16.5" y="12.5" width="2.5" height="5" rx="1.25" fill="#F97316" />
          <rect x="16.5" y="24" width="2.5" height="8" rx="1.25" fill="#F97316" />
          {/* Cool badge */}
          <circle cx="31.5" cy="31.5" r="6.5" fill="#0EA5E9" stroke="white" strokeWidth="1.8" />
          <path d="M31.5 28V35M28.5 29.8L34.5 33.2M34.5 29.8L28.5 33.2" stroke="white" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );

    case 'WashingMachine': // Washing Machine: crisp front loader + swirling aqua drum
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="a2z_wm_drum" x1="17" y1="21" x2="31" y2="35" gradientUnits="userSpaceOnUse">
              <stop stopColor="#38BDF8" />
              <stop offset="1" stopColor="#0284C7" />
            </linearGradient>
          </defs>
          <circle cx="24" cy="25" r="16" fill="#ECFCCB" fillOpacity="0.7" />
          <ellipse cx="24" cy="40.5" rx="11.5" ry="2" fill="#334155" fillOpacity="0.14" />
          <rect x="10.5" y="9" width="27" height="30.5" rx="5" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.4" />
          <path d="M10.5 16.5H37.5" stroke="#CBD5E1" strokeWidth="1.4" />
          <circle cx="15.8" cy="12.8" r="1.6" fill="#84CC16" />
          <circle cx="20.4" cy="12.8" r="1.6" fill="#F59E0B" />
          <rect x="27" y="11.6" width="6.5" height="2.4" rx="1.2" fill="#CBD5E1" />
          {/* Drum */}
          <circle cx="24" cy="28" r="8.2" fill="url(#a2z_wm_drum)" stroke="#E2E8F0" strokeWidth="2.2" />
          <path d="M18.2 28.5C20.5 25.5 27.5 31 29.8 27" stroke="white" strokeWidth="2.1" strokeLinecap="round" strokeOpacity="0.9" />
          <circle cx="21" cy="24.5" r="1.2" fill="white" fillOpacity="0.75" />
          <circle cx="26.5" cy="31.5" r="1" fill="white" fillOpacity="0.65" />
        </svg>
      );

    case 'Paintbrush': // Painters: vibrant paint swatch stroke + modern roller
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="a2z_pt_roll" x1="10" y1="10" x2="31" y2="19" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F472B6" />
              <stop offset="1" stopColor="#DB2777" />
            </linearGradient>
          </defs>
          <circle cx="24" cy="25" r="16" fill="#FCE7F3" fillOpacity="0.7" />
          {/* Paint stripe behind */}
          <rect x="12" y="14" width="17" height="22" rx="4" fill="#FBCFE8" fillOpacity="0.6" />
          <rect x="10" y="9.5" width="22" height="9" rx="4" fill="url(#a2z_pt_roll)" />
          <rect x="13" y="11.5" width="14" height="2" rx="1" fill="white" fillOpacity="0.55" />
          {/* Roller arm */}
          <path d="M32 14H36.5V21.5L23.5 24.5V29.5" stroke="#334155" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          {/* Handle */}
          <rect x="20.5" y="29" width="6" height="10.5" rx="3" fill="#0F172A" />
          <rect x="22" y="31.5" width="3" height="2" rx="1" fill="#FBBF24" />
          <circle cx="15" cy="31" r="2.2" fill="#EC4899" fillOpacity="0.4" />
        </svg>
      );

    case 'Hammer': // Wood Works: minimalist carpentry mallet + warm timber plank
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="a2z_wd_plank" x1="9" y1="30" x2="39" y2="39" gradientUnits="userSpaceOnUse">
              <stop stopColor="#D97706" />
              <stop offset="1" stopColor="#92400E" />
            </linearGradient>
          </defs>
          <circle cx="24" cy="25" r="16" fill="#FEF3C7" fillOpacity="0.65" />
          {/* Timber plank */}
          <rect x="9" y="31" width="30" height="7.5" rx="2.5" fill="url(#a2z_wd_plank)" />
          <path d="M13 34.5H28" stroke="#FDE68A" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.5" />
          {/* Nail */}
          <path d="M16.5 26V31" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
          <rect x="14.5" y="25" width="4" height="1.8" rx="0.9" fill="#334155" />
          {/* Angled Hammer */}
          <g transform="rotate(-24 27 20)">
            <rect x="25.5" y="13" width="4.2" height="17" rx="2.1" fill="#F59E0B" />
            <rect x="18" y="9" width="19" height="6.8" rx="2.6" fill="#1E293B" />
            <rect x="20" y="10.5" width="7" height="1.8" rx="0.9" fill="#94A3B8" />
          </g>
        </svg>
      );

    case 'Truck': // Packers & Movers: clean modern box truck + speed lines
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="a2z_tr_box" x1="8" y1="14" x2="29" y2="30" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FBBF24" />
              <stop offset="1" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <circle cx="24" cy="25" r="16" fill="#DBEAFE" fillOpacity="0.65" />
          <ellipse cx="24" cy="36.5" rx="15" ry="2" fill="#1E293B" fillOpacity="0.14" />
          {/* Speed lines */}
          <path d="M5 19H9M4 23.5H8" stroke="#60A5FA" strokeWidth="1.8" strokeLinecap="round" />
          {/* Cargo box */}
          <rect x="10" y="14" width="19" height="17" rx="3" fill="url(#a2z_tr_box)" />
          <path d="M16 14V21L19.5 19L23 21V14" fill="#FEF3C7" fillOpacity="0.7" />
          {/* Cab */}
          <path d="M29 19H36L40 24.5V31H29V19Z" fill="#2563EB" />
          <path d="M31.5 21.5H35L37.5 25H31.5V21.5Z" fill="#DBEAFE" />
          {/* Wheels */}
          <circle cx="17" cy="32.5" r="4" fill="#0F172A" />
          <circle cx="17" cy="32.5" r="1.7" fill="#E2E8F0" />
          <circle cx="34.5" cy="32.5" r="4" fill="#0F172A" />
          <circle cx="34.5" cy="32.5" r="1.7" fill="#E2E8F0" />
        </svg>
      );

    case 'Filter': // Water Purifier: crisp RO purifier cylinders + purity shield
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="a2z_ro_glass" x1="17" y1="12" x2="31" y2="34" gradientUnits="userSpaceOnUse">
              <stop stopColor="#E0F2FE" />
              <stop offset="1" stopColor="#38BDF8" />
            </linearGradient>
          </defs>
          <circle cx="24" cy="25" r="16" fill="#E0F2FE" fillOpacity="0.75" />
          {/* Top manifold bar */}
          <rect x="11" y="10" width="26" height="4.5" rx="2.2" fill="#0369A1" />
          {/* 3 Filter Cartridges */}
          <rect x="12.5" y="14.5" width="6.5" height="19" rx="3" fill="url(#a2z_ro_glass)" stroke="#0284C7" strokeWidth="1.2" />
          <rect x="20.75" y="14.5" width="6.5" height="19" rx="3" fill="url(#a2z_ro_glass)" stroke="#0284C7" strokeWidth="1.2" />
          <rect x="29" y="14.5" width="6.5" height="19" rx="3" fill="url(#a2z_ro_glass)" stroke="#0284C7" strokeWidth="1.2" />
          {/* Purity badge */}
          <circle cx="33.5" cy="33.5" r="6.5" fill="#10B981" stroke="white" strokeWidth="1.8" />
          <path d="M30.8 33.5L32.6 35.3L36.2 31.7" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15.7 36.5C15.7 36.5 18 38.6 18 39.8C18 40.9 17 41.7 15.7 41.7C14.4 41.7 13.4 40.9 13.4 39.8C13.4 38.6 15.7 36.5 15.7 36.5Z" fill="#0EA5E9" />
        </svg>
      );

    case 'Bug': // Pest Control: sleek spray bottle + protective shield badge
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="25" r="16" fill="#DCFCE7" fillOpacity="0.65" />
          {/* Spray Bottle */}
          <path d="M15 14H23L26 11.5H16.5L15 14Z" fill="#1E293B" />
          <rect x="16.5" y="14" width="4.5" height="5" rx="1.2" fill="#94A3B8" />
          <path d="M13 22.5C13 20.5 14.8 19 17.5 19H20C22.7 19 24.5 20.5 24.5 22.5V35.5C24.5 37.5 22.8 39 20.8 39H16.7C14.7 39 13 37.5 13 35.5V22.5Z" fill="#0EA5E9" />
          <rect x="15" y="25" width="7.5" height="6.5" rx="1.8" fill="white" fillOpacity="0.88" />
          {/* Shield with check */}
          <path d="M32 22L39.5 25V30.5C39.5 35.2 36.3 38.5 32 40C27.7 38.5 24.5 35.2 24.5 30.5V25L32 22Z" fill="#10B981" stroke="white" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M29.2 31L31.2 33L35 29" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Mist dots */}
          <circle cx="29" cy="14" r="1.4" fill="#38BDF8" />
          <circle cx="33" cy="16" r="1.1" fill="#38BDF8" fillOpacity="0.7" />
          <circle cx="31.5" cy="11.5" r="1" fill="#38BDF8" fillOpacity="0.5" />
        </svg>
      );

    case 'Car': // Car Drivers: sleek side-view amber sedan + driver pin badge
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="25" r="16" fill="#DBEAFE" fillOpacity="0.7" />
          <ellipse cx="24" cy="36.5" rx="15" ry="2" fill="#1E293B" fillOpacity="0.14" />
          {/* Driver badge behind */}
          <rect x="16" y="10" width="16" height="10" rx="2.5" fill="#FFFFFF" stroke="#60A5FA" strokeWidth="1.3" />
          <circle cx="21" cy="15" r="2.2" fill="#3B82F6" />
          <path d="M25.5 14H29.5M25.5 16.8H28.2" stroke="#93C5FD" strokeWidth="1.4" strokeLinecap="round" />
          {/* Car body */}
          <path d="M9 28L12.5 22.5C13.5 21 15 20 16.8 20H29.2C31 20 32.5 21 33.5 22.5L38 26.5C39.2 27.5 39.8 29 39.8 30.5V32.5H8.2V30C8.2 29.2 8.5 28.5 9 28Z" fill="#F59E0B" />
          <path d="M14.8 22.5H28.5C29.5 22.5 30.4 23 31 23.8L33 26.5H13L14.8 22.5Z" fill="#FEF3C7" />
          {/* Wheels */}
          <circle cx="15.5" cy="33" r="4" fill="#0F172A" />
          <circle cx="15.5" cy="33" r="1.7" fill="#E2E8F0" />
          <circle cx="32.5" cy="33" r="4" fill="#0F172A" />
          <circle cx="32.5" cy="33" r="1.7" fill="#E2E8F0" />
        </svg>
      );

    case 'Key': // Car Travels & Taxis: front indigo car + golden floating key
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="25" r="16" fill="#E0E7FF" fillOpacity="0.7" />
          <ellipse cx="24" cy="38.5" rx="12" ry="2" fill="#1E293B" fillOpacity="0.14" />
          {/* Key */}
          <circle cx="17" cy="13.5" r="4.2" fill="#F59E0B" />
          <circle cx="17" cy="13.5" r="1.6" fill="#FEF3C7" />
          <path d="M21.2 13.5H32.5M28 13.5V16.8M31 13.5V16" stroke="#D97706" strokeWidth="2.4" strokeLinecap="round" />
          {/* Front car */}
          <path d="M12.5 26L15.5 21C16.2 19.8 17.5 19 19 19H29C30.5 19 31.8 19.8 32.5 21L35.5 26V34C35.5 35.1 34.6 36 33.5 36H14.5C13.4 36 12.5 35.1 12.5 34V26Z" fill="#4F46E5" />
          <path d="M16.5 21.5H31.5L33 25.5H15L16.5 21.5Z" fill="#E0E7FF" />
          <circle cx="17" cy="30" r="2.2" fill="#FDE047" />
          <circle cx="31" cy="30" r="2.2" fill="#FDE047" />
          <rect x="20.5" y="30.5" width="7" height="2.2" rx="1.1" fill="#C7D2FE" />
          <rect x="14.5" y="35.5" width="4.5" height="3" rx="1.2" fill="#0F172A" />
          <rect x="29" y="35.5" width="4.5" height="3" rx="1.2" fill="#0F172A" />
        </svg>
      );

    case 'Wrench': // Bike Mechanic: sleek angled wrench + precision gear
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="25" r="16" fill="#E0E7FF" fillOpacity="0.65" />
          {/* Gear accent */}
          <circle cx="31" cy="18" r="7.5" fill="#FDE68A" stroke="#F59E0B" strokeWidth="2.4" strokeDasharray="3.2 2.4" />
          <circle cx="31" cy="18" r="3" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="1.6" />
          {/* Wrench */}
          <path d="M14 35.5L26 23.5C24.8 20.4 26 16.5 29.2 15C30.4 14.5 31.6 14.4 32.7 14.7L29.5 18L31.5 20L34.8 16.8C35.2 18 35 19.3 34.4 20.5C32.9 23.6 29 24.8 26 23.5" fill="none" />
          <path d="M13 33.5C11.8 34.7 11.8 36.6 13 37.8C14.2 39 16.1 39 17.3 37.8L29 26.1C31.5 27.1 34.5 26.3 36.2 24.2L32.8 22.8L31 20L33.5 17.5C31.2 16.7 28.5 17.5 27 19.5C25.9 21 25.6 23 26.2 24.6L13 33.5Z" fill="#334155" />
          <circle cx="15.2" cy="35.6" r="1.5" fill="#E2E8F0" />
          <circle cx="14" cy="16" r="2.2" fill="#6366F1" fillOpacity="0.35" />
        </svg>
      );

    case 'CarFront': // Car Mechanic: car hood silhouette + diagnostic wrench badge
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="25" r="16" fill="#F1F5F9" fillOpacity="0.95" />
          <ellipse cx="24" cy="37" rx="14" ry="2" fill="#0F172A" fillOpacity="0.14" />
          {/* Open Hood Car */}
          <path d="M9 28L12.5 22H25L33 15.5" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M8.5 27.5H31.5V33H8.5V27.5Z" fill="#3B82F6" />
          <path d="M12.5 22H23L25.5 27.5H10.5L12.5 22Z" fill="#DBEAFE" />
          <circle cx="14.5" cy="33.5" r="3.6" fill="#0F172A" />
          <circle cx="14.5" cy="33.5" r="1.5" fill="#E2E8F0" />
          {/* Diagnostic Gear Badge */}
          <circle cx="32.5" cy="30.5" r="7.2" fill="#F97316" stroke="white" strokeWidth="1.8" />
          <path d="M30 33L35 28M30.5 28H35V32.5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'Sun': // Purohith: auspicious kalash pot + mango leaves + radiant aura
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="a2z_pu_pot" x1="16" y1="22" x2="32" y2="39" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FDE047" />
              <stop offset="0.6" stopColor="#F59E0B" />
              <stop offset="1" stopColor="#D97706" />
            </linearGradient>
          </defs>
          <circle cx="24" cy="25" r="16" fill="#FEF3C7" fillOpacity="0.8" />
          {/* Mango leaves */}
          <path d="M24 19C20 14 14 13 13 16.5C12.2 19.3 17.5 20.5 24 21Z" fill="#22C55E" />
          <path d="M24 19C28 14 34 13 35 16.5C35.8 19.3 30.5 20.5 24 21Z" fill="#16A34A" />
          <path d="M24 18C22 12 24 7.5 24 7.5C24 7.5 26 12 24 18Z" fill="#F97316" />
          {/* Coconut */}
          <circle cx="24" cy="18.5" r="5" fill="#92400E" />
          {/* Kalash pot */}
          <path d="M18.5 22H29.5L32.8 29.5C33.8 34.5 29.6 39 24 39C18.4 39 14.2 34.5 15.2 29.5L18.5 22Z" fill="url(#a2z_pu_pot)" />
          <path d="M18.5 22H29.5" stroke="#B45309" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="24" cy="30.5" r="2.2" fill="#DC2626" />
          <path d="M20 33.5C21.5 34.8 26.5 34.8 28 33.5" stroke="#FEF9C3" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case 'Sparkle': // Beauty Services: minimalist serum bottle + cream jar + sparkle
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="25" r="16" fill="#FCE7F3" fillOpacity="0.75" />
          {/* Lotion bottle */}
          <rect x="13" y="18" width="12.5" height="20.5" rx="4" fill="#F472B6" />
          <rect x="16" y="13.5" width="6.5" height="4.5" rx="1.5" fill="#1E293B" />
          <path d="M19.2 13.5V10.5H23" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="15.5" y="24" width="7.5" height="7" rx="1.5" fill="white" fillOpacity="0.88" />
          {/* Cream tube / lipstick */}
          <rect x="28.5" y="22.5" width="7.5" height="16" rx="2.5" fill="#FB7185" />
          <rect x="29.5" y="17.5" width="5.5" height="5" rx="1.2" fill="#FDE68A" />
          {/* Sparkle */}
          <path d="M33.5 9.5L34.5 12L37 13L34.5 14L33.5 16.5L32.5 14L30 13L32.5 12L33.5 9.5Z" fill="#EC4899" />
          <circle cx="11" cy="14" r="1.4" fill="#F472B6" />
        </svg>
      );

    case 'Camera': // Photographers: modern mirrorless camera + glass lens reflection
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="a2z_cam_lens" x1="18" y1="20" x2="30" y2="32" gradientUnits="userSpaceOnUse">
              <stop stopColor="#A855F7" />
              <stop offset="1" stopColor="#4F46E5" />
            </linearGradient>
          </defs>
          <circle cx="24" cy="25" r="16" fill="#F3E8FF" fillOpacity="0.8" />
          {/* Flash bump */}
          <path d="M18 15L20 11.5H28L30 15H18Z" fill="#1E293B" />
          {/* Shutter button */}
          <rect x="12.5" y="13" width="4" height="2.4" rx="1" fill="#F59E0B" />
          {/* Camera body */}
          <rect x="8.5" y="15" width="31" height="22" rx="5.5" fill="#1E293B" />
          <rect x="8.5" y="15" width="31" height="5.5" rx="2.5" fill="#334155" />
          {/* Lens */}
          <circle cx="24" cy="26.5" r="8" fill="#E2E8F0" />
          <circle cx="24" cy="26.5" r="6" fill="url(#a2z_cam_lens)" />
          <circle cx="22" cy="24.5" r="1.8" fill="white" fillOpacity="0.7" />
          <circle cx="34.5" cy="19" r="1.5" fill="#EF4444" />
        </svg>
      );

    case 'Utensils': // Catering & Cooks: gleaming silver cloche + rising aroma wisps
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="a2z_cat_dome" x1="12" y1="18" x2="36" y2="33" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F8FAFC" />
              <stop offset="0.5" stopColor="#CBD5E1" />
              <stop offset="1" stopColor="#64748B" />
            </linearGradient>
          </defs>
          <circle cx="24" cy="25" r="16" fill="#FFEDD5" fillOpacity="0.75" />
          {/* Aroma wisps */}
          <path d="M18.5 16C17.5 13.5 19.5 12 18.5 9.5M24 15C23 12.5 25 11 24 8.5M29.5 16C28.5 13.5 30.5 12 29.5 9.5" stroke="#F97316" strokeWidth="1.9" strokeLinecap="round" />
          {/* Handle */}
          <circle cx="24" cy="18.5" r="2.6" fill="#F59E0B" />
          {/* Cloche dome */}
          <path d="M10.5 32.5C10.5 25 16.5 19.8 24 19.8C31.5 19.8 37.5 25 37.5 32.5H10.5Z" fill="url(#a2z_cat_dome)" />
          <path d="M16 27.5C17.5 24.5 20.5 22.8 23.5 22.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.85" />
          {/* Platter tray */}
          <rect x="7.5" y="32.5" width="33" height="3.8" rx="1.9" fill="#EA580C" />
        </svg>
      );

    case 'HardHat': // Builders & Contractors: golden safety helmet + rising brick accent
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="a2z_hh_hat" x1="12" y1="12" x2="36" y2="30" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FDE047" />
              <stop offset="1" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <circle cx="24" cy="25" r="16" fill="#FEF9C3" fillOpacity="0.8" />
          {/* Building silhouette subtle behind */}
          <rect x="11" y="32" width="26" height="6.5" rx="2" fill="#E2E8F0" />
          <rect x="14" y="34" width="6" height="2.5" rx="1" fill="#F97316" fillOpacity="0.7" />
          <rect x="22" y="34" width="6" height="2.5" rx="1" fill="#F97316" fillOpacity="0.7" />
          <rect x="30" y="34" width="4" height="2.5" rx="1" fill="#F97316" fillOpacity="0.7" />
          {/* Helmet */}
          <path d="M11 27C11 19.3 16.8 13.5 24 13.5C31.2 13.5 37 19.3 37 27H11Z" fill="url(#a2z_hh_hat)" />
          <rect x="22" y="12.5" width="4" height="14.5" rx="2" fill="#FDE68A" />
          <rect x="8.5" y="26.5" width="31" height="3.8" rx="1.9" fill="#0F172A" />
        </svg>
      );

    case 'Video': // CCTV Installation: minimalist security dome camera + live signal arcs
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="25" r="16" fill="#CFFAFE" fillOpacity="0.75" />
          {/* Mount bracket */}
          <rect x="8" y="13" width="4.5" height="14" rx="2" fill="#475569" />
          <path d="M12.5 21H20" stroke="#475569" strokeWidth="3.2" strokeLinecap="round" />
          {/* Camera body */}
          <g transform="rotate(14 26 22)">
            <rect x="15" y="15" width="21" height="11" rx="3.5" fill="#0F172A" />
            <rect x="33" y="16.5" width="4" height="8" rx="1.5" fill="#06B6D4" />
            <circle cx="22" cy="19.5" r="1.4" fill="#EF4444" />
          </g>
          {/* Signal arcs */}
          <path d="M35 30C37.5 31.5 38.5 34 37.5 36.5" stroke="#0891B2" strokeWidth="2" strokeLinecap="round" />
          <path d="M31.5 31.8C33 32.8 33.6 34.4 33 36" stroke="#0891B2" strokeWidth="2" strokeLinecap="round" />
          <circle cx="27" cy="34.5" r="2.2" fill="#06B6D4" />
        </svg>
      );

    case 'Scissors': // Tailoring: sleek rose-gold shears + thread stitch arc
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="25" r="16" fill="#FFE4E6" fillOpacity="0.75" />
          {/* Stitch arc */}
          <path d="M11 32C17 20 31 38 38 24" stroke="#FB7185" strokeWidth="1.6" strokeDasharray="3 3" strokeLinecap="round" />
          {/* Blades */}
          <path d="M16.5 16.5L36 25" stroke="#334155" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M16.5 31.5L36 23" stroke="#64748B" strokeWidth="3.2" strokeLinecap="round" />
          {/* Handles */}
          <circle cx="14.5" cy="15.5" r="5" fill="#F43F5E" />
          <circle cx="14.5" cy="15.5" r="2.4" fill="#FFF1F2" />
          <circle cx="14.5" cy="32.5" r="5" fill="#E11D48" />
          <circle cx="14.5" cy="32.5" r="2.4" fill="#FFF1F2" />
          <circle cx="25" cy="24" r="1.8" fill="#FDE047" />
        </svg>
      );

    case 'Tv': // TV & Dish: frameless smart LED TV + colorful ambient screen + signal dot
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="a2z_tv_scr" x1="10" y1="13" x2="38" y2="31" gradientUnits="userSpaceOnUse">
              <stop stopColor="#6366F1" />
              <stop offset="1" stopColor="#0EA5E9" />
            </linearGradient>
          </defs>
          <circle cx="24" cy="25" r="16" fill="#E0E7FF" fillOpacity="0.7" />
          {/* Screen frame */}
          <rect x="7.5" y="12.5" width="33" height="21" rx="4.5" fill="#0F172A" />
          <rect x="10.2" y="15.2" width="27.6" height="15.6" rx="2.5" fill="url(#a2z_tv_scr)" />
          {/* Play triangle */}
          <path d="M22 19.5L28 23L22 26.5V19.5Z" fill="white" fillOpacity="0.92" />
          {/* Stand */}
          <path d="M20 33.5L18.5 38H29.5L28 33.5" fill="#334155" />
          <rect x="15.5" y="37" width="17" height="2.4" rx="1.2" fill="#0F172A" />
          {/* Signal waves top-right */}
          <path d="M35.5 8.5C37.8 9.2 39.2 11 39.2 13" stroke="#6366F1" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'Flame': // Welders & Tiles: vibrant layered flame + bright core
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="a2z_fl_out" x1="24" y1="9" x2="24" y2="39" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FB923C" />
              <stop offset="1" stopColor="#DC2626" />
            </linearGradient>
          </defs>
          <circle cx="24" cy="25" r="16" fill="#FEE2E2" fillOpacity="0.75" />
          {/* Spark dots */}
          <circle cx="14" cy="17" r="1.8" fill="#F97316" />
          <circle cx="34.5" cy="15" r="1.6" fill="#EF4444" />
          <circle cx="35.5" cy="22" r="1.2" fill="#F59E0B" />
          {/* Outer Flame */}
          <path d="M24.5 8.5C24.5 8.5 34.5 17 34.5 26.5C34.5 33 29.8 38.5 24 38.5C18.2 38.5 13.5 33 13.5 26.5C13.5 22.8 15.8 19 18 16.8C17.8 19 18.8 20.6 20 21.2C19.5 16.5 24.5 8.5 24.5 8.5Z" fill="url(#a2z_fl_out)" />
          {/* Inner Flame */}
          <path d="M24 21C24 21 29.2 25.5 29.2 30.2C29.2 33.4 26.8 35.8 24 35.8C21.2 35.8 18.8 33.4 18.8 30.2C18.8 26.8 24 21 24 21Z" fill="#FDE047" />
        </svg>
      );

    case 'Home': // Home Service tab fallback: cozy minimalist house
    default:
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="25" r="16" fill="#CCFBF1" fillOpacity="0.7" />
          <path d="M13 23.5L24 14L35 23.5V36C35 37.1 34.1 38 33 38H15C13.9 38 13 37.1 13 36V23.5Z" fill="#FFFFFF" stroke="#0D9488" strokeWidth="1.5" />
          <path d="M9.5 24L24 11L38.5 24L35.8 26.8L24 16.5L12.2 26.8L9.5 24Z" fill="#0D9488" />
          <rect x="20.5" y="27.5" width="7" height="10.5" rx="2" fill="#F59E0B" />
        </svg>
      );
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
  /** Subtle tint used for minimalist squircle hover glow */
  squircleHoverBg: string;
}

const DEFAULT_STYLE: CategoryVisualStyle = {
  cardBg: 'bg-white',
  iconGradient: 'bg-gradient-to-br from-slate-50 to-slate-100/80',
  iconShadow: 'shadow-[0_4px_14px_-4px_rgba(15,23,42,0.08)]',
  ringColor: 'ring-slate-100',
  pillBg: 'bg-slate-100 text-slate-700',
  accentBar: 'from-slate-300 to-slate-400',
  border: 'border-slate-200/80 hover:border-primary/40',
  squircleHoverBg: 'group-hover:bg-slate-50/90 group-hover:border-slate-300/80',
};

const CATEGORY_ICON_STYLES: Record<string, CategoryVisualStyle> = {
  Sparkles: {
    cardBg: 'bg-white',
    iconGradient: 'bg-gradient-to-br from-teal-50/90 via-white to-emerald-50/70',
    iconShadow: 'shadow-[0_6px_18px_-6px_rgba(13,148,136,0.18)]',
    ringColor: 'ring-teal-100/80',
    pillBg: 'bg-teal-50 text-teal-700',
    accentBar: 'from-teal-400 to-emerald-500',
    border: 'border-slate-200/75 hover:border-teal-300',
    squircleHoverBg: 'group-hover:bg-teal-50/60 group-hover:border-teal-200',
  },
  Zap: {
    cardBg: 'bg-white',
    iconGradient: 'bg-gradient-to-br from-amber-50/90 via-white to-orange-50/70',
    iconShadow: 'shadow-[0_6px_18px_-6px_rgba(245,158,11,0.22)]',
    ringColor: 'ring-amber-100/80',
    pillBg: 'bg-amber-50 text-amber-800',
    accentBar: 'from-amber-400 to-orange-500',
    border: 'border-slate-200/75 hover:border-amber-300',
    squircleHoverBg: 'group-hover:bg-amber-50/60 group-hover:border-amber-200',
  },
  Droplets: {
    cardBg: 'bg-white',
    iconGradient: 'bg-gradient-to-br from-sky-50/90 via-white to-blue-50/70',
    iconShadow: 'shadow-[0_6px_18px_-6px_rgba(14,165,233,0.2)]',
    ringColor: 'ring-sky-100/80',
    pillBg: 'bg-sky-50 text-sky-700',
    accentBar: 'from-sky-400 to-blue-500',
    border: 'border-slate-200/75 hover:border-sky-300',
    squircleHoverBg: 'group-hover:bg-sky-50/60 group-hover:border-sky-200',
  },
  Snowflake: {
    cardBg: 'bg-white',
    iconGradient: 'bg-gradient-to-br from-cyan-50/90 via-white to-sky-50/70',
    iconShadow: 'shadow-[0_6px_18px_-6px_rgba(6,182,212,0.2)]',
    ringColor: 'ring-cyan-100/80',
    pillBg: 'bg-cyan-50 text-cyan-800',
    accentBar: 'from-cyan-400 to-sky-500',
    border: 'border-slate-200/75 hover:border-cyan-300',
    squircleHoverBg: 'group-hover:bg-cyan-50/60 group-hover:border-cyan-200',
  },
  Refrigerator: {
    cardBg: 'bg-white',
    iconGradient: 'bg-gradient-to-br from-orange-50/90 via-white to-amber-50/70',
    iconShadow: 'shadow-[0_6px_18px_-6px_rgba(249,115,22,0.18)]',
    ringColor: 'ring-orange-100/80',
    pillBg: 'bg-orange-50 text-orange-700',
    accentBar: 'from-orange-400 to-amber-500',
    border: 'border-slate-200/75 hover:border-orange-300',
    squircleHoverBg: 'group-hover:bg-orange-50/60 group-hover:border-orange-200',
  },
  WashingMachine: {
    cardBg: 'bg-white',
    iconGradient: 'bg-gradient-to-br from-lime-50/90 via-white to-emerald-50/70',
    iconShadow: 'shadow-[0_6px_18px_-6px_rgba(132,204,22,0.18)]',
    ringColor: 'ring-lime-100/80',
    pillBg: 'bg-lime-50 text-lime-800',
    accentBar: 'from-lime-400 to-emerald-500',
    border: 'border-slate-200/75 hover:border-lime-300',
    squircleHoverBg: 'group-hover:bg-lime-50/60 group-hover:border-lime-200',
  },
  Paintbrush: {
    cardBg: 'bg-white',
    iconGradient: 'bg-gradient-to-br from-pink-50/90 via-white to-rose-50/70',
    iconShadow: 'shadow-[0_6px_18px_-6px_rgba(236,72,153,0.18)]',
    ringColor: 'ring-pink-100/80',
    pillBg: 'bg-pink-50 text-pink-700',
    accentBar: 'from-pink-400 to-rose-500',
    border: 'border-slate-200/75 hover:border-pink-300',
    squircleHoverBg: 'group-hover:bg-pink-50/60 group-hover:border-pink-200',
  },
  Hammer: {
    cardBg: 'bg-white',
    iconGradient: 'bg-gradient-to-br from-amber-50/90 via-white to-yellow-50/70',
    iconShadow: 'shadow-[0_6px_18px_-6px_rgba(217,119,6,0.18)]',
    ringColor: 'ring-amber-100/80',
    pillBg: 'bg-amber-50 text-amber-800',
    accentBar: 'from-amber-400 to-yellow-500',
    border: 'border-slate-200/75 hover:border-amber-300',
    squircleHoverBg: 'group-hover:bg-amber-50/60 group-hover:border-amber-200',
  },
  Truck: {
    cardBg: 'bg-white',
    iconGradient: 'bg-gradient-to-br from-blue-50/90 via-white to-indigo-50/70',
    iconShadow: 'shadow-[0_6px_18px_-6px_rgba(37,99,235,0.18)]',
    ringColor: 'ring-blue-100/80',
    pillBg: 'bg-blue-50 text-blue-700',
    accentBar: 'from-blue-400 to-indigo-500',
    border: 'border-slate-200/75 hover:border-blue-300',
    squircleHoverBg: 'group-hover:bg-blue-50/60 group-hover:border-blue-200',
  },
  Filter: {
    cardBg: 'bg-white',
    iconGradient: 'bg-gradient-to-br from-sky-50/90 via-white to-cyan-50/70',
    iconShadow: 'shadow-[0_6px_18px_-6px_rgba(2,132,199,0.18)]',
    ringColor: 'ring-sky-100/80',
    pillBg: 'bg-sky-50 text-sky-700',
    accentBar: 'from-sky-400 to-cyan-500',
    border: 'border-slate-200/75 hover:border-sky-300',
    squircleHoverBg: 'group-hover:bg-sky-50/60 group-hover:border-sky-200',
  },
  Bug: {
    cardBg: 'bg-white',
    iconGradient: 'bg-gradient-to-br from-emerald-50/90 via-white to-green-50/70',
    iconShadow: 'shadow-[0_6px_18px_-6px_rgba(16,185,129,0.18)]',
    ringColor: 'ring-emerald-100/80',
    pillBg: 'bg-emerald-50 text-emerald-700',
    accentBar: 'from-emerald-400 to-green-500',
    border: 'border-slate-200/75 hover:border-emerald-300',
    squircleHoverBg: 'group-hover:bg-emerald-50/60 group-hover:border-emerald-200',
  },
  Car: {
    cardBg: 'bg-white',
    iconGradient: 'bg-gradient-to-br from-blue-50/90 via-white to-amber-50/50',
    iconShadow: 'shadow-[0_6px_18px_-6px_rgba(59,130,246,0.18)]',
    ringColor: 'ring-blue-100/80',
    pillBg: 'bg-blue-50 text-blue-700',
    accentBar: 'from-blue-400 to-amber-400',
    border: 'border-slate-200/75 hover:border-blue-300',
    squircleHoverBg: 'group-hover:bg-blue-50/60 group-hover:border-blue-200',
  },
  Key: {
    cardBg: 'bg-white',
    iconGradient: 'bg-gradient-to-br from-indigo-50/90 via-white to-violet-50/70',
    iconShadow: 'shadow-[0_6px_18px_-6px_rgba(79,70,229,0.18)]',
    ringColor: 'ring-indigo-100/80',
    pillBg: 'bg-indigo-50 text-indigo-700',
    accentBar: 'from-indigo-400 to-violet-500',
    border: 'border-slate-200/75 hover:border-indigo-300',
    squircleHoverBg: 'group-hover:bg-indigo-50/60 group-hover:border-indigo-200',
  },
  Wrench: {
    cardBg: 'bg-white',
    iconGradient: 'bg-gradient-to-br from-indigo-50/90 via-white to-slate-50',
    iconShadow: 'shadow-[0_6px_18px_-6px_rgba(51,65,85,0.16)]',
    ringColor: 'ring-slate-200/80',
    pillBg: 'bg-slate-100 text-slate-700',
    accentBar: 'from-slate-500 to-indigo-500',
    border: 'border-slate-200/75 hover:border-slate-300',
    squircleHoverBg: 'group-hover:bg-indigo-50/50 group-hover:border-indigo-200',
  },
  CarFront: {
    cardBg: 'bg-white',
    iconGradient: 'bg-gradient-to-br from-slate-50 via-white to-blue-50/70',
    iconShadow: 'shadow-[0_6px_18px_-6px_rgba(59,130,246,0.18)]',
    ringColor: 'ring-blue-100/80',
    pillBg: 'bg-blue-50 text-blue-700',
    accentBar: 'from-blue-400 to-orange-400',
    border: 'border-slate-200/75 hover:border-blue-300',
    squircleHoverBg: 'group-hover:bg-blue-50/50 group-hover:border-blue-200',
  },
  Sun: {
    cardBg: 'bg-white',
    iconGradient: 'bg-gradient-to-br from-amber-50/90 via-white to-orange-50/70',
    iconShadow: 'shadow-[0_6px_18px_-6px_rgba(245,158,11,0.2)]',
    ringColor: 'ring-amber-100/80',
    pillBg: 'bg-amber-50 text-amber-800',
    accentBar: 'from-amber-400 to-orange-500',
    border: 'border-slate-200/75 hover:border-amber-300',
    squircleHoverBg: 'group-hover:bg-amber-50/60 group-hover:border-amber-200',
  },
  Sparkle: {
    cardBg: 'bg-white',
    iconGradient: 'bg-gradient-to-br from-pink-50/90 via-white to-rose-50/70',
    iconShadow: 'shadow-[0_6px_18px_-6px_rgba(244,114,182,0.2)]',
    ringColor: 'ring-pink-100/80',
    pillBg: 'bg-pink-50 text-pink-700',
    accentBar: 'from-pink-400 to-rose-500',
    border: 'border-slate-200/75 hover:border-pink-300',
    squircleHoverBg: 'group-hover:bg-pink-50/60 group-hover:border-pink-200',
  },
  Camera: {
    cardBg: 'bg-white',
    iconGradient: 'bg-gradient-to-br from-purple-50/90 via-white to-fuchsia-50/70',
    iconShadow: 'shadow-[0_6px_18px_-6px_rgba(168,85,247,0.18)]',
    ringColor: 'ring-purple-100/80',
    pillBg: 'bg-purple-50 text-purple-700',
    accentBar: 'from-purple-400 to-fuchsia-500',
    border: 'border-slate-200/75 hover:border-purple-300',
    squircleHoverBg: 'group-hover:bg-purple-50/60 group-hover:border-purple-200',
  },
  Utensils: {
    cardBg: 'bg-white',
    iconGradient: 'bg-gradient-to-br from-orange-50/90 via-white to-amber-50/70',
    iconShadow: 'shadow-[0_6px_18px_-6px_rgba(234,88,12,0.18)]',
    ringColor: 'ring-orange-100/80',
    pillBg: 'bg-orange-50 text-orange-800',
    accentBar: 'from-orange-400 to-amber-500',
    border: 'border-slate-200/75 hover:border-orange-300',
    squircleHoverBg: 'group-hover:bg-orange-50/60 group-hover:border-orange-200',
  },
  HardHat: {
    cardBg: 'bg-white',
    iconGradient: 'bg-gradient-to-br from-yellow-50/90 via-white to-amber-50/70',
    iconShadow: 'shadow-[0_6px_18px_-6px_rgba(234,179,8,0.2)]',
    ringColor: 'ring-yellow-100/80',
    pillBg: 'bg-yellow-50 text-yellow-800',
    accentBar: 'from-yellow-400 to-amber-500',
    border: 'border-slate-200/75 hover:border-yellow-300',
    squircleHoverBg: 'group-hover:bg-yellow-50/60 group-hover:border-yellow-200',
  },
  Video: {
    cardBg: 'bg-white',
    iconGradient: 'bg-gradient-to-br from-cyan-50/90 via-white to-blue-50/70',
    iconShadow: 'shadow-[0_6px_18px_-6px_rgba(8,145,178,0.18)]',
    ringColor: 'ring-cyan-100/80',
    pillBg: 'bg-cyan-50 text-cyan-800',
    accentBar: 'from-cyan-400 to-blue-500',
    border: 'border-slate-200/75 hover:border-cyan-300',
    squircleHoverBg: 'group-hover:bg-cyan-50/60 group-hover:border-cyan-200',
  },
  Scissors: {
    cardBg: 'bg-white',
    iconGradient: 'bg-gradient-to-br from-rose-50/90 via-white to-pink-50/70',
    iconShadow: 'shadow-[0_6px_18px_-6px_rgba(244,63,94,0.18)]',
    ringColor: 'ring-rose-100/80',
    pillBg: 'bg-rose-50 text-rose-700',
    accentBar: 'from-rose-400 to-pink-500',
    border: 'border-slate-200/75 hover:border-rose-300',
    squircleHoverBg: 'group-hover:bg-rose-50/60 group-hover:border-rose-200',
  },
  Tv: {
    cardBg: 'bg-white',
    iconGradient: 'bg-gradient-to-br from-indigo-50/90 via-white to-blue-50/70',
    iconShadow: 'shadow-[0_6px_18px_-6px_rgba(99,102,241,0.18)]',
    ringColor: 'ring-indigo-100/80',
    pillBg: 'bg-indigo-50 text-indigo-700',
    accentBar: 'from-indigo-400 to-blue-500',
    border: 'border-slate-200/75 hover:border-indigo-300',
    squircleHoverBg: 'group-hover:bg-indigo-50/60 group-hover:border-indigo-200',
  },
  Flame: {
    cardBg: 'bg-white',
    iconGradient: 'bg-gradient-to-br from-red-50/90 via-white to-orange-50/70',
    iconShadow: 'shadow-[0_6px_18px_-6px_rgba(239,68,68,0.18)]',
    ringColor: 'ring-red-100/80',
    pillBg: 'bg-red-50 text-red-700',
    accentBar: 'from-red-400 to-orange-500',
    border: 'border-slate-200/75 hover:border-red-300',
    squircleHoverBg: 'group-hover:bg-red-50/60 group-hover:border-red-200',
  },
  Home: {
    cardBg: 'bg-white',
    iconGradient: 'bg-gradient-to-br from-teal-50/90 via-white to-cyan-50/70',
    iconShadow: 'shadow-[0_6px_18px_-6px_rgba(13,148,136,0.18)]',
    ringColor: 'ring-teal-100/80',
    pillBg: 'bg-teal-50 text-teal-800',
    accentBar: 'from-teal-400 to-cyan-500',
    border: 'border-slate-200/75 hover:border-teal-300',
    squircleHoverBg: 'group-hover:bg-teal-50/60 group-hover:border-teal-200',
  },
};

export const getCategoryStyle = (iconName: string): CategoryVisualStyle =>
  CATEGORY_ICON_STYLES[iconName] || DEFAULT_STYLE;

export { CategoryServiceIcon as CategoryAutomotiveIcon, Waves };
