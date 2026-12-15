'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { MOCK_CATEGORIES } from '@/data/mockData';
import Link from 'next/link';
import {
  Bike,
  Car,
  Droplets,
  Sparkles,
  Snowflake,
  BatteryCharging,
  Disc,
  AlertCircle,
  Paintbrush,
  Wrench,
  ClipboardCheck,
  Truck,
  ArrowRight,
  Zap,
} from 'lucide-react';

const iconMap: Record<string, any> = {
  Bike,
  Car,
  Droplets,
  Sparkles,
  Snowflake,
  BatteryCharging,
  Disc,
  AlertCircle,
  Paintbrush,
  Wrench,
  ClipboardCheck,
  Truck,
};

const categoryStyles: Record<
  string,
  {
    cardBg: string;
    iconGradient: string;
    iconShadow: string;
    ringColor: string;
    pillBg: string;
    accentBar: string;
    border: string;
  }
> = {
  Bike: {
    cardBg: 'bg-gradient-to-br from-blue-50/90 via-white to-sky-50/70',
    iconGradient: 'bg-gradient-to-br from-blue-500 to-indigo-600',
    iconShadow: 'shadow-lg shadow-blue-500/30',
    ringColor: 'ring-blue-100',
    pillBg: 'bg-blue-100/80 text-blue-700',
    accentBar: 'from-blue-500 to-indigo-600',
    border: 'border-blue-200/80 hover:border-blue-400',
  },
  Car: {
    cardBg: 'bg-gradient-to-br from-indigo-50/90 via-white to-violet-50/70',
    iconGradient: 'bg-gradient-to-br from-indigo-500 to-purple-600',
    iconShadow: 'shadow-lg shadow-indigo-500/30',
    ringColor: 'ring-indigo-100',
    pillBg: 'bg-indigo-100/80 text-indigo-700',
    accentBar: 'from-indigo-500 to-purple-600',
    border: 'border-indigo-200/80 hover:border-indigo-400',
  },
  Droplets: {
    cardBg: 'bg-gradient-to-br from-amber-50/90 via-white to-orange-50/70',
    iconGradient: 'bg-gradient-to-br from-amber-500 to-orange-600',
    iconShadow: 'shadow-lg shadow-amber-500/30',
    ringColor: 'ring-amber-100',
    pillBg: 'bg-amber-100/80 text-amber-800',
    accentBar: 'from-amber-500 to-orange-600',
    border: 'border-amber-200/80 hover:border-amber-400',
  },
  Sparkles: {
    cardBg: 'bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/70',
    iconGradient: 'bg-gradient-to-br from-emerald-500 to-teal-600',
    iconShadow: 'shadow-lg shadow-emerald-500/30',
    ringColor: 'ring-emerald-100',
    pillBg: 'bg-emerald-100/80 text-emerald-700',
    accentBar: 'from-emerald-500 to-teal-600',
    border: 'border-emerald-200/80 hover:border-emerald-400',
  },
  Snowflake: {
    cardBg: 'bg-gradient-to-br from-cyan-50/90 via-white to-teal-50/70',
    iconGradient: 'bg-gradient-to-br from-cyan-500 to-sky-600',
    iconShadow: 'shadow-lg shadow-cyan-500/30',
    ringColor: 'ring-cyan-100',
    pillBg: 'bg-cyan-100/80 text-cyan-800',
    accentBar: 'from-cyan-500 to-sky-600',
    border: 'border-cyan-200/80 hover:border-cyan-400',
  },
  BatteryCharging: {
    cardBg: 'bg-gradient-to-br from-yellow-50/90 via-white to-lime-50/70',
    iconGradient: 'bg-gradient-to-br from-yellow-500 to-amber-600',
    iconShadow: 'shadow-lg shadow-yellow-500/30',
    ringColor: 'ring-yellow-100',
    pillBg: 'bg-yellow-100/80 text-yellow-800',
    accentBar: 'from-yellow-500 to-amber-600',
    border: 'border-yellow-200/80 hover:border-yellow-400',
  },
  Disc: {
    cardBg: 'bg-gradient-to-br from-rose-50/90 via-white to-red-50/70',
    iconGradient: 'bg-gradient-to-br from-rose-500 to-red-600',
    iconShadow: 'shadow-lg shadow-rose-500/30',
    ringColor: 'ring-rose-100',
    pillBg: 'bg-rose-100/80 text-rose-700',
    accentBar: 'from-rose-500 to-red-600',
    border: 'border-rose-200/80 hover:border-rose-400',
  },
  AlertCircle: {
    cardBg: 'bg-gradient-to-br from-orange-50/90 via-white to-red-50/70',
    iconGradient: 'bg-gradient-to-br from-orange-500 to-rose-600',
    iconShadow: 'shadow-lg shadow-orange-500/30',
    ringColor: 'ring-orange-100',
    pillBg: 'bg-orange-100/80 text-orange-800',
    accentBar: 'from-orange-500 to-rose-600',
    border: 'border-orange-200/80 hover:border-orange-400',
  },
  Paintbrush: {
    cardBg: 'bg-gradient-to-br from-pink-50/90 via-white to-fuchsia-50/70',
    iconGradient: 'bg-gradient-to-br from-pink-500 to-fuchsia-600',
    iconShadow: 'shadow-lg shadow-pink-500/30',
    ringColor: 'ring-pink-100',
    pillBg: 'bg-pink-100/80 text-pink-700',
    accentBar: 'from-pink-500 to-fuchsia-600',
    border: 'border-pink-200/80 hover:border-pink-400',
  },
  Wrench: {
    cardBg: 'bg-gradient-to-br from-violet-50/90 via-white to-purple-50/70',
    iconGradient: 'bg-gradient-to-br from-violet-600 to-indigo-700',
    iconShadow: 'shadow-lg shadow-violet-500/30',
    ringColor: 'ring-violet-100',
    pillBg: 'bg-violet-100/80 text-violet-700',
    accentBar: 'from-violet-600 to-indigo-700',
    border: 'border-violet-200/80 hover:border-violet-400',
  },
  ClipboardCheck: {
    cardBg: 'bg-gradient-to-br from-teal-50/90 via-white to-emerald-50/70',
    iconGradient: 'bg-gradient-to-br from-teal-500 to-emerald-600',
    iconShadow: 'shadow-lg shadow-teal-500/30',
    ringColor: 'ring-teal-100',
    pillBg: 'bg-teal-100/80 text-teal-800',
    accentBar: 'from-teal-500 to-emerald-600',
    border: 'border-teal-200/80 hover:border-teal-400',
  },
  Truck: {
    cardBg: 'bg-gradient-to-br from-red-50/90 via-white to-orange-50/70',
    iconGradient: 'bg-gradient-to-br from-red-600 to-rose-700',
    iconShadow: 'shadow-lg shadow-red-500/30',
    ringColor: 'ring-red-100',
    pillBg: 'bg-red-100/80 text-red-700',
    accentBar: 'from-red-600 to-rose-700',
    border: 'border-red-200/80 hover:border-red-400',
  },
};

export const TopCategoriesGrid: React.FC = () => {
  const { isTelugu } = useLanguage();

  return (
    <section className="bg-white rounded-3xl p-4 sm:p-8 border border-slate-200/90 shadow-card my-6 sm:my-8">
      
      {/* Mobile-First Header (Zero Line-Break Squishing) */}
      <div className="pb-4 border-b border-slate-100 mb-5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-primary/15 to-indigo-500/15 text-primary border border-primary/20 whitespace-nowrap">
            <Zap className="w-3 h-3 text-primary fill-primary/20 shrink-0" />
            <span>{isTelugu ? 'ఆటోమోటివ్ సేవలు' : 'Automotive Services'}</span>
          </span>
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-bold bg-slate-100 text-slate-600 whitespace-nowrap shrink-0">
            12 Certified Categories
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight leading-snug">
              {isTelugu ? 'వాహన సేవా విభాగాలు' : 'Vehicle Service Categories'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-relaxed">
              {isTelugu
                ? 'నైపుణ్యం కలిగిన మెకానిక్‌లు & సర్టిఫైడ్ గ్యారేజ్ సేవలు'
                : 'Certified mechanics, quick repairs, and doorstep maintenance'}
            </p>
          </div>

          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary/10 hover:bg-primary text-primary hover:text-white text-xs font-black transition-all whitespace-nowrap shrink-0 self-start sm:self-auto shadow-2xs"
          >
            <span>{isTelugu ? 'అన్ని కేటగిరీలు' : 'View All (12)'}</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </Link>
        </div>
      </div>

      {/* Vibrant Colorful Grid with Gradient Squircle Icons */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {MOCK_CATEGORIES.map((cat) => {
          const Icon = iconMap[cat.icon] || Wrench;
          const style = categoryStyles[cat.icon] || {
            cardBg: 'bg-gradient-to-br from-blue-50/90 via-white to-slate-50',
            iconGradient: 'bg-gradient-to-br from-blue-500 to-indigo-600',
            iconShadow: 'shadow-lg shadow-blue-500/25',
            ringColor: 'ring-blue-100',
            pillBg: 'bg-blue-100 text-blue-700',
            accentBar: 'from-blue-500 to-indigo-600',
            border: 'border-slate-200/80 hover:border-primary/40',
          };

          return (
            <Link
              key={cat.id}
              href={`/services?cat=${cat.slug}`}
              className={`relative overflow-hidden p-3.5 sm:p-4 rounded-2xl ${style.cardBg} border ${style.border} transition-all duration-300 flex flex-col items-center justify-center text-center group shadow-xs hover:shadow-card hover:-translate-y-1 active:scale-[0.97] min-h-[138px] sm:min-h-[148px]`}
            >
              {/* Colorful Top Micro-Accent Strip */}
              <div className={`absolute top-0 inset-x-0 h-1 bg-gradient-to-r ${style.accentBar} opacity-80 group-hover:opacity-100 transition-opacity`} />

              <div
                className={`w-13 h-13 sm:w-14 sm:h-14 rounded-2xl ${style.iconGradient} text-white ${style.iconShadow} ring-4 ${style.ringColor} flex items-center justify-center mb-3 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3`}
              >
                <Icon className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.2px]" />
              </div>

              <span className="text-xs sm:text-sm font-black text-slate-900 group-hover:text-primary transition-colors line-clamp-1 leading-snug">
                {isTelugu ? cat.teluguName : cat.name}
              </span>

              <span
                className={`mt-1.5 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${style.pillBg} line-clamp-1 max-w-full`}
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
