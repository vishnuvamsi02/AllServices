'use client';

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { useLocation } from '@/context/LocationContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { PropertyCard } from '@/components/cards/PropertyCard';
import { PostPropertyModal } from '@/components/common/PostPropertyModal';
import { Building2, Search, X, PlusCircle } from 'lucide-react';

const PROPERTY_TYPE_FILTERS = [
  { key: 'all', en: 'All Categories', te: 'అన్నీ' },
  { key: 'house-rentals', en: 'House rentals', te: 'అద్దె ఇళ్ళు' },
  { key: 'pg-hostel', en: 'Pg / Hostel', te: 'పీజీ / హాస్టల్స్' },
  { key: 'lease', en: 'Lease', te: 'లీజు ఆస్తులు' },
  { key: 'plots-land', en: 'Plots & Land', te: 'స్థలాలు & భూములు' },
  { key: 'office-rental', en: 'Office Rental', te: 'ఆఫీస్ & షాపు' },
  { key: 'property-sale', en: 'Property Sale', te: 'ఆస్తుల అమ్మకం' },
] as const;

function PropertiesContent() {
  const { isTelugu } = useLanguage();
  const { selectedVillageId, setSelectedVillageId, villages } = useLocation();
  const { properties } = useMarketplace();
  const searchParams = useSearchParams();

  const initialType = searchParams.get('type') || 'all';
  const initialQuery = searchParams.get('q') || '';

  const [categorySlug, setCategorySlug] = useState<string>(initialType);
  const [listingType, setListingType] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>(initialQuery);
  const [showPostModal, setShowPostModal] = useState(false);

  useEffect(() => {
    const paramType = searchParams.get('type');
    const paramQ = searchParams.get('q');
    if (paramType) setCategorySlug(paramType);
    if (paramQ !== null) setSearchTerm(paramQ);
  }, [searchParams]);

  const filteredProperties = useMemo(() => {
    return properties.filter((p) => {
      if (selectedVillageId !== 'all' && p.villageId !== selectedVillageId) {
        return false;
      }

      if (listingType !== 'all' && p.listingType !== listingType) {
        return false;
      }

      if (categorySlug && categorySlug !== 'all') {
        switch (categorySlug) {
          case 'house-rentals':
            if (!(p.propertyType === 'residential' && p.listingType === 'rent')) return false;
            break;
          case 'pg-hostel':
            if (p.propertyType !== 'pg') return false;
            break;
          case 'lease':
            if (p.listingType !== 'lease' && p.propertyType !== 'lease') return false;
            break;
          case 'plots-land':
            if (p.propertyType !== 'plot' && p.propertyType !== 'agricultural') return false;
            break;
          case 'office-rental':
            if (p.propertyType !== 'commercial') return false;
            break;
          case 'property-sale':
            if (p.listingType !== 'sale') return false;
            break;
          default:
            if (p.propertyType !== categorySlug) return false;
        }
      }

      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const match =
          p.title.toLowerCase().includes(q) ||
          p.teluguTitle.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.villageName.toLowerCase().includes(q);
        if (!match) return false;
      }

      return true;
    });
  }, [properties, selectedVillageId, categorySlug, listingType, searchTerm]);

  return (
    <div className="bg-surface-bg pb-24 pt-4 sm:pt-6 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-wider mb-1.5">
              <Building2 className="w-4 h-4" />
              <span>{isTelugu ? 'స్థానిక ప్రాపర్టీ సేవలు' : 'Direct Owner Local Properties'}</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
              {isTelugu ? 'ఇళ్ళు, పీజీలు, ఆఫీసు అద్దెలు & ప్లాట్లు' : 'House Rentals, PGs, Plots & Sales'}
            </h1>
            <p className="text-xs sm:text-base text-slate-600 mt-1">
              {isTelugu
                ? 'బ్రోకరేజ్ లేకుండా నేరుగా ఓనర్లతో మాట్లాడి అద్దె ఇళ్ళు, హాస్టల్స్, షాపులు & భూములు చూడండి'
                : 'Zero brokerage: house rentals, executive PGs, commercial offices, long leases & verified plots'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowPostModal(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-gradient-to-r from-secondary to-emerald-600 text-white text-xs sm:text-sm font-black shadow-md hover:shadow-lg transition-all whitespace-nowrap shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{isTelugu ? 'ఉచితంగా ప్రాపర్టీ పోస్ట్ చేయండి' : 'Post Property Free'}</span>
          </button>
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-card mb-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Search Input */}
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={isTelugu ? '2BHK, పీజీ, ఆఫీసు, ప్లాట్ వెతకండి...' : 'Search 2BHK, PG hostel, office, plot...'}
                className="w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Village Dropdown */}
            <div className="md:col-span-4">
              <select
                value={selectedVillageId}
                onChange={(e) => setSelectedVillageId(e.target.value)}
                className="w-full py-2.5 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              >
                <option value="all">{isTelugu ? 'అన్ని ప్రాంతాలు' : 'All Local Areas'}</option>
                {villages.map((v) => (
                  <option key={v.id} value={v.id}>
                    {isTelugu ? v.teluguName : v.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Listing Purpose Pills */}
            <div className="md:col-span-3 flex items-center gap-1.5">
              {(['all', 'rent', 'sale', 'lease'] as const).map((lt) => (
                <button
                  key={lt}
                  type="button"
                  onClick={() => setListingType(lt)}
                  className={`flex-1 py-2.5 rounded-xl text-xs font-extrabold capitalize transition-all border ${
                    listingType === lt
                      ? 'bg-secondary text-white border-secondary shadow-2xs'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {lt === 'all' ? (isTelugu ? 'అన్నీ' : 'All') : lt}
                </button>
              ))}
            </div>
          </div>

          {/* 6 Skazo Property Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1 pb-1">
            {PROPERTY_TYPE_FILTERS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setCategorySlug(item.key)}
                className={`px-3.5 py-2 rounded-full text-xs font-bold shrink-0 transition-all border ${
                  categorySlug === item.key
                    ? 'bg-primary text-white border-primary shadow-sm'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {isTelugu ? item.te : item.en}
              </button>
            ))}
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-4 text-xs sm:text-sm font-bold text-slate-500">
          {filteredProperties.length} {isTelugu ? 'ప్రాపర్టీలు లభించాయి' : 'properties found'}
        </div>

        {/* Results Grid */}
        {filteredProperties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProperties.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-10 text-center border border-slate-200 shadow-xs">
            <h3 className="text-lg font-extrabold text-slate-800 mb-1">
              {isTelugu ? 'ప్రాపర్టీలు కనుగొనబడలేదు' : 'No Matching Properties Found'}
            </h3>
            <p className="text-sm text-slate-500 mb-4">
              {isTelugu
                ? 'దయచేసి వేరే కేటగిరీ లేదా ప్రాంతాన్ని ఎంచుకోండి.'
                : 'Try resetting your category, local area, or rent/sale filter.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setCategorySlug('all');
                setListingType('all');
                setSearchTerm('');
                setSelectedVillageId('all');
              }}
              className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold"
            >
              {isTelugu ? 'ఫిల్టర్లు క్లియర్ చేయండి' : 'Clear All Filters'}
            </button>
          </div>
        )}

      </div>

      <PostPropertyModal
        isOpen={showPostModal}
        onClose={() => setShowPostModal(false)}
      />
    </div>
  );
}

export default function PropertiesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-slate-500 text-sm">
          Loading local properties...
        </div>
      }
    >
      <PropertiesContent />
    </Suspense>
  );
}
