'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';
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
          <path d="M5.5 17.5L18 7L30.5 17.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9 15.5V28.5H27V15.5" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />
          <rect x="15.5" y="20" width="5" height="8.5" rx="1" fill="currentColor" fillOpacity="0.28" stroke="currentColor" strokeWidth="1.8" />
          <rect x="11" y="16" width="3.5" height="3.5" rx="0.8" fill="currentColor" />
          <rect x="21.5" y="16" width="3.5" height="3.5" rx="0.8" fill="currentColor" />
        </svg>
      );
    case 'pg-hostel':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M6 12V27M30 17V27M6 22H30" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="8.5" y="15.5" width="7" height="4.5" rx="1.5" fill="currentColor" fillOpacity="0.28" stroke="currentColor" strokeWidth="1.8" />
          <path d="M16 17H26.5C28.2 17 29.5 18.3 29.5 20V22H16V17Z" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
          <circle cx="11" cy="10.5" r="2.2" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
    case 'lease':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <rect x="8.5" y="6.5" width="16" height="22" rx="3" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="2.1" />
          <path d="M12.5 12H20.5M12.5 16.5H19M12.5 21H16.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="24.5" cy="24" r="5" fill="white" stroke="currentColor" strokeWidth="2" />
          <path d="M22.5 24L24 25.5L26.8 22.7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'plots-land':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M6 25.5L13 18.5H29L24 25.5H6Z" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M11 25.5V16M24 25.5V15.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="2 2" />
          <circle cx="18" cy="11.5" r="4.5" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="2" />
          <path d="M18 16V22" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );
    case 'office-rental':
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M6.5 14L8.5 8.5H27.5L29.5 14H6.5Z" fill="currentColor" fillOpacity="0.24" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <rect x="8.5" y="14" width="19" height="14.5" rx="1.5" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="2.1" />
          <rect x="12" y="17.5" width="5" height="5" rx="1" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="1.6" />
          <rect x="19" y="17.5" width="5" height="11" rx="1" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
    case 'property-sale':
    default:
      return (
        <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
          <path d="M7 16L18 7.5L29 16V27.5H7V16Z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />
          <rect x="19.5" y="15.5" width="9" height="7" rx="1.5" fill="white" stroke="currentColor" strokeWidth="1.8" />
          <path d="M24 22.5V28.5M12 20H16V27.5H12V20Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      );
  }
};

export const PropertiesSectionView: React.FC<{ onOpenPostProperty: () => void }> = ({
  onOpenPostProperty,
}) => {
  const { t, isTelugu } = useLanguage();
  const { properties } = useMarketplace();
  const featuredList = properties.filter((p) => p.isFeatured !== false).slice(0, 3);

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

      {/* 3. Browse by Categories — Styled identically to Search Bar Category Filter Icon Badge */}
      <section className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-200/90 shadow-card">
        <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 tracking-tight mb-5 sm:mb-6">
          {t('propertySection.browseCategories')}
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
          {MOCK_PROPERTY_CATEGORIES.map((cat) => {
            const filterBadgeStyleMap: Record<string, string> = {
              'house-rentals': 'bg-blue-600/10 text-blue-700 group-hover:bg-blue-600 group-hover:text-white border-blue-200/80',
              'pg-hostel': 'bg-purple-600/10 text-purple-700 group-hover:bg-purple-600 group-hover:text-white border-purple-200/80',
              'lease': 'bg-teal-600/10 text-teal-700 group-hover:bg-teal-600 group-hover:text-white border-teal-200/80',
              'plots-land': 'bg-emerald-600/10 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white border-emerald-200/80',
              'office-rental': 'bg-amber-600/10 text-amber-700 group-hover:bg-amber-600 group-hover:text-white border-amber-200/80',
              'property-sale': 'bg-rose-600/10 text-rose-700 group-hover:bg-rose-600 group-hover:text-white border-rose-200/80',
            };
            const iconBoxClass =
              filterBadgeStyleMap[cat.slug] ||
              'bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white border-primary/20';

            return (
              <Link
                key={cat.id}
                href={`/properties?type=${cat.slug}`}
                className={`p-4 rounded-3xl border bg-gradient-to-br transition-all duration-300 flex flex-col items-center text-center group hover:shadow-card hover:-translate-y-1 ${cat.bgTint}`}
              >
                <div
                  className={`w-13 h-13 rounded-2xl border flex items-center justify-center mb-3 transition-all duration-200 shadow-xs group-hover:scale-105 ${iconBoxClass}`}
                >
                  <PropertyCategoryRealisticIcon slug={cat.slug} className="w-7 h-7" />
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
