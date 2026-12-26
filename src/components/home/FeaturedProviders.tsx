'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useLocation } from '@/context/LocationContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { ProviderCard } from '../cards/ProviderCard';
import Link from 'next/link';
import { ArrowRight, Wrench } from 'lucide-react';

export const FeaturedProviders: React.FC = () => {
  const { t, isTelugu } = useLanguage();
  const { selectedVillageId, matchesSelectedLocation, getActiveLocationLabel, setSelectedVillageId, setCoverageMode } = useLocation();
  const { providers } = useMarketplace();

  // Prioritize exact area first, then nearby expanding coverage areas
  const sortedProviders = [...providers].sort((a, b) => {
    const aExact = a.villageId === selectedVillageId ? 0 : 1;
    const bExact = b.villageId === selectedVillageId ? 0 : 1;
    return aExact - bExact;
  });

  const displayProviders = sortedProviders.filter((p) =>
    matchesSelectedLocation(p.villageId, p.villageName, p.serviceAreas)
  );

  return (
    <section className="py-14 sm:py-20 bg-white border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-2 text-secondary font-bold text-xs uppercase tracking-wider mb-1.5">
              <Wrench className="w-4 h-4" />
              <span>{isTelugu ? 'ధృవీకరించబడిన నిపుణులు' : 'Verified Professionals'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {t('sections.featuredProvidersTitle')}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-1">
              {t('sections.featuredProvidersSubtitle')}
            </p>
          </div>
        </div>

        {/* Provider Cards Grid */}
        {displayProviders.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayProviders.slice(0, 3).map((provider) => (
              <ProviderCard key={provider.id} provider={provider} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-slate-200 bg-slate-50/70 p-8 text-center space-y-3">
            <p className="text-sm font-bold text-slate-700">
              {isTelugu
                ? `${getActiveLocationLabel(true)} లో ఇంకా సేవా నిపుణులు లేరు.`
                : `No verified service providers in ${getActiveLocationLabel(false)} yet.`}
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedVillageId('all');
                setCoverageMode('all');
              }}
              className="px-4 py-2 rounded-full bg-primary text-white text-xs font-black"
            >
              {isTelugu ? 'అన్ని ప్రాంతాల నిపుణులను చూడండి' : 'Show All Areas'}
            </button>
          </div>
        )}

        {/* View All Placed Immediately After Last Visible Card */}
        <div className="mt-8 flex justify-center">
          <Link
            href="/services"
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
