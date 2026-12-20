'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { AppCard, AppCardChip } from '../common/AppCard';
import {
  IndianRupee,
  ShieldCheck,
  Zap,
  CheckCircle2,
  XCircle,
  Sparkles,
  Award,
  Timer,
  LayoutGrid,
  Gift,
  Languages,
} from 'lucide-react';

/**
 * Standalone light-themed comparison section completely separated from
 * the dark MarketingValuePropsSection parent container.
 */
export const TraditionalVsAppSection: React.FC = () => {
  const { isTelugu } = useLanguage();
  const [advantagePct, setAdvantagePct] = useState(0);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setAdvantagePct(100);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setAdvantagePct(100);
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const comparisonRows = [
    {
      feature: isTelugu ? 'ధరల పారదర్శకత' : 'Service Pricing',
      icon: IndianRupee,
      iconGradient: 'from-amber-400 to-orange-500',
      a2z: isTelugu ? 'సరసమైన ధరలు, 40% వరకు ఆదా' : '30-40% lower cost, upfront local rates',
      traditional: isTelugu ? 'ఖరీదైన నగర రేట్లు, కమిషన్లు' : 'High aggregator fees & middleman markups',
      highlightMetric: 'Save 40%',
    },
    {
      feature: isTelugu ? 'సేవా నాణ్యత & విశ్వసనీయత' : 'Expert Verification',
      icon: ShieldCheck,
      iconGradient: 'from-emerald-400 to-teal-500',
      a2z: isTelugu ? 'లోకల్ అడ్మిన్ ధృవీకరించిన నిపుణులు' : 'Aadhaar & trade-skill verified local experts',
      traditional: isTelugu ? 'అపరిచిత ఏజెన్సీ సిబ్బంది' : 'Unverified contractors or unknown agents',
      highlightMetric: 'Verified',
    },
    {
      feature: isTelugu ? 'వేగం & సౌకర్యం' : 'Speed & Convenience',
      icon: Timer,
      iconGradient: 'from-sky-400 to-blue-600',
      a2z: isTelugu ? 'ఇంటి వద్దకే త్వరిత బుకింగ్' : 'Fast doorstep arrival in your local area',
      traditional: isTelugu ? 'రోజుల కొద్దీ వేచి ఉండాలి' : 'Long waiting lists & multiple showroom trips',
      highlightMetric: 'Same Day',
    },
    {
      feature: isTelugu ? 'సేవల వైవిధ్యం' : 'Service Coverage',
      icon: LayoutGrid,
      iconGradient: 'from-indigo-400 to-purple-600',
      a2z: isTelugu ? '24 విభాగాలు + ఆస్తులు ఒకే చోట' : '24 service categories + properties in 1 app',
      traditional: isTelugu ? 'ఒక్కో పనికి వేర్వేరు కాంటాక్టులు' : 'Separate phone numbers for every task',
      highlightMetric: 'All-in-One',
    },
    {
      feature: isTelugu ? 'రివార్డులు & లాయల్టీ' : 'Customer Rewards',
      icon: Gift,
      iconGradient: 'from-rose-400 to-pink-600',
      a2z: isTelugu ? '10 సేవలకు ఉచిత నెలవారీ రివార్డ్' : 'Free reward every month for 10 services',
      traditional: isTelugu ? 'రివార్డులు లేదా బోనస్ లేవు' : 'Zero loyalty points or repeat benefits',
      highlightMetric: 'Free Gift',
    },
    {
      feature: isTelugu ? 'భాషా మద్దతు' : 'Local Language',
      icon: Languages,
      iconGradient: 'from-teal-400 to-cyan-600',
      a2z: isTelugu ? 'పూర్తి తెలుగు & ఇంగ్లీష్ మద్దతు' : 'Full English & Telugu bilingual experience',
      traditional: isTelugu ? 'పరిమిత సమాచారం మాత్రమే' : 'English-only confusing forms',
      highlightMetric: 'EN / తె',
    },
  ];

  return (
    <section
      ref={sectionRef}
      className="my-12 sm:my-16 py-4"
      aria-label="A to Z Services vs Traditional Distant Agencies"
    >
      <div className="max-w-7xl mx-auto">
        <AppCard className="bg-gradient-to-br from-[#FFFDF5] via-white to-emerald-50/30">
          {/* Independent Section Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-amber-200/60 mb-6">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300/80 text-[11px] font-black uppercase tracking-wider">
                <Award className="w-3.5 h-3.5 text-amber-600" />
                <span>{isTelugu ? 'స్పష్టమైన పోలిక' : 'Side-by-Side Comparison'}</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5 flex-wrap">
                <Sparkles className="w-6 h-6 text-amber-500 shrink-0" />
                <span>
                  {isTelugu
                    ? 'ఏ టు జెడ్ సర్వీసెస్ వర్సెస్ బయటి ఏజెన్సీలు'
                    : 'A to Z Services vs. Traditional Distant Agencies'}
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {isTelugu
                  ? 'స్థానిక పారదర్శకత, సరసమైన ధరలు, నమ్మకమైన నిపుణులు మరియు ఉచిత రివార్డులతో మా ప్రత్యేకతను చూడండి.'
                  : 'See why local families and vehicle owners prefer verified neighborhood experts over costly distant agencies.'}
              </p>
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0F172A] text-amber-300 text-xs font-black shadow-md self-start md:self-auto whitespace-nowrap">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span className="tabular-nums">{advantagePct}% Customer Advantage</span>
            </div>
          </div>

          {/* Mobile Zero-Scroll Stacked Comparison Cards */}
          <div className="md:hidden space-y-3">
            {comparisonRows.map((row, idx) => {
              const RowIcon = row.icon;
              return (
                <div
                  key={idx}
                  className="rounded-2xl bg-white border border-amber-200/70 p-3.5 space-y-3 shadow-xs transition-transform duration-200 hover:scale-[1.01]"
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl bg-gradient-to-br ${row.iconGradient} text-white flex items-center justify-center shrink-0 shadow-xs`}
                      >
                        <RowIcon className="w-4 h-4 stroke-[2.3px]" />
                      </div>
                      <span className="text-xs font-black text-slate-900 truncate">{row.feature}</span>
                    </div>
                    <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 shrink-0">
                      {row.highlightMetric}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
                      <div className="flex items-center gap-1 text-[10px] font-black uppercase text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>A2Z App</span>
                      </div>
                      <p className="text-[11px] font-semibold text-emerald-950 leading-snug">{row.a2z}</p>
                    </div>

                    <div className="p-2.5 rounded-xl bg-rose-50/70 border border-rose-200/80 space-y-1">
                      <div className="flex items-center gap-1 text-[10px] font-black uppercase text-rose-600">
                        <XCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>Traditional</span>
                      </div>
                      <p className="text-[11px] font-medium text-slate-600 leading-snug">{row.traditional}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Clean Two-Column Highlight Table */}
          <div className="hidden md:block space-y-2">
            <div className="grid grid-cols-12 gap-4 px-4 pb-3 border-b border-amber-200/70 text-[11px] font-black uppercase tracking-wider">
              <div className="col-span-4 text-slate-500">Feature Category</div>
              <div className="col-span-4 text-emerald-700">A to Z Services Marketplace</div>
              <div className="col-span-4 text-rose-600">Traditional Agents & Agencies</div>
            </div>

            <div className="divide-y divide-slate-100">
              {comparisonRows.map((row, idx) => {
                const RowIcon = row.icon;
                return (
                  <div
                    key={idx}
                    className="grid grid-cols-12 gap-4 py-3.5 px-4 items-center rounded-2xl hover:bg-amber-50/40 transition-colors"
                  >
                    <div className="col-span-4 flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl bg-gradient-to-br ${row.iconGradient} text-white flex items-center justify-center shrink-0 shadow-sm`}
                      >
                        <RowIcon className="w-5 h-5 stroke-[2.2px]" />
                      </div>
                      <div>
                        <span className="text-sm font-black text-slate-900 block leading-tight">
                          {row.feature}
                        </span>
                        <span className="text-[10px] font-bold text-amber-700">{row.highlightMetric}</span>
                      </div>
                    </div>

                    <div className="col-span-4 flex items-start gap-2.5 px-3.5 py-2.5 rounded-2xl bg-emerald-50/90 border border-emerald-200/80 text-sm font-semibold text-emerald-950">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{row.a2z}</span>
                    </div>

                    <div className="col-span-4 flex items-start gap-2.5 px-3.5 py-2.5 rounded-2xl bg-rose-50/60 border border-rose-100 text-sm font-medium text-slate-600">
                      <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                      <span>{row.traditional}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Signature Footer Chips */}
          <div className="mt-6 pt-4 border-t border-amber-200/60 flex flex-wrap items-center justify-center gap-2.5">
            <AppCardChip>
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              <span>0% Customer Fees</span>
            </AppCardChip>
            <AppCardChip>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Local Admin Verified</span>
            </AppCardChip>
            <AppCardChip>
              <Gift className="w-3.5 h-3.5 text-rose-500" />
              <span>Monthly Free Rewards</span>
            </AppCardChip>
          </div>
        </AppCard>
      </div>
    </section>
  );
};
