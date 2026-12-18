'use client';

import React from 'react';
import { ThermometerSnowflake, Waves } from 'lucide-react';

interface CategoryServiceIconProps {
  iconName: string;
  className?: string;
}

export const CategoryServiceIcon: React.FC<CategoryServiceIconProps> = ({
  iconName,
  className = 'w-8 h-8',
}) => {
  switch (iconName) {
    case 'Sparkles': // 3D Glossy House + Golden Roof + Sparkling Magic Stars
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="hc_roof" x1="8" y1="7" x2="32" y2="21" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FEF08A" />
              <stop offset="1" stopColor="#F59E0B" />
            </linearGradient>
            <linearGradient id="hc_wall" x1="11" y1="17" x2="29" y2="33" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFFFFF" />
              <stop offset="1" stopColor="#CBD5E1" />
            </linearGradient>
          </defs>
          <ellipse cx="20" cy="34.5" rx="11" ry="2.2" fill="black" fillOpacity="0.22" />
          <path d="M11 19L20 11.5L29 19V32C29 32.8 28.3 33.5 27.5 33.5H12.5C11.7 33.5 11 32.8 11 32V19Z" fill="url(#hc_wall)" />
          <path d="M20 11.5L29 19V32C29 32.8 28.3 33.5 27.5 33.5H20V11.5Z" fill="#94A3B8" fillOpacity="0.25" />
          <path d="M7 19.5L20 8L33 19.5L30.5 22L20 12.8L9.5 22L7 19.5Z" fill="url(#hc_roof)" stroke="white" strokeWidth="1" strokeLinejoin="round" />
          <rect x="17" y="23.5" width="6" height="10" rx="1.5" fill="#0F766E" />
          <path d="M30.5 6.5L31.7 9.5L34.7 10.7L31.7 11.9L30.5 14.9L29.3 11.9L26.3 10.7L29.3 9.5L30.5 6.5Z" fill="#FEF08A" />
          <circle cx="9.5" cy="11" r="1.8" fill="#BAE6FD" />
        </svg>
      );

    case 'Zap': // 3D Glass Orb + Glowing 3D Bolt
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="zap_orb" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(15 13) rotate(50) scale(22)">
              <stop stopColor="#FFFFFF" stopOpacity="0.55" />
              <stop offset="0.65" stopColor="#F59E0B" stopOpacity="0.2" />
              <stop offset="1" stopColor="#7C2D12" stopOpacity="0.35" />
            </radialGradient>
            <linearGradient id="zap_bolt" x1="15" y1="8" x2="25" y2="32" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FEF9C3" />
              <stop offset="0.5" stopColor="#FDE047" />
              <stop offset="1" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <ellipse cx="20" cy="35" rx="10" ry="2" fill="black" fillOpacity="0.24" />
          <circle cx="20" cy="19.5" r="13.5" fill="url(#zap_orb)" stroke="white" strokeWidth="1.6" strokeOpacity="0.85" />
          <path d="M22.5 8L12.5 21H19.5L17.5 31.5L27.5 18.5H20.5L22.5 8Z" fill="url(#zap_bolt)" stroke="white" strokeWidth="1.3" strokeLinejoin="round" />
        </svg>
      );

    case 'Droplets': // 3D Chrome Water Tap + Glistening Water Droplet
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="pl_pipe" x1="7" y1="15" x2="26" y2="25" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFFFFF" />
              <stop offset="1" stopColor="#94A3B8" />
            </linearGradient>
            <radialGradient id="pl_drop" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(27 25) rotate(65) scale(11)">
              <stop stopColor="#FFFFFF" />
              <stop offset="0.45" stopColor="#7DD3FC" />
              <stop offset="1" stopColor="#0284C7" />
            </radialGradient>
          </defs>
          <ellipse cx="20" cy="35" rx="11" ry="2" fill="black" fillOpacity="0.22" />
          <rect x="13" y="9" width="10" height="3.2" rx="1.6" fill="#FDE047" stroke="white" strokeWidth="1" />
          <rect x="16.5" y="12" width="3" height="4.5" fill="#CBD5E1" />
          <path d="M7 16.5H24C26.2 16.5 28 18.3 28 20.5V22.5H22.5V20.5H7V16.5Z" fill="url(#pl_pipe)" stroke="white" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M27.5 22.5C27.5 22.5 32.5 27.6 32.5 30.8C32.5 33.4 30.3 35.2 27.5 35.2C24.7 35.2 22.5 33.4 22.5 30.8C22.5 27.6 27.5 22.5 27.5 22.5Z" fill="url(#pl_drop)" stroke="white" strokeWidth="1.2" />
          <circle cx="26" cy="29.5" r="1.2" fill="white" fillOpacity="0.9" />
        </svg>
      );

    case 'Snowflake': // 3D Split AC Unit + Cool Frost Airflow
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="ac_body" x1="5" y1="8" x2="35" y2="23" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFFFFF" />
              <stop offset="1" stopColor="#BAE6FD" />
            </linearGradient>
          </defs>
          <ellipse cx="20" cy="35" rx="12" ry="2" fill="black" fillOpacity="0.2" />
          <rect x="5" y="9" width="30" height="13.5" rx="4" fill="url(#ac_body)" stroke="white" strokeWidth="1.4" />
          <rect x="9" y="18" width="22" height="2.4" rx="1.2" fill="#0369A1" />
          <circle cx="29.5" cy="13.2" r="1.6" fill="#22C55E" stroke="white" strokeWidth="0.8" />
          <path d="M12.5 25C11.5 27.5 13 29.5 12 32M20 25C19 27.5 20.5 29.5 19.5 32M27.5 25C26.5 27.5 28 29.5 27 32" stroke="#E0F2FE" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'Refrigerator': // 3D Stainless Two-Door Fridge
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="fr_body" x1="10" y1="6" x2="30" y2="34" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFFFFF" />
              <stop offset="0.6" stopColor="#E2E8F0" />
              <stop offset="1" stopColor="#94A3B8" />
            </linearGradient>
          </defs>
          <ellipse cx="20" cy="35.5" rx="9" ry="2" fill="black" fillOpacity="0.22" />
          <rect x="10" y="6.5" width="20" height="27.5" rx="4" fill="url(#fr_body)" stroke="white" strokeWidth="1.4" />
          <path d="M10 16.5H30" stroke="#64748B" strokeWidth="1.8" />
          <rect x="13" y="10" width="2.4" height="4" rx="1.2" fill="#F59E0B" />
          <rect x="13" y="19.5" width="2.4" height="7" rx="1.2" fill="#F59E0B" />
          <circle cx="24" cy="11.5" r="2" fill="#38BDF8" fillOpacity="0.6" />
        </svg>
      );

    case 'WashingMachine': // 3D Front-Load Washer + Drum Depth
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="wm_box" x1="8" y1="6" x2="32" y2="34" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFFFFF" />
              <stop offset="1" stopColor="#CBD5E1" />
            </linearGradient>
          </defs>
          <ellipse cx="20" cy="35.5" rx="11" ry="2" fill="black" fillOpacity="0.22" />
          <rect x="8" y="6.5" width="24" height="27" rx="4" fill="url(#wm_box)" stroke="white" strokeWidth="1.4" />
          <path d="M8 13H32" stroke="#94A3B8" strokeWidth="1.5" />
          <circle cx="13" cy="9.8" r="1.4" fill="#F59E0B" />
          <circle cx="17.5" cy="9.8" r="1.4" fill="#10B981" />
          <circle cx="20" cy="23" r="7" fill="#0284C7" stroke="white" strokeWidth="2.2" />
          <path d="M14.8 23.5C17.2 21 22.8 25.5 25.2 22.2" stroke="#BAE6FD" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'Paintbrush': // 3D Paint Roller + Yellow Paint Coat
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <ellipse cx="20" cy="35" rx="10" ry="2" fill="black" fillOpacity="0.22" />
          <rect x="7" y="7" width="20" height="8" rx="3.5" fill="#FDE047" stroke="white" strokeWidth="1.5" />
          <rect x="9" y="8.5" width="16" height="2" rx="1" fill="white" fillOpacity="0.55" />
          <path d="M27 11H31V18L20 21.5V26" stroke="white" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="17" y="25" width="6" height="9" rx="2.5" fill="#1E293B" stroke="white" strokeWidth="1.4" />
        </svg>
      );

    case 'Hammer': // 3D Steel Hammer & Crafted Wood Block
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <ellipse cx="20" cy="35" rx="10" ry="2" fill="black" fillOpacity="0.22" />
          <path d="M11 10H26L30 15H15L11 10Z" fill="#FEF08A" stroke="white" strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="18" y="15" width="5" height="17" rx="2.5" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.2" />
          <path d="M7.5 23.5H14.5M7.5 27.5H13.5" stroke="#BAE6FD" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'Truck': // 3D Delivery & Moving Cargo Van
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <ellipse cx="20" cy="33" rx="14" ry="2.2" fill="black" fillOpacity="0.25" />
          <rect x="5" y="10.5" width="19" height="15" rx="3" fill="white" stroke="#CBD5E1" strokeWidth="1.2" />
          <path d="M24 14.5H30.5L35 19.5V25.5H24V14.5Z" fill="#FDE047" stroke="white" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M26 16.5H29.8L32.5 19.5H26V16.5Z" fill="#38BDF8" />
          <circle cx="11.5" cy="27.5" r="3.4" fill="#1E293B" stroke="white" strokeWidth="1.8" />
          <circle cx="28.5" cy="27.5" r="3.4" fill="#1E293B" stroke="white" strokeWidth="1.8" />
        </svg>
      );

    case 'Filter': // 3D RO Water Purifier Dispenser
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <ellipse cx="20" cy="35" rx="9" ry="2" fill="black" fillOpacity="0.22" />
          <rect x="10.5" y="7" width="19" height="26" rx="4" fill="white" stroke="#CBD5E1" strokeWidth="1.3" />
          <path d="M10.5 16.5H29.5" stroke="#94A3B8" strokeWidth="1.5" />
          <path d="M20 19C20 19 24 23.2 24 26C24 28.2 22.2 30 20 30C17.8 30 16 28.2 16 26C16 23.2 20 19 20 19Z" fill="#38BDF8" stroke="white" strokeWidth="1.2" />
          <circle cx="20" cy="11.8" r="2" fill="#F59E0B" />
        </svg>
      );

    case 'Bug': // 3D Pest Shield Badge
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <ellipse cx="20" cy="35" rx="10" ry="2" fill="black" fillOpacity="0.22" />
          <path d="M20 6.5L31 11V20C31 27 26.2 31.8 20 34C13.8 31.8 9 27 9 20V11L20 6.5Z" fill="white" fillOpacity="0.92" stroke="white" strokeWidth="1.4" strokeLinejoin="round" />
          <circle cx="20" cy="20.5" r="4.6" fill="#F59E0B" stroke="#78350F" strokeWidth="1.4" />
          <path d="M14 17L16.5 18.8M26 17L23.5 18.8M14 24L16.5 22.2M26 24L23.5 22.2" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'Car': // 3D Glossy Steering Wheel
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <ellipse cx="20" cy="35" rx="11" ry="2" fill="black" fillOpacity="0.22" />
          <circle cx="20" cy="19.5" r="12.5" stroke="white" strokeWidth="4" />
          <circle cx="20" cy="19.5" r="4" fill="#FDE047" stroke="white" strokeWidth="1.6" />
          <path d="M8.5 18H16M24 18H31.5M20 23.5V31.5" stroke="#BAE6FD" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'Key': // 3D Taxi / Travel Cab
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <ellipse cx="20" cy="32.5" rx="13" ry="2.2" fill="black" fillOpacity="0.25" />
          <rect x="15.5" y="8.5" width="9" height="4" rx="1.5" fill="#FDE047" stroke="white" strokeWidth="1.2" />
          <path d="M9.5 18.5L13 12.5H27L30.5 18.5H9.5Z" fill="#BAE6FD" stroke="white" strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="6.5" y="18.5" width="27" height="8.5" rx="3" fill="white" stroke="#CBD5E1" strokeWidth="1.2" />
          <circle cx="12" cy="27.5" r="3" fill="#1E293B" stroke="#FDE047" strokeWidth="1.6" />
          <circle cx="28" cy="27.5" r="3" fill="#1E293B" stroke="#FDE047" strokeWidth="1.6" />
        </svg>
      );

    case 'Wrench': // 3D Two-Wheeler / Bike Care
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <ellipse cx="20" cy="33" rx="13" ry="2" fill="black" fillOpacity="0.24" />
          <circle cx="11" cy="26" r="5" fill="#1E293B" stroke="#FDE047" strokeWidth="2.4" />
          <circle cx="29" cy="26" r="5" fill="#1E293B" stroke="#FDE047" strokeWidth="2.4" />
          <path d="M11 26L17 16H24.5L29 26M15.5 16L13 12H16.5M22 11.5L25.5 15" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="19" cy="23.5" r="2.2" fill="#BAE6FD" />
        </svg>
      );

    case 'CarFront': // 3D SUV Car Care Front View
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <ellipse cx="20" cy="33.5" rx="12" ry="2" fill="black" fillOpacity="0.24" />
          <path d="M9.5 17.5L13 11H27L30.5 17.5" fill="#BAE6FD" stroke="white" strokeWidth="1.6" strokeLinejoin="round" />
          <rect x="7" y="17.5" width="26" height="10.5" rx="3.5" fill="white" stroke="#CBD5E1" strokeWidth="1.2" />
          <circle cx="12" cy="22.5" r="2.2" fill="#F59E0B" />
          <circle cx="28" cy="22.5" r="2.2" fill="#F59E0B" />
          <rect x="16" y="21.5" width="8" height="2.4" rx="1.2" fill="#475569" />
          <path d="M10.5 28V31M29.5 28V31" stroke="#0F172A" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );

    case 'Sun': // 3D Sacred Kalash & Glowing Flame
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <ellipse cx="20" cy="34" rx="10" ry="2" fill="black" fillOpacity="0.22" />
          <path d="M20 7.5C20 7.5 24 12.2 24 15.5C24 17.8 22.2 19.5 20 19.5C17.8 19.5 16 17.8 16 15.5C16 12.2 20 7.5 20 7.5Z" fill="#FEF08A" stroke="white" strokeWidth="1.4" />
          <path d="M9 22H31C29.8 27.8 25.4 31 20 31C14.6 31 10.2 27.8 9 22Z" fill="white" stroke="#FDE047" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M11 13L13 14.5M29 13L27 14.5M20 4.5V6" stroke="#FDE047" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'Sparkle': // 3D Glossy Beauty Mirror & Shine Stars
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <ellipse cx="18.5" cy="35" rx="8" ry="1.8" fill="black" fillOpacity="0.2" />
          <circle cx="18.5" cy="16.5" r="9.5" fill="white" fillOpacity="0.92" stroke="#FDE047" strokeWidth="2" />
          <circle cx="18.5" cy="16.5" r="6.5" fill="#BAE6FD" fillOpacity="0.45" />
          <path d="M18.5 26V33.5M15 29.8H22" stroke="#FDE047" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M30.5 8L31.7 11L34.7 12.2L31.7 13.4L30.5 16.4L29.3 13.4L26.3 12.2L29.3 11L30.5 8Z" fill="#FEF08A" />
        </svg>
      );

    case 'Camera': // 3D DSLR Camera Body & Glass Lens
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <ellipse cx="20" cy="33.5" rx="12" ry="2" fill="black" fillOpacity="0.24" />
          <path d="M7.5 14.5C7.5 13 8.8 11.8 10.2 11.8H13.8L16 8.8H24L26.2 11.8H29.8C31.2 11.8 32.5 13 32.5 14.5V28C32.5 29.5 31.2 30.8 29.8 30.8H10.2C8.8 30.8 7.5 29.5 7.5 28V14.5Z" fill="white" stroke="#CBD5E1" strokeWidth="1.2" />
          <circle cx="20" cy="21" r="5.6" fill="#1E293B" stroke="#FDE047" strokeWidth="2.2" />
          <circle cx="18.5" cy="19.5" r="1.6" fill="#BAE6FD" />
          <circle cx="27.5" cy="15.5" r="1.4" fill="#F59E0B" />
        </svg>
      );

    case 'Utensils': // 3D Silver Serving Cloche Dish
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <ellipse cx="20" cy="33" rx="13" ry="2" fill="black" fillOpacity="0.22" />
          <path d="M8.5 25C8.5 18.2 13.6 13 20 13C26.4 13 31.5 18.2 31.5 25H8.5Z" fill="white" stroke="#CBD5E1" strokeWidth="1.2" strokeLinejoin="round" />
          <circle cx="20" cy="10.2" r="2.4" fill="#FDE047" stroke="white" strokeWidth="1.2" />
          <path d="M6.5 29H33.5" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'HardHat': // 3D Yellow Safety Helmet & Masonry Brick
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <ellipse cx="20" cy="34.5" rx="11" ry="2" fill="black" fillOpacity="0.22" />
          <path d="M9.5 22.5C9.5 15.8 14.2 10.5 20 10.5C25.8 10.5 30.5 15.8 30.5 22.5H9.5Z" fill="#FEF08A" stroke="white" strokeWidth="1.5" />
          <path d="M20 10.5V18" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M7 24.5H33" stroke="white" strokeWidth="3" strokeLinecap="round" />
          <rect x="12" y="27.5" width="16" height="4.5" rx="1.5" fill="white" fillOpacity="0.88" />
        </svg>
      );

    case 'Video': // 3D Security CCTV Dome & Camera
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <ellipse cx="14" cy="34" rx="7" ry="1.8" fill="black" fillOpacity="0.2" />
          <path d="M7.5 14L25.5 9L29.5 19.5L11.5 24.5L7.5 14Z" fill="white" stroke="#CBD5E1" strokeWidth="1.2" strokeLinejoin="round" />
          <circle cx="28" cy="15" r="2.6" fill="#FDE047" stroke="#0F172A" strokeWidth="1" />
          <path d="M16.5 23.5L14 30.5H8.5" stroke="#BAE6FD" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'Scissors': // 3D Chrome Tailor Shears
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <ellipse cx="20" cy="34" rx="11" ry="2" fill="black" fillOpacity="0.2" />
          <circle cx="12" cy="26.5" r="4.4" fill="#FDE047" stroke="white" strokeWidth="1.6" />
          <circle cx="28" cy="26.5" r="4.4" fill="#FDE047" stroke="white" strokeWidth="1.6" />
          <path d="M14.8 23.2L27 9.5M25.2 23.2L13 9.5" stroke="white" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="20" cy="17.5" r="1.6" fill="#BAE6FD" />
        </svg>
      );

    case 'Tv': // 3D Flat-Screen TV & Signal Dish
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <ellipse cx="20" cy="34" rx="11" ry="2" fill="black" fillOpacity="0.22" />
          <rect x="6.5" y="10.5" width="27" height="17" rx="3" fill="white" stroke="#CBD5E1" strokeWidth="1.2" />
          <rect x="9" y="13" width="22" height="12" rx="1.5" fill="#1E293B" />
          <path d="M14 31.5H26M20 27.5V31.5" stroke="#FDE047" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M15.5 7.5L20 10.5L24.5 7.5" stroke="#BAE6FD" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'Flame': // 3D Glowing Torch & Weld Flame
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <ellipse cx="20" cy="34" rx="9" ry="2" fill="black" fillOpacity="0.22" />
          <path d="M20 7C24 12.2 29 16.8 29 23C29 28 25 32 20 32C15 32 11 28 11 23C11 19 13.5 15.5 15.5 13.2C16.1 16 17.8 17.2 18.8 17.2C17.2 13.8 18.2 9.8 20 7Z" fill="#FEF08A" stroke="white" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M20 21.5C21.8 23.2 23 25 23 26.8C23 28.4 21.7 29.8 20 29.8C18.3 29.8 17 28.4 17 26.8C17 25 18.2 23.2 20 21.5Z" fill="#BAE6FD" />
        </svg>
      );

    case 'Home': // 3D Overhead Water Tank & Home Care
      return (
        <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
          <ellipse cx="20" cy="34" rx="10" ry="2" fill="black" fillOpacity="0.22" />
          <rect x="10" y="11" width="20" height="20.5" rx="3.5" fill="white" stroke="#CBD5E1" strokeWidth="1.3" />
          <path d="M13.5 8H26.5" stroke="#FDE047" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M20 15.5C20 15.5 24.5 20.2 24.5 23.3C24.5 25.8 22.5 27.8 20 27.8C17.5 27.8 15.5 25.8 15.5 23.3C15.5 20.2 20 15.5 20 15.5Z" fill="#38BDF8" stroke="#0284C7" strokeWidth="1" />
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
