'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { ChooseRewardSection } from '@/components/rewards/ChooseRewardSection';
import { ColorfulRewardIcon } from '@/components/common/ColorfulRewardIcon';
import { CalendarMonthFilter } from '@/components/common/CalendarMonthFilter';
import { matchesCalendarMonth, parseMonthKeyParts } from '@/utils/dateFilter';
import {
  Gift,
  Award,
  Sparkles,
  CheckCircle2,
  Clock,
  Calendar,
  QrCode,
  Check,
  Lock,
  Timer,
  AlertTriangle,
  RotateCcw,
  LogIn,
} from 'lucide-react';
import Link from 'next/link';

export default function MonthlyRewardsPage() {
  const { isTelugu } = useLanguage();
  const { currentUser, role, isLoggedIn, isAuthLoading } = useAuth();
  const {
    getMonthlyRewardProgress,
    rewardClaims,
    lastCompletionEvent,
  } = useMarketplace();

  const customerId = currentUser?.id || 'cust_101';
  const [selectedMonthKey, setSelectedMonthKey] = useState<string>('2026-11'); // Nov 2026
  const [showClaimSuccessModal, setShowClaimSuccessModal] = useState<string | null>(null);
  const [daysLeft, setDaysLeft] = useState<number>(16);
  const [countBumped, setCountBumped] = useState(false);
  const prevCountRef = useRef<number | null>(null);

  useEffect(() => {
    const now = new Date();
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    const diff = Math.max(0, endOfMonth.getTime() - now.getTime());
    setDaysLeft(Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24))));
  }, []);

  const { month: selectedMonth, year: selectedYear } = parseMonthKeyParts(selectedMonthKey);
  const progress = getMonthlyRewardProgress(customerId, selectedMonth, selectedYear);

  useEffect(() => {
    if (prevCountRef.current !== null && progress.eligibleServiceCount > prevCountRef.current) {
      setCountBumped(true);
      const timer = setTimeout(() => setCountBumped(false), 2800);
      prevCountRef.current = progress.eligibleServiceCount;
      return () => clearTimeout(timer);
    }
    prevCountRef.current = progress.eligibleServiceCount;
  }, [progress.eligibleServiceCount, lastCompletionEvent]);

  if (isAuthLoading) {
    return (
      <div className="bg-surface-bg min-h-[75vh] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-amber-200/80 shadow-card text-center space-y-4 animate-pulse">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 mx-auto" />
          <div className="h-5 w-48 bg-slate-200 rounded-full mx-auto" />
          <div className="h-3.5 w-64 bg-slate-100 rounded-full mx-auto" />
        </div>
      </div>
    );
  }

  // Customer-exclusive access guard: hide Free Rewards from non-customers & guests
  if (!isLoggedIn || role !== 'customer') {
    return (
      <div className="bg-surface-bg min-h-[75vh] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-7 border border-slate-200/90 shadow-card text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-black text-slate-900">
            {isTelugu ? 'కస్టమర్లకు మాత్రమే ప్రత్యేకమైన రివార్డులు' : 'Customer-Only Monthly Rewards'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {isTelugu
              ? 'ఉచిత రివార్డులను పొందడానికి దయచేసి కస్టమర్ ఖాతాతో లాగిన్ అవ్వండి.'
              : 'Monthly Free Rewards are exclusively available for Customer accounts.'}
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <Link
              href="/auth/login?role=customer"
              className="flex-1 py-3 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 shadow-sm"
            >
              <LogIn className="w-4 h-4" />
              <span>{isTelugu ? 'కస్టమర్ లాగిన్' : 'Sign In as Customer'}</span>
            </Link>
            <Link
              href="/"
              className="py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-bold flex items-center justify-center"
            >
              {isTelugu ? 'హోమ్‌కు వెళ్ళండి' : 'Go Home'}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Filter claims for customer and selected calendar month
  const myClaims = rewardClaims.filter(
    (c) =>
      c.customerId === customerId &&
      matchesCalendarMonth(selectedMonthKey, { month: c.month, year: c.year, dateStrings: [c.requestedAt] })
  );

  return (
    <div className="bg-surface-bg pb-16 pt-4 sm:pt-6 min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
              <Link href="/" className="hover:text-primary">Home</Link>
              <span>/</span>
              <Link href="/dashboard/customer" className="hover:text-primary">Customer Portal</Link>
              <span>/</span>
              <span className="font-bold text-slate-900">Monthly Rewards</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
              <span>{isTelugu ? 'నెలవారీ లాయల్టీ రివార్డులు' : 'Monthly Loyalty Rewards'}</span>
              <span className="p-1.5 rounded-xl bg-white border border-amber-200 shadow-xs flex items-center justify-center">
                <ColorfulRewardIcon className="w-6 h-6" />
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              {isTelugu
                ? 'క్యాలెండర్ నెలలో 10 సేవలు పూర్తి చేసి, 1 ఉచిత రివార్డ్ క్లెయిమ్ చేయండి!'
                : 'Complete 10 verified services within a calendar month to claim ONE free reward!'}
            </p>
          </div>

          {/* Calendar Month Picker */}
          <div className="shrink-0 self-start sm:self-auto">
            <CalendarMonthFilter
              value={selectedMonthKey}
              onChange={(key) => setSelectedMonthKey(key)}
              allowAll={false}
              isTelugu={isTelugu}
            />
          </div>
        </div>

        {/* ======================================================== */}
        {/* COMPACT VISUAL MONTHLY PROGRESS & DEADLINE TRACKER       */}
        {/* ======================================================== */}
        <div
          className={`bg-white rounded-3xl p-5 sm:p-8 border shadow-card mb-8 relative overflow-hidden transition-all duration-500 ${
            countBumped ? 'border-emerald-400 ring-4 ring-emerald-400/20' : 'border-slate-200/90'
          }`}
        >
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-72 h-72 rounded-full bg-gradient-to-br from-amber-400/15 via-emerald-400/10 to-transparent blur-2xl pointer-events-none" />

          {countBumped && (
            <div className="animate-float-up-badge absolute top-4 right-6 z-20 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-black shadow-lg">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{isTelugu ? '+1 సేవ నమోదైంది!' : '+1 Service Verified!'}</span>
            </div>
          )}

          {/* Top Bar: Cycle Name + Live Month-End Days-Only Countdown */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-amber-500/15 text-amber-900 border border-amber-300">
              <Award className="w-3.5 h-3.5 text-amber-600 fill-current" />
              <span>{progress.monthName} {progress.year} Cycle</span>
            </div>

            <div
              data-tooltip="Days remaining before this calendar month resets"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-rose-50 text-rose-700 border border-rose-200 tabular-nums"
            >
              <Timer className="w-3.5 h-3.5 text-rose-500" />
              <span>
                {daysLeft} {isTelugu ? 'రోజులు మిగిలాయి' : 'Days Left'}
              </span>
            </div>
          </div>

          {/* 4 Visual Stat Tiles: Completed, Pending, Days Left, Progress */}
          <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 py-5 border-b border-slate-100">
            <div className={`p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-center ${countBumped ? 'animate-pop-celebrate ring-2 ring-emerald-400' : ''}`}>
              <span className="text-2xl sm:text-3xl font-black text-emerald-700 block tabular-nums">
                {progress.eligibleServiceCount}
              </span>
              <span className="text-[11px] font-extrabold text-emerald-900 uppercase tracking-wider">
                {isTelugu ? 'పూర్తయిన సేవలు' : 'Completed'}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200/80 text-center">
              <span className="text-2xl sm:text-3xl font-black text-amber-700 block tabular-nums">
                {progress.remainingCount}
              </span>
              <span className="text-[11px] font-extrabold text-amber-900 uppercase tracking-wider">
                {isTelugu ? 'పెండింగ్ సేవలు' : 'Pending'}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200/80 text-center">
              <span className="text-2xl sm:text-3xl font-black text-rose-700 block tabular-nums">
                {daysLeft} {isTelugu ? 'రో.' : 'Days'}
              </span>
              <span className="text-[11px] font-extrabold text-rose-900 uppercase tracking-wider">
                {isTelugu ? 'మిగిలిన రోజులు' : 'Remaining'}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200/80 text-center">
              <span className="text-2xl sm:text-3xl font-black text-primary block tabular-nums">
                {progress.progressPercent}%
              </span>
              <span className="text-[11px] font-extrabold text-indigo-900 uppercase tracking-wider">
                {progress.rewardUnlocked ? (isTelugu ? 'అన్‌లాక్ అయింది' : 'Unlocked!') : (isTelugu ? 'లక్ష్యం: 10' : 'Goal: 10')}
              </span>
            </div>
          </div>

          {/* Visual 10 Slots Bar */}
          <div className="pt-5">
            <div className="flex justify-between text-xs font-extrabold text-slate-700 mb-2">
              <span>{isTelugu ? '10 సేవల పురోగతి' : '10-Service Monthly Tracker'}</span>
              <span className="text-primary tabular-nums">{progress.eligibleServiceCount} / 10</span>
            </div>

            <div className="grid grid-cols-10 gap-1 sm:gap-2 mb-4">
              {Array.from({ length: 10 }).map((_, idx) => {
                const isCompleted = idx < progress.eligibleServiceCount;
                return (
                  <div
                    key={idx}
                    data-tooltip={isCompleted ? `Service #${idx + 1}: Verified Complete` : `Service #${idx + 1}: Pending`}
                    className={`h-9 sm:h-11 rounded-xl flex items-center justify-center font-bold text-xs sm:text-sm transition-all ${
                      isCompleted
                        ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-400 border border-slate-200/80'
                    }`}
                  >
                    {isCompleted ? <Check className="w-4 h-4 stroke-[3px]" /> : <span className="text-[10px] font-black">{idx + 1}</span>}
                  </div>
                );
              })}
            </div>

            {/* Minimal-Text Visual Rule Indicators (3 Crisp Cards) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              <div className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-sky-50 border border-sky-200/80">
                <div className="w-8 h-8 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0">
                  <Calendar className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-black text-slate-900 block">
                    {isTelugu ? 'ఒకే క్యాలెండర్ నెల' : 'Same Month Only'}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-600 block">
                    {isTelugu ? 'నెలలో 10 సేవలు పూర్తి చేయాలి' : 'Complete 10 in 1 month'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-amber-50 border border-amber-200/80">
                <div className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-black text-slate-900 block">
                    {isTelugu ? 'నెల దాటితే అర్హత కోల్పోతారు' : 'Expires at Month-End'}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-600 block">
                    {isTelugu ? '10 పూర్తి కాకపోతే ఉచిత రివార్డ్ రాదు' : '<10 loses this month reward'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-emerald-50 border border-emerald-200/80">
                <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <RotateCcw className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-black text-slate-900 block">
                    {isTelugu ? 'తదుపరి నెలలో ఆటో రీసెట్' : 'Auto-Resets Next Month'}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-600 block">
                    {isTelugu ? 'ప్రతి నెల 1న కౌంటర్ 0 నుండి' : 'Fresh 0/10 starts 1st'}
                  </span>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* ======================================================== */}
        {/* REWARD SELECTION CARDS (HIGHLY INTERACTIVE REDESIGN)      */}
        {/* ======================================================== */}
        <ChooseRewardSection />

        {/* ======================================================== */}
        {/* CONTRIBUTING SERVICES BREAKDOWN TABLE                    */}
        {/* ======================================================== */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-card mb-8">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
            <div>
              <h3 className="text-base font-black text-slate-900 tracking-tight">
                {progress.monthName} {progress.year} Contributing Services ({progress.completions.length} verified)
              </h3>
              <p className="text-xs text-slate-500">
                Every service confirmed complete by the provider with actual amount charged
              </p>
            </div>
            <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              Total Spent: ₹{progress.completions.reduce((sum, c) => sum + c.actualAmount, 0).toLocaleString('en-IN')}
            </span>
          </div>

          <div className="divide-y divide-slate-100 overflow-x-auto">
            {progress.completions.map((comp, idx) => (
              <div key={comp.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-[11px] shrink-0">
                    {idx + 1}
                  </span>
                  <div>
                    <span className="font-extrabold text-slate-900 block">{comp.serviceName}</span>
                    <span className="text-slate-500 text-[11px]">
                      {comp.vehicleDetails} • Provider: {comp.providerName}
                    </span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-black text-slate-900 block">₹{comp.actualAmount}</span>
                  <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5 justify-end">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>{comp.completedAt.split(' at ')[0]}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ======================================================== */}
        {/* REWARD CLAIMS & REDEMPTION HISTORY                       */}
        {/* ======================================================== */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-card">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
            <div>
              <h3 className="text-base font-black text-slate-900 tracking-tight">
                {isTelugu ? 'రివార్డ్ క్లెయిమ్‌ల చరిత్ర & వోచర్లు' : 'Reward Claims & Redemption Vouchers'}
              </h3>
              <p className="text-xs text-slate-500">
                Track approval status and show redemption codes at partner workshops
              </p>
            </div>
          </div>

          {myClaims.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs">
              No reward claims submitted yet.
            </div>
          ) : (
            <div className="space-y-3">
              {myClaims.map((claim) => (
                <div
                  key={claim.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{claim.rewardName}</span>
                      <span className="font-mono text-[10px] text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                        {claim.uniqueClaimId}
                      </span>
                    </div>
                    <p className="text-slate-500 text-[11px]">
                      Month: {claim.month}/2026 • Requested: {claim.requestedAt}
                    </p>
                    {claim.redemptionCode && (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 font-mono font-black text-xs border border-emerald-300">
                        <QrCode className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Voucher Code: {claim.redemptionCode}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                    {claim.status === 'pending_admin_approval' && (
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>Pending Admin Approval</span>
                      </span>
                    )}
                    {claim.status === 'approved' && (
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-blue-600" />
                        <span>Approved - Show Voucher to Workshop</span>
                      </span>
                    )}
                    {claim.status === 'redeemed' && (
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-600 text-white flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        <span>Redeemed ({claim.redeemedAt?.split(' at ')[0]})</span>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* SUCCESS MODAL ON CLAIM */}
      {showClaimSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 text-center space-y-4 shadow-2xl border border-slate-100">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <Gift className="w-8 h-8 fill-current" />
            </div>

            <h3 className="text-xl font-black text-slate-900">
              Reward Claim Submitted!
            </h3>

            <p className="text-xs text-slate-600 leading-relaxed">
              Your claim <span className="font-mono font-bold text-slate-900">{showClaimSuccessModal}</span> has been forwarded to the Local Admin for verification. Once approved, your redemption voucher will appear in your rewards dashboard.
            </p>

            <button
              type="button"
              onClick={() => setShowClaimSuccessModal(null)}
              className="w-full py-3 bg-primary hover:bg-primary-hover text-white text-xs font-bold rounded-xl shadow-md transition-all"
            >
              Continue to Dashboard
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
