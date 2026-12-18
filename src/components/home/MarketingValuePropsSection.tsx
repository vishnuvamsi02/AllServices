'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { ColorfulRewardIcon } from '../common/ColorfulRewardIcon';
import {
  IndianRupee,
  ShieldCheck,
  Zap,
  CheckCircle2,
  XCircle,
  Sparkles,
  ArrowRight,
  ThumbsUp,
  Award,
  Timer,
  LayoutGrid,
  Gift,
  Languages,
} from 'lucide-react';
import Link from 'next/link';

interface RollingNumberProps {
  target: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  triggerKey?: number;
  startFrom?: number;
  durationMs?: number;
}

const RollingNumber: React.FC<RollingNumberProps> = ({
  target,
  decimals = 0,
  prefix = '',
  suffix = '',
  triggerKey = 0,
  startFrom = 0,
  durationMs = 1500,
}) => {
  const [displayValue, setDisplayValue] = useState<number>(startFrom);

  useEffect(() => {
    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      // Smooth cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startFrom + (target - startFrom) * eased;
      setDisplayValue(current);

      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setDisplayValue(target);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, startFrom, durationMs, triggerKey]);

  const formatted =
    decimals > 0
      ? displayValue.toFixed(decimals)
      : Math.round(displayValue).toLocaleString('en-IN');

  return (
    <span className="tabular-nums">
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};

export const MarketingValuePropsSection: React.FC = () => {
  const { isTelugu } = useLanguage();
  const { isLoggedIn, role } = useAuth();
  const isCustomer = isLoggedIn && role === 'customer';
  const [activePillar, setActivePillar] = useState<number>(0);
  const [rollTrigger, setRollTrigger] = useState<number>(1);
  const wasVisibleRef = useRef<boolean>(false);
  const sectionRef = useRef<HTMLElement | null>(null);

  // Month-end remaining days snapshot (updates cleanly on scroll — displays days only)
  const [daysLeft, setDaysLeft] = useState<number>(16);

  // Trigger counter & countdown update strictly when user scrolls near/into this section
  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
      const diff = Math.max(0, endOfMonth.getTime() - now.getTime());
      setDaysLeft(Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24))));
    };

    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      updateCountdown();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const isIntersecting = !!entries[0]?.isIntersecting;
        if (isIntersecting && !wasVisibleRef.current) {
          wasVisibleRef.current = true;
          updateCountdown();
          setRollTrigger((prev) => prev + 1);
        } else if (!isIntersecting) {
          wasVisibleRef.current = false;
        }
      },
      { rootMargin: '80px', threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const pillars = [
    {
      id: 'affordable',
      titleEn: 'Affordable & Honest Pricing',
      titleTe: 'అత్యంత సరసమైన & పారదర్శక ధరలు',
      shortLabelEn: 'Affordable',
      shortLabelTe: 'సరసమైనది',
      taglineEn: 'Save 30% to 40% compared to external city agencies and commission middlemen',
      taglineTe: 'బయటి ఏజెన్సీలు & మధ్యవర్తుల కంటే 30% నుండి 40% తక్కువ ఖర్చు',
      icon: IndianRupee,
      color: 'from-amber-500 to-yellow-600',
      badge: 'Maximum Savings',
      highlightBadge: 'Up to 40% Lower Cost',
      perks: [
        isTelugu ? 'ముందుగానే స్పష్టమైన ధరల అంచనా — దాగి ఉన్న ఖర్చులు లేవు' : 'Upfront job estimates with 100% price transparency — zero hidden charges',
        isTelugu ? 'కార్పొరేట్ ఏజెన్సీ కమిషన్లు, అనవసర అదనపు ఛార్జీలు లేవు' : 'No middleman commissions or inflated aggregator surcharges',
        isTelugu ? 'గ్రామీణ & పట్టణ కుటుంబాలకు అనువైన బడ్జెట్ సేవలు' : 'Budget-friendly packages for home, events, construction & vehicles',
        isTelugu ? 'పని పూర్తయిన తర్వాతే నేరుగా నిపుణుడికి చెల్లింపు' : 'Direct payment to your verified local expert only upon job completion',
      ],
      stats: 'Zero Brokerage & Transparent Local Rates',
    },
    {
      id: 'experienced',
      titleEn: 'Experienced Verified Professionals',
      titleTe: 'అనుభవజ్ఞులైన సర్టిఫైడ్ నిపుణులు',
      shortLabelEn: 'Experienced',
      shortLabelTe: 'అనుభవజ్ఞులు',
      taglineEn: 'Background-checked local experts across 24 categories with 5+ years expertise',
      taglineTe: 'కనీసం 5+ సంవత్సరాల అనుభవం ఉన్న నైపుణ్యం కలిగిన స్థానిక నిపుణులు',
      icon: ShieldCheck,
      color: 'from-blue-600 to-indigo-600',
      badge: 'Verified & Vetted',
      highlightBadge: '100% Verified Experts',
      perks: [
        isTelugu ? 'ఆధార్ & లైసెన్స్ ధృవీకరించబడిన స్థానిక నిపుణులు' : 'Aadhaar, trade skill & local admin background verified',
        isTelugu ? 'నాణ్యమైన సామాగ్రి, ఒరిజినల్ స్పేర్స్ & శుభ్రమైన పని విధానం' : 'Genuine spare parts, safe materials & reliable workmanship',
        isTelugu ? 'మీ ప్రాంతంలోని నిజమైన కస్టమర్ రేటింగ్‌లు & సమీక్షలు' : 'Real verified ratings & reviews from neighbors in your local area',
        isTelugu ? 'ఇంటి రిపేర్లు, క్లీనింగ్, పురోహితులు, నిర్మాణం & వాహనాల నిపుణులు' : 'Specialists across home care, events, builders & auto servicing',
      ],
      stats: '250+ Verified Local Experts across AP',
    },
    {
      id: 'quick',
      titleEn: 'Quick & Prompt Service',
      titleTe: 'త్వరిత & సౌకర్యవంతమైన సేవా స్పందన',
      shortLabelEn: 'Quick',
      shortLabelTe: 'వేగవంతమైనది',
      taglineEn: 'Prompt doorstep arrivals and fast-track booking from nearby local pros',
      taglineTe: 'ఇంటి వద్దకే త్వరిత సేవ మరియు సమీప నిపుణుల నుండి వేగవంతమైన స్పందన',
      icon: Zap,
      color: 'from-emerald-500 to-teal-600',
      badge: 'Fast Dispatch',
      highlightBadge: 'Doorstep Convenience',
      perks: [
        isTelugu ? 'గంటల కొద్దీ వేచి ఉండే అవసరం లేదు — నేరుగా ప్రాధాన్యత సేవ' : 'Book your preferred morning, afternoon, or evening slot online',
        isTelugu ? 'ఇంటి వద్దకే లేదా మీ పని ప్రదేశానికే నేరుగా సేవ' : 'Convenient doorstep visits for repairs, cleaning, pujas & shifting',
        isTelugu ? 'అత్యవసర ప్లంబింగ్, ఎలక్ట్రికల్ & బ్రేక్‌డౌన్ పనులకు తక్షణ సహాయం' : 'Rapid response for urgent home electrical, plumbing & breakdown calls',
        isTelugu ? 'లైవ్ అపాయింట్‌మెంట్ కన్ఫర్మేషన్ క్షణాల్లో లభిస్తుంది' : 'Instant appointment confirmation directly with local providers',
      ],
      stats: 'Rapid response across 15+ AP Mandal hubs',
    },
  ];

  const currentPillar = pillars[activePillar];
  const CurrentIcon = currentPillar.icon;

  const comparisonRows = [
    {
      feature: isTelugu ? 'ధరల పారదర్శకత' : 'Service Pricing',
      icon: IndianRupee,
      iconGradient: 'from-amber-400 to-orange-500',
      sevaseu: isTelugu ? 'సరసమైన ధరలు, 40% వరకు ఆదా' : '30-40% lower cost, upfront local rates',
      traditional: isTelugu ? 'ఖరీదైన నగర రేట్లు, కమిషన్లు' : 'High aggregator fees & middleman markups',
      highlightMetric: 'Save 40%',
    },
    {
      feature: isTelugu ? 'సౌలభ్యం' : 'All-in-One Access',
      icon: LayoutGrid,
      iconGradient: 'from-sky-400 to-blue-600',
      sevaseu: isTelugu ? '24 సేవలు & ప్రాపర్టీలు ఒకే చోట' : '24 service categories + zero-brokerage properties',
      traditional: isTelugu ? 'ప్రతి పనికి వేర్వేరు మనుషులను వెతకాలి' : 'Hours wasted calling multiple distant agents',
      highlightMetric: '24+ Trades',
    },
    {
      feature: isTelugu ? 'నెలవారీ ఉచిత రివార్డులు' : 'Monthly Rewards Program',
      icon: Gift,
      iconGradient: 'from-emerald-400 to-teal-600',
      sevaseu: isTelugu ? 'ప్రతి 10 సేవలపై 1 ఉచిత రివార్డ్' : 'Free Wash, Service Kit, or AC Clean every 10 services',
      traditional: isTelugu ? 'ఎలాంటి లాయల్టీ ప్రయోజనాలు ఉండవు' : 'No complimentary monthly loyalty rewards',
      highlightMetric: '10 = 1 Free',
    },
    {
      feature: isTelugu ? 'భాషా సౌలభ్యం' : 'Language Support',
      icon: Languages,
      iconGradient: 'from-purple-400 to-fuchsia-600',
      sevaseu: isTelugu ? 'స్వచ్ఛమైన తెలుగు & సులువైన మొబైల్ డిజైన్' : '100% Telugu & English mobile-first experience',
      traditional: isTelugu ? 'క్లిష్టమైన ఇంగ్లీష్ డాక్యుమెంట్లు' : 'Complex city-only apps lacking Telugu clarity',
      highlightMetric: 'EN & తెలుగు',
    },
    {
      feature: isTelugu ? 'స్థానిక జవాబుదారీతనం' : 'Local Accountability',
      icon: ShieldCheck,
      iconGradient: 'from-teal-400 to-emerald-600',
      sevaseu: isTelugu ? 'స్థానిక నిర్వాహకులు & ధృవీకరించబడిన నిపుణులు' : 'Local Admin verification & trusted neighbors',
      traditional: isTelugu ? 'అపరిచిత సిబ్బంది, తక్కువ శ్రద్ధ' : 'Unverified strangers with little accountability',
      highlightMetric: 'Verified Pros',
    },
  ];

  return (
    <section
      ref={sectionRef}
      className="my-8 sm:my-10 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 text-white rounded-3xl p-5 sm:p-10 shadow-2xl border border-slate-800 relative overflow-hidden"
    >
      
      {/* Ambient Radial Lighting */}
      <div className="absolute top-0 right-1/4 -mt-20 w-80 h-80 rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 -mb-20 w-80 h-80 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />

      {/* Section Header */}
      <div className="relative z-10 text-center max-w-3xl mx-auto mb-7 sm:mb-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-amber-300 text-xs font-black uppercase tracking-wider mb-3">
          <Award className="w-4 h-4 fill-current text-amber-400" />
          <span>{isTelugu ? 'ఏ టు జెడ్ సర్వీసెస్ ప్రాధాన్యతలు' : 'Why Choose A to Z Services'}</span>
        </div>

        <h2 className="text-xl sm:text-4xl font-black text-white tracking-tight leading-tight">
          {isTelugu ? 'ఆంధ్రప్రదేశ్ కుటుంబాల నమ్మకమైన సేవా వేదిక' : 'The Smartest Way to Book Trusted Home & Local Services'}
        </h2>

        <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
          {isTelugu
            ? 'సరసమైన ధరలు, అనుభవజ్ఞులైన నిపుణులు, వేగవంతమైన సేవ మరియు నెలవారీ ఉచిత రివార్డులు — అన్నీ ఒకే వేదికపై.'
            : 'Budget-friendly rates, certified local experts across 24 categories, rapid doorstep service, and monthly rewards in one place.'}
        </p>

        {/* Month-End Days Left Snapshot Bar (Days Only, Updates on Scroll) */}
        <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-2 sm:gap-3 px-4 py-2 rounded-2xl bg-gradient-to-r from-amber-500/15 via-orange-500/15 to-rose-500/15 border border-amber-400/30 shadow-inner">
          <div className="flex items-center gap-1.5 text-[11px] font-black text-amber-300 uppercase tracking-wider">
            <Timer className="w-3.5 h-3.5 text-amber-400" />
            <span>{isTelugu ? 'నెలవారీ రివార్డ్ సైకిల్:' : 'Monthly Reward Cycle:'}</span>
          </div>
          <span className="px-3 py-1 rounded-xl bg-amber-400 text-slate-950 font-black text-xs shadow-sm tabular-nums">
            <RollingNumber target={daysLeft} suffix={isTelugu ? ' రోజులు మిగిలాయి' : ' Days Left'} triggerKey={rollTrigger} durationMs={900} />
          </span>
        </div>

        {/* 4 Animated Rolling Trust Metrics Counter Pills (Tap to Replay) */}
        <div
          onClick={() => setRollTrigger((prev) => prev + 1)}
          title="Tap to replay live stats"
          className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-4 mt-5 cursor-pointer"
        >
          <div className="p-3 sm:p-3.5 bg-gradient-to-br from-amber-500/10 to-white/5 rounded-2xl border border-amber-400/25 text-center hover:border-amber-400/50 transition-colors">
            <span className="text-xl sm:text-2xl font-black text-amber-400 block">
              <RollingNumber target={5000} suffix="+" triggerKey={rollTrigger} durationMs={1600} />
            </span>
            <span className="text-[11px] text-slate-300 font-semibold">{isTelugu ? 'సంతృప్త కుటుంబాలు' : 'Happy Families'}</span>
          </div>
          <div className="p-3 sm:p-3.5 bg-gradient-to-br from-emerald-500/10 to-white/5 rounded-2xl border border-emerald-400/25 text-center hover:border-emerald-400/50 transition-colors">
            <span className="text-xl sm:text-2xl font-black text-emerald-400 block">
              <RollingNumber target={250} suffix="+" triggerKey={rollTrigger} durationMs={1400} />
            </span>
            <span className="text-[11px] text-slate-300 font-semibold">{isTelugu ? 'ధృవీకరించిన నిపుణులు' : 'Verified Experts'}</span>
          </div>
          <div className="p-3 sm:p-3.5 bg-gradient-to-br from-cyan-500/10 to-white/5 rounded-2xl border border-cyan-400/25 text-center hover:border-cyan-400/50 transition-colors">
            <span className="text-xl sm:text-2xl font-black text-cyan-400 block">
              <RollingNumber target={4.9} decimals={1} suffix=" ★" triggerKey={rollTrigger} durationMs={1300} />
            </span>
            <span className="text-[11px] text-slate-300 font-semibold">{isTelugu ? 'సగటు రేటింగ్' : 'Average Rating'}</span>
          </div>
          <div className="p-3 sm:p-3.5 bg-gradient-to-br from-purple-500/10 to-white/5 rounded-2xl border border-purple-400/25 text-center hover:border-purple-400/50 transition-colors">
            <span className="text-xl sm:text-2xl font-black text-purple-400 block tabular-nums">
              <RollingNumber target={35} triggerKey={rollTrigger} durationMs={1200} />–<RollingNumber target={40} suffix="%" triggerKey={rollTrigger} durationMs={1400} />
            </span>
            <span className="text-[11px] text-slate-300 font-semibold">{isTelugu ? 'ఖర్చు ఆదా' : 'Average Savings'}</span>
          </div>
        </div>
      </div>

      {/* 3 Core Feature Selector Buttons: Affordable, Experienced, Quick */}
      <div className="relative z-10 grid grid-cols-3 gap-2 sm:flex sm:items-center sm:justify-center sm:gap-3 pb-5 mb-5 max-w-xl mx-auto">
        {pillars.map((pillar, idx) => {
          const Icon = pillar.icon;
          const isSelected = activePillar === idx;

          return (
            <button
              key={pillar.id}
              type="button"
              data-tooltip={isTelugu ? pillar.titleTe : pillar.titleEn}
              onClick={() => setActivePillar(idx)}
              className={`px-2.5 sm:px-5 py-2.5 sm:py-3 rounded-2xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1.5 sm:gap-2 border ${
                isSelected
                  ? `bg-gradient-to-r ${pillar.color} text-white border-white/30 shadow-lg scale-[1.03]`
                  : 'bg-white/5 hover:bg-white/10 text-slate-300 border-white/10'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">
                {isTelugu ? pillar.shortLabelTe : pillar.shortLabelEn}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Pillar Featured Display Card */}
      <div className="relative z-10 bg-slate-900/90 rounded-3xl p-5 sm:p-8 border border-white/15 shadow-xl backdrop-blur-md mb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          
          {/* Left Column: Details & Tagline */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-amber-400 text-slate-950">
                {currentPillar.highlightBadge}
              </span>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/10 text-slate-200 border border-white/10">
                {currentPillar.badge}
              </span>
            </div>

            <h3 className="text-xl sm:text-3xl font-black text-white tracking-tight">
              {isTelugu ? currentPillar.titleTe : currentPillar.titleEn}
            </h3>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
              {isTelugu ? currentPillar.taglineTe : currentPillar.taglineEn}
            </p>

            {/* Perk Checkmarks */}
            <div className="space-y-2.5 pt-2">
              {currentPillar.perks.map((perk, i) => (
                <div key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200">
                  <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5 border border-emerald-400/30">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                  <span className="leading-snug">{perk}</span>
                </div>
              ))}
            </div>

            {/* Properly Aligned Symmetrical Action Buttons */}
            <div className={`pt-3 grid gap-3 w-full ${isCustomer ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'}`}>
              <Link
                href="/services"
                data-tooltip="Browse verified local mechanics & book a service"
                className="btn-shimmer btn-cta-glow w-full min-h-[48px] px-5 py-3 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs sm:text-sm rounded-2xl shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <span>{isTelugu ? 'సేవను బుక్ చేయండి' : 'Book a Service Now'}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
              {isCustomer ? (
                <Link
                  href="/rewards"
                  data-tooltip="View your Monthly Loyalty Rewards progress"
                  className="btn-cta-glow w-full min-h-[48px] px-5 py-3 bg-white/10 hover:bg-white/15 text-white font-bold text-xs sm:text-sm rounded-2xl border border-white/20 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <ColorfulRewardIcon className="w-5 h-5 shrink-0" />
                  <span>{isTelugu ? 'రివార్డులను చూడండి' : 'View Monthly Rewards'}</span>
                </Link>
              ) : (
                <Link
                  href="/categories"
                  data-tooltip="Explore all 24 local service categories"
                  className="btn-cta-glow w-full min-h-[48px] px-5 py-3 bg-white/10 hover:bg-white/15 text-white font-bold text-xs sm:text-sm rounded-2xl border border-white/20 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>{isTelugu ? 'సేవా విభాగాలు చూడండి' : 'Browse Categories'}</span>
                </Link>
              )}
            </div>
          </div>

          {/* Right Column: Visual Highlight Card */}
          <div className="lg:col-span-5 bg-gradient-to-br from-slate-800 to-slate-950 p-6 rounded-3xl border border-white/15 text-center flex flex-col items-center justify-center space-y-4">
            <div className={`w-20 h-20 rounded-3xl bg-gradient-to-br ${currentPillar.color} flex items-center justify-center text-white shadow-xl shadow-black/40`}>
              <CurrentIcon className="w-10 h-10 stroke-[2.2px]" />
            </div>

            <div>
              <span className="text-[11px] font-black uppercase tracking-wider text-amber-300 block">
                {currentPillar.badge}
              </span>
              <h4 className="text-lg font-black text-white mt-1">
                {isTelugu ? currentPillar.titleTe : currentPillar.titleEn}
              </h4>
              <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                {currentPillar.stats}
              </p>
            </div>

            <div className="w-full p-3 rounded-2xl bg-white/5 border border-white/10 text-xs text-slate-300 flex items-center justify-center gap-2">
              <ThumbsUp className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                Recommended by{' '}
                <strong className="text-emerald-300 font-black">
                  <RollingNumber target={98} suffix="%" triggerKey={activePillar + rollTrigger} durationMs={900} />
                </strong>{' '}
                of Andhra Pradesh users
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* Interactive Comparison Matrix: A to Z Services vs. Distant City Showrooms */}
      <div className="relative z-10 bg-slate-900/75 rounded-3xl p-4 sm:p-7 border border-white/10 shadow-inner">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="text-base sm:text-xl font-black text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
              <span>{isTelugu ? 'ఏ టు జెడ్ సర్వీసెస్ వర్సెస్ బయటి ఏజెన్సీలు' : 'A to Z Services vs. Traditional Distant Agencies'}</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Clear side-by-side comparison of local transparency, rewards, and convenience.
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-300 border border-emerald-400/35 self-start sm:self-auto whitespace-nowrap">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span><RollingNumber target={100} suffix="%" triggerKey={rollTrigger} durationMs={1100} /> Customer Advantage</span>
          </span>
        </div>

        {/* Mobile Zero-Scroll Interactive Feature Comparison Cards */}
        <div className="md:hidden space-y-3">
          {comparisonRows.map((row, i) => {
            const RowIcon = row.icon;
            return (
              <div
                key={i}
                className="card-interactive rounded-2xl bg-slate-950/85 border border-white/10 hover:border-emerald-400/40 p-3.5 space-y-3 shadow-md"
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`icon-3d-pedestal w-8 h-8 rounded-xl bg-gradient-to-br ${row.iconGradient} text-white flex items-center justify-center shrink-0`}>
                      <RowIcon className="w-4 h-4 stroke-[2.3px]" />
                    </div>
                    <span className="text-xs font-black text-white tracking-tight truncate">
                      {row.feature}
                    </span>
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/10 text-amber-300 border border-white/15 shrink-0">
                    {row.highlightMetric}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500/15 to-teal-500/10 border border-emerald-400/30 flex flex-col gap-1">
                    <div className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>A2Z Platform</span>
                    </div>
                    <p className="text-[11px] font-semibold text-emerald-50 leading-snug">
                      {row.sevaseu}
                    </p>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-900/90 border border-white/10 flex flex-col gap-1">
                    <div className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-rose-400">
                      <XCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>Distant Shops</span>
                    </div>
                    <p className="text-[11px] font-medium text-slate-400 leading-snug">
                      {row.traditional}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Interactive Comparison Rows */}
        <div className="hidden md:block">
          <div className="grid grid-cols-12 gap-4 pb-3 border-b border-white/15 text-slate-400 uppercase text-[11px] font-black tracking-wider px-3">
            <div className="col-span-4">Feature Category</div>
            <div className="col-span-4 text-emerald-400">A to Z Services Marketplace</div>
            <div className="col-span-4 text-slate-400">Traditional Agents & Agencies</div>
          </div>

          <div className="divide-y divide-white/10 text-sm">
            {comparisonRows.map((row, i) => {
              const RowIcon = row.icon;
              return (
                <div
                  key={i}
                  className="grid grid-cols-12 gap-4 py-3.5 px-3 items-center hover:bg-white/5 rounded-2xl transition-colors"
                >
                  <div className="col-span-4 flex items-center gap-3">
                    <div className={`icon-3d-pedestal w-9 h-9 rounded-xl bg-gradient-to-br ${row.iconGradient} text-white flex items-center justify-center shrink-0`}>
                      <RowIcon className="w-4 h-4 stroke-[2.3px]" />
                    </div>
                    <div>
                      <span className="font-black text-white block leading-tight">{row.feature}</span>
                      <span className="text-[10px] font-bold text-amber-300">{row.highlightMetric}</span>
                    </div>
                  </div>
                  <div className="col-span-4 text-emerald-200 font-semibold flex items-start gap-2 bg-emerald-500/10 border border-emerald-400/20 px-3 py-2 rounded-xl">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{row.sevaseu}</span>
                  </div>
                  <div className="col-span-4 text-slate-400 flex items-start gap-2 px-3 py-2 rounded-xl bg-white/[0.02]">
                    <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>{row.traditional}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

    </section>
  );
};
