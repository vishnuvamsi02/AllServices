'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { useLocation } from '@/context/LocationContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { MOCK_CATEGORIES } from '@/data/mockData';
import { CategoryServiceIcon, getCategoryStyle } from '@/components/common/CategoryServiceIcon';
import { ProviderCard } from '@/components/cards/ProviderCard';
import { BusinessCard } from '@/components/cards/BusinessCard';
import { PropertyCard } from '@/components/cards/PropertyCard';
import { ColorfulRewardIcon } from '@/components/common/ColorfulRewardIcon';
import {
  Eye,
  MapPin,
  Sparkles,
  Wrench,
  Home,
  LayoutGrid,
  ArrowRight,
  Store,
  Building2,
  ExternalLink,
  Megaphone,
  Search,
  ShieldCheck,
} from 'lucide-react';

interface CustomerHomePreviewProps {
  scopeVillageId: string;
  onScopeChange?: (villageId: string) => void;
  allowScopeSelect?: boolean;
}

export const CustomerHomePreview: React.FC<CustomerHomePreviewProps> = ({
  scopeVillageId,
  onScopeChange,
  allowScopeSelect = false,
}) => {
  const { isTelugu } = useLanguage();
  const { villages, setSelectedVillageId } = useLocation();
  const { providers, businesses, properties, promoAds } = useMarketplace();

  const [previewMode, setPreviewMode] = useState<'services' | 'properties'>('services');
  const [previewSearch, setPreviewSearch] = useState('');

  const activeVillage = villages.find((v) => v.id === scopeVillageId) || null;
  const scopeLabel =
    scopeVillageId === 'all'
      ? isTelugu
        ? 'ఆంధ్రప్రదేశ్ అంతటా (అన్ని ప్రాంతాలు)'
        : 'All Local Areas (Statewide Coverage)'
      : activeVillage
      ? isTelugu
        ? `${activeVillage.teluguName} (${activeVillage.mandal})`
        : `${activeVillage.name} (${activeVillage.mandal}, ${activeVillage.district})`
      : 'Local Area';

  const scopedProviders = useMemo(() => {
    const base =
      scopeVillageId === 'all'
        ? providers
        : providers.filter((p) => p.villageId === scopeVillageId);
    const list = base.length > 0 ? base : providers;
    if (!previewSearch.trim()) return list;
    const q = previewSearch.toLowerCase();
    return list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.services.some((s) => s.name.toLowerCase().includes(q))
    );
  }, [providers, scopeVillageId, previewSearch]);

  const scopedBusinesses = useMemo(() => {
    const base =
      scopeVillageId === 'all'
        ? businesses
        : businesses.filter((b) => b.villageId === scopeVillageId);
    return base.length > 0 ? base : businesses;
  }, [businesses, scopeVillageId]);

  const scopedProperties = useMemo(() => {
    const base =
      scopeVillageId === 'all'
        ? properties
        : properties.filter((p) => p.villageId === scopeVillageId);
    return base.length > 0 ? base : properties;
  }, [properties, scopeVillageId]);

  const scopedAds = useMemo(() => {
    if (scopeVillageId === 'all' || !activeVillage) return promoAds;
    const matches = promoAds.filter((a) =>
      a.locationEn.toLowerCase().includes(activeVillage.name.toLowerCase())
    );
    return matches.length > 0 ? matches : promoAds;
  }, [promoAds, scopeVillageId, activeVillage]);

  return (
    <div className="space-y-6">
      {/* Admin Live Preview Command Bar */}
      <div className="bg-gradient-to-r from-slate-900 via-[#152C56] to-slate-900 text-white rounded-3xl p-4 sm:p-6 shadow-xl border border-white/10">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 shadow-md">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-black uppercase tracking-wider">
                  Live Customer Experience Preview
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-white text-[10px] font-bold inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-amber-300" />
                  <span>{scopeLabel}</span>
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-black mt-1 tracking-tight">
                {isTelugu ? 'కస్టమర్ హోమ్ స్క్రీన్ ప్రివ్యూ' : 'Customer Home Screen Live Preview'}
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                {isTelugu
                  ? 'వేరే లాగిన్ అవసరం లేకుండా కస్టమర్లకు కనిపించే సేవలు, ప్రోమోలు & ధరలను ఇక్కడే పరిశీలించండి.'
                  : 'Inspect the exact customer-facing layout, banners, categories, and providers without logging out.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {allowScopeSelect && onScopeChange && (
              <select
                value={scopeVillageId}
                onChange={(e) => onScopeChange(e.target.value)}
                className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white text-xs font-extrabold focus:outline-none focus:border-amber-400"
              >
                <option value="all" className="text-slate-900">
                  {isTelugu ? 'అన్ని ప్రాంతాలు (Statewide)' : 'All Areas (Statewide)'}
                </option>
                {villages.map((v) => (
                  <option key={v.id} value={v.id} className="text-slate-900">
                    {isTelugu ? v.teluguName : v.name} ({v.district})
                  </option>
                ))}
              </select>
            )}

            <Link
              href="/"
              onClick={() => setSelectedVillageId(scopeVillageId)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black shadow-md transition-colors"
            >
              <span>{isTelugu ? 'పూర్తి కస్టమర్ హోమ్ తెరవండి' : 'Open Live Home Screen'}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Simulated Customer Viewport Frame */}
      <div className="rounded-3xl border-2 border-slate-200/90 bg-[#F8FAFC] p-3.5 sm:p-6 shadow-inner space-y-6">
        {/* 1. Customer Welcome Card & Location Strip */}
        <div className="bg-gradient-to-r from-slate-900 via-primary to-slate-900 text-white rounded-3xl p-5 sm:p-6 shadow-card">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-black uppercase tracking-wider">
                  Customer View • {activeVillage ? activeVillage.name : 'All Regions'}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  <span>{scopedProviders.length} Local Experts Active</span>
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black tracking-tight">
                {isTelugu ? 'నమస్కారం, స్థానిక వినియోగదారు' : 'Welcome to A to Z Services'}
              </h3>
              <p className="text-xs text-white/80 max-w-xl">
                {isTelugu
                  ? 'మీ ప్రాంతంలోని ధృవీకరించబడిన నిపుణులు, దుకాణాలు & ఆస్తులను నేరుగా కనుగొనండి.'
                  : `Showing verified home services, local retail offers & zero-brokerage properties for ${activeVillage ? activeVillage.name : 'your area'}.`}
              </p>
            </div>

            {/* Mode Switcher Inside Preview */}
            <div className="flex items-center gap-1.5 bg-white/10 p-1 rounded-2xl border border-white/15 self-start sm:self-center shrink-0">
              <button
                type="button"
                onClick={() => setPreviewMode('services')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black transition-all ${
                  previewMode === 'services'
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>Services</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('properties')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black transition-all ${
                  previewMode === 'properties'
                    ? 'bg-emerald-500 text-white shadow-sm'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                <Home className="w-3.5 h-3.5" />
                <span>Properties</span>
              </button>
            </div>
          </div>

          {/* Search Preview */}
          <div className="mt-4 relative max-w-xl">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={previewSearch}
              onChange={(e) => setPreviewSearch(e.target.value)}
              placeholder={`Test customer search inside ${activeVillage ? activeVillage.name : 'all areas'}...`}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white text-slate-900 text-xs sm:text-sm font-semibold focus:outline-none"
            />
          </div>
        </div>

        {/* 2. Customer Monthly Reward Highlight */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 via-white to-orange-50 border border-amber-200 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-200 flex items-center justify-center shrink-0">
              <ColorfulRewardIcon className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 block">
                Customer Loyalty Program Preview
              </span>
              <span className="text-xs sm:text-sm font-black text-slate-900">
                7 / 10 Completed Services • Customers unlock 1 Free Monthly Reward at 10
              </span>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-slate-900 text-amber-300 text-xs font-black">
            70% Progress
          </span>
        </div>

        {/* 3. Active Promotions & Posters Feed */}
        {scopedAds.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                <Megaphone className="w-4 h-4 text-primary" />
                <span>Featured Local Ads & Posters ({scopedAds.length})</span>
              </h4>
              <span className="text-[11px] font-bold text-slate-400">Visible at Home Launch</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {scopedAds.slice(0, 2).map((ad) => (
                <div
                  key={ad.id}
                  className={`rounded-2xl p-4 bg-gradient-to-r ${ad.gradient} text-white flex items-center justify-between gap-3 shadow-md`}
                >
                  <div className="min-w-0 space-y-1">
                    <span className="inline-block px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-black uppercase">
                      {(isTelugu ? ad.tagTe : ad.tagEn)} • {(isTelugu ? ad.locationTe : ad.locationEn)}
                    </span>
                    <h5 className="text-sm font-black truncate">{ad.titleEn}</h5>
                    <p className="text-[11px] text-white/85 line-clamp-1">{ad.subtitleEn}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-xl bg-white text-slate-950 text-[10px] font-black shrink-0">
                    {ad.rating} ★
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {previewMode === 'services' ? (
          <>
            {/* 4. Top Categories Compact Preview */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                  <LayoutGrid className="w-4 h-4 text-primary" />
                  <span>Explore Service Categories (Showing 8 of {MOCK_CATEGORIES.length})</span>
                </h4>
                <Link
                  href="/categories"
                  className="text-xs font-black text-primary hover:underline inline-flex items-center gap-1"
                >
                  <span>View All</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {MOCK_CATEGORIES.slice(0, 8).map((cat) => {
                  const st = getCategoryStyle(cat.icon);
                  return (
                    <div
                      key={cat.id}
                      className={`p-3 rounded-2xl border ${st.cardBg} ${st.border} flex items-center gap-2.5`}
                    >
                      <div className={`w-10 h-10 rounded-xl ${st.iconGradient} text-white flex items-center justify-center shrink-0`}>
                        <CategoryServiceIcon iconName={cat.icon} className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs font-black text-slate-900 block truncate">
                          {isTelugu ? cat.teluguName : cat.name}
                        </span>
                        <span className="text-[10px] text-slate-500 block truncate">
                          {cat.popularServices[0]}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 5. Scoped Providers Preview */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Verified Service Providers in {activeVillage ? activeVillage.name : 'All Areas'} ({scopedProviders.length})</span>
                </h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {scopedProviders.slice(0, 3).map((p) => (
                  <ProviderCard key={p.id} provider={p} />
                ))}
              </div>
            </div>

            {/* 6. Scoped Local Businesses Preview */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                  <Store className="w-4 h-4 text-purple-600" />
                  <span>Local Retail Shops & Businesses ({scopedBusinesses.length})</span>
                </h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {scopedBusinesses.slice(0, 3).map((b) => (
                  <BusinessCard key={b.id} business={b} />
                ))}
              </div>
            </div>
          </>
        ) : (
          /* Properties View Inside Admin Preview */
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-emerald-600" />
                <span>Zero-Brokerage Properties in {activeVillage ? activeVillage.name : 'All Areas'} ({scopedProperties.length})</span>
              </h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {scopedProperties.slice(0, 3).map((prop) => (
                <PropertyCard key={prop.id} property={prop} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
