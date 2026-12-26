'use client';

import React, { useEffect, useState } from 'react';
import {
  Crown,
  RefreshCw,
  Search,
  CheckCircle2,
  Ban,
  XCircle,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { AppCard, AppCardChip } from '@/components/common/AppCard';
import { CustomSelect } from '@/components/common/CustomSelect';
import type { AdminMembershipView, MembershipStatus } from '@/lib/db/memberships';

interface AdminMembershipsPanelProps {
  mode: 'super_admin' | 'village_admin';
}

const BADGE_MAP: Record<MembershipStatus, string> = {
  not_purchased: 'bg-amber-50 text-amber-800 border-amber-200',
  pending_payment: 'bg-sky-50 text-sky-800 border-sky-200',
  payment_failed: 'bg-rose-50 text-rose-800 border-rose-200',
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  expired: 'bg-rose-50 text-rose-700 border-rose-200',
  exhausted: 'bg-orange-50 text-orange-800 border-orange-200',
  cancelled: 'bg-slate-100 text-slate-700 border-slate-200',
  suspended: 'bg-rose-100 text-rose-900 border-rose-300',
  inactive: 'bg-slate-100 text-slate-600 border-slate-200',
};

export const AdminMembershipsPanel: React.FC<AdminMembershipsPanelProps> = ({ mode }) => {
  const isSuper = mode === 'super_admin';
  const [items, setItems] = useState<AdminMembershipView[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyOwnerId, setBusyOwnerId] = useState<string | null>(null);
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadMemberships = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (roleFilter !== 'all') params.set('role', roleFilter);
      if (statusFilter !== 'all') params.set('status', statusFilter);
      const res = await fetch(`/api/admin/memberships?${params.toString()}`, { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && Array.isArray(data.items)) {
        setItems(data.items);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadMemberships();
  }, [roleFilter, statusFilter]);

  const handleAction = async (
    item: AdminMembershipView,
    action: 'activate' | 'suspend' | 'cancel'
  ) => {
    setBusyOwnerId(item.ownerId);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/memberships', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ownerId: item.ownerId,
          ownerRole: item.ownerRole,
          action,
          planId: item.membership?.planId || 'plan_basic_10',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Failed to update membership status.' });
        return;
      }
      setFeedback({
        type: 'success',
        text: `Updated ${item.ownerName} membership to ${data.membership?.status || action}.`,
      });
      await loadMemberships();
    } catch {
      setFeedback({ type: 'error', text: 'Network error while updating membership.' });
    } finally {
      setBusyOwnerId(null);
    }
  };

  const filtered = items.filter((item) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      item.ownerName.toLowerCase().includes(q) ||
      item.ownerId.toLowerCase().includes(q) ||
      item.phone.includes(q) ||
      item.ownerRole.toLowerCase().includes(q)
    );
  });

  return (
    <AppCard>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-amber-200/60">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-100 border border-amber-300/80 flex items-center justify-center shrink-0">
              <Crown className="w-5 h-5 text-amber-700" />
            </div>
            <div>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black uppercase tracking-wider border border-amber-200">
                {isSuper ? 'Global Membership Control' : 'Local Hub Memberships'}
              </span>
              <h3 className="text-lg font-black text-slate-900 mt-0.5">
                Partner Memberships & Visibility Control
              </h3>
              <p className="text-xs text-slate-500">
                Only accounts with Active membership status & remaining leads appear to Customers and Guests.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search partner..."
                className="pl-8 pr-3 py-1.5 rounded-full bg-white border border-amber-200 text-xs font-medium outline-none focus:border-primary"
              />
            </div>

            <CustomSelect
              compact
              ariaLabel="Filter by partner role"
              value={roleFilter}
              onChange={setRoleFilter}
              className="min-w-[155px]"
              options={[
                { value: 'all', label: 'All Partner Roles' },
                { value: 'provider', label: 'Providers' },
                { value: 'business', label: 'Local Businesses' },
                { value: 'property_owner', label: 'Property Owners' },
              ]}
            />

            <CustomSelect
              compact
              ariaLabel="Filter by membership status"
              value={statusFilter}
              onChange={setStatusFilter}
              className="min-w-[165px]"
              options={[
                { value: 'all', label: 'All Statuses' },
                { value: 'active', label: 'Active' },
                { value: 'not_purchased', label: 'Inactive Membership' },
                { value: 'pending_payment', label: 'Pending Payment' },
                { value: 'payment_failed', label: 'Payment Failed' },
                { value: 'exhausted', label: 'Leads Exhausted' },
                { value: 'suspended', label: 'Suspended' },
                { value: 'cancelled', label: 'Cancelled' },
              ]}
            />

            <button
              type="button"
              onClick={loadMemberships}
              className="p-2 rounded-full bg-white border border-amber-200 text-slate-600 hover:text-primary"
              title="Refresh memberships"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map((item) => {
            const badgeCls = BADGE_MAP[item.effectiveStatus] || BADGE_MAP.not_purchased;
            const isBusy = busyOwnerId === item.ownerId;
            return (
              <div
                key={item.ownerId}
                className="p-4 rounded-2xl border border-amber-200/75 bg-white space-y-3 shadow-2xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-black text-slate-900 truncate">{item.ownerName}</p>
                      <AppCardChip className="py-0.5 px-2.5 text-[10px] uppercase">
                        {item.ownerRole.replace('_', ' ')}
                      </AppCardChip>
                    </div>
                    <p className="text-[11px] text-slate-500 font-semibold mt-0.5">
                      {item.ownerId} {item.villageName ? `• ${item.villageName}` : ''}
                    </p>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-black uppercase shrink-0 ${badgeCls}`}>
                    {item.effectiveStatus === 'not_purchased'
                      ? 'Inactive Membership'
                      : item.effectiveStatus.replace('_', ' ')}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 bg-slate-50 rounded-xl px-3 py-2 border border-slate-200/80">
                  <span>
                    Plan: <strong className="text-slate-900">{item.membership?.planName || 'None'}</strong>
                  </span>
                  <span>
                    Leads:{' '}
                    <strong className="text-slate-900">
                      {item.membership ? `${item.membership.remainingLeads}/${item.membership.totalLeads} left` : '0/0'}
                    </strong>
                  </span>
                  <span>
                    Payment: <strong className="uppercase">{item.lastPaymentStatus}</strong>
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {item.effectiveStatus !== 'active' && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleAction(item, 'activate')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black disabled:opacity-50"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Activate</span>
                    </button>
                  )}
                  {item.effectiveStatus === 'active' && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleAction(item, 'suspend')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-black disabled:opacity-50"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      <span>Suspend</span>
                    </button>
                  )}
                  {isSuper && item.membership && item.effectiveStatus !== 'cancelled' && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleAction(item, 'cancel')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold disabled:opacity-50"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Cancel</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {!loading && filtered.length === 0 && (
            <div className="col-span-full py-10 text-center text-xs font-semibold text-slate-400">
              No matching partner memberships found.
            </div>
          )}
        </div>
      </div>
    </AppCard>
  );
};
