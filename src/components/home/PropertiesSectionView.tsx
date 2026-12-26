'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useLocation } from '@/context/LocationContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { MOCK_PROPERTY_CATEGORIES } from '@/data/mockData';
import { SmartImage } from '../common/SmartImage';
import Link from 'next/link';
import {
  ArrowRight,
  PlusCircle,
  Key,
  Star,
  MapPin,
  Home,
} from 'lucide-react';

const PropertyCategoryRealisticIcon: React.FC<{ slug: string; className?: string }> = ({
  slug,
  className = 'w-7 h-7',
}) => {
  switch (slug) {
    case 'house-rentals':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M5.5 17.5L18 7L30.5 17.5" stroke="#FDE047" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9 15.5V28.5H27V15.5" fill="white" fillOpacity="0.24" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />
          <rect x="15.5" y="20" width="5" height="8.5" rx="1" fill="#FDE047" stroke="white" strokeWidth="1.5" />
          <rect x="11" y="16" width="3.5" height="3.5" rx="0.8" fill="#BAE6FD" />
          <rect x="21.5" y="16" width="3.5" height="3.5" rx="0.8" fill="#BAE6FD" />
        </svg>
      );
    case 'pg-hostel':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M6 12V27M30 17V27M6 22H30" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="8.5" y="15.5" width="7" height="4.5" rx="1.5" fill="#FDE047" stroke="white" strokeWidth="1.4" />
          <path d="M16 17H26.5C28.2 17 29.5 18.3 29.5 20V22H16V17Z" fill="white" fillOpacity="0.26" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
          <circle cx="11" cy="10.5" r="2.2" fill="#BAE6FD" stroke="white" strokeWidth="1.4" />
        </svg>
      );
    case 'lease':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="8.5" y="6.5" width="16" height="22" rx="3" fill="white" fillOpacity="0.24" stroke="currentColor" strokeWidth="2.1" />
          <path d="M12.5 12H20.5M12.5 16.5H19M12.5 21H16.5" stroke="#BAE6FD" strokeWidth="2" strokeLinecap="round" />
          <circle cx="24.5" cy="24" r="5" fill="#FDE047" stroke="white" strokeWidth="1.6" />
          <path d="M22.5 24L24 25.5L26.8 22.7" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'plots-land':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M6 25.5L13 18.5H29L24 25.5H6Z" fill="white" fillOpacity="0.26" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M11 25.5V16M24 25.5V15.5" stroke="#BAE6FD" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="2 2" />
          <circle cx="18" cy="11.5" r="4.5" fill="#FDE047" stroke="white" strokeWidth="1.6" />
          <path d="M18 16V22" stroke="#FDE047" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'office-rental':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M6.5 14L8.5 8.5H27.5L29.5 14H6.5Z" fill="#FDE047" stroke="white" strokeWidth="1.6" strokeLinejoin="round" />
          <rect x="8.5" y="14" width="19" height="14.5" rx="1.5" fill="white" fillOpacity="0.22" stroke="currentColor" strokeWidth="2.1" />
          <rect x="12" y="17.5" width="5" height="5" rx="1" fill="#BAE6FD" stroke="white" strokeWidth="1.3" />
          <rect x="19" y="17.5" width="5" height="11" rx="1" fill="#FDE047" fillOpacity="0.85" stroke="white" strokeWidth="1.3" />
        </svg>
      );
    case 'property-sale':
    default:
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M7 16L18 7.5L29 16V27.5H7V16Z" fill="white" fillOpacity="0.24" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />
          <rect x="19.5" y="15.5" width="9" height="7" rx="1.5" fill="#FDE047" stroke="white" strokeWidth="1.6" />
          <path d="M24 22.5V28.5M12 20H16V27.5H12V20Z" stroke="#BAE6FD" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      );
  }
};

export const PropertiesSectionView: React.FC<{ onOpenPostProperty: () => void }> = ({
  onOpenPostProperty,
}) => {
  const { t, isTelugu } = useLanguage();
  const { matchesSelectedLocation } = useLocation();
  const { properties } = useMarketplace();
  const featuredList = properties
    .filter((p) => p.isFeatured !== false && matchesSelectedLocation(p.villageId, p.villageName))
    .slice(0, 3);

  return (
    <div className="space-y-8 sm:space-y-10 my-6 sm:my-8">
      
      {/* 1. Featured Properties Grid */}
      <section className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-200/90 shadow-card">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-500 fill-current shrink-0" />
            <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              {t('propertySection.featuredTitle')}
            </h2>
          </div>

          <Link
            href="/properties"
            className="text-xs sm:text-sm font-bold text-primary hover:underline flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <span>{t('propertySection.viewAll')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {featuredList.map((prop) => (
            <Link
              key={prop.id}
              href={`/properties/${prop.id}`}
              className="rounded-3xl border border-slate-200 bg-white hover:border-secondary/50 shadow-sm hover:shadow-lift transition-all duration-300 overflow-hidden flex flex-col justify-between group block"
            >
              <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
                <SmartImage
                  src={prop.image}
                  alt={prop.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 bg-secondary text-white text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-sm">
                  {prop.listingType} • {prop.propertyType}
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center gap-1 text-xs text-slate-500 mb-1">
                    <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span>{isTelugu ? prop.villageTelugu : prop.villageName}</span>
                  </div>

                  <h3 className="font-extrabold text-base text-slate-900 group-hover:text-primary transition-colors line-clamp-1">
                    {isTelugu ? prop.teluguTitle : prop.title}
                  </h3>

                  <p className="text-xs text-slate-500 line-clamp-2 mt-1">
                    {prop.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">
                      {t('propertySection.totalAmount')}
                    </span>
                    <span className="text-sm sm:text-base font-extrabold text-primary">
                      {prop.price}
                    </span>
                  </div>

                  <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg truncate max-w-[140px]">
                    {prop.size}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 2. List & Browse Properties Dual Action Cards */}
      <section className="bg-gradient-to-br from-emerald-50 via-teal-50 to-emerald-100/60 rounded-3xl p-5 sm:p-8 border border-emerald-200/80 shadow-card">
        <div className="flex items-center gap-2 mb-5 sm:mb-6">
          <h2 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">
            {t('propertySection.listBannerTitle')}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {/* Card 1: View Available Properties */}
          <Link
            href="/properties"
            className="bg-white rounded-3xl p-5 sm:p-7 border border-emerald-200/80 hover:border-emerald-500 shadow-sm hover:shadow-lift transition-all duration-300 flex items-center gap-4 sm:gap-5 group"
          >
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-emerald-500/12 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white transition-colors flex items-center justify-center shrink-0">
              <Key className="w-7 h-7 stroke-[2.2px]" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-xl font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                {t('propertySection.viewAvailableTitle')}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                {t('propertySection.viewAvailableSubtitle')}
              </p>
              <div className="btn-cta-glow mt-3 inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                <span>{isTelugu ? 'ఇప్పుడే పరిశీలించండి' : 'Browse Listings'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </Link>

          {/* Card 2: Post your Properties here */}
          <button
            type="button"
            onClick={onOpenPostProperty}
            className="bg-white rounded-3xl p-5 sm:p-7 border border-emerald-200/80 hover:border-secondary shadow-sm hover:shadow-lift transition-all duration-300 flex items-center gap-4 sm:gap-5 group text-left"
          >
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-indigo-500/12 text-indigo-700 group-hover:bg-indigo-600 group-hover:text-white transition-colors flex items-center justify-center shrink-0">
              <Home className="w-7 h-7 stroke-[2.2px]" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-xl font-bold text-slate-900 group-hover:text-secondary transition-colors">
                {t('propertySection.postPropertyTitle')}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                {t('propertySection.postPropertySubtitle')}
              </p>
              <div className="btn-cta-glow mt-3 inline-flex items-center gap-1 text-xs font-bold text-secondary">
                <span>{isTelugu ? 'ఉచితంగా లిస్ట్ చేయండి' : 'Post for Free'}</span>
                <PlusCircle className="w-3.5 h-3.5" />
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* 3. Browse by Categories — Matching Service Category Gradient Squircle Icons */}
      <section className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-200/90 shadow-card">
        <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 tracking-tight mb-5 sm:mb-6">
          {t('propertySection.browseCategories')}
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
          {MOCK_PROPERTY_CATEGORIES.map((cat) => {
            const squircleStyleMap: Record<string, { iconGradient: string; ring: string; accent: string }> = {
              'house-rentals': {
                iconGradient: 'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/30',
                ring: 'ring-blue-100',
                accent: 'from-blue-500 to-indigo-600',
              },
              'pg-hostel': {
                iconGradient: 'bg-gradient-to-br from-purple-500 to-fuchsia-600 shadow-lg shadow-purple-500/30',
                ring: 'ring-purple-100',
                accent: 'from-purple-500 to-fuchsia-600',
              },
              'lease': {
                iconGradient: 'bg-gradient-to-br from-teal-500 to-emerald-600 shadow-lg shadow-teal-500/30',
                ring: 'ring-teal-100',
                accent: 'from-teal-500 to-emerald-600',
              },
              'plots-land': {
                iconGradient: 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/30',
                ring: 'ring-emerald-100',
                accent: 'from-emerald-500 to-teal-600',
              },
              'office-rental': {
                iconGradient: 'bg-gradient-to-br from-amber-500 to-orange-600 shadow-lg shadow-amber-500/30',
                ring: 'ring-amber-100',
                accent: 'from-amber-500 to-orange-600',
              },
              'property-sale': {
                iconGradient: 'bg-gradient-to-br from-rose-500 to-pink-600 shadow-lg shadow-rose-500/30',
                ring: 'ring-rose-100',
                accent: 'from-rose-500 to-pink-600',
              },
            };
            const sq = squircleStyleMap[cat.slug] || squircleStyleMap['house-rentals'];

            return (
              <Link
                key={cat.id}
                href={`/properties?type=${cat.slug}`}
                className={`card-interactive relative overflow-hidden p-4 rounded-2xl border bg-gradient-to-br flex flex-col items-center text-center group hover:shadow-card ${cat.bgTint}`}
              >
                <div className={`absolute top-0 inset-x-0 h-1 bg-gradient-to-r ${sq.accent} opacity-80 group-hover:opacity-100 transition-opacity`} />

                <div
                  className={`icon-3d-pedestal w-14 h-14 sm:w-16 sm:h-16 rounded-2xl ${sq.iconGradient} text-white ring-4 ${sq.ring} flex items-center justify-center mb-3 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3`}
                >
                  <PropertyCategoryRealisticIcon slug={cat.slug} className="w-8 h-8 sm:w-9 sm:h-9 relative z-10 drop-shadow-[0_3px_4px_rgba(0,0,0,0.28)]" />
                </div>
                <h4 className="font-extrabold text-xs sm:text-sm line-clamp-1">
                  {isTelugu ? cat.titleTe : cat.titleEn}
                </h4>
                <p className="text-[11px] opacity-80 mt-0.5 line-clamp-1 font-medium">
                  {isTelugu ? cat.subTe : cat.subEn}
                </p>
                <span className="mt-2 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white/95 text-slate-800 shadow-2xs">
                  {cat.count} {isTelugu ? 'ఆస్తులు' : 'Listings'}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

    </div>
  );
};
