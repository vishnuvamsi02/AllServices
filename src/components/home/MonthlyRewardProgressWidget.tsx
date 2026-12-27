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
  Calendar,
  Award,
  Gift,
} from 'lucide-react';
import Link from 'next/link';

interface MonthlyRewardProgressWidgetProps {
  selectedMonth?: number;
  selectedYear?: number;
  hideAction?: boolean;
  onViewRewardsClick?: () => void;
}

export const MonthlyRewardProgressWidget: React.FC<MonthlyRewardProgressWidgetProps> = ({
  selectedMonth,
  selectedYear,
  hideAction = false,
  onViewRewardsClick,
}) => {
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
  const progress = getMonthlyRewardProgress(customerId, selectedMonth || 11, selectedYear || 2026);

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
      className={`animate-fade-up my-5 sm:my-6 p-4 sm:p-6 bg-gradient-to-br from-amber-50/95 via-white to-orange-50/50 border-2 rounded-3xl shadow-card relative overflow-hidden transition-all duration-500 ${
        countBumped
          ? 'border-emerald-400 ring-4 ring-emerald-400/20 shadow-xl shadow-emerald-500/10'
          : 'border-amber-200/90 hover:border-amber-300'
      }`}
    >
      {/* Subtle Top Gradient Accent Ribbon */}
      <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-amber-400 via-orange-500 to-emerald-500" />
      <div className="absolute -right-12 -top-12 w-36 h-36 rounded-full bg-amber-300/15 blur-2xl pointer-events-none" />

      {/* Floating "+1 Verified!" Animated Badge when Service Count Increases */}
      {countBumped && (
        <div className="animate-float-up-badge absolute -top-3 right-6 z-20 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-black shadow-lg border border-white/40">
          <Award className="w-3.5 h-3.5 text-amber-300" />
          <span>{isTelugu ? '+1 సేవ పూర్తయింది!' : '+1 Service Verified!'}</span>
        </div>
      )}

      {/* Top Row: Icon + Status Pill + Days Left Countdown */}
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 sm:gap-3.5 min-w-0 flex-1">
          <div
            className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-amber-100 to-orange-100 border border-amber-200/80 flex items-center justify-center shrink-0 shadow-sm transition-transform ${
              countBumped ? 'animate-pop-celebrate ring-2 ring-emerald-400' : ''
            }`}
          >
            <ColorfulRewardIcon className="w-8 h-8" animated />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-amber-950 bg-amber-200/80 px-2.5 py-0.5 rounded-full">
                {progress.monthName} 2026 {isTelugu ? 'రివార్డ్ స్థితి' : 'Loyalty'}
              </span>
              <span
                data-tooltip="Days remaining in this calendar month before reset"
                className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-black text-rose-700 bg-rose-100/90 px-2.5 py-0.5 rounded-full border border-rose-200/80 tabular-nums"
              >
                <Timer className="w-3 h-3 shrink-0" />
                <span>{daysLeft} {isTelugu ? 'రోజులు మిగిలాయి' : 'Days Left'}</span>
              </span>
            </div>

            <h3 className="text-base sm:text-xl font-black text-slate-900 mt-1.5 leading-snug tracking-tight">
              <span className={`text-emerald-700 ${countBumped ? 'animate-pop-celebrate text-emerald-600' : ''}`}>
                {progress.eligibleServiceCount} {isTelugu ? 'పూర్తయ్యాయి' : 'Completed'}
              </span>
              <span className="text-slate-300 mx-1.5">•</span>
              <span className="text-amber-700">{progress.remainingCount} {isTelugu ? 'పెండింగ్' : 'Pending'}</span>
            </h3>
            <p className="text-[11px] sm:text-xs font-bold text-slate-600 mt-0.5">
              {(() => {
                const count = progress.eligibleServiceCount;
                const req = progress.requiredCount || 10;
                if (count >= req || progress.rewardUnlocked) {
                  return isTelugu
                    ? 'అభినందనలు! మీ ఉచిత రివార్డ్‌ను ఎంచుకోండి!'
                    : 'Congratulations! Choose your FREE REWARD!';
                }
                if (count === 9) {
                  return isTelugu ? 'కేవలం మరో 1 సేవ మాత్రమే!' : 'Just ONE more service!';
                }
                if (count >= 7) {
                  return isTelugu ? 'మీ రివార్డ్ చాలా దగ్గరలో ఉంది!' : 'Your reward is getting closer!';
                }
                if (count >= 5) {
                  return isTelugu ? 'మీ ఉచిత రివార్డ్‌కు సగం దూరం!' : 'Halfway to your FREE REWARD!';
                }
                if (count >= 3) {
                  return isTelugu ? 'మీరు మంచి పురోగతిలో ఉన్నారు!' : "You're making progress!";
                }
                if (count >= 1) {
                  return isTelugu ? 'చాలా మంచి ప్రారంభం!' : "You're off to a great start!";
                }
                return isTelugu ? 'మీ రివార్డ్ ప్రయాణాన్ని ప్రారంభించండి!' : 'Start your reward journey!';
              })()}
            </p>
          </div>
        </div>

        {/* Crisp Percentage Pill on Top-Right */}
        <div className="shrink-0 text-right">
          <div className="inline-flex flex-col items-center justify-center px-2.5 py-1.5 rounded-2xl bg-slate-900 text-white shadow-sm min-w-[54px]">
            <span className="text-sm sm:text-base font-black text-amber-300 leading-none tabular-nums">
              {progress.progressPercent}%
            </span>
            <span className="text-[9px] font-bold uppercase tracking-wider text-slate-300 mt-0.5">
              {progress.eligibleServiceCount}/{progress.requiredCount}
            </span>
          </div>
        </div>
      </div>

      {/* Middle Row: Full-Width Animated Progress Track + Action Button */}
      <div className="relative z-10 mt-4 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex-1 space-y-1.5">
          <div className="w-full bg-slate-200/80 rounded-full h-3.5 overflow-hidden p-0.5 shadow-inner border border-slate-200/60">
            <div
              className={`bg-gradient-to-r from-amber-500 via-orange-500 to-emerald-500 h-full rounded-full transition-all duration-700 ${
                countBumped ? 'brightness-110' : ''
              }`}
              style={{ width: `${progress.progressPercent > 0 ? Math.max(4, progress.progressPercent) : 0}%` }}
            />
          </div>
        </div>

        {!hideAction &&
          (onViewRewardsClick ? (
            <button
              type="button"
              onClick={onViewRewardsClick}
              data-tooltip="Open Monthly Rewards tracker & claim eligible rewards"
              className="btn-shimmer btn-cta-glow w-full sm:w-auto px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-black text-xs sm:text-sm rounded-2xl shadow-md flex items-center justify-center gap-2 shrink-0 whitespace-nowrap"
            >
              <span>{progress.rewardUnlocked ? (isTelugu ? 'క్లెయిమ్ చేయండి' : 'Claim Free Reward') : (isTelugu ? 'రివార్డులు చూడండి' : 'View Rewards')}</span>
              <ArrowRight className="w-4 h-4 text-amber-400 shrink-0" />
            </button>
          ) : (
            <Link
              href="/rewards"
              data-tooltip="Open Monthly Rewards tracker & claim eligible rewards"
              className="btn-shimmer btn-cta-glow w-full sm:w-auto px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-black text-xs sm:text-sm rounded-2xl shadow-md flex items-center justify-center gap-2 shrink-0 whitespace-nowrap"
            >
              <span>{progress.rewardUnlocked ? (isTelugu ? 'క్లెయిమ్ చేయండి' : 'Claim Free Reward') : (isTelugu ? 'రివార్డులు చూడండి' : 'View Rewards')}</span>
              <ArrowRight className="w-4 h-4 text-amber-400 shrink-0" />
            </Link>
          ))}
      </div>

      {/* Bottom Row: Redesigned 3-Column Rule Badges with Vibrant Gradient Icons */}
      <div className="relative z-10 mt-4 pt-3.5 border-t border-amber-200/60 grid grid-cols-3 gap-2 sm:gap-3">
        <div className="group flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1.5 sm:gap-2.5 px-2.5 py-2 sm:px-3.5 sm:py-2.5 rounded-2xl bg-gradient-to-br from-white to-blue-50/80 border border-blue-200/80 shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:shadow-sm hover:border-blue-300">
          <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs transition-transform duration-300 group-hover:scale-110">
            <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </span>
          <span className="text-[10px] sm:text-xs font-extrabold text-slate-800 text-center sm:text-left leading-tight">
            {isTelugu ? 'ఒకే నెలలో 10' : '10 Same Month'}
          </span>
        </div>

        <div className="group flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1.5 sm:gap-2.5 px-2.5 py-2 sm:px-3.5 sm:py-2.5 rounded-2xl bg-gradient-to-br from-white to-amber-50/80 border border-amber-200/80 shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:shadow-sm hover:border-amber-300">
          <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shrink-0 shadow-xs transition-transform duration-300 group-hover:scale-110">
            <Gift className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </span>
          <span className="text-[10px] sm:text-xs font-extrabold text-slate-800 text-center sm:text-left leading-tight">
            {isTelugu ? 'ఉచిత రివార్డు పొందండి' : 'Unlock Free Reward'}
          </span>
        </div>

        <div className="group flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1.5 sm:gap-2.5 px-2.5 py-2 sm:px-3.5 sm:py-2.5 rounded-2xl bg-gradient-to-br from-white to-emerald-50/80 border border-emerald-200/80 shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:shadow-sm hover:border-emerald-300">
          <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shrink-0 shadow-xs transition-transform duration-300 group-hover:scale-110">
            <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </span>
          <span className="text-[10px] sm:text-xs font-extrabold text-slate-800 text-center sm:text-left leading-tight">
            {isTelugu ? '1న ఆటో రీసెట్' : 'Resets 1st Monthly'}
          </span>
        </div>
      </div>
    </div>
  );
};
