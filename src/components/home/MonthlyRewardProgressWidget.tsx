'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { ColorfulRewardIcon } from '../common/ColorfulRewardIcon';
import {
  ArrowRight,
  Timer,
  RotateCcw,
  AlertTriangle,
  Calendar,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';

export const MonthlyRewardProgressWidget: React.FC = () => {
  const { isTelugu } = useLanguage();
  const { currentUser, isLoggedIn, role } = useAuth();
  const { getMonthlyRewardProgress, lastCompletionEvent } = useMarketplace();
  const [daysLeft, setDaysLeft] = useState<number>(16);
  const [countBumped, setCountBumped] = useState(false);
  const widgetRef = useRef<HTMLDivElement | null>(null);
  const prevCountRef = useRef<number | null>(null);

  useEffect(() => {
    const calc = () => {
      const now = new Date();
      const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
      const diff = Math.max(0, end.getTime() - now.getTime());
      setDaysLeft(Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24))));
    };

    const el = widgetRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      calc();
      return;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          calc();
        }
      },
      { rootMargin: '80px', threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const customerId = currentUser?.id || 'cust_101';
  const progress = getMonthlyRewardProgress(customerId, 11, 2026);

  // Trigger celebratory progress increase animation whenever completed count rises
  useEffect(() => {
    if (prevCountRef.current !== null && progress.eligibleServiceCount > prevCountRef.current) {
      setCountBumped(true);
      const timer = setTimeout(() => setCountBumped(false), 2800);
      prevCountRef.current = progress.eligibleServiceCount;
      return () => clearTimeout(timer);
    }
    prevCountRef.current = progress.eligibleServiceCount;
  }, [progress.eligibleServiceCount, lastCompletionEvent]);

  // Exclusively visible to logged-in Customer accounts
  if (!isLoggedIn || role !== 'customer') {
    return null;
  }

  return (
    <div
      ref={widgetRef}
      className={`my-6 p-4 sm:p-6 bg-gradient-to-r from-amber-500/15 via-amber-400/5 to-slate-50 border rounded-3xl shadow-sm space-y-3 relative transition-all duration-500 ${
        countBumped
          ? 'border-emerald-400 ring-4 ring-emerald-400/25 shadow-lg shadow-emerald-500/10'
          : 'border-amber-300/80'
      }`}
    >
      {/* Floating "+1 Verified!" Animated Badge when Service Count Increases */}
      {countBumped && (
        <div className="animate-float-up-badge absolute -top-3 right-6 z-20 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-black shadow-lg border border-white/40">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>{isTelugu ? '+1 సేవ పూర్తయింది!' : '+1 Service Verified!'}</span>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
          <div
            className={`w-12 h-12 rounded-2xl bg-white border border-amber-200 flex items-center justify-center shrink-0 shadow-xs transition-transform ${
              countBumped ? 'animate-pop-celebrate ring-2 ring-emerald-400' : ''
            }`}
          >
            <ColorfulRewardIcon className="w-7 h-7" animated />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-black uppercase tracking-wider text-amber-900 bg-amber-200/80 px-2.5 py-0.5 rounded">
                {progress.monthName} 2026 {isTelugu ? 'రివార్డ్ స్థితి' : 'Loyalty Status'}
              </span>
              <span className="text-xs font-bold text-slate-600 tabular-nums">
                {progress.progressPercent}% {isTelugu ? 'పూర్తయింది' : 'Completed'}
              </span>
              <span
                data-tooltip="Days remaining in this calendar month before reset"
                className="inline-flex items-center gap-1 text-[11px] font-black text-rose-700 bg-rose-100/80 px-2.5 py-0.5 rounded-full border border-rose-200 tabular-nums"
              >
                <Timer className="w-3 h-3 shrink-0" />
                <span>{daysLeft} {isTelugu ? 'రోజులు మిగిలాయి' : 'Days Left'}</span>
              </span>
            </div>

            <h3 className="text-base sm:text-lg font-black text-slate-900 mt-1 leading-snug flex flex-wrap items-center gap-x-1.5">
              <span className={`text-emerald-700 inline-block ${countBumped ? 'animate-pop-celebrate text-emerald-600' : ''}`}>
                {progress.eligibleServiceCount} {isTelugu ? 'పూర్తయ్యాయి' : 'Completed'}
              </span>
              <span className="text-slate-400">•</span>
              <span className="text-amber-800">{progress.remainingCount} {isTelugu ? 'పెండింగ్' : 'Pending'}</span>
              <span className="text-slate-600 font-bold text-xs sm:text-sm">
                {progress.rewardUnlocked
                  ? (isTelugu ? '(ఉచిత రివార్డ్ సిద్ధం!)' : '(Free Reward Ready!)')
                  : (isTelugu ? '(నెలలో 10 పూర్తి చేయండి)' : '(10 needed in same month)')}
              </span>
            </h3>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 w-full md:w-auto md:min-w-[330px] pt-1 md:pt-0">
          <div className="flex-1 bg-slate-200/90 rounded-full h-3.5 overflow-hidden relative shadow-inner">
            <div
              className={`bg-gradient-to-r from-amber-500 via-emerald-500 to-teal-500 h-full rounded-full transition-all duration-700 ${
                countBumped ? 'brightness-110 shadow-sm' : ''
              }`}
              style={{ width: `${progress.progressPercent}%` }}
            />
          </div>
          <Link
            href="/rewards"
            data-tooltip="Open Monthly Rewards tracker & claim eligible rewards"
            className="btn-shimmer btn-cta-glow px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5 shrink-0 whitespace-nowrap"
          >
            <span>{progress.rewardUnlocked ? (isTelugu ? 'క్లెయిమ్ చేయండి' : 'Claim Reward') : (isTelugu ? 'రివార్డులు చూడండి' : 'View Rewards')}</span>
            <ArrowRight className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          </Link>
        </div>
      </div>

      {/* Minimal-Text Visual Deadline & Reset Chips */}
      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-amber-200/60 text-[10px] sm:text-[11px] font-bold text-slate-700">
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/80 border border-amber-200/70">
          <Calendar className="w-3 h-3 text-primary" />
          <span>{isTelugu ? 'ఒకే నెలలో 10 సేవలు' : '10 in Same Calendar Month'}</span>
        </span>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/80 border border-amber-200/70">
          <AlertTriangle className="w-3 h-3 text-amber-600" />
          <span>{isTelugu ? 'పూర్తి కాకపోతే ఆ నెల రివార్డ్ రాదు' : '<10 Expires Month-End'}</span>
        </span>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/80 border border-amber-200/70">
          <RotateCcw className="w-3 h-3 text-emerald-600" />
          <span>{isTelugu ? 'ప్రతి నెల 1న ఆటో రీసెట్' : 'Auto-Resets 1st Next Month'}</span>
        </span>
      </div>
    </div>
  );
};
