'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Gift,
  CheckCircle2,
  Clock,
  Lock,
  Copy,
  Store,
  MapPin,
  Loader2,
  X,
  Award,
  AlertTriangle,
  History,
  Check,
  RefreshCw,
} from 'lucide-react';
import type {
  LoyaltyPointTransaction,
  RewardClaim,
  RewardCouponStatus,
  RewardDefinition,
} from '@/data/types';
import { useAuth } from '@/context/AuthContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import {
  formatCouponDate,
  formatRemainingCountdown,
  resolveClientCouponStatus,
} from '@/utils/couponDisplay';

interface PointsSnapshot {
  earned: number;
  deducted: number;
  available: number;
  transactions: LoyaltyPointTransaction[];
}

export const AvailableRewardsSection: React.FC = () => {
  const { isLoggedIn, role } = useAuth();
  const { showToast } = useMarketplace();

  const [loading, setLoading] = useState(true);
  const [rewards, setRewards] = useState<RewardDefinition[]>([]);
  const [claims, setClaims] = useState<RewardClaim[]>([]);
  const [points, setPoints] = useState<PointsSnapshot>({
    earned: 0,
    deducted: 0,
    available: 0,
    transactions: [],
  });

  const [confirmReward, setConfirmReward] = useState<RewardDefinition | null>(null);
  const [claiming, setClaiming] = useState(false);
  const [issuedModalClaim, setIssuedModalClaim] = useState<RewardClaim | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [historyTab, setHistoryTab] = useState<'coupons' | 'points'>('coupons');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 60000);
    return () => clearInterval(t);
  }, []);

  const loadSnapshot = useCallback(async () => {
    if (!isLoggedIn || role !== 'customer') return;
    setLoading(true);
    try {
      const res = await fetch('/api/rewards', { cache: 'no-store' });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        if (Array.isArray(data.definitions)) setRewards(data.definitions);
        if (Array.isArray(data.claims)) setClaims(data.claims);
        if (data.points) setPoints(data.points);
      }
    } finally {
      setLoading(false);
    }
  }, [isLoggedIn, role]);

  useEffect(() => {
    void loadSnapshot();
  }, [loadSnapshot]);

  if (!isLoggedIn || role !== 'customer') {
    return null;
  }

  const activeRewards = rewards.filter((r) => r.active !== false);

  const handleConfirmClaim = async () => {
    if (!confirmReward || claiming) return;
    setClaiming(true);
    try {
      const now = new Date();
      const res = await fetch('/api/rewards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rewardId: confirmReward.id,
          month: now.getMonth() + 1,
          year: now.getFullYear(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.claim) {
        showToast('error', 'Claim Failed', data?.error || 'Could not claim this reward.');
        setConfirmReward(null);
        return;
      }

      if (data.points) setPoints(data.points);
      setClaims((prev) => [data.claim, ...prev.filter((c) => c.id !== data.claim.id)]);
      setRewards((prev) =>
        prev.map((r) =>
          r.id === confirmReward.id
            ? { ...r, inventoryCount: Math.max(0, (r.inventoryCount || 0) - 1) }
            : r
        )
      );
      setConfirmReward(null);
      setIssuedModalClaim(data.claim);
      setNowMs(Date.now());
      showToast(
        'success',
        'Reward Claimed!',
        `Coupon ${data.claim.couponCode} generated for ${data.claim.rewardName}.`
      );
    } catch {
      showToast('error', 'Network Error', 'Unable to claim reward right now.');
    } finally {
      setClaiming(false);
    }
  };

  const copyCode = (code: string) => {
    if (!code) return;
    navigator.clipboard.writeText(code).catch(() => {});
    setCopiedCode(code);
    showToast('success', 'Coupon Copied!', `Code ${code} copied to clipboard.`);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  const statusBadge = (status: RewardCouponStatus) => {
    if (status === 'ACTIVE') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-black">
          <CheckCircle2 className="w-3 h-3" />
          <span>ACTIVE</span>
        </span>
      );
    }
    if (status === 'REDEEMED') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-900 text-white text-[10px] font-black">
          <Check className="w-3 h-3" />
          <span>REDEEMED</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200 text-[10px] font-black">
        <AlertTriangle className="w-3 h-3" />
        <span>EXPIRED</span>
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* AVAILABLE REWARDS */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-7 border border-slate-200/90 shadow-card space-y-4 sm:space-y-5 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center shrink-0 shadow-sm">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">
                Available Rewards
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Select an eligible reward, confirm to generate your unique coupon code, and redeem it at the assigned partner.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="px-4 py-2 rounded-2xl bg-slate-900 text-white text-right">
              <span className="text-[10px] font-bold uppercase text-amber-300 block">Your Points</span>
              <span className="text-xl font-black leading-none tabular-nums">{points.available} pts</span>
            </div>
            <button
              type="button"
              onClick={() => void loadSnapshot()}
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700"
              title="Refresh rewards"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Points Summary Strip */}
        <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200">
            <span className="font-black text-lg text-emerald-800 block tabular-nums">{points.earned}</span>
            <span className="text-[10px] font-bold uppercase text-emerald-700">Total Earned</span>
          </div>
          <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200">
            <span className="font-black text-lg text-amber-900 block tabular-nums">{points.deducted}</span>
            <span className="text-[10px] font-bold uppercase text-amber-800">Redeemed Pts</span>
          </div>
          <div className="p-3 rounded-2xl bg-blue-50 border border-blue-200">
            <span className="font-black text-lg text-blue-900 block tabular-nums">{points.available}</span>
            <span className="text-[10px] font-bold uppercase text-blue-800">Available Now</span>
          </div>
        </div>

        {loading && activeRewards.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500">
            <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-primary" />
            Loading available rewards...
          </div>
        ) : activeRewards.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500 rounded-2xl border border-dashed border-slate-200">
            No rewards are currently available. Please check back soon.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {activeRewards.map((r) => {
              const reqPts = r.requiredPoints || 10;
              const hasPoints = points.available >= reqPts;
              const needed = Math.max(0, reqPts - points.available);
              const hasPartner = Boolean(r.assignedProviderId);
              const inStock = typeof r.inventoryCount !== 'number' || r.inventoryCount > 0;
              const alreadyClaimedOneTime =
                Boolean(r.oneTimePerCustomer) &&
                claims.some((c) => c.rewardId === r.id && c.status !== 'rejected');
              const canClaim = hasPoints && hasPartner && inStock && !alreadyClaimedOneTime;

              let statusLabel = 'Available';
              let statusClass = 'bg-emerald-100 text-emerald-800 border-emerald-200';
              if (alreadyClaimedOneTime) {
                statusLabel = 'Already Claimed';
                statusClass = 'bg-slate-200 text-slate-700 border-slate-300';
              } else if (!hasPartner) {
                statusLabel = 'Partner Pending';
                statusClass = 'bg-amber-100 text-amber-800 border-amber-200';
              } else if (!inStock) {
                statusLabel = 'Out of Stock';
                statusClass = 'bg-rose-100 text-rose-800 border-rose-200';
              } else if (!hasPoints) {
                statusLabel = `Need ${needed} more`;
                statusClass = 'bg-slate-100 text-slate-700 border-slate-200';
              }

              return (
                <div
                  key={r.id}
                  className="rounded-3xl border border-slate-200 bg-slate-50/60 overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/10] bg-slate-200 overflow-hidden">
                      {r.imageUrl ? (
                        <img src={r.imageUrl} alt={r.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-100 to-orange-100 text-amber-700">
                          <Gift className="w-9 h-9" />
                        </div>
                      )}
                      <span
                        className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-black border ${statusClass}`}
                      >
                        {statusLabel}
                      </span>
                    </div>

                    <div className="p-4 space-y-2 text-xs">
                      <h3 className="text-sm font-black text-slate-900 leading-snug">{r.name}</h3>
                      <p className="text-slate-600 line-clamp-2 text-[11px]">{r.description}</p>

                      <div className="flex items-center justify-between pt-1 font-bold text-[11px]">
                        <span className="text-slate-500">Required: {reqPts} pts</span>
                        <span className={hasPoints ? 'text-emerald-700' : 'text-amber-700'}>
                          Yours: {points.available} pts
                        </span>
                      </div>

                      {r.assignedProviderName && (
                        <div className="p-2 rounded-xl bg-white border border-slate-200/80 text-[11px]">
                          <div className="flex items-center gap-1 font-bold text-slate-800">
                            <Store className="w-3 h-3 text-emerald-600 shrink-0" />
                            <span className="truncate">{r.storeName || r.assignedProviderName}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="p-3.5 pt-0">
                    <button
                      type="button"
                      disabled={!canClaim}
                      onClick={() => setConfirmReward(r)}
                      className={`w-full py-2.5 rounded-2xl text-xs font-black flex items-center justify-center gap-1.5 transition-all ${
                        canClaim
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                          : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {canClaim ? (
                        <>
                          <Gift className="w-3.5 h-3.5" />
                          <span>Claim Reward</span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          <span>
                            {alreadyClaimedOneTime
                              ? 'Claimed (One-Time)'
                              : !hasPartner
                              ? 'Awaiting Partner'
                              : !inStock
                              ? 'Out of Stock'
                              : `Need ${needed} more pts`}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* MY CLAIMED REWARDS & LOYALTY POINTS HISTORY */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-7 border border-slate-200/90 shadow-card space-y-4 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            <span>My Claimed Rewards &amp; Points History</span>
          </h3>
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl w-full sm:w-fit">
            <button
              type="button"
              onClick={() => setHistoryTab('coupons')}
              className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all ${
                historyTab === 'coupons' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              My Coupon Codes ({claims.length})
            </button>
            <button
              type="button"
              onClick={() => setHistoryTab('points')}
              className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all ${
                historyTab === 'points' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Points Ledger ({points.transactions.length})
            </button>
          </div>
        </div>

        {historyTab === 'coupons' && (
          claims.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500 rounded-2xl border border-dashed border-slate-200">
              You haven&apos;t claimed any rewards yet. Earn points by completing services and claim above!
            </div>
          ) : (
            <div className="space-y-3">
              {claims.map((claim) => {
                const code = claim.couponCode || claim.voucherCode || claim.redemptionCode || '';
                const expiry = claim.expiresAt || claim.validUntil;
                const status = resolveClientCouponStatus(claim.couponStatus, claim.status, expiry);
                return (
                  <div
                    key={claim.id}
                    className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-sm font-black text-slate-900">{claim.rewardName}</span>
                        {claim.pointsDeducted ? (
                          <span className="ml-2 text-[10px] font-bold text-slate-500">
                            (-{claim.pointsDeducted} pts)
                          </span>
                        ) : null}
                      </div>
                      {statusBadge(status)}
                    </div>

                    {code && (
                      <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-amber-50 border border-dashed border-amber-300">
                        <span className="font-mono text-sm font-black tracking-widest text-amber-950">
                          {code}
                        </span>
                        <div className="flex items-center gap-2">
                          {status === 'ACTIVE' && (
                            <span className="text-[10px] font-bold text-amber-900 inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatRemainingCountdown(expiry, nowMs)}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => copyCode(code)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-200 hover:bg-amber-300 text-amber-950 text-[11px] font-black"
                          >
                            <Copy className="w-3 h-3" />
                            <span>{copiedCode === code ? 'Copied' : 'Copy Coupon Code'}</span>
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                      <div className="flex items-start gap-1.5">
                        <Store className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span className="font-bold text-slate-800">
                          Redeem At: {claim.storeName || claim.assignedProviderName || 'Partner Center'}
                        </span>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                        <span className="text-slate-600">{claim.redemptionLocation || 'Authorized Branch'}</span>
                      </div>
                      <div className="text-slate-500">
                        Generated: {formatCouponDate(claim.generatedAt || claim.requestedAt)}
                      </div>
                      <div className={status === 'EXPIRED' ? 'text-rose-700 font-bold' : 'text-slate-500'}>
                        {status === 'REDEEMED' && claim.redeemedAt
                          ? `Redeemed: ${formatCouponDate(claim.redeemedAt)}`
                          : `Expires: ${formatCouponDate(expiry)}`}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        )}

        {historyTab === 'points' && (
          points.transactions.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500 rounded-2xl border border-dashed border-slate-200">
              No loyalty point activity yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 overflow-hidden text-xs">
              {points.transactions.map((tx) => (
                <div key={tx.id} className="p-3.5 flex items-center justify-between gap-3 bg-white">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <History className={`w-4 h-4 shrink-0 ${tx.type === 'earned' ? 'text-emerald-600' : 'text-amber-600'}`} />
                    <div className="min-w-0">
                      <span className="font-bold text-slate-800 block truncate">{tx.reason}</span>
                      <span className="text-[10px] text-slate-500">{formatCouponDate(tx.createdAt)}</span>
                    </div>
                  </div>
                  <span
                    className={`font-black text-sm tabular-nums shrink-0 ${
                      tx.type === 'earned' ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {tx.type === 'earned' ? `+${tx.points}` : `-${tx.points}`} pts
                  </span>
                </div>
              ))}
            </div>
          )
        )}
      </div>

      {/* CONFIRMATION POPUP BEFORE CLAIMING */}
      {confirmReward && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-black text-slate-900">Confirm Reward Claim</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Review details before deducting loyalty points and generating your coupon.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setConfirmReward(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500 font-semibold">Reward</span>
                <span className="font-black text-slate-900">{confirmReward.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-semibold">Points to Deduct</span>
                <span className="font-black text-rose-700">-{confirmReward.requiredPoints || 10} pts</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-semibold">Remaining Balance</span>
                <span className="font-black text-emerald-700">
                  {Math.max(0, points.available - (confirmReward.requiredPoints || 10))} pts
                </span>
              </div>
              <div className="flex justify-between gap-2 pt-2 border-t border-slate-200">
                <span className="text-slate-500 font-semibold">Redeem At</span>
                <span className="font-bold text-slate-900 text-right">
                  {confirmReward.storeName || confirmReward.assignedProviderName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-semibold">Coupon Validity</span>
                <span className="font-bold text-slate-900">{confirmReward.validityDays || 7} Days</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmReward(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={claiming}
                onClick={() => void handleConfirmClaim()}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-black inline-flex items-center justify-center gap-1.5"
              >
                {claiming && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Confirm &amp; Claim</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GENERATED COUPON MODAL */}
      {issuedModalClaim && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-emerald-200 space-y-4 relative">
            <button
              type="button"
              onClick={() => setIssuedModalClaim(null)}
              aria-label="Close coupon modal"
              className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-2">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-black text-slate-900">
                Congratulations! Your reward has been claimed.
              </h3>
              <p className="text-xs font-bold text-primary">{issuedModalClaim.rewardName}</p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50 border-2 border-dashed border-amber-300 text-center space-y-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 block">
                Coupon Code
              </span>
              <span className="font-mono text-2xl font-black tracking-widest text-amber-950 block">
                {issuedModalClaim.couponCode}
              </span>
              <button
                type="button"
                onClick={() => copyCode(issuedModalClaim.couponCode || '')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-200 hover:bg-amber-300 text-amber-950 text-xs font-black"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedCode === issuedModalClaim.couponCode ? 'Copied!' : 'Copy Coupon Code'}</span>
              </button>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Redeem At</span>
                <span className="font-black text-slate-900 text-right">
                  {issuedModalClaim.storeName || issuedModalClaim.assignedProviderName}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Location</span>
                <span className="font-semibold text-slate-700 text-right">
                  {issuedModalClaim.redemptionLocation}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Validity</span>
                <span className="font-bold text-slate-900">7 Days</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Status</span>
                {statusBadge('ACTIVE')}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIssuedModalClaim(null)}
              className="w-full py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
