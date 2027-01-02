'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { ProviderCard } from '@/components/cards/ProviderCard';
import { BusinessCard } from '@/components/cards/BusinessCard';
import { PropertyCard } from '@/components/cards/PropertyCard';
import { Heart, Wrench, Store, Building2 } from 'lucide-react';

export default function FavoritesPage() {
  const { isTelugu } = useLanguage();
  const { providers, businesses, properties, favorites } = useMarketplace();
  const [activeTab, setActiveTab] = useState<'all' | 'providers' | 'businesses' | 'properties'>('all');

  const favProviders = providers.filter((p) => favorites.providers.includes(p.id));
  const favBusinesses = businesses.filter((b) => favorites.businesses.includes(b.id));
  const favProperties = properties.filter((p) => favorites.properties.includes(p.id));
  const totalCount = favProviders.length + favBusinesses.length + favProperties.length;

  const tabs = [
    { id: 'all' as const, labelEn: 'All Saved', labelTe: 'అన్నీ', count: totalCount },
    { id: 'providers' as const, labelEn: 'Providers', labelTe: 'నిపుణులు', count: favProviders.length },
    { id: 'businesses' as const, labelEn: 'Businesses', labelTe: 'వ్యాపారాలు', count: favBusinesses.length },
    { id: 'properties' as const, labelEn: 'Properties', labelTe: 'ఆస్తులు', count: favProperties.length },
  ];

  const showProviders = (activeTab === 'all' || activeTab === 'providers') && favProviders.length > 0;
  const showBusinesses = (activeTab === 'all' || activeTab === 'businesses') && favBusinesses.length > 0;
  const showProperties = (activeTab === 'all' || activeTab === 'properties') && favProperties.length > 0;
  const hasVisibleItems = showProviders || showBusinesses || showProperties;

  return (
    <div className="bg-surface-bg min-h-screen pb-16 pt-4 sm:pt-6">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-card flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
              <Heart className="w-6 h-6 fill-current" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {isTelugu ? 'నా ఇష్టమైనవి (Favourites)' : 'My Favourites'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                {isTelugu
                  ? 'మీరు సేవ్ చేసిన సేవా నిపుణులు, దుకాణాలు మరియు ఆస్తులు'
                  : 'Your saved service providers, local businesses, and shortlisted properties'}
              </p>
            </div>
          </div>
          <span className="px-3.5 py-1.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-black tabular-nums">
            {totalCount} {isTelugu ? 'సేవ్ చేయబడ్డాయి' : 'Saved'}
          </span>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold border transition-all shrink-0 ${
                  active
                    ? 'bg-primary text-white border-primary shadow-sm'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span>{isTelugu ? tab.labelTe : tab.labelEn}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-black tabular-nums ${
                    active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {!hasVisibleItems ? (
          <div className="bg-white rounded-3xl p-10 border border-slate-200/90 shadow-card text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
              <Heart className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900">
                {isTelugu ? 'ఇంకా ఎవరినీ ఇష్టమైన వాటిలో చేర్చలేదు' : 'No Favourites Saved Yet'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
                {isTelugu
                  ? 'సేవా నిపుణులు, దుకాణాలు లేదా ఆస్తుల కార్డులపై ఉన్న గుండె గుర్తును క్లిక్ చేసి ఇక్కడ సేవ్ చేసుకోండి.'
                  : 'Tap the heart icon on any service provider, business, or property card to save them here for quick access.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-primary text-white text-xs font-black shadow-sm"
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>{isTelugu ? 'నిపుణులను చూడండి' : 'Browse Providers'}</span>
              </Link>
              <Link
                href="/businesses"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-slate-900 text-white text-xs font-black shadow-sm"
              >
                <Store className="w-3.5 h-3.5" />
                <span>{isTelugu ? 'వ్యాపారాలు చూడండి' : 'Browse Businesses'}</span>
              </Link>
              <Link
                href="/properties"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white border border-slate-200 text-slate-800 text-xs font-black"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>{isTelugu ? 'ఆస్తులు చూడండి' : 'Browse Properties'}</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {showProviders && (
              <section className="space-y-3.5">
                <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-primary" />
                  <span>{isTelugu ? 'ఇష్టమైన సేవా నిపుణులు' : 'Favourite Service Providers'}</span>
                  <span className="text-xs font-bold text-slate-400">({favProviders.length})</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {favProviders.map((provider) => (
                    <ProviderCard key={provider.id} provider={provider} />
                  ))}
                </div>
              </section>
            )}

            {showBusinesses && (
              <section className="space-y-3.5">
                <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                  <Store className="w-4 h-4 text-emerald-600" />
                  <span>{isTelugu ? 'ఇష్టమైన స్థానిక వ్యాపారాలు' : 'Favourite Local Businesses'}</span>
                  <span className="text-xs font-bold text-slate-400">({favBusinesses.length})</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {favBusinesses.map((business) => (
                    <BusinessCard key={business.id} business={business} />
                  ))}
                </div>
              </section>
            )}

            {showProperties && (
              <section className="space-y-3.5">
                <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-cyan-600" />
                  <span>{isTelugu ? 'ఇష్టమైన ఆస్తులు' : 'Shortlisted Properties'}</span>
                  <span className="text-xs font-bold text-slate-400">({favProperties.length})</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {favProperties.map((property) => (
                    <PropertyCard key={property.id} property={property} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
