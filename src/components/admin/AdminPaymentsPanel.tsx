'use client';

import React, { useEffect, useState } from 'react';
import {
  CreditCard,
  RefreshCw,
  Search,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Webhook,
} from 'lucide-react';
import { AppCard, AppCardChip } from '@/components/common/AppCard';
import { CustomSelect } from '@/components/common/CustomSelect';
import type {
  PaymentRefundRecord,
  PaymentTransactionRecord,
  RazorpayWebhookEventRecord,
} from '@/lib/db/razorpayStore';

export const AdminPaymentsPanel: React.FC = () => {
  const [payments, setPayments] = useState<PaymentTransactionRecord[]>([]);
  const [refunds, setRefunds] = useState<PaymentRefundRecord[]>([]);
  const [webhooks, setWebhooks] = useState<RazorpayWebhookEventRecord[]>([]);
  const [stats, setStats] = useState({
    totalCapturedInr: 0,
    totalRefundedInr: 0,
    failedCount: 0,
    pendingCount: 0,
  });
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refundTargetId, setRefundTargetId] = useState<string | null>(null);
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());
      const res = await fetch(`/api/admin/payments?${params.toString()}`, { cache: 'no-store' });
      const data = await res.json();
      if (res.ok) {
        if (Array.isArray(data.payments)) setPayments(data.payments);
        if (Array.isArray(data.refunds)) setRefunds(data.refunds);
        if (Array.isArray(data.webhooks)) setWebhooks(data.webhooks);
        if (data.stats) setStats(data.stats);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, [statusFilter]);

  const handleReconcile = async (orderId: string) => {
    setFeedback(null);
    const res = await fetch(`/api/payments/razorpay/status?orderId=${encodeURIComponent(orderId)}`, {
      cache: 'no-store',
    });
    const data = await res.json();
    if (res.ok) {
      setFeedback({ type: 'success', text: `Order ${orderId} reconciled: ${data.order?.paymentStatus}` });
      await loadData();
    } else {
      setFeedback({ type: 'error', text: data.error || 'Reconciliation failed.' });
    }
  };

  const handleRefundSubmit = async (paymentId: string) => {
    setFeedback(null);
    const res = await fetch('/api/payments/razorpay/refund', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        paymentId,
        ...(refundAmount ? { amountInr: Number(refundAmount) } : {}),
        reason: refundReason || 'Admin initiated refund',
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ type: 'error', text: data.error || 'Refund failed.' });
      return;
    }
    setFeedback({ type: 'success', text: `Refund ${data.refund?.razorpayRefundId} processed.` });
    setRefundTargetId(null);
    setRefundAmount('');
    setRefundReason('');
    await loadData();
  };

  return (
    <div className="space-y-4">
      <AppCard>
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-amber-200/60">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#0F172A] text-amber-300 flex items-center justify-center shrink-0">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black uppercase border border-amber-200">
                  Online Payment Gateway
                </span>
                <h3 className="text-lg font-black text-slate-900 mt-0.5">
                  Payments, Refunds, Reconciliation & Webhooks
                </h3>
              </div>
            </div>
            <button
              type="button"
              onClick={loadData}
              className="p-2 rounded-full bg-white border border-amber-200 text-slate-600 hover:text-primary"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Captured Revenue', val: `₹${stats.totalCapturedInr.toLocaleString('en-IN')}` },
              { label: 'Refunded', val: `₹${stats.totalRefundedInr.toLocaleString('en-IN')}` },
              { label: 'Failed Txns', val: stats.failedCount },
              { label: 'Pending / Auth', val: stats.pendingCount },
            ].map((k, i) => (
              <div key={i} className="rounded-2xl bg-white border border-amber-200/75 p-3 text-center shadow-2xs">
                <span className="text-lg font-black text-slate-900 block">{k.val}</span>
                <span className="text-[10px] font-bold text-slate-500 uppercase">{k.label}</span>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadData()}
                placeholder="Search order ID, payment ID, user..."
                className="w-full pl-8 pr-3 py-1.5 rounded-full bg-white border border-amber-200 text-xs outline-none"
              />
            </div>
            <CustomSelect
              compact
              ariaLabel="Filter by payment status"
              value={statusFilter}
              onChange={setStatusFilter}
              className="min-w-[165px]"
              options={[
                { value: 'all', label: 'All Statuses' },
                { value: 'CAPTURED', label: 'CAPTURED' },
                { value: 'FAILED', label: 'FAILED' },
                { value: 'PENDING', label: 'PENDING' },
                { value: 'PARTIALLY_REFUNDED', label: 'PARTIALLY REFUNDED' },
                { value: 'REFUNDED', label: 'REFUNDED' },
              ]}
            />
          </div>

          {feedback && (
            <div
              className={`px-4 py-2.5 rounded-2xl border text-xs font-bold flex items-center gap-2 ${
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

          {/* Transactions */}
          <div className="space-y-2.5">
            {payments.map((p) => (
              <div
                key={p.id}
                className="p-3.5 rounded-2xl bg-white border border-amber-200/75 space-y-2 shadow-2xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-mono font-black text-slate-900">{p.id}</span>
                    <AppCardChip className="py-0.5 px-2 text-[10px]">{p.paymentStatus}</AppCardChip>
                    {p.signatureVerified && (
                      <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        Sig Verified
                      </span>
                    )}
                  </div>
                  <span className="text-sm font-black text-slate-900">
                    ₹{p.amountInr.toLocaleString('en-IN')}
                  </span>
                </div>
                <p className="text-[11px] font-mono text-slate-500">
                  Order: {p.razorpayOrderId} {p.razorpayPaymentId ? `• Payment Ref: ${p.razorpayPaymentId}` : ''} • User: {p.userId}
                </p>
                {p.failureReason && (
                  <p className="text-[11px] font-bold text-rose-700">Reason: {p.failureReason}</p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleReconcile(p.orderId)}
                    className="px-3 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold inline-flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Reconcile</span>
                  </button>
                  {(p.paymentStatus === 'CAPTURED' || p.paymentStatus === 'PARTIALLY_REFUNDED') && (
                    <button
                      type="button"
                      onClick={() => setRefundTargetId(p.id)}
                      className="px-3 py-1 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-black inline-flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Initiate Refund</span>
                    </button>
                  )}
                </div>

                {refundTargetId === p.id && (
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2 mt-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="number"
                        value={refundAmount}
                        onChange={(e) => setRefundAmount(e.target.value)}
                        placeholder={`Amount INR (blank = full ₹${(p.amountPaise - p.refundedAmountPaise) / 100})`}
                        className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs outline-none"
                      />
                      <input
                        type="text"
                        value={refundReason}
                        onChange={(e) => setRefundReason(e.target.value)}
                        placeholder="Refund reason..."
                        className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs outline-none"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleRefundSubmit(p.id)}
                        className="px-3.5 py-1.5 rounded-full bg-rose-600 text-white text-[11px] font-black"
                      >
                        Confirm Refund
                      </button>
                      <button
                        type="button"
                        onClick={() => setRefundTargetId(null)}
                        className="px-3 py-1.5 rounded-full bg-white border border-slate-200 text-slate-600 text-[11px] font-bold"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
            {!loading && payments.length === 0 && (
              <p className="py-6 text-center text-xs text-slate-400 font-semibold">
                No payment records found yet.
              </p>
            )}
          </div>

          {/* Webhook Events Log */}
          {webhooks.length > 0 && (
            <div className="pt-4 border-t border-amber-200/60 space-y-2">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Webhook className="w-3.5 h-3.5 text-primary" />
                <span>Recent Webhook Events ({webhooks.length})</span>
              </h4>
              <div className="space-y-1.5">
                {webhooks.slice(0, 10).map((w) => (
                  <div
                    key={w.id}
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[11px] flex items-center justify-between gap-2"
                  >
                    <span className="font-mono font-bold text-slate-800">
                      {w.eventType} ({w.razorpayEventId})
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-black uppercase text-[10px]">
                      {w.processingStatus}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </AppCard>
    </div>
  );
};
