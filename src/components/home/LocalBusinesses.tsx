'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useLocation } from '@/context/LocationContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { BusinessCard } from '../cards/BusinessCard';
import Link from 'next/link';
import { ArrowRight, Store } from 'lucide-react';

export const LocalBusinesses: React.FC = () => {
  const { t, isTelugu } = useLanguage();
  const { selectedVillageId } = useLocation();
  const { businesses } = useMarketplace();

  const filteredBusinesses = selectedVillageId === 'all'
    ? businesses
    : businesses.filter((b) => b.villageId === selectedVillageId);

  const displayBusinesses = filteredBusinesses.length > 0 ? filteredBusinesses : businesses;

  return (
    <section className="py-14 sm:py-20 bg-surface-bg border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider mb-1.5">
              <Store className="w-4 h-4" />
              <span>{isTelugu ? 'స్థానిక వ్యాపారాలు' : 'Local Commerce'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {t('sections.businessesTitle')}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-1">
              {t('sections.businessesSubtitle')}
            </p>
          </div>
        </div>

        {/* Business Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayBusinesses.slice(0, 3).map((biz) => (
            <BusinessCard key={biz.id} business={biz} />
          ))}
        </div>

        {/* View All Placed Immediately After Last Visible Card */}
        <div className="mt-8 flex justify-center">
          <Link
            href="/businesses"
            className="btn-shimmer btn-cta-glow group inline-flex items-center gap-2 text-xs sm:text-sm font-black text-white px-6 py-3 rounded-2xl bg-gradient-to-r from-primary to-indigo-600 shadow-md"
          >
            <span>{t('common.viewAll')}</span>
            <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>
        </div>

      </div>
    </section>
  );
};
