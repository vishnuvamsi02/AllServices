'use client';

import React, { useEffect, useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import {
  Gift,
  ArrowRight,
  CheckCircle2,
  Timer,
  RotateCcw,
  AlertTriangle,
  Calendar,
} from 'lucide-react';
import Link from 'next/link';

export const MonthlyRewardProgressWidget: React.FC = () => {
  const { isTelugu } = useLanguage();
  const { currentUser, isLoggedIn, role } = useAuth();
  const { getMonthlyRewardProgress } = useMarketplace();
  const [daysLeft, setDaysLeft] = useState<number>(16);
  const [hoursLeft, setHoursLeft] = useState<number>(8);

  useEffect(() => {
    const calc = () => {
      const now = new Date();
      const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
      const diff = Math.max(0, end.getTime() - now.getTime());
      setDaysLeft(Math.floor(diff / (1000 * 60 * 60 * 24)));
      setHoursLeft(Math.floor((diff / (1000 * 60 * 60)) % 24));
    };
    calc();
    const t = setInterval(calc, 60000);
    return () => clearInterval(t);
  }, []);

  // Exclusively visible to logged-in Customer accounts
  if (!isLoggedIn || role !== 'customer') {
    return null;
  }

  const customerId = currentUser?.id || 'cust_101';
  const progress = getMonthlyRewardProgress(customerId, 11, 2026);

  return (
    <div className="my-6 rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0A192F] text-white p-4 sm:p-6 shadow-xl border border-amber-400/30 relative overflow-hidden">
      <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left: Compact Visual Progress & Metrics */}
        <div className="space-y-3 flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span
              data-tooltip="Monthly reward milestone for Customer accounts"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-amber-400 text-slate-950 shadow-xs"
            >
              <Gift className="w-3.5 h-3.5 fill-current" />
              <span>{isTelugu ? 'నెలవారీ ఉచిత రివార్డ్' : 'Monthly Free Reward'}</span>
            </span>

            {/* Live Month-End Countdown */}
            <span
              data-tooltip="Days left before this month's reward counter resets"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-200 text-[11px] font-black tabular-nums"
            >
              <Timer className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
              <span>{daysLeft}d {hoursLeft}h {isTelugu ? 'మిగిలి ఉంది' : 'Left This Month'}</span>
            </span>
          </div>

          {/* Highlighted Completed & Pending Counters */}
          <div className="grid grid-cols-3 gap-2 max-w-md">
            <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-center">
              <span className="text-lg sm:text-xl font-black text-emerald-300 block leading-none tabular-nums">
                {progress.eligibleServiceCount}
              </span>
              <span className="text-[10px] font-bold text-emerald-100/90 uppercase tracking-wide mt-0.5 block">
                {isTelugu ? 'పూర్తయినవి' : 'Completed'}
              </span>
            </div>
            <div className="p-2 rounded-xl bg-amber-500/15 border border-amber-400/30 text-center">
              <span className="text-lg sm:text-xl font-black text-amber-300 block leading-none tabular-nums">
                {progress.remainingCount}
              </span>
              <span className="text-[10px] font-bold text-amber-100/90 uppercase tracking-wide mt-0.5 block">
                {isTelugu ? 'పెండింగ్' : 'Pending'}
              </span>
            </div>
            <div className="p-2 rounded-xl bg-white/10 border border-white/15 text-center">
              <span className="text-lg sm:text-xl font-black text-white block leading-none tabular-nums">
                {progress.progressPercent}%
              </span>
              <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wide mt-0.5 block">
                {isTelugu ? 'లక్ష్యం (10)' : 'Goal (10)'}
              </span>
            </div>
          </div>

          {/* 10-Segment Visual Tracker */}
          <div className="flex items-center gap-1 max-w-md">
            {Array.from({ length: 10 }).map((_, idx) => {
              const isFilled = idx < progress.eligibleServiceCount;
              return (
                <div
                  key={idx}
                  data-tooltip={isFilled ? `Service #${idx + 1}: Verified Complete` : `Service #${idx + 1}: Pending`}
                  className={`h-2.5 flex-1 rounded-full transition-all ${
                    isFilled ? 'bg-gradient-to-r from-emerald-400 to-teal-400 shadow-xs' : 'bg-white/20'
                  }`}
                />
              );
            })}
          </div>

          {/* Ultra-Concise Rule Indicators */}
          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-slate-300">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/10">
              <Calendar className="w-3 h-3 text-sky-400" />
              {isTelugu ? 'ఒకే నెలలో 10 సేవలు' : '10 Services / Same Month'}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/10">
              <AlertTriangle className="w-3 h-3 text-amber-400" />
              {isTelugu ? 'పూర్తి కాకపోతే నెల రివార్డ్ పోతుంది' : '<10 Expires Month-End'}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/10">
              <RotateCcw className="w-3 h-3 text-emerald-400" />
              {isTelugu ? 'ప్రతి నెల 1న రీసెట్' : 'Auto-Resets Next Month'}
            </span>
          </div>
        </div>

        {/* Right CTA Action */}
        <div className="shrink-0">
          <Link
            href="/rewards"
            data-tooltip="Open Monthly Free Rewards tracker & claim options"
            className="w-full md:w-auto px-5 py-3 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-black text-xs sm:text-sm rounded-2xl shadow-lg shadow-amber-400/20 flex items-center justify-center gap-2 transition-all hover:scale-105 active:scale-95"
          >
            {progress.rewardUnlocked ? <CheckCircle2 className="w-4 h-4" /> : <Gift className="w-4 h-4 fill-current" />}
            <span>{progress.rewardUnlocked ? 'Claim Reward' : 'View Tracker'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};
