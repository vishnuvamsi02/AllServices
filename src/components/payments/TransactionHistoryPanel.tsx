'use client';

import React, { useEffect, useState } from 'react';
import { Receipt, RefreshCw, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
import { AppCard, AppCardChip } from '@/components/common/AppCard';
import type { PaymentOrderRecord, PaymentTransactionRecord } from '@/lib/db/razorpayStore';

export const TransactionHistoryPanel: React.FC = () => {
  const [orders, setOrders] = useState<PaymentOrderRecord[]>([]);
  const [payments, setPayments] = useState<PaymentTransactionRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/payments/razorpay/order', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok) {
        if (Array.isArray(data.orders)) setOrders(data.orders);
        if (Array.isArray(data.payments)) setPayments(data.payments);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <AppCard>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-amber-200/60">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">Your Razorpay Transaction History</h3>
              <p className="text-[11px] text-slate-500">Orders, verified payment IDs, and refund statuses</p>
            </div>
          </div>
          <button
            type="button"
            onClick={load}
            className="p-2 rounded-full bg-white border border-amber-200 text-slate-600 hover:text-primary"
            title="Refresh"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="space-y-2.5">
          {orders.map((ord) => {
            const pay = payments.find((p) => p.orderId === ord.id);
            const isPaid = ord.paymentStatus === 'CAPTURED';
            return (
              <div
                key={ord.id}
                className="p-3.5 rounded-2xl bg-white border border-amber-200/75 flex flex-wrap items-center justify-between gap-3 shadow-2xs"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-black text-slate-900">
                      {ord.items[0]?.name || ord.orderType}
                    </span>
                    <AppCardChip className="py-0.5 px-2 text-[10px]">
                      {ord.paymentStatus}
                    </AppCardChip>
                  </div>
                  <p className="text-[11px] font-mono text-slate-500">
                    Order: {ord.razorpayOrderId} {pay?.razorpayPaymentId ? `• Pay: ${pay.razorpayPaymentId}` : ''}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-sm font-black text-slate-900 block">
                    ₹{ord.finalPayableInr.toLocaleString('en-IN')}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500">
                    {isPaid ? (
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    ) : ord.paymentStatus === 'FAILED' ? (
                      <AlertTriangle className="w-3 h-3 text-rose-600" />
                    ) : (
                      <Clock className="w-3 h-3 text-amber-600" />
                    )}
                    {new Date(ord.createdAt).toLocaleDateString('en-IN')}
                  </span>
                </div>
              </div>
            );
          })}
          {!loading && orders.length === 0 && (
            <p className="py-8 text-center text-xs font-semibold text-slate-400">
              No Razorpay transactions yet.
            </p>
          )}
        </div>
      </div>
    </AppCard>
  );
};
