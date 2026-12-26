'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Crown,
  IndianRupee,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  TrendingUp,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Zap,
  Award,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { AppCard, AppCardChip } from '@/components/common/AppCard';
import { RazorpayCheckoutModal } from '@/components/payments/RazorpayCheckoutModal';
import { TransactionHistoryPanel } from '@/components/payments/TransactionHistoryPanel';
import type { MembershipPlan, UserMembership } from '@/lib/db/memberships';

interface MembershipLeadsPanelProps {
  role: 'provider' | 'business' | 'property_owner';
  onStatusMessage?: (type: 'success' | 'error', message: string) => void;
}

export const MembershipLeadsPanel: React.FC<MembershipLeadsPanelProps> = ({
  role,
  onStatusMessage,
}) => {
  const router = useRouter();
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [membership, setMembership] = useState<UserMembership | null>(null);
  const [platformEarnings, setPlatformEarnings] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [purchasingPlanId, setPurchasingPlanId] = useState<string | null>(null);
  const [checkoutPlan, setCheckoutPlan] = useState<MembershipPlan | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/memberships', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok) {
        const paidPlans = (Array.isArray(data.plans) ? data.plans : []).filter(
          (p: MembershipPlan) => Number(p.priceInr) > 0
        );
        setPlans(paidPlans);
        setMembership(data.membership || null);
        if (typeof data.totalPlatformEarnings === 'number') {
          setPlatformEarnings(data.totalPlatformEarnings);
        }
      }
    } catch {
      // ignore transient error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handlePurchase = (planId: string) => {
    const plan = plans.find((p) => p.id === planId);
    if (plan) {
      setFeedback(null);
      router.push(`/checkout?type=membership&id=${encodeURIComponent(plan.id)}`);
    }
  };

  const progressPct = membership
    ? Math.min(100, Math.round((membership.leadsUsed / Math.max(1, membership.totalLeads)) * 100))
    : 0;
  const isEligible = membership?.status === 'active' && membership.remainingLeads > 0;

  return (
    <div className="space-y-6">
      {/* Top Signature Cards Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Active Membership & Animated Lead Tracker Card (mirrors reference loyalty card!) */}
        <AppCard className="lg:col-span-7">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-14 h-14 rounded-2xl bg-amber-100/90 border border-amber-300/80 flex items-center justify-center shrink-0 shadow-xs transition-transform duration-300 hover:scale-105">
                <Crown className="w-7 h-7 text-amber-600" />
              </div>
              <div className="min-w-0 space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black uppercase tracking-wider border border-amber-300/70">
                    {membership ? membership.planName : 'Membership Required'}
                  </span>
                  {membership && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-black">
                      <Zap className="w-3 h-3" />
                      No Expiry • Lead-Based
                    </span>
                  )}
                </div>

                {membership ? (
                  <p className="text-lg sm:text-xl font-black tracking-tight leading-snug">
                    <span className="text-emerald-700">{membership.leadsUsed} Received</span>
                    <span className="text-slate-300 mx-1.5">•</span>
                    <span className="text-amber-700">{membership.remainingLeads} Remaining</span>
                  </p>
                ) : (
                  <p className="text-lg font-black text-slate-900">Activate a Paid Plan</p>
                )}

                <p className="text-xs text-slate-600 leading-snug">
                  {isEligible
                    ? `Active for ${
                        role === 'provider'
                          ? 'Service Provider'
                          : role === 'property_owner'
                          ? 'Property Owner'
                          : 'Local Business'
                      } discovery. No time expiry — renew only when your lead limit ends.`
                    : 'Lead limit reached or no active pack. Renew a membership pack to resume customer leads.'}
                </p>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1.5 shrink-0">
              <div className="px-3.5 py-2 rounded-2xl bg-[#0F172A] text-center shadow-md">
                <span className="text-sm font-black text-amber-300 block leading-none tabular-nums">
                  {progressPct}%
                </span>
                <span className="text-[10px] font-bold text-white/80 block mt-0.5 tabular-nums">
                  {membership ? `${membership.leadsUsed}/${membership.totalLeads}` : '0/0'}
                </span>
              </div>
              <button
                type="button"
                onClick={loadData}
                className="p-1.5 rounded-full bg-white border border-amber-200/80 text-slate-500 hover:text-primary hover:border-primary/40 transition-colors"
                title="Refresh lead stats"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Upgraded Visual Leads Count Strip */}
          {membership && (
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3 mt-4">
              <div className="group rounded-2xl bg-white border border-slate-200/90 p-3 text-center shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:border-blue-300">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-blue-50 text-blue-600 mb-1 transition-transform duration-300 group-hover:scale-110">
                  <Sparkles className="w-3.5 h-3.5" />
                </span>
                <span className="text-xl sm:text-2xl font-black text-slate-900 tabular-nums block leading-none">
                  {membership.totalLeads}
                </span>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block mt-1">
                  Total Leads
                </span>
              </div>

              <div className="group rounded-2xl bg-emerald-50/70 border border-emerald-200/90 p-3 text-center shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:border-emerald-400">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-emerald-100 text-emerald-700 mb-1 transition-transform duration-300 group-hover:scale-110">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </span>
                <span className="text-xl sm:text-2xl font-black text-emerald-700 tabular-nums block leading-none">
                  {membership.leadsUsed}
                </span>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 block mt-1">
                  Received
                </span>
              </div>

              <div className="group rounded-2xl bg-amber-50/80 border border-amber-200/90 p-3 text-center shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:border-amber-400">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-amber-100 text-amber-700 mb-1 transition-transform duration-300 group-hover:scale-110">
                  <Zap className="w-3.5 h-3.5" />
                </span>
                <span className="text-xl sm:text-2xl font-black text-amber-700 tabular-nums block leading-none">
                  {membership.remainingLeads}
                </span>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800 block mt-1">
                  Remaining
                </span>
              </div>
            </div>
          )}

          {/* Signature Amber-to-Emerald Animated Progress Bar */}
          <div className="my-4 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
              <span>Lead Quota Progress</span>
              <span className="text-slate-800 font-black tabular-nums">{progressPct}% used</span>
            </div>
            <div className="relative w-full h-3.5 rounded-full bg-slate-100 border border-slate-200/80 overflow-hidden shadow-inner">
              <div
                className={`h-full rounded-full transition-all duration-700 ease-out relative overflow-hidden ${
                  progressPct >= 90
                    ? 'bg-gradient-to-r from-orange-500 to-rose-500'
                    : 'bg-gradient-to-r from-amber-400 via-orange-400 to-emerald-500'
                }`}
                style={{ width: `${Math.max(membership ? 4 : 0, progressPct)}%` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/35 to-transparent animate-pulse" />
              </div>
            </div>
          </div>

          {/* Full-width Dark Navy CTA with Smooth Shimmer & Arrow Slide */}
          <a
            href="#membership-plans-grid"
            className="btn-shimmer btn-cta-glow group w-full py-3 rounded-full bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs sm:text-sm font-black shadow-md hover:shadow-xl flex items-center justify-center gap-2 transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.97]"
          >
            <span>{isEligible ? 'Upgrade / Renew Membership' : 'Activate Paid Membership'}</span>
            <ArrowRight className="w-4 h-4 text-amber-300 transition-transform duration-300 group-hover:translate-x-1" />
          </a>

          {/* Reference Bottom Pill Chips */}
          <div className="mt-4 pt-3.5 border-t border-amber-200/60 flex flex-wrap items-center justify-between gap-2">
            <AppCardChip>
              <CheckCircle2 className={`w-3.5 h-3.5 ${isEligible ? 'text-emerald-600' : 'text-rose-500'}`} />
              <span>{isEligible ? 'Visible in Discovery' : 'Hidden from Search'}</span>
            </AppCardChip>
            <AppCardChip>
              <Calendar className="w-3.5 h-3.5 text-amber-600" />
              <span>
                {membership ? 'Valid Until Leads End' : 'No Active Lead Pack'}
              </span>
            </AppCardChip>
            <AppCardChip>
              <Zap className="w-3.5 h-3.5 text-primary" />
              <span>0% Job Commission</span>
            </AppCardChip>
          </div>
        </AppCard>

        {/* Total Platform Earnings Impact Card (Aggregate Succeeded Revenue ONLY) */}
        <AppCard className="lg:col-span-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-md shrink-0">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-black uppercase tracking-wider border border-emerald-200">
                    Platform Impact
                  </span>
                  <h3 className="text-base font-black text-slate-900 mt-1">Total Platform Earnings</h3>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0F172A] text-amber-300 text-[10px] font-black">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                Verified
              </span>
            </div>

            <div className="rounded-2xl bg-white border border-amber-200/80 p-4 shadow-2xs">
              <div className="flex items-baseline gap-1 text-3xl sm:text-4xl font-black text-slate-900 tracking-tight tabular-nums">
                <IndianRupee className="w-7 h-7 text-emerald-600 shrink-0" />
                <span>{loading ? '—' : platformEarnings.toLocaleString('en-IN')}</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1.5 leading-snug">
                Combined revenue from verified Provider, Business & Property Owner memberships (excludes pending, failed, cancelled & refunded transactions).
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3.5 border-t border-amber-200/60 flex flex-wrap items-center gap-2">
            <AppCardChip>
              <Award className="w-3.5 h-3.5 text-amber-500" />
              <span>Aggregate Only</span>
            </AppCardChip>
            <AppCardChip>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Live Sync</span>
            </AppCardChip>
          </div>
        </AppCard>
      </div>

      {feedback && (
        <div
          className={`px-4 py-3 rounded-2xl border text-xs font-bold flex items-center gap-2 shadow-xs ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Paid Membership Plans Grid */}
      <div id="membership-plans-grid" className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <span>Paid Membership Plans & Lead Packs</span>
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Select a paid plan to unlock verified customer leads and stay visible across local search results.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-[10px] font-black uppercase">
            Instant Activation
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {plans.map((plan) => {
            const isCurrent = membership?.planId === plan.id && membership?.status === 'active';
            const isBusy = purchasingPlanId === plan.id;
            const isPopular = plan.code === 'growth_30';
            return (
              <AppCard key={plan.id} className="flex flex-col justify-between h-full">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center shadow-sm text-white shrink-0 ${
                          plan.code === 'pro_100'
                            ? 'bg-gradient-to-br from-purple-600 to-indigo-700'
                            : isPopular
                            ? 'bg-gradient-to-br from-amber-500 to-orange-500'
                            : 'bg-gradient-to-br from-emerald-500 to-teal-600'
                        }`}
                      >
                        <Crown className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-200">
                          {isPopular ? 'Most Popular' : 'No Expiry Date'}
                        </span>
                        <h4 className="text-base font-black text-slate-900 mt-1">{plan.name}</h4>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-end justify-between gap-2 bg-white rounded-2xl p-3 border border-amber-200/70">
                    <div className="flex items-baseline gap-0.5">
                      <IndianRupee className="w-4 h-4 text-emerald-700" />
                      <span className="text-2xl font-black text-slate-900 tabular-nums">
                        {plan.priceInr.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-[#0F172A] text-amber-300 text-[11px] font-black">
                      {plan.leadLimit} Leads
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-snug">{plan.description}</p>

                  <ul className="space-y-2 pt-2 border-t border-amber-200/50">
                    {plan.features.map((f, i) => (
                      <li key={i} className="text-xs text-slate-700 font-semibold flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-5 mt-auto">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handlePurchase(plan.id)}
                    className={`btn-shimmer btn-cta-glow group w-full py-3 px-4 rounded-full text-xs sm:text-sm font-black shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.96] flex items-center justify-center gap-1.5 disabled:opacity-60 ${
                      isCurrent
                        ? 'bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white'
                        : 'bg-gradient-to-r from-[#0F172A] to-[#1E293B] hover:from-slate-800 hover:to-indigo-950 text-white'
                    }`}
                  >
                    <span>
                      {isBusy ? 'Activating...' : isCurrent ? `Renew ${plan.name}` : `Activate ${plan.name}`}
                    </span>
                    <ArrowRight className="w-4 h-4 text-amber-300 transition-transform duration-300 group-hover:translate-x-1" />
                  </button>
                </div>
              </AppCard>
            );
          })}
        </div>
      </div>

      <TransactionHistoryPanel />

      {checkoutPlan && (
        <RazorpayCheckoutModal
          open={Boolean(checkoutPlan)}
          onClose={() => setCheckoutPlan(null)}
          orderType="membership"
          referenceId={checkoutPlan.id}
          itemTitle={checkoutPlan.name}
          itemDescription={`${checkoutPlan.leadLimit} verified customer leads • Valid until leads end`}
          amountInr={checkoutPlan.priceInr}
          onPaymentSuccess={async () => {
            await loadData();
            const msg = `${checkoutPlan.name} activated successfully!`;
            setFeedback({ type: 'success', text: msg });
            onStatusMessage?.('success', msg);
          }}
        />
      )}
    </div>
  );
};
