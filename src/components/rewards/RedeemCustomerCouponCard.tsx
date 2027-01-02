'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  TicketCheck,
  Search,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Store,
  MapPin,
  User,
  Phone,
  Loader2,
  Check,
  XCircle,
  RefreshCw,
} from 'lucide-react';
import type { RewardCouponStatus } from '@/data/types';
import { formatCouponDate, formatRemainingCountdown } from '@/utils/couponDisplay';

interface LookedUpCoupon {
  code: string;
  claimId: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  rewardId: string;
  rewardName: string;
  rewardDescription: string;
  assignedProviderName?: string | null;
  storeName: string;
  redemptionLocation: string;
  redemptionInstructions: string;
  status: RewardCouponStatus;
  generatedAt: string;
  expiresAt: string;
  redeemedAt?: string | null;
  redeemedByName?: string | null;
}

interface SummaryCounts {
  total: number;
  active: number;
  redeemed: number;
  expired: number;
}

interface RedeemCustomerCouponCardProps {
  title?: string;
  subtitle?: string;
  allowRedeem?: boolean;
  onRedeemed?: (code: string) => void;
}

export const RedeemCustomerCouponCard: React.FC<RedeemCustomerCouponCardProps> = ({
  title = 'Customer Reward Redemption',
  subtitle = 'Verify and redeem reward coupons assigned specifically to your business.',
  allowRedeem = true,
  onRedeemed,
}) => {
  const [codeInput, setCodeInput] = useState('');
  const [loadingLookup, setLoadingLookup] = useState(false);
  const [loadingRedeem, setLoadingRedeem] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [coupon, setCoupon] = useState<LookedUpCoupon | null>(null);
  const [history, setHistory] = useState<LookedUpCoupon[]>([]);
  const [summary, setSummary] = useState<SummaryCounts>({ total: 0, active: 0, redeemed: 0, expired: 0 });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const normalizedInput = codeInput.trim().toUpperCase();

  const loadAssignedHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const res = await fetch('/api/rewards/redeem-code', { cache: 'no-store' });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        if (Array.isArray(data.items)) setHistory(data.items);
        if (data.summary) setSummary(data.summary);
      }
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    void loadAssignedHistory();
  }, [loadAssignedHistory]);

  const handleLookup = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!normalizedInput) {
      setErrorMsg('Please enter a customer reward coupon code (e.g. LOYAL-AB12CD).');
      return;
    }

    setLoadingLookup(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    setCoupon(null);

    try {
      const res = await fetch(`/api/rewards/redeem-code?code=${encodeURIComponent(normalizedInput)}`, {
        cache: 'no-store',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.coupon) {
        setErrorMsg(data?.error || `Coupon code "${normalizedInput}" could not be verified.`);
        return;
      }
      setCoupon(data.coupon);
    } catch {
      setErrorMsg('Network error while checking coupon code. Please try again.');
    } finally {
      setLoadingLookup(false);
    }
  };

  const handleRedeem = async () => {
    if (!coupon || coupon.status !== 'ACTIVE' || loadingRedeem || !allowRedeem) return;

    setLoadingRedeem(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch('/api/rewards/redeem-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: coupon.code }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.coupon) {
        setErrorMsg(data?.error || 'Could not redeem coupon code.');
        if (res.status === 409 || res.status === 410) {
          const check = await fetch(`/api/rewards/redeem-code?code=${encodeURIComponent(coupon.code)}`, {
            cache: 'no-store',
          });
          const checkData = await check.json().catch(() => ({}));
          if (check.ok && checkData?.coupon) setCoupon(checkData.coupon);
        }
        return;
      }

      setCoupon(data.coupon);
      setSuccessMsg(data.message || `Coupon ${coupon.code} redeemed successfully!`);
      void loadAssignedHistory();
      if (onRedeemed) onRedeemed(coupon.code);
    } catch {
      setErrorMsg('Network error while redeeming coupon. Please try again.');
    } finally {
      setLoadingRedeem(false);
    }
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
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-800 text-white text-[10px] font-black">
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
    <div className="bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-6 border border-slate-200/90 shadow-card space-y-4 sm:space-y-5 min-w-0">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <TicketCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">{title}</h3>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{subtitle}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void loadAssignedHistory()}
          className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 shrink-0"
          title="Refresh assigned coupons"
        >
          <RefreshCw className={`w-4 h-4 ${loadingHistory ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Assigned Reward Overview KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
        <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
          <span className="text-lg font-black text-slate-900 block tabular-nums">{summary.total}</span>
          <span className="text-[10px] font-bold uppercase text-slate-500">Assigned</span>
        </div>
        <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200">
          <span className="text-lg font-black text-emerald-800 block tabular-nums">{summary.active}</span>
          <span className="text-[10px] font-bold uppercase text-emerald-700">Active</span>
        </div>
        <div className="p-3 rounded-2xl bg-slate-900 text-white">
          <span className="text-lg font-black block tabular-nums">{summary.redeemed}</span>
          <span className="text-[10px] font-bold uppercase text-slate-300">Redeemed</span>
        </div>
        <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200">
          <span className="text-lg font-black text-rose-800 block tabular-nums">{summary.expired}</span>
          <span className="text-[10px] font-bold uppercase text-rose-700">Expired</span>
        </div>
      </div>

      {/* Option A: Enter Customer Coupon Code */}
      <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={codeInput}
            onChange={(e) => {
              setCodeInput(e.target.value.toUpperCase());
              if (errorMsg) setErrorMsg(null);
              if (successMsg) setSuccessMsg(null);
            }}
            placeholder="Enter Customer Reward Code (LOYAL-XXXXXX)"
            maxLength={24}
            className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-sm font-black tracking-wider text-slate-900 uppercase focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
          />
        </div>
        <button
          type="submit"
          disabled={loadingLookup || !normalizedInput}
          className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white text-xs font-black flex items-center justify-center gap-2 transition-colors shrink-0"
        >
          {loadingLookup ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Verifying...</span>
            </>
          ) : (
            <>
              <Search className="w-4 h-4" />
              <span>Verify Coupon</span>
            </>
          )}
        </button>
      </form>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-start gap-2">
          <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {coupon && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200">
            <div>
              <span className="font-mono text-base font-black tracking-widest text-slate-900 block">
                {coupon.code}
              </span>
              <span className="text-[11px] font-bold text-primary">{coupon.rewardName}</span>
            </div>
            {statusBadge(coupon.status)}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="flex items-center gap-2 text-slate-700">
              <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="font-bold">{coupon.customerName}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="font-semibold">{coupon.customerPhone}</span>
            </div>
            <div className="flex items-start gap-2 text-slate-700">
              <Store className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
              <span className="font-semibold">{coupon.assignedProviderName || coupon.storeName}</span>
            </div>
            <div className="flex items-start gap-2 text-slate-700">
              <MapPin className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
              <span className="font-medium">{coupon.redemptionLocation}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-200/80 text-[11px]">
            <div>
              <span className="text-slate-400 font-bold uppercase text-[10px] block">Generated Date</span>
              <span className="font-semibold text-slate-700">{formatCouponDate(coupon.generatedAt)}</span>
            </div>
            <div>
              <span className="text-slate-400 font-bold uppercase text-[10px] block">
                {coupon.status === 'REDEEMED' ? 'Redeemed Date' : 'Expiration Date'}
              </span>
              <span className={`font-semibold ${coupon.status === 'EXPIRED' ? 'text-rose-700' : 'text-slate-700'}`}>
                {coupon.status === 'REDEEMED' && coupon.redeemedAt
                  ? `${formatCouponDate(coupon.redeemedAt)}${coupon.redeemedByName ? ` (${coupon.redeemedByName})` : ''}`
                  : formatCouponDate(coupon.expiresAt)}
              </span>
            </div>
          </div>

          {coupon.status === 'ACTIVE' && allowRedeem && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full w-fit">
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                <span>{formatRemainingCountdown(coupon.expiresAt)}</span>
              </span>

              <button
                type="button"
                disabled={loadingRedeem}
                onClick={() => void handleRedeem()}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-black flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                {loadingRedeem ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Confirming...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirm Reward Redemption</span>
                  </>
                )}
              </button>
            </div>
          )}

          {coupon.status === 'REDEEMED' && (
            <p className="text-[11px] font-bold text-slate-600 pt-1">
              This coupon has already been redeemed once and cannot be used again.
            </p>
          )}

          {coupon.status === 'EXPIRED' && (
            <p className="text-[11px] font-bold text-rose-700 pt-1">
              This coupon passed its validity window and can no longer be redeemed.
            </p>
          )}
        </div>
      )}

      {/* Assigned Coupon History Table */}
      <div className="space-y-2.5 pt-2 border-t border-slate-100">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-600">
          Assigned Coupon History ({history.length})
        </h4>
        {history.length === 0 ? (
          <div className="py-6 text-center rounded-2xl border border-dashed border-slate-200 text-xs text-slate-500">
            No reward coupons are currently assigned to your account.
          </div>
        ) : (
          <>
            {/* Mobile Stacked Cards (Zero Horizontal Scroll) */}
            <div className="md:hidden space-y-2.5">
              {history.map((item) => (
                <div
                  key={item.code}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3 space-y-1.5 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-slate-900 break-words min-w-0">{item.customerName}</span>
                    <div className="shrink-0">{statusBadge(item.status)}</div>
                  </div>
                  <p className="text-slate-700 font-semibold break-words">{item.rewardName}</p>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-200/70">
                    <span className="font-mono font-black text-amber-900 text-[11px]">{item.code}</span>
                    <span className="text-[11px] text-slate-500">
                      {formatCouponDate(item.redeemedAt || item.generatedAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-left text-xs min-w-[540px]">
                <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-black tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">Customer</th>
                    <th className="py-2.5 px-3">Reward</th>
                    <th className="py-2.5 px-3">Coupon Code</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.map((item) => (
                    <tr key={item.code} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3 font-bold text-slate-900">{item.customerName}</td>
                      <td className="py-2.5 px-3 text-slate-700">{item.rewardName}</td>
                      <td className="py-2.5 px-3 font-mono font-black text-amber-900">{item.code}</td>
                      <td className="py-2.5 px-3">{statusBadge(item.status)}</td>
                      <td className="py-2.5 px-3 text-slate-500">
                        {formatCouponDate(item.redeemedAt || item.generatedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
