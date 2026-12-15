'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { Megaphone, TrendingUp, Eye, Users, ArrowRight, ShieldCheck, Globe2, Sparkles } from 'lucide-react';

interface MarketBrandPromoCardProps {
  onOpenPostAd: () => void;
}

export const MarketBrandPromoCard: React.FC<MarketBrandPromoCardProps> = ({ onOpenPostAd }) => {
  const { t, isTelugu } = useLanguage();

  return (
    <div className="space-y-6 my-8">
      
      {/* 1. Market Your Brand Banner Card matching Screen 08 */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-50 via-orange-50 to-amber-100/70 border border-amber-200/90 p-6 sm:p-8 shadow-card flex flex-col md:flex-row items-center justify-between gap-6">
        
        <div className="space-y-4 max-w-xl text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500 text-slate-900 text-xs font-black uppercase tracking-wider shadow-sm">
            <Megaphone className="w-3.5 h-3.5 fill-current" />
            <span>{isTelugu ? 'స్థానిక ప్రచారం' : 'Local Business Growth'}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
            {t('promoBanner.marketTitle')}
            <span className="block text-primary mt-1 font-extrabold text-xl sm:text-2xl">
              {t('promoBanner.toLocal')}
            </span>
          </h2>

          {/* 3 Circular Benefit Badges matching Screen 08 */}
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-sm">
                <TrendingUp className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-slate-800">{t('promoBanner.moreLeads')}</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center shadow-sm">
                <Eye className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-slate-800">{t('promoBanner.visibility')}</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-sm">
                <Users className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-slate-800">{t('promoBanner.reachLocal')}</span>
            </div>
          </div>
        </div>

        {/* CTA Button */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenPostAd}
            className="px-7 py-4 bg-primary hover:bg-primary-hover text-white text-sm sm:text-base font-black rounded-2xl shadow-xl flex items-center gap-2.5 transition-transform hover:scale-105 active:scale-95 group"
          >
            <Megaphone className="w-5 h-5 text-amber-300 group-hover:rotate-12 transition-transform" />
            <span>{t('promoBanner.postAdBtn')}</span>
            <ArrowRight className="w-4 h-4 text-white/80" />
          </button>
        </div>

      </div>

      {/* 2. "Connecting INDIA" Animated Trust Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-sky-50 via-blue-50 to-indigo-100/80 border border-sky-200/90 p-5 sm:p-6 shadow-md group hover:shadow-xl transition-all duration-500">
        {/* Animated India Tricolor-Inspired Shimmer Top Ribbon */}
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-orange-400 via-blue-600 to-emerald-500 animate-pulse" />

        {/* Subtle Moving Ambient Glow Orbs */}
        <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-sky-400/15 blur-2xl animate-pulse pointer-events-none" />
        <div className="absolute -left-10 -bottom-10 w-40 h-40 rounded-full bg-indigo-400/15 blur-2xl animate-pulse pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            {/* Pulsing Radar Hub Icon */}
            <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
              <span className="absolute inset-0 rounded-2xl bg-primary/20 animate-ping opacity-60" />
              <div className="relative w-13 h-13 rounded-2xl bg-gradient-to-br from-primary via-blue-600 to-indigo-700 text-white shadow-lg shadow-primary/30 flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
                <Globe2 className="w-7 h-7 stroke-[2px]" />
              </div>
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white shadow-xs animate-bounce" />
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-black text-primary uppercase tracking-widest">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                  Connecting INDIA.
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-black">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                  LIVE VILLAGE NETWORK
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 font-semibold leading-relaxed">
                {t('hero.connectingIndia')}
              </p>
            </div>
          </div>

          <div
            data-tooltip="Zero middlemen with honest local technician pricing"
            className="px-4 py-2.5 bg-white/95 hover:bg-white rounded-2xl border border-sky-200/90 text-xs font-black text-primary flex items-center gap-2 shadow-sm shrink-0 group-hover:scale-105 transition-transform duration-300"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600 animate-pulse shrink-0" />
            <span>{isTelugu ? 'ధరల పారదర్శకత' : 'Best Local Rates'}</span>
          </div>
        </div>
      </div>

    </div>
  );
};
