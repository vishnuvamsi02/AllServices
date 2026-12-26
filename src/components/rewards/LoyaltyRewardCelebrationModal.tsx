'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Award, Gift, Sparkles, X, CheckCircle2, ArrowRight, Wrench } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import type { ServiceCompletionRecord } from '@/data/types';

const SEEN_STORAGE_PREFIX = 'a2z_seen_loyalty_celebrations_';

export const LoyaltyRewardCelebrationModal: React.FC = () => {
  const pathname = usePathname();
  const { currentUser, role, isLoggedIn, isAuthLoading } = useAuth();
  const { isTelugu } = useLanguage();
  const { getMonthlyRewardProgress, serviceCompletions, lastCompletionEvent } = useMarketplace();

  const [celebratingItem, setCelebratingItem] = useState<ServiceCompletionRecord | null>(null);
  const [barWidth, setBarWidth] = useState<number>(0);

  const customerId = currentUser?.id;
  const progress = customerId ? getMonthlyRewardProgress(customerId, 11, 2026) : null;

  useEffect(() => {
    if (isAuthLoading || !isLoggedIn || role !== 'customer' || !customerId || !progress) {
      return;
    }

    const completions = progress.completions;
    if (completions.length === 0) return;

    const storageKey = `${SEEN_STORAGE_PREFIX}${customerId}`;
    let seenIds: string[] = [];
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          seenIds = parsed.filter((x) => typeof x === 'string');
        }
      }
    } catch {
      seenIds = [];
    }

    const isRewardsPage = pathname === '/rewards';
    const isPreview =
      typeof window !== 'undefined' && window.location.search.includes('previewReward=1');

    const seenSet = new Set(seenIds);
    const unseen =
      isPreview || isRewardsPage
        ? [completions[0]]
        : completions.filter((c) => !seenSet.has(c.bookingId));

    if (unseen.length > 0) {
      if (!isPreview && !isRewardsPage) {
        try {
          const updatedSeen = Array.from(new Set([...seenIds, ...completions.map((c) => c.bookingId)]));
          localStorage.setItem(storageKey, JSON.stringify(updatedSeen));
        } catch {
          // Ignore storage error
        }
      }

      const prevPct = Math.max(
        0,
        Math.round(((progress.eligibleServiceCount - 1) / progress.requiredCount) * 100)
      );
      setBarWidth(prevPct);
      setCelebratingItem(unseen[0]);
    }
  }, [
    pathname,
    isAuthLoading,
    isLoggedIn,
    role,
    customerId,
    serviceCompletions,
    lastCompletionEvent,
  ]);

  // Separate effect ensures the progress bar fill animation is never cancelled by data updates
  useEffect(() => {
    if (!celebratingItem || !progress) return;
    const frame = requestAnimationFrame(() => {
      const timer = setTimeout(() => {
        setBarWidth(progress.progressPercent);
      }, 120);
      return () => clearTimeout(timer);
    });
    return () => cancelAnimationFrame(frame);
  }, [celebratingItem?.bookingId, progress?.progressPercent]);

  if (!celebratingItem || !progress) return null;

  const unlocked = progress.rewardUnlocked;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-label="Loyalty point added"
    >
      <div className="relative w-full max-w-md rounded-3xl bg-white border border-amber-200 shadow-2xl overflow-hidden animate-pop-celebrate">
        {/* Top Festive Header */}
        <div className="relative bg-gradient-to-br from-[#0B1F3A] via-[#173763] to-[#0E5A5F] px-6 pt-7 pb-6 text-white overflow-hidden">
          <div className="absolute -left-10 -top-10 w-40 h-40 rounded-full bg-amber-400/20 blur-2xl pointer-events-none" />
          <div className="absolute -right-10 -bottom-10 w-40 h-40 rounded-full bg-emerald-400/20 blur-2xl pointer-events-none" />

          <button
            type="button"
            onClick={() => setCelebratingItem(null)}
            aria-label="Close reward notification"
            className="absolute top-3.5 right-3.5 p-2 rounded-xl text-white/75 hover:text-white hover:bg-white/15 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="relative z-10 flex flex-col items-center text-center">
            {/* Centered Animated Reward Box */}
            <div className="relative flex items-center justify-center mb-4">
              <div className="absolute w-24 h-24 rounded-full bg-amber-400/30 blur-xl animate-pulse" />
              <div className="relative w-20 h-20 rounded-3xl bg-gradient-to-br from-amber-300 via-amber-400 to-orange-500 text-slate-950 flex items-center justify-center shadow-xl border-2 border-white/85 animate-bounce">
                <Gift className="w-10 h-10 stroke-[2.2]" />
              </div>
              <Sparkles className="w-6 h-6 text-amber-300 absolute -top-2 -right-4 animate-pulse" />
              <Sparkles className="w-5 h-5 text-emerald-300 absolute -bottom-1 -left-4 animate-pulse" />
            </div>

            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-500/25 border border-emerald-300/45 text-emerald-100 text-[11px] font-black uppercase tracking-wider mb-2.5 shadow-xs">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <span>
                {isTelugu ? '+1 లాయల్టీ పాయింట్ జతచేయబడింది!' : '+1 Loyalty Point Added!'}
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl font-black tracking-tight leading-snug">
              {unlocked
                ? isTelugu
                  ? 'మీ ఉచిత రివార్డ్ సిద్ధంగా ఉంది!'
                  : 'Free Monthly Reward Unlocked!'
                : isTelugu
                ? 'సేవ పూర్తయింది — రివార్డ్‌కు మరింత చేరువ!'
                : 'Service Verified! Closer to a Free Reward'}
            </h3>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-4 bg-gradient-to-b from-white to-slate-50/70">
          {/* Completed Service Card */}
          <div className="relative rounded-2xl bg-white border border-amber-200/80 p-3.5 pl-4 shadow-2xs overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-amber-400 to-emerald-500" />
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="inline-flex items-center gap-1 font-bold text-slate-500 uppercase tracking-wider text-[10px]">
                <Wrench className="w-3 h-3 text-amber-600" />
                {isTelugu ? 'పూర్తయిన సేవ' : 'Completed Service'}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-black text-emerald-700">
                ₹{celebratingItem.actualAmount}
              </span>
            </div>
            <p className="text-sm font-black text-slate-900">{celebratingItem.serviceName}</p>
            <p className="text-xs font-semibold text-slate-500">{celebratingItem.providerName}</p>
          </div>

          {/* Milestone Progress Bar + 10-Step Dots */}
          <div className="rounded-2xl bg-white border border-slate-200/90 p-3.5 space-y-2.5 shadow-2xs">
            <div className="flex items-center justify-between text-xs font-black">
              <span className="text-slate-800 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-500 shrink-0" />
                <span>
                  {progress.eligibleServiceCount} / {progress.requiredCount}{' '}
                  {isTelugu ? 'సేవలు పూర్తయ్యాయి' : 'Services Completed'}
                </span>
              </span>
              <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-black tabular-nums">
                {progress.progressPercent}%
              </span>
            </div>

            <div className="w-full h-3.5 rounded-full bg-slate-100 border border-slate-200/80 overflow-hidden p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-emerald-500 transition-all duration-1000 ease-out shadow-xs"
                style={{ width: `${Math.max(barWidth, progress.eligibleServiceCount > 0 ? 8 : 0)}%` }}
              />
            </div>

            {/* 10 Visual Step Indicators */}
            <div className="grid grid-cols-10 gap-1 pt-0.5">
              {Array.from({ length: progress.requiredCount }).map((_, idx) => {
                const filled = idx < progress.eligibleServiceCount;
                const isLatest = idx === progress.eligibleServiceCount - 1;
                return (
                  <div
                    key={idx}
                    className={`h-1.5 rounded-full transition-all duration-500 ${
                      isLatest
                        ? 'bg-emerald-500 ring-2 ring-emerald-300/70'
                        : filled
                        ? 'bg-amber-400'
                        : 'bg-slate-200'
                    }`}
                  />
                );
              })}
            </div>

            <p className="text-[11px] font-semibold text-slate-600 text-center pt-0.5">
              {unlocked
                ? isTelugu
                  ? 'ఇప్పుడే మీ ఉచిత రివార్డ్‌ను క్లెయిమ్ చేసుకోండి!'
                  : 'Claim your free monthly reward now from the Rewards page.'
                : isTelugu
                ? `ఉచిత రివార్డ్ పొందడానికి మరో ${progress.remainingCount} సేవలు పూర్తి చేయండి.`
                : `Complete ${progress.remainingCount} more verified ${progress.remainingCount === 1 ? 'service' : 'services'} to unlock your free reward!`}
            </p>
          </div>

          <div className="flex flex-col-reverse sm:grid sm:grid-cols-2 gap-2.5 pt-0.5">
            <button
              type="button"
              onClick={() => setCelebratingItem(null)}
              className="w-full min-h-[44px] py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors"
            >
              {isTelugu ? 'సరే' : 'Awesome!'}
            </button>
            <Link
              href="/rewards"
              onClick={() => setCelebratingItem(null)}
              className="w-full min-h-[44px] py-2.5 rounded-xl bg-gradient-to-r from-[#0F274A] to-indigo-700 hover:from-[#163461] hover:to-indigo-800 text-white text-xs font-black shadow-md flex items-center justify-center gap-1.5 transition-all"
            >
              <span>{isTelugu ? 'రివార్డులు చూడండి' : 'View My Rewards'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
