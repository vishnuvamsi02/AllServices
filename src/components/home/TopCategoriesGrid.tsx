'use client';

import React, { useState, useMemo } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { MOCK_CATEGORIES } from '@/data/mockData';
import { CategoryServiceIcon, getCategoryStyle } from '../common/CategoryServiceIcon';
import Link from 'next/link';
import { ArrowRight, Zap } from 'lucide-react';

const CATEGORY_GROUPS = [
  { id: 'all', labelEn: 'All (24)', labelTe: 'అన్నీ (24)' },
  { id: 'home_repairs', labelEn: 'Home Repairs', labelTe: 'ఇంటి రిపేర్లు' },
  { id: 'home_service', labelEn: 'Home Service', labelTe: 'హోమ్ సర్వీసులు' },
  { id: 'builders', labelEn: 'Builders', labelTe: 'నిర్మాణం' },
  { id: 'events', labelEn: 'Events & Pujas', labelTe: 'వేడుకలు & పూజలు' },
  { id: 'personal', labelEn: 'Personal Care', labelTe: 'పర్సనల్ కేర్' },
  { id: 'vehicles', labelEn: 'Vehicles & Travel', labelTe: 'వాహనాలు & ట్రావెల్' },
] as const;

export const TopCategoriesGrid: React.FC = () => {
  const { isTelugu } = useLanguage();
  const [selectedGroup, setSelectedGroup] = useState<string>('all');

  const visibleCategories = useMemo(() => {
    if (selectedGroup === 'all') return MOCK_CATEGORIES;
    return MOCK_CATEGORIES.filter((c) => c.group === selectedGroup);
  }, [selectedGroup]);

  return (
    <section className="bg-white rounded-3xl p-4 sm:p-8 border border-slate-200/90 shadow-card my-6 sm:my-8">
      
      {/* Mobile-First Header */}
      <div className="pb-4 border-b border-slate-100 mb-4">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-primary/15 to-indigo-500/15 text-primary border border-primary/20 whitespace-nowrap">
            <Zap className="w-3 h-3 text-primary fill-primary/20 shrink-0" />
            <span>{isTelugu ? 'ఆల్-ఇన్-వన్ సేవలు' : 'All-in-One Services'}</span>
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight leading-snug">
              {isTelugu ? 'అన్ని సేవా విభాగాలు' : 'Explore Service Categories'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-relaxed">
              {isTelugu
                ? 'గృహ సేవలు, రిపేర్లు, నిర్మాణం, శుభకార్యాలు & వాహన నిపుణులు'
                : 'Trusted electricians, plumbers, cleaners, builders, purohiths & mechanics near you'}
            </p>
          </div>

          <Link
            href="/categories"
            className="btn-shimmer btn-cta-glow group inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-primary to-indigo-600 text-white text-xs font-black shadow-md hover:shadow-lg whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span>{isTelugu ? 'అన్ని కేటగిరీలు (24)' : 'View All (24)'}</span>
            <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
              <ArrowRight className="w-3 h-3 shrink-0" />
            </span>
          </Link>
        </div>

        {/* Scrollable Group Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar mt-4 pb-1">
          {CATEGORY_GROUPS.map((grp) => {
            const active = selectedGroup === grp.id;
            return (
              <button
                key={grp.id}
                type="button"
                onClick={() => setSelectedGroup(grp.id)}
                className={`px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all shrink-0 border ${
                  active
                    ? 'bg-primary text-white border-primary shadow-sm'
                    : 'bg-slate-50 text-slate-600 border-slate-200/80 hover:bg-slate-100'
                }`}
              >
                {isTelugu ? grp.labelTe : grp.labelEn}
              </button>
            );
          })}
        </div>
      </div>

      {/* Clean Minimalist Squircle Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-x-3 gap-y-5 sm:gap-x-4 sm:gap-y-6 pt-1">
        {visibleCategories.map((cat) => {
          const style = getCategoryStyle(cat.icon);

          return (
            <Link
              key={cat.id}
              href={`/services?cat=${cat.slug}`}
              data-tooltip={`Browse verified providers for ${cat.name}`}
              className="group flex flex-col items-center text-center focus:outline-none"
            >
              <div
                className={`relative w-[72px] h-[72px] sm:w-[82px] sm:h-[82px] rounded-[22px] sm:rounded-[26px] bg-white border border-slate-100 ${style.iconShadow} ${style.squircleHoverBg} flex items-center justify-center transition-all duration-300 ease-out group-hover:-translate-y-1.5 group-hover:shadow-[0_14px_26px_-8px_rgba(15,23,42,0.14)] group-active:scale-95`}
              >
                <CategoryServiceIcon
                  iconName={cat.icon}
                  className="w-11 h-11 sm:w-12 sm:h-12 transition-transform duration-300 ease-out group-hover:scale-110"
                />
              </div>

              <span className="mt-2.5 text-[11px] sm:text-xs font-bold text-slate-700 group-hover:text-primary transition-colors duration-200 leading-tight line-clamp-2 max-w-[92px] sm:max-w-[104px]">
                {isTelugu ? cat.teluguName : cat.name}
              </span>
            </Link>
          );
        })}
      </div>

    </section>
  );
};
