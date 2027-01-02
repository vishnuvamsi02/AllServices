'use client';

import React, { useState, useMemo } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useLocation } from '@/context/LocationContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { BusinessCard } from '@/components/cards/BusinessCard';
import { CustomSelect } from '@/components/common/CustomSelect';
import { Search, Store, MapPin, X } from 'lucide-react';

export default function BusinessesPage() {
  const { t, isTelugu } = useLanguage();
  const { selectedVillageId, setSelectedVillageId, villages } = useLocation();
  const { businesses } = useMarketplace();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = useMemo(() => {
    const set = new Set(businesses.map((b) => b.category));
    return ['all', ...Array.from(set)];
  }, [businesses]);

  const filteredBusinesses = useMemo(() => {
    return businesses.filter((b) => {
      if (selectedVillageId !== 'all' && b.villageId !== selectedVillageId) {
        return false;
      }
      if (selectedCategory !== 'all' && b.category !== selectedCategory) {
        return false;
      }
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const matchesName = b.name.toLowerCase().includes(q) || b.teluguName.includes(q);
        const matchesOwner = b.ownerName.toLowerCase().includes(q);
        const matchesCat = b.category.toLowerCase().includes(q) || b.categoryTelugu.includes(q);
        const matchesHighlights = Array.isArray(b.highlights) && b.highlights.some((h) => h.toLowerCase().includes(q));
        if (!matchesName && !matchesOwner && !matchesCat && !matchesHighlights) return false;
      }
      return true;
    });
  }, [businesses, selectedVillageId, selectedCategory, searchTerm]);

  return (
    <div className="bg-surface-bg pb-10 pt-4 sm:pt-6">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-wider mb-1.5">
            <Store className="w-4 h-4" />
            <span>{isTelugu ? 'స్థానిక వ్యాపారాలు' : 'Local Commerce'}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            {isTelugu ? 'స్థానిక దుకాణాలు & వ్యాపారాలు' : 'Local Shops & Stores'}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            {isTelugu 
              ? 'మీ ప్రాంతంలోని కిరాణా, ఎరువులు, విత్తనాలు, హార్డ్‌వేర్ మరియు పాల కేంద్రాలు' 
              : 'Agro seed stores, grocery, dairy, cement, and medical stores near you'}
          </p>
        </div>

        {/* Search & Location Bar */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-card mb-8">
          <div className="flex flex-col md:flex-row items-stretch gap-3">
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={isTelugu ? 'దుకాణం లేదా వస్తువు పేరుతో వెతకండి...' : 'Search by shop name, item, or owner...'}
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="w-full md:w-56 shrink-0">
              <CustomSelect
                ariaLabel="Filter businesses by location"
                value={selectedVillageId}
                onChange={setSelectedVillageId}
                icon={<MapPin className="w-4 h-4 text-slate-400" />}
                buttonClassName="bg-slate-50"
                options={[
                  { value: 'all', label: isTelugu ? 'అన్ని ప్రాంతాలు' : 'All Local Areas' },
                  ...villages.map((v) => ({
                    value: v.id,
                    label: isTelugu ? v.teluguName : v.name,
                  })),
                ]}
              />
            </div>
          </div>

          {categories.length > 1 && (
            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2 overflow-x-auto no-scrollbar">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all ${
                    selectedCategory === cat
                      ? 'bg-primary text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat === 'all' ? (isTelugu ? 'అన్ని కేటగిరీలు' : 'All Categories') : cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Results */}
        {filteredBusinesses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBusinesses.map((b) => (
              <BusinessCard key={b.id} business={b} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-10 text-center border border-slate-200 shadow-xs">
            <h3 className="text-lg font-extrabold text-slate-800 mb-1">
              {isTelugu ? 'దుకాణాలు కనుగొనబడలేదు' : 'No Matching Shops Found'}
            </h3>
            <p className="text-sm text-slate-500 mb-4">
              {isTelugu
                ? 'దయచేసి అన్ని ప్రాంతాలను లేదా వేరే శోధనను ప్రయత్నించండి.'
                : 'Try viewing All Local Areas or clearing your search filter.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedVillageId('all');
                setSelectedCategory('all');
                setSearchTerm('');
              }}
              className="px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold"
            >
              {isTelugu ? 'అన్ని ప్రాంతాలు చూడండి' : 'Show All Local Areas'}
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
