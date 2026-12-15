'use client';

import React from 'react';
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
  CheckCircle2,
  MapPin,
} from 'lucide-react';

interface MarketBrandPromoCardProps {
  onOpenPostAd: () => void;
}

export const MarketBrandPromoCard: React.FC<MarketBrandPromoCardProps> = ({ onOpenPostAd }) => {
  const { t, isTelugu } = useLanguage();

  return (
    <div className="space-y-6 my-8">
      
      {/* 1. Market Your Brand Banner Card */}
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

          {/* 3 Circular Benefit Badges */}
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
            data-tooltip="Launch a sponsored village banner ad for your business"
            className="px-7 py-4 bg-primary hover:bg-primary-hover text-white text-sm sm:text-base font-black rounded-2xl shadow-xl flex items-center gap-2.5 transition-transform hover:scale-105 active:scale-95 group"
          >
            <Megaphone className="w-5 h-5 text-amber-300 group-hover:rotate-12 transition-transform" />
            <span>{t('promoBanner.postAdBtn')}</span>
            <ArrowRight className="w-4 h-4 text-white/80" />
          </button>
        </div>

      </div>

      {/* 2. Completely Redesigned Flagship "Connecting India" Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1736] via-[#122854] to-[#0A2C38] text-white p-5 sm:p-8 shadow-2xl border border-indigo-400/25 group">
        {/* Tricolor Horizon Accent Strip */}
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#FF9933] via-white to-[#138808]" />

        {/* Animated Soft Background Lights */}
        <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-sky-500/15 blur-3xl animate-pulse pointer-events-none" />
        <div className="absolute -left-12 -bottom-12 w-64 h-64 rounded-full bg-emerald-500/15 blur-3xl animate-pulse pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Content Column */}
          <div className="lg:col-span-7 space-y-4 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-amber-300 text-[11px] font-black uppercase tracking-widest backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                <span>Connecting INDIA</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-black uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>Live Rural Network</span>
              </span>
            </div>

            <h3 className="text-xl sm:text-3xl font-black tracking-tight text-white leading-snug">
              {isTelugu
                ? 'భారతదేశాన్ని అనుసంధానిస్తోంది — నేరుగా గ్రామ నిపుణులతో!'
                : 'Direct Village-to-Town Automotive Connection'}
            </h3>

            <p className="text-xs sm:text-sm text-slate-300 font-medium leading-relaxed max-w-xl mx-auto sm:mx-0">
              {t('hero.connectingIndia')}
            </p>

            {/* 3 Highlight Badges */}
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs font-bold text-white">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>0% Commission</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs font-bold text-white">
                <PhoneCall className="w-3.5 h-3.5 text-amber-300" />
                <span>Direct Technician Call</span>
              </span>
              <span
                data-tooltip="Transparent, verified local workshop pricing"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-black shadow-lg shadow-emerald-500/25"
              >
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>{isTelugu ? 'ధరల పారదర్శకత' : 'Best Local Rates'}</span>
              </span>
            </div>
          </div>

          {/* Right Animated Constellation Network Graphic */}
          <div className="lg:col-span-5">
            <div className="relative rounded-2xl bg-slate-950/60 border border-white/15 p-4 backdrop-blur-md overflow-hidden">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-300 mb-2">
                <span className="flex items-center gap-1 text-amber-300">
                  <MapPin className="w-3.5 h-3.5" />
                  Andhra Pradesh Hubs
                </span>
                <span className="text-emerald-400 font-black">150+ Active Pros</span>
              </div>

              {/* Animated SVG Connection Mesh */}
              <svg
                viewBox="0 0 320 120"
                className="w-full h-28 sm:h-32 overflow-visible"
                aria-hidden="true"
              >
                {/* Glowing Connection Arcs */}
                <path
                  d="M40 85 Q100 20 160 58"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="2"
                  strokeDasharray="5 5"
                  className="animate-pulse"
                />
                <path
                  d="M160 58 Q220 18 280 78"
                  fill="none"
                  stroke="#34D399"
                  strokeWidth="2"
                  strokeDasharray="5 5"
                  className="animate-pulse"
                />
                <path
                  d="M40 85 Q160 112 280 78"
                  fill="none"
                  stroke="#FBBF24"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                  opacity="0.7"
                />
                <path
                  d="M160 58 L215 24"
                  fill="none"
                  stroke="#A78BFA"
                  strokeWidth="1.8"
                  strokeDasharray="4 4"
                />

                {/* Village Nodes */}
                <g>
                  <circle cx="40" cy="85" r="10" fill="#38BDF8" fillOpacity="0.25" className="animate-ping" />
                  <circle cx="40" cy="85" r="5" fill="#38BDF8" stroke="white" strokeWidth="1.5" />
                  <text x="40" y="106" fill="#E2E8F0" fontSize="10" fontWeight="700" textAnchor="middle">Kaza</text>
                </g>

                <g>
                  <circle cx="160" cy="58" r="15" fill="#FBBF24" fillOpacity="0.25" className="animate-pulse" />
                  <circle cx="160" cy="58" r="8" fill="#F59E0B" stroke="white" strokeWidth="2" />
                  <text x="160" y="82" fill="#FDE047" fontSize="10.5" fontWeight="800" textAnchor="middle">Chinchinaada</text>
                </g>

                <g>
                  <circle cx="215" cy="24" r="9" fill="#A78BFA" fillOpacity="0.25" className="animate-pulse" />
                  <circle cx="215" cy="24" r="5" fill="#A78BFA" stroke="white" strokeWidth="1.5" />
                  <text x="242" y="26" fill="#E2E8F0" fontSize="10" fontWeight="700">Palakollu</text>
                </g>

                <g>
                  <circle cx="280" cy="78" r="11" fill="#34D399" fillOpacity="0.25" className="animate-ping" />
                  <circle cx="280" cy="78" r="5.5" fill="#10B981" stroke="white" strokeWidth="1.5" />
                  <text x="275" y="101" fill="#A7F3D0" fontSize="10" fontWeight="700" textAnchor="middle">Bhimavaram</text>
                </g>
              </svg>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};
