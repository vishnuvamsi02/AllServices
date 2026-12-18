'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import {
  Megaphone,
  TrendingUp,
  Eye,
  Users,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  PhoneCall,
  IndianRupee,
  Globe2,
  LayoutGrid,
  Star,
} from 'lucide-react';

interface MarketBrandPromoCardProps {
  onOpenPostAd: () => void;
}

export const MarketBrandPromoCard: React.FC<MarketBrandPromoCardProps> = ({ onOpenPostAd }) => {
  const { t, isTelugu } = useLanguage();

  const highlightMetrics = [
    {
      icon: IndianRupee,
      value: '0% Fee',
      labelEn: 'Direct Partner Booking',
      labelTe: 'కమీషన్ లేని బుకింగ్',
      iconGradient: 'from-emerald-400 to-teal-500',
    },
    {
      icon: LayoutGrid,
      value: '24+ Trades',
      labelEn: 'Home, Auto & Events',
      labelTe: 'ఇంటి & వాహన సేవలు',
      iconGradient: 'from-sky-400 to-blue-500',
    },
    {
      icon: PhoneCall,
      value: '30–40%',
      labelEn: 'Savings vs Aggregators',
      labelTe: 'తక్కువ స్థానిక ధరలు',
      iconGradient: 'from-amber-400 to-orange-500',
    },
    {
      icon: Star,
      value: '4.9 ★ Trust',
      labelEn: 'Verified Local Experts',
      labelTe: 'ధృవీకరించిన నిపుణులు',
      iconGradient: 'from-purple-400 to-fuchsia-500',
    },
  ];

  return (
    <div className="space-y-5 my-7">
      {/* 1. Market Your Brand Banner Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-50 via-orange-50 to-amber-100/70 border border-amber-200/90 p-5 sm:p-7 shadow-card flex flex-col md:flex-row items-center justify-between gap-5">
        <div className="space-y-3 max-w-xl text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500 text-slate-900 text-xs font-black uppercase tracking-wider shadow-sm">
            <Megaphone className="w-3.5 h-3.5 fill-current" />
            <span>{isTelugu ? 'స్థానిక ప్రచారం' : 'Local Business Growth'}</span>
          </div>

          <h2 className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
            {t('promoBanner.marketTitle')}
            <span className="block text-primary mt-1 font-extrabold text-lg sm:text-2xl">
              {t('promoBanner.toLocal')}
            </span>
          </h2>

          {/* 3 Circular Benefit Badges */}
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 sm:gap-4 pt-0.5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-sm">
                <TrendingUp className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-bold text-slate-800">{t('promoBanner.moreLeads')}</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-purple-600 text-white flex items-center justify-center shadow-sm">
                <Eye className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-bold text-slate-800">{t('promoBanner.visibility')}</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-sm">
                <Users className="w-3.5 h-3.5" />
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
            data-tooltip="Launch a sponsored local banner ad for your business"
            className="btn-shimmer btn-cta-glow px-6 py-3.5 bg-primary hover:bg-primary-hover text-white text-sm font-black rounded-2xl shadow-xl flex items-center gap-2.5 group"
          >
            <Megaphone className="w-4 h-4 text-amber-300 group-hover:rotate-12 transition-transform" />
            <span>{t('promoBanner.postAdBtn')}</span>
            <ArrowRight className="w-4 h-4 text-white/80" />
          </button>
        </div>
      </div>

      {/* 2. Clean Marketing-Focused "Connecting India" Flagship Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#081530] via-[#102652] to-[#0A3240] text-white p-5 sm:p-7 shadow-2xl border border-indigo-400/25">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#FF9933] via-white to-[#138808]" />
        <div className="absolute -right-14 -top-14 w-60 h-60 rounded-full bg-sky-500/15 blur-3xl pointer-events-none" />
        <div className="absolute -left-14 -bottom-14 w-52 h-52 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7 items-center">
          {/* Left: High-Impact Marketing Message + CTAs */}
          <div className="lg:col-span-6 space-y-3.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-amber-300 text-[10px] sm:text-[11px] font-black uppercase tracking-widest">
                <Globe2 className="w-3.5 h-3.5 text-amber-400" />
                <span>{isTelugu ? 'భారతదేశాన్ని కలుపుతోంది' : 'Connecting India'}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/35 text-emerald-300 text-[10px] font-black uppercase tracking-wider">
                <ShieldCheck className="w-3 h-3" />
                <span>{isTelugu ? 'ప్రత్యక్ష నెట్‌వర్క్' : '150+ Verified Pros Live'}</span>
              </span>
            </div>

            <h3 className="text-xl sm:text-3xl font-black tracking-tight text-white leading-snug">
              {isTelugu
                ? 'ప్రతి స్థానిక సేవ & నిపుణుడు — ఇప్పుడు నేరుగా మీ చేతిలో!'
                : 'Trusted Local Services, Connected Directly at Honest Prices'}
            </h3>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
              {isTelugu
                ? 'ఎలక్ట్రీషియన్లు, ప్లంబర్లు, క్లీనింగ్, ఈవెంట్లు, నిర్మాణం & వాహన సేవలను మధ్యవర్తి కమీషన్ లేకుండా నేరుగా బుక్ చేసుకోండి.'
                : 'Skip expensive city middlemen. Connect straight with background-checked mechanics, home technicians, builders & shops across nearby hubs with transparent upfront rates.'}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link
                href="/services"
                className="btn-shimmer btn-cta-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-slate-950 text-xs sm:text-sm font-black shadow-lg"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>{isTelugu ? 'సేవలను అన్వేషించండి' : 'Explore Services'}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>

              <Link
                href="/categories"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/18 border border-white/20 text-white text-xs sm:text-sm font-bold transition-colors"
              >
                <span>{isTelugu ? 'అన్ని విభాగాలు' : 'All 24 Categories'}</span>
              </Link>
            </div>
          </div>

          {/* Right: 4 Polished Value Highlight Cards */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-2.5 sm:gap-3">
            {highlightMetrics.map((m, idx) => {
              const Icon = m.icon;
              return (
                <div
                  key={idx}
                  className="p-3.5 sm:p-4 rounded-2xl bg-white/8 hover:bg-white/12 border border-white/12 backdrop-blur-md flex items-center gap-3 transition-colors"
                >
                  <div
                    className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br ${m.iconGradient} text-slate-950 flex items-center justify-center shrink-0 shadow-md`}
                  >
                    <Icon className="w-5 h-5 stroke-[2.4px]" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-sm sm:text-base font-black text-white block leading-tight">
                      {m.value}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-300 block mt-0.5 leading-snug">
                      {isTelugu ? m.labelTe : m.labelEn}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
