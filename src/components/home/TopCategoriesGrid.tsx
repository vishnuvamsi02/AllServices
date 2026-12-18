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
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-bold bg-slate-100 text-slate-600 whitespace-nowrap shrink-0">
            24 Service Categories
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

      {/* Vibrant Colorful Grid with Multi-Service Icons */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {visibleCategories.map((cat) => {
          const style = getCategoryStyle(cat.icon);

          return (
            <Link
              key={cat.id}
              href={`/services?cat=${cat.slug}`}
              data-tooltip={`Browse verified providers for ${cat.name}`}
              className={`category-card-smooth relative overflow-hidden p-3.5 sm:p-4 rounded-2xl ${style.cardBg} border ${style.border} flex flex-col items-center justify-center text-center group shadow-xs hover:shadow-xl hover:border-primary/40 min-h-[144px] sm:min-h-[154px]`}
            >
              {/* Colorful Top Micro-Accent Strip */}
              <div className={`absolute top-0 inset-x-0 h-1 bg-gradient-to-r ${style.accentBar} opacity-75 group-hover:opacity-100 transition-opacity duration-300`} />

              <div
                className={`category-icon-smooth icon-3d-pedestal w-14 h-14 sm:w-16 sm:h-16 rounded-2xl ${style.iconGradient} text-white ${style.iconShadow} ring-4 ${style.ringColor} flex items-center justify-center mb-3`}
              >
                <CategoryServiceIcon iconName={cat.icon} className="category-svg-smooth w-8 h-8 sm:w-9 sm:h-9 relative z-10 drop-shadow-[0_3px_4px_rgba(0,0,0,0.28)]" />
              </div>

              <span className="text-xs sm:text-sm font-black text-slate-900 group-hover:text-primary transition-colors duration-200 line-clamp-1 leading-snug">
                {isTelugu ? cat.teluguName : cat.name}
              </span>

              <span
                className={`mt-1.5 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${style.pillBg} line-clamp-1 max-w-full transition-transform duration-200 group-hover:scale-105`}
              >
                {cat.popularServices[0] || 'Fast Service'}
              </span>
            </Link>
          );
        })}
      </div>

    </section>
  );
};
