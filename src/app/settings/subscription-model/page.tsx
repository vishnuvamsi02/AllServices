'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { AppCard, AppCardChip } from '@/components/common/AppCard';
import {
  ArrowLeft,
  Crown,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Phone,
  Gift,
  LayoutGrid,
  Car,
  Headphones,
  Star,
  IndianRupee,
  Zap,
  AlertTriangle,
  Users,
} from 'lucide-react';
import type { MembershipPlan, UserMembership } from '@/lib/db/memberships';

export default function SubscriptionModelPage() {
  const router = useRouter();
  const { isTelugu } = useLanguage();
  const { role, isLoggedIn } = useAuth();

  const isCustomer = role === 'customer';
  const isPartner = role === 'provider' || role === 'business' || role === 'property_owner';
  const isAdmin = role === 'village_admin' || role === 'super_admin';

  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [membership, setMembership] = useState<UserMembership | null>(null);
  const [loading, setLoading] = useState(!isCustomer);
  const [busyPlanId, setBusyPlanId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (isCustomer) {
      setLoading(false);
      return;
    }
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/memberships', { cache: 'no-store' });
        const data = await res.json();
        if (active && res.ok) {
          // Strict guarantee: NEVER display any Free / ₹0 plan to non-customer roles
          const paidOnly = (Array.isArray(data.plans) ? data.plans : []).filter(
            (p: MembershipPlan) => Number(p.priceInr) > 0
          );
          setPlans(paidOnly);
          setMembership(data.membership || null);
        }
      } catch {
        // graceful
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [isCustomer, role]);

  const handleActivate = async (planId: string) => {
    if (!isPartner) return;
    setBusyPlanId(planId);
    setFeedback(null);
    try {
      const res = await fetch('/api/memberships', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Unable to activate plan.' });
        return;
      }
      setMembership(data.membership);
      setFeedback({
        type: 'success',
        text: `${data.membership.planName} activated! ${data.membership.totalLeads} verified leads unlocked.`,
      });
      if (typeof data.totalPlatformEarnings === 'number') {
        window.dispatchEvent(
          new CustomEvent('a2z:platform-earnings-updated', {
            detail: { totalPlatformEarnings: data.totalPlatformEarnings },
          })
        );
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error while activating membership.' });
    } finally {
      setBusyPlanId(null);
    }
  };

  const customerProFeatures = [
    {
      icon: LayoutGrid,
      color: 'from-blue-500 to-indigo-600',
      title: isTelugu ? '24+ సేవా విభాగాలు' : 'All 24+ Service Categories',
      desc: isTelugu ? 'ఇంటి రిపేర్లు, ఆటో కేర్, ఈవెంట్లు & మరిన్ని' : 'Home repairs, auto care, events, builders & more',
    },
    {
      icon: Phone,
      color: 'from-emerald-500 to-teal-600',
      title: isTelugu ? 'డైరెక్ట్ కాల్ & వాట్సాప్' : 'Direct Call & WhatsApp Access',
      desc: isTelugu ? 'ఎలాంటి మధ్యవర్తి కమీషన్ లేకుండా' : 'Connect directly with verified pros at 0% fee',
    },
    {
      icon: Gift,
      color: 'from-amber-400 to-orange-500',
      title: isTelugu ? 'నెలవారీ ఉచిత రివార్డులు' : 'Monthly 10-Service Rewards',
      desc: isTelugu ? 'ప్రతి నెల 10 ధృవీకరించిన సేవలకు బహుమతి' : 'Earn a free reward every month with verified jobs',
    },
    {
      icon: Star,
      color: 'from-rose-500 to-pink-600',
      title: isTelugu ? 'ధృవీకరించిన సమీక్షలు' : 'Verified Reviews & Ratings',
      desc: isTelugu ? 'నిజమైన కస్టమర్ అనుభవాల ఆధారంగా ఎంపిక' : 'Transparent quality scores from real bookings',
    },
    {
      icon: Car,
      color: 'from-cyan-500 to-sky-600',
      title: isTelugu ? 'సేవ్ చేసిన వాహనాలు & చిరునామాలు' : 'Saved Vehicles & Properties',
      desc: isTelugu ? 'సులభమైన బుకింగ్ & షార్ట్‌లిస్ట్ ఫీచర్లు' : 'Fast repeat bookings and 0% fee property saves',
    },
    {
      icon: Headphones,
      color: 'from-purple-500 to-violet-600',
      title: isTelugu ? 'ప్రాధాన్యత కస్టమర్ సహాయం' : 'Priority Support & Tracking',
      desc: isTelugu ? 'లైవ్ బుకింగ్ స్థితి మరియు టికెట్ సపోర్ట్' : 'Real-time booking status updates and issue resolution',
    },
  ];

  return (
    <div className="min-h-screen bg-surface-bg pb-16">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 py-3.5 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => router.back()}
            className="p-2 -ml-1 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors"
            title="Go Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
            {isCustomer
              ? isTelugu
                ? 'నా మెంబర్‌షిప్ (Pro)'
                : 'My Membership'
              : isTelugu
              ? 'మెంబర్‌షిప్ & లీడ్ ప్లాన్లు'
              : 'Membership & Lead Plans'}
          </h1>
        </div>
        {isCustomer && (
          <span className="px-3 py-1 rounded-full bg-[#0F172A] text-amber-300 text-[10px] font-black uppercase tracking-wider">
            PRO • INCLUDED
          </span>
        )}
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        {/* CUSTOMER PRO MEMBERSHIP (FREE FULL ACCESS — ZERO PAYMENTS) */}
        {isCustomer ? (
          <div className="space-y-6">
            <AppCard>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-amber-200/60">
                <div className="flex items-start gap-3.5">
                  <div className="w-14 h-14 rounded-2xl bg-amber-100/90 border border-amber-300/80 flex items-center justify-center shrink-0 shadow-xs">
                    <Crown className="w-7 h-7 text-amber-600" />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black uppercase tracking-wider border border-amber-300/70">
                        {isTelugu ? 'కస్టమర్ ప్రో యాక్సెస్' : 'Customer Pro Status'}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-black border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" />
                        {isTelugu ? 'పూర్తి ఉచితం' : 'Active • No Cost'}
                      </span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                      {isTelugu ? 'మీరు A2Z Pro కస్టమర్!' : 'You are an A2Z Pro User'}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-xl">
                      {isTelugu
                        ? 'కస్టమర్లందరికీ అన్ని సేవలు, డైరెక్ట్ కాల్, రివార్డులు మరియు ప్రాపర్టీ ఫీచర్లు ఎల్లప్పుడూ పూర్తిగా ఉచితం.'
                        : 'As a valued A to Z Services customer, every customer-side feature is automatically unlocked for free with zero charges or renewals required.'}
                    </p>
                  </div>
                </div>

                <div className="px-4 py-2.5 rounded-2xl bg-[#0F172A] text-center shrink-0 self-start shadow-md">
                  <span className="text-lg font-black text-amber-300 block leading-none">PRO</span>
                  <span className="text-[10px] font-bold text-white/80 uppercase tracking-wider block mt-0.5">
                    Full Access
                  </span>
                </div>
              </div>

              {/* Included Features Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 py-5">
                {customerProFeatures.map((feat, i) => {
                  const Icon = feat.icon;
                  return (
                    <div
                      key={i}
                      className="rounded-2xl bg-white border border-amber-200/70 p-4 flex items-start gap-3 shadow-2xs hover:shadow-sm transition-all"
                    >
                      <div
                        className={`w-10 h-10 rounded-xl bg-gradient-to-br ${feat.color} text-white flex items-center justify-center shrink-0 shadow-xs`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-xs font-black text-slate-900 truncate">{feat.title}</h3>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{feat.desc}</p>
                        <span className="inline-flex items-center gap-1 mt-1.5 text-[10px] font-black text-emerald-700">
                          <CheckCircle2 className="w-3 h-3" />
                          Included
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-4 border-t border-amber-200/60">
                <AppCardChip>
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>No Payment Required</span>
                </AppCardChip>
                <AppCardChip>
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  <span>All Features Unlocked</span>
                </AppCardChip>
                <AppCardChip>
                  <Sparkles className="w-3.5 h-3.5 text-primary" />
                  <span>Lifetime Free Access</span>
                </AppCardChip>
              </div>
            </AppCard>
          </div>
        ) : (
          /* NON-CUSTOMER ROLES: PAID PLANS ONLY (NO FREE ₹0 PLAN) */
          <div className="space-y-6">
            <AppCard>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-100 border border-amber-300/80 flex items-center justify-center shrink-0">
                    <Crown className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black uppercase tracking-wider border border-amber-300/70">
                      {isAdmin ? 'Admin Plan Overview' : 'Partner Membership Plans'}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                      {isTelugu ? 'పెయిడ్ మెంబర్‌షిప్ & లీడ్ ప్యాక్‌లు' : 'Paid Membership & Lead Packs'}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                      Providers, businesses & property owners purchase lead packs with no expiry date — renew only when your lead limit ends.
                    </p>
                  </div>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0F172A] text-amber-300 text-xs font-black shrink-0 self-start">
                  <Users className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Paid Plans Only</span>
                </div>
              </div>
            </AppCard>

            {feedback && (
              <div
                className={`px-4 py-3 rounded-2xl border text-xs font-bold flex items-center gap-2 ${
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

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-72 rounded-3xl bg-white border border-amber-200/70 animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {plans.map((plan) => {
                  const isCurrent = membership?.planId === plan.id && membership?.status === 'active';
                  const isBusy = busyPlanId === plan.id;
                  return (
                    <AppCard key={plan.id} className="flex flex-col justify-between h-full">
                      <div className="space-y-4">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 bg-amber-100 border border-amber-200 px-2.5 py-0.5 rounded-full">
                              No Expiry • Valid Until Leads End
                            </span>
                            <h3 className="text-lg font-black text-slate-900 mt-2">{plan.name}</h3>
                          </div>
                          <div className="px-3 py-1.5 rounded-2xl bg-[#0F172A] text-amber-300 text-right shrink-0">
                            <span className="text-xs font-black block leading-none">{plan.leadLimit}</span>
                            <span className="text-[9px] font-bold text-white/75 uppercase">Leads</span>
                          </div>
                        </div>

                        <div className="flex items-baseline gap-1">
                          <IndianRupee className="w-5 h-5 text-emerald-700" />
                          <span className="text-3xl font-black text-slate-900 tabular-nums">
                            {plan.priceInr.toLocaleString('en-IN')}
                          </span>
                          <span className="text-xs font-bold text-slate-500">/ lead pack</span>
                        </div>

                        <p className="text-xs text-slate-600 leading-relaxed">{plan.description}</p>

                        <ul className="space-y-2 pt-2 border-t border-amber-200/50">
                          {plan.features.map((feat, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-xs font-semibold text-slate-700">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-5 mt-auto">
                        {isPartner ? (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleActivate(plan.id)}
                            className={`btn-shimmer btn-cta-glow group w-full py-3 rounded-full text-white text-xs sm:text-sm font-black shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.96] disabled:opacity-60 ${
                              isCurrent
                                ? 'bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800'
                                : 'bg-gradient-to-r from-[#0F172A] to-[#1E293B] hover:from-slate-800 hover:to-indigo-950'
                            }`}
                          >
                            {isBusy
                              ? 'Activating...'
                              : isCurrent
                              ? `Renew ${plan.name} →`
                              : `Activate ${plan.name} →`}
                          </button>
                        ) : !isLoggedIn ? (
                          <Link
                            href="/auth/register?role=provider"
                            className="w-full py-3 rounded-full bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs sm:text-sm font-black shadow-md flex items-center justify-center"
                          >
                            Register as Partner →
                          </Link>
                        ) : (
                          <div className="w-full py-2.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-black text-center">
                            Active Plan Tier
                          </div>
                        )}
                      </div>
                    </AppCard>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
