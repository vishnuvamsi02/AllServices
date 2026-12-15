'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { MOCK_CATEGORIES } from '@/data/mockData';
import { CategoryServiceIcon, getCategoryStyle } from '@/components/common/CategoryServiceIcon';
import Link from 'next/link';
import {
  ArrowLeft,
  Search,
  X,
  ChevronRight,
} from 'lucide-react';

const GROUP_FILTERS = [
  { id: 'all', labelEn: 'All Categories', labelTe: 'అన్ని విభాగాలు' },
  { id: 'home_repairs', labelEn: 'Home Repairs', labelTe: 'ఇంటి రిపేర్లు' },
  { id: 'home_service', labelEn: 'Home Service', labelTe: 'హోమ్ సర్వీసులు' },
  { id: 'builders', labelEn: 'Builders', labelTe: 'నిర్మాణం' },
  { id: 'events', labelEn: 'Events & Pujas', labelTe: 'వేడుకలు & పూజలు' },
  { id: 'personal', labelEn: 'Personal Care', labelTe: 'పర్సనల్ కేర్' },
  { id: 'vehicles', labelEn: 'Vehicles', labelTe: 'వాహనాలు' },
] as const;

export default function CategoriesPage() {
  const { isTelugu } = useLanguage();
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState<string>('all');

  const filteredCategories = useMemo(() => {
    return MOCK_CATEGORIES.filter((c) => {
      if (groupFilter !== 'all' && c.group !== groupFilter) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.teluguName.includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.popularServices.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [search, groupFilter]);

  return (
    <div className="bg-surface-bg min-h-screen pb-24">
      
      {/* Top Header */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 py-3.5 shadow-xs">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="p-2 -ml-1 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors"
              title="Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                {isTelugu ? 'అన్ని సేవా విభాగాలు' : 'All Service Categories'}
              </h1>
              <span className="text-[11px] text-slate-500">
                {isTelugu ? '24 సర్టిఫైడ్ లోకల్ సేవా విభాగాలు' : '24 Certified All-in-One Service Categories'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5">
        
        {/* Search Input */}
        <div className="relative mb-4">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              isTelugu
                ? 'ఎలక్ట్రీషియన్, ప్లంబర్, ఏసీ, క్లీనింగ్, పురోహితులు వెతకండి...'
                : 'Search electrician, plumber, AC repair, house cleaning, painting...'
            }
            className="w-full pl-11 pr-10 py-3 bg-white border border-slate-200/90 rounded-2xl text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary shadow-xs"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Group Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-3 mb-4">
          {GROUP_FILTERS.map((grp) => (
            <button
              key={grp.id}
              type="button"
              onClick={() => setGroupFilter(grp.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all shrink-0 border ${
                groupFilter === grp.id
                  ? 'bg-primary text-white border-primary shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {isTelugu ? grp.labelTe : grp.labelEn}
            </button>
          ))}
        </div>

        {/* 2-Column Responsive Category Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
          {filteredCategories.map((cat) => {
            const style = getCategoryStyle(cat.icon);

            return (
              <Link
                key={cat.id}
                href={`/services?cat=${cat.slug}`}
                className={`p-4 sm:p-5 rounded-3xl ${style.cardBg} border ${style.border} shadow-xs hover:shadow-card transition-all duration-300 flex items-start gap-4 group hover:-translate-y-0.5 active:scale-[0.99]`}
              >
                <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl ${style.iconGradient} text-white ${style.iconShadow} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}>
                  <CategoryServiceIcon iconName={cat.icon} className="w-8 h-8 sm:w-9 sm:h-9" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <h3 className="font-extrabold text-sm sm:text-base text-slate-900 group-hover:text-primary transition-colors truncate">
                      {isTelugu ? cat.teluguName : cat.name}
                    </h3>
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                  </div>

                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-2.5">
                    {isTelugu ? cat.teluguDescription : cat.description}
                  </p>

                  <div className="flex flex-wrap gap-1">
                    {cat.popularServices.slice(0, 2).map((pop, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-md bg-slate-50 text-[10px] font-bold text-slate-600 border border-slate-200/60"
                      >
                        {pop}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

      </div>
    </div>
  );
}
