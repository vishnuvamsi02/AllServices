'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Crown,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  EyeOff,
  ShieldAlert,
} from 'lucide-react';
import { AppCard } from '@/components/common/AppCard';
import { useAuth } from '@/context/AuthContext';
import type { MembershipStatus, UserMembership } from '@/lib/db/memberships';

interface MembershipActivationBannerProps {
  role: 'provider' | 'business' | 'property_owner';
  onActivateClick?: () => void;
}

const STATUS_LABELS: Record<MembershipStatus, { label: string; cls: string }> = {
  not_purchased: { label: 'Inactive Membership', cls: 'bg-amber-100 text-amber-900 border-amber-300' },
  pending_payment: { label: 'Pending Payment', cls: 'bg-sky-100 text-sky-900 border-sky-300' },
  payment_failed: { label: 'Payment Failed', cls: 'bg-rose-100 text-rose-800 border-rose-300' },
  active: { label: 'Active', cls: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
  expired: { label: 'Expired', cls: 'bg-rose-100 text-rose-800 border-rose-300' },
  exhausted: { label: 'Leads Exhausted', cls: 'bg-orange-100 text-orange-900 border-orange-300' },
  cancelled: { label: 'Cancelled', cls: 'bg-slate-200 text-slate-800 border-slate-300' },
  suspended: { label: 'Suspended', cls: 'bg-rose-100 text-rose-900 border-rose-300' },
  inactive: { label: 'Inactive', cls: 'bg-slate-200 text-slate-700 border-slate-300' },
};

export const MembershipActivationBanner: React.FC<MembershipActivationBannerProps> = ({
  role,
  onActivateClick,
}) => {
  const { currentUser } = useAuth();
  const [membership, setMembership] = useState<UserMembership | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    fetch('/api/memberships', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d) setMembership(d.membership || null);
      })
      .catch(() => {
        if (active) setMembership(null);
      });
    return () => {
      active = false;
    };
  }, [role, currentUser?.id]);

  if (membership === undefined) return null;
  const isEligible = membership?.status === 'active' && membership.remainingLeads > 0;
  if (isEligible) return null;

  const statusKey: MembershipStatus = membership?.status || 'not_purchased';
  const statusBadge = STATUS_LABELS[statusKey] || STATUS_LABELS.not_purchased;

  const roleHeadline =
    role === 'provider'
      ? 'Get your services discovered by customers.'
      : role === 'property_owner'
      ? 'Showcase your properties to potential customers and guests.'
      : 'Make your business visible to potential customers.';

  return (
    <AppCard className="mb-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0F172A] text-amber-300 text-[10px] font-black uppercase tracking-wider">
              <EyeOff className="w-3.5 h-3.5 text-rose-400" />
              Profile Hidden from Public Discovery
            </span>
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] font-black uppercase ${statusBadge.cls}`}>
              {statusKey === 'suspended' || statusKey === 'payment_failed' ? (
                <ShieldAlert className="w-3 h-3" />
              ) : (
                <AlertTriangle className="w-3 h-3" />
              )}
              Status: {statusBadge.label}
            </span>
          </div>

          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
              <Crown className="w-5 h-5 text-amber-500 shrink-0" />
              <span>Get Your Business Discovered by More Customers!</span>
            </h2>
            <p className="text-xs sm:text-sm font-bold text-slate-700 mt-1">
              {roleHeadline}{' '}
              <span className="font-medium text-slate-600">
                Your account is registered, but your profile is not currently visible to customers and guests.
              </span>
            </p>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-700 font-semibold">
            {[
              'Make your profile visible to customers and guests.',
              'Appear in relevant searches and category listings.',
              'Receive customer enquiries and potential business opportunities.',
              'Showcase your services, business, or properties.',
              'Increase your visibility and reach more potential customers.',
            ].map((item, idx) => (
              <li key={idx} className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
          <Link
            href="/settings/subscription-model"
            className="px-5 py-2.5 rounded-full bg-white hover:bg-amber-50 border-2 border-amber-300 text-slate-900 text-xs font-black text-center transition-all flex items-center justify-center gap-1.5 shadow-xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Explore Membership Plans</span>
          </Link>
          {onActivateClick ? (
            <button
              type="button"
              onClick={onActivateClick}
              className="btn-shimmer btn-cta-glow px-5 py-3 rounded-full bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-black flex items-center justify-center gap-2 shadow-md transition-all"
            >
              <span>Activate Membership</span>
              <ArrowRight className="w-4 h-4 text-amber-300" />
            </button>
          ) : (
            <Link
              href="/settings/subscription-model"
              className="btn-shimmer btn-cta-glow px-5 py-3 rounded-full bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-black flex items-center justify-center gap-2 shadow-md transition-all"
            >
              <span>Activate Membership</span>
              <ArrowRight className="w-4 h-4 text-amber-300" />
            </Link>
          )}
        </div>
      </div>
    </AppCard>
  );
};
