'use client';

import React, { useEffect, useState } from 'react';
import {
  Megaphone,
  CheckCircle2,
  XCircle,
  Download,
  RefreshCw,
  Clock,
  IndianRupee,
  Users,
  AlertTriangle,
  Eye,
  Ban,
} from 'lucide-react';
import { AppCard, AppCardChip } from '@/components/common/AppCard';
import { SmartImage } from '@/components/common/SmartImage';
import type { PaidAdvertisementRecord } from '@/lib/db/paidAds';

interface AdminPaidAdsPanelProps {
  mode: 'super_admin' | 'village_admin';
}

export const AdminPaidAdsPanel: React.FC<AdminPaidAdsPanelProps> = ({ mode }) => {
  const isSuper = mode === 'super_admin';
  const [ads, setAds] = useState<PaidAdvertisementRecord[]>([]);
  const [summary, setSummary] = useState({
    totalReceived: 0,
    totalPaid: 0,
    totalActive: 0,
    totalPendingApproval: 0,
    totalRejected: 0,
    totalExpired: 0,
    totalRevenueInr: 0,
    totalLeads: 0,
    expiringSoonCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [dateRange, setDateRange] = useState('all');
  const [rejectTargetId, setRejectTargetId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const buildQuery = () => {
    const p = new URLSearchParams();
    if (roleFilter !== 'all') p.set('role', roleFilter);
    if (statusFilter !== 'all') p.set('status', statusFilter);
    if (paymentFilter !== 'all') p.set('paymentStatus', paymentFilter);
    if (dateRange !== 'all') p.set('dateRange', dateRange);
    return p.toString();
  };

  const loadData = async (signal?: AbortSignal) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/paid-ads?${buildQuery()}`, {
        cache: 'no-store',
        signal,
      });
      const data = await res.json();
      if (res.ok) {
        if (Array.isArray(data.items)) setAds(data.items);
        if (data.summary) setSummary(data.summary);
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    void loadData(controller.signal);
    return () => controller.abort();
  }, [roleFilter, statusFilter, paymentFilter, dateRange]);

  const handleModerate = async (
    adId: string,
    action: 'approve' | 'reject' | 'activate' | 'deactivate',
    reason?: string
  ) => {
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/paid-ads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adId, action, reason }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Moderation failed.' });
        return;
      }
      setFeedback({
        type: 'success',
        text: `Advertisement ${action}d successfully.`,
      });
      setRejectTargetId(null);
      setRejectReason('');
      await loadData();
    } catch {
      setFeedback({ type: 'error', text: 'Network error during moderation.' });
    }
  };

  return (
    <div className="space-y-4">
      <AppCard>
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-amber-200/60">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                <Megaphone className="w-5 h-5" />
              </div>
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black uppercase tracking-wider border border-amber-200">
                  {isSuper ? 'Global Paid Ads Moderation' : 'Local Hub Paid Ads Moderation'}
                </span>
                <h3 className="text-lg font-black text-slate-900 mt-0.5">
                  Paid ₹499 Promotions, Expiry Monitoring & Approvals
                </h3>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`/api/admin/paid-ads?${buildQuery()}&format=csv`}
                className="px-3.5 py-2 rounded-full bg-[#0F172A] text-amber-300 text-xs font-black inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </a>
              <button
                type="button"
                onClick={() => void loadData()}
                className="p-2 rounded-full bg-white border border-amber-200 text-slate-600 hover:text-primary"
                title="Refresh"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Monitoring KPIs */}
          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2.5">
            {[
              { label: 'Received', val: summary.totalReceived },
              { label: 'Paid Ads', val: summary.totalPaid },
              { label: 'Active', val: summary.totalActive },
              { label: 'Pending', val: summary.totalPendingApproval },
              { label: 'Rejected', val: summary.totalRejected },
              { label: 'Expired', val: summary.totalExpired },
              { label: 'Revenue', val: `₹${summary.totalRevenueInr}` },
              { label: 'Leads', val: summary.totalLeads },
              { label: 'Expiring ≤7d', val: summary.expiringSoonCount },
            ].map((k, i) => (
              <div key={i} className="rounded-2xl bg-white border border-amber-200/75 p-2.5 text-center shadow-2xs">
                <span className="text-base font-black text-slate-900 block tabular-nums">{k.val}</span>
                <span className="text-[10px] font-bold text-slate-500 uppercase">{k.label}</span>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-1.5 rounded-full bg-white border border-amber-200 text-xs font-bold text-slate-700 outline-none"
            >
              <option value="all">All Advertiser Roles</option>
              <option value="provider">Providers</option>
              <option value="business">Businesses</option>
              <option value="property_owner">Property Owners</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded-full bg-white border border-amber-200 text-xs font-bold text-slate-700 outline-none"
            >
              <option value="all">All Ad Statuses</option>
              <option value="paid_pending_approval">Paid – Pending Approval</option>
              <option value="active">Active</option>
              <option value="rejected">Rejected</option>
              <option value="expired">Expired</option>
              <option value="cancelled">Cancelled</option>
              <option value="payment_failed">Payment Failed</option>
              <option value="payment_pending">Payment Pending</option>
            </select>
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="px-3 py-1.5 rounded-full bg-white border border-amber-200 text-xs font-bold text-slate-700 outline-none"
            >
              <option value="all">All Payments</option>
              <option value="succeeded">Payment Succeeded</option>
              <option value="failed">Payment Failed</option>
              <option value="pending">Payment Pending</option>
            </select>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-3 py-1.5 rounded-full bg-white border border-amber-200 text-xs font-bold text-slate-700 outline-none"
            >
              <option value="all">All Dates</option>
              <option value="today">Today</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="this_month">This Month</option>
              <option value="prev_month">Previous Month</option>
            </select>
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

          {/* Ad Records List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {ads.map((ad) => (
              <div key={ad.id} className="p-4 rounded-2xl border border-amber-200/80 bg-white space-y-3 shadow-2xs">
                <div className="flex items-start gap-3">
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                    <SmartImage src={ad.posterImageUrl} alt={ad.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <AppCardChip className="py-0.5 px-2 text-[10px] uppercase">
                        {ad.advertiserRole.replace('_', ' ')}
                      </AppCardChip>
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black uppercase">
                        {ad.advertisementStatus.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <h4 className="text-sm font-black text-slate-900 truncate">{ad.title}</h4>
                    <p className="text-[11px] text-slate-500 font-semibold truncate">
                      {ad.advertiserName} ({ad.advertiserId}) • {ad.cityTown}, {ad.district}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-50 rounded-xl p-2.5 border border-slate-200/70">
                  <div>
                    <span className="text-slate-500 block">Payment:</span>
                    <strong className="text-slate-900 uppercase">
                      ₹{ad.feeInr} • {ad.paymentStatus}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Performance:</span>
                    <strong className="text-slate-900">
                      {ad.impressions} views • {ad.clicks} clicks • {ad.enquiriesCount} leads
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Start Date:</span>
                    <strong className="text-slate-900">
                      {ad.startDate ? new Date(ad.startDate).toLocaleDateString('en-IN') : 'Pending'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Expiry Date:</span>
                    <strong className="text-slate-900">
                      {ad.expiryDate ? new Date(ad.expiryDate).toLocaleDateString('en-IN') : '—'}
                    </strong>
                  </div>
                </div>

                {rejectTargetId === ad.id ? (
                  <div className="space-y-2 pt-1">
                    <input
                      type="text"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="Enter rejection reason..."
                      className="w-full px-3 py-1.5 rounded-xl bg-slate-50 border border-rose-200 text-xs outline-none"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleModerate(ad.id, 'reject', rejectReason || 'Policy violation')}
                        className="px-3 py-1.5 rounded-full bg-rose-600 text-white text-[11px] font-black"
                      >
                        Confirm Reject
                      </button>
                      <button
                        type="button"
                        onClick={() => setRejectTargetId(null)}
                        className="px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {ad.advertisementStatus === 'paid_pending_approval' && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleModerate(ad.id, 'approve')}
                          className="px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black inline-flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve & Publish (30d)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setRejectTargetId(ad.id)}
                          className="px-3 py-1.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-black inline-flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </>
                    )}
                    {ad.advertisementStatus === 'active' && (
                      <button
                        type="button"
                        onClick={() => handleModerate(ad.id, 'deactivate')}
                        className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold inline-flex items-center gap-1"
                      >
                        <Ban className="w-3.5 h-3.5" />
                        <span>Deactivate</span>
                      </button>
                    )}
                    {ad.advertisementStatus === 'cancelled' && ad.paymentStatus === 'succeeded' && (
                      <button
                        type="button"
                        onClick={() => handleModerate(ad.id, 'activate')}
                        className="px-3 py-1.5 rounded-full bg-emerald-600 text-white text-[11px] font-black inline-flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Reactivate</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}

            {!loading && ads.length === 0 && (
              <div className="col-span-full py-10 text-center text-xs font-semibold text-slate-400">
                No paid ₹499 partner advertisements match the selected filters.
              </div>
            )}
          </div>
        </div>
      </AppCard>
    </div>
  );
};
