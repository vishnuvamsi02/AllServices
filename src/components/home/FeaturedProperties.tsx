'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useLocation } from '@/context/LocationContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { PropertyCard } from '../cards/PropertyCard';
import Link from 'next/link';
import { ArrowRight, Building2 } from 'lucide-react';

export const FeaturedProperties: React.FC = () => {
  const { t, isTelugu } = useLanguage();
  const { selectedVillageId } = useLocation();
  const { properties } = useMarketplace();

  const filteredProperties = selectedVillageId === 'all'
    ? properties
    : properties.filter((p) => p.villageId === selectedVillageId);

  const displayProperties = filteredProperties.length > 0 ? filteredProperties : properties;

  return (
    <section className="py-14 sm:py-20 bg-white border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider mb-1.5">
              <Building2 className="w-4 h-4" />
              <span>{isTelugu ? 'భూములు & ఆస్తులు' : 'Real Estate & Land'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {t('sections.propertiesTitle')}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-1">
              {t('sections.propertiesSubtitle')}
            </p>
          </div>

          <Link
            href="/properties"
            className="btn-shimmer btn-cta-glow group inline-flex items-center gap-2 text-xs sm:text-sm font-black text-white px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 shadow-md shrink-0 self-start sm:self-auto"
          >
            <span>{t('common.viewAll')}</span>
            <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>
        </div>

        {/* Property Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayProperties.slice(0, 3).map((prop) => (
            <PropertyCard key={prop.id} property={prop} />
          ))}
        </div>

      </div>
    </section>
  );
};
