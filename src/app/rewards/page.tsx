'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { ChooseRewardSection } from '@/components/rewards/ChooseRewardSection';
import { AvailableRewardsSection } from '@/components/rewards/AvailableRewardsSection';
import { MonthlyRewardProgressWidget } from '@/components/home/MonthlyRewardProgressWidget';
import { ColorfulRewardIcon } from '@/components/common/ColorfulRewardIcon';
import { CalendarMonthFilter } from '@/components/common/CalendarMonthFilter';
import { matchesCalendarMonth, parseMonthKeyParts } from '@/utils/dateFilter';
import {
  formatCouponDate,
  formatRemainingCountdown,
  resolveClientCouponStatus,
} from '@/utils/couponDisplay';
import {
  Gift,
  CheckCircle2,
  Clock,
  QrCode,
  Check,
  Lock,
  LogIn,
  Copy,
  Store,
  MapPin,
  AlertTriangle,
} from 'lucide-react';
import Link from 'next/link';

export default function MonthlyRewardsPage() {
  const { isTelugu } = useLanguage();
  const { currentUser, role, isLoggedIn, isAuthLoading } = useAuth();
  const {
    getMonthlyRewardProgress,
    rewardClaims,
    lastCompletionEvent,
    showToast,
  } = useMarketplace();

  const customerId = currentUser?.id || 'cust_101';
  const [selectedMonthKey, setSelectedMonthKey] = useState<string>('2026-11'); // Nov 2026
  const [showClaimSuccessModal, setShowClaimSuccessModal] = useState<string | null>(null);
  const [copiedClaimCode, setCopiedClaimCode] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [daysLeft, setDaysLeft] = useState<number>(16);
  const [countBumped, setCountBumped] = useState(false);
  const prevCountRef = useRef<number | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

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
      <div className="max-w-5xl mx-auto px-2.5 sm:px-6 lg:px-8">
        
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

        {/* Unified Monthly Loyalty Tracker Card */}
        <div className="mb-8">
          <MonthlyRewardProgressWidget
            selectedMonth={selectedMonth}
            selectedYear={selectedYear}
            hideAction
          />
        </div>

        {/* AVAILABLE REWARDS, CLAIMING, COUPONS & POINTS HISTORY */}
        <div className="mb-8">
          <AvailableRewardsSection />
        </div>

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
              {myClaims.map((claim) => {
                const code = claim.couponCode || claim.voucherCode || claim.redemptionCode || '';
                const expiryDate = claim.expiresAt || claim.validUntil;
                const generatedDate = claim.generatedAt || claim.requestedAt;
                const couponStatus = resolveClientCouponStatus(
                  claim.couponStatus,
                  claim.status,
                  expiryDate
                );
                const countdown = formatRemainingCountdown(expiryDate, nowMs);

                return (
                  <div
                    key={claim.id}
                    className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3 text-xs"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-black text-slate-900">{claim.rewardName}</span>
                          <span className="font-mono text-[10px] text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                            {claim.uniqueClaimId}
                          </span>
                        </div>
                        {claim.rewardDescription && (
                          <p className="text-[11px] text-slate-600">{claim.rewardDescription}</p>
                        )}
                      </div>

                      <div className="shrink-0">
                        {couponStatus === 'REDEEMED' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black bg-emerald-600 text-white">
                            <Check className="w-3 h-3" />
                            <span>REDEEMED</span>
                          </span>
                        )}
                        {couponStatus === 'EXPIRED' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black bg-rose-100 text-rose-800 border border-rose-200">
                            <AlertTriangle className="w-3 h-3" />
                            <span>EXPIRED</span>
                          </span>
                        )}
                        {couponStatus === 'ACTIVE' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black bg-blue-100 text-blue-900 border border-blue-200">
                            <CheckCircle2 className="w-3 h-3 text-blue-600" />
                            <span>ACTIVE</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {code && (
                      <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-amber-50 border border-dashed border-amber-300">
                        <div className="inline-flex items-center gap-2">
                          <QrCode className="w-4 h-4 text-amber-700 shrink-0" />
                          <span className="font-mono font-black text-sm tracking-widest text-amber-950">
                            {code}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          {couponStatus === 'ACTIVE' && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-900 bg-white/80 px-2 py-0.5 rounded-full border border-amber-200">
                              <Clock className="w-3 h-3 text-amber-600" />
                              <span>{countdown}</span>
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(code).catch(() => {});
                              setCopiedClaimCode(code);
                              showToast('success', 'Code Copied!', `Reward code ${code} copied.`);
                              setTimeout(() => setCopiedClaimCode(null), 2500);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-200 hover:bg-amber-300 text-amber-950 text-[11px] font-black transition-colors"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>{copiedClaimCode === code ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px] pt-1">
                      <div className="flex items-start gap-2">
                        <Store className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-slate-400 font-bold block text-[10px] uppercase">Store / Partner</span>
                          <span className="font-bold text-slate-800">{claim.storeName || 'A to Z Services Partner Hub'}</span>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                        <div>
                          <span className="text-slate-400 font-bold block text-[10px] uppercase">Redemption Location</span>
                          <span className="font-semibold text-slate-700">{claim.redemptionLocation || 'Main Road Center, Kaza Hub'}</span>
                        </div>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold text-[10px] uppercase block">Generated</span>
                        <span className="font-semibold text-slate-700">{formatCouponDate(generatedDate)}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold text-[10px] uppercase block">
                          {couponStatus === 'REDEEMED' ? 'Redeemed On' : 'Valid Until (7 Days)'}
                        </span>
                        <span className={`font-semibold ${couponStatus === 'EXPIRED' ? 'text-rose-700' : 'text-slate-700'}`}>
                          {couponStatus === 'REDEEMED' && claim.redeemedAt
                            ? formatCouponDate(claim.redeemedAt)
                            : formatCouponDate(expiryDate)}
                        </span>
                      </div>
                    </div>

                    {claim.redemptionInstructions && (
                      <p className="text-[11px] text-slate-600 bg-white rounded-xl border border-slate-200/80 px-3 py-2 leading-relaxed">
                        {claim.redemptionInstructions}
                      </p>
                    )}
                  </div>
                );
              })}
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
