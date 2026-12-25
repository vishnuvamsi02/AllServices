'use client';

import React, { useState } from 'react';
import {
  ShieldCheck,
  IndianRupee,
  X,
  CheckCircle2,
  AlertTriangle,
  Clock,
  RefreshCw,
  Loader2,
  CreditCard,
} from 'lucide-react';
import type { PaymentOrderRecord } from '@/lib/db/razorpayStore';

interface RazorpayCheckoutModalProps {
  open: boolean;
  onClose: () => void;
  orderType: 'membership' | 'paid_ad';
  referenceId: string;
  itemTitle: string;
  itemDescription: string;
  amountInr: number;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  onPaymentSuccess: (order: PaymentOrderRecord) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (res: any) => void) => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export const RazorpayCheckoutModal: React.FC<RazorpayCheckoutModalProps> = ({
  open,
  onClose,
  orderType,
  referenceId,
  itemTitle,
  itemDescription,
  amountInr,
  customerName = '',
  customerEmail = '',
  customerPhone = '',
  onPaymentSuccess,
}) => {
  const [stage, setStage] = useState<'summary' | 'processing' | 'success' | 'failed' | 'pending'>('summary');
  const [order, setOrder] = useState<PaymentOrderRecord | null>(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [txId, setTxId] = useState('');

  if (!open) return null;

  const startCheckout = async () => {
    setStage('processing');
    setStatusMessage('Creating secure Razorpay order...');

    try {
      const idemKey = `ui_${orderType}_${referenceId}_${Date.now()}`;
      const orderRes = await fetch('/api/payments/razorpay/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderType, referenceId, idempotencyKey: idemKey }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok || !orderData.success || !orderData.order || !orderData.keyId) {
        setStage('failed');
        setStatusMessage(orderData.error || 'Unable to initialize Razorpay order.');
        return;
      }

      const createdOrder: PaymentOrderRecord = orderData.order;
      setOrder(createdOrder);

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setStage('failed');
        setStatusMessage('Failed to load Razorpay Checkout script. Please check your internet connection.');
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: createdOrder.amountPaise,
        currency: createdOrder.currency,
        name: 'A to Z Services',
        description: itemTitle,
        order_id: createdOrder.razorpayOrderId,
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerPhone,
        },
        theme: { color: '#0F172A' },
        modal: {
          ondismiss: async () => {
            await fetch('/api/payments/razorpay/verify', {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                orderId: createdOrder.id,
                status: 'CANCELLED',
                reason: 'Checkout window closed by user',
              }),
            }).catch(() => {});
            setStage('failed');
            setStatusMessage('Checkout was closed before completing payment. You can retry anytime.');
          },
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          setStage('processing');
          setStatusMessage('Verifying payment signature with server...');
          try {
            const verRes = await fetch('/api/payments/razorpay/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                orderId: createdOrder.id,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });
            const verData = await verRes.json();
            if (!verRes.ok || !verData.success) {
              setStage('pending');
              setStatusMessage(
                verData.error || 'Payment verification pending. Use Reconcile Status to confirm.'
              );
              return;
            }
            setOrder(verData.order);
            setTxId(response.razorpay_payment_id);
            setStage('success');
            setStatusMessage('Payment verified & confirmed!');
            onPaymentSuccess(verData.order);
          } catch {
            setStage('pending');
            setStatusMessage('Network interruption during verification. Check status to reconcile.');
          }
        },
      });

      rzp.on('payment.failed', async (resp: any) => {
        const reason = resp?.error?.description || 'Payment failed at Razorpay gateway.';
        await fetch('/api/payments/razorpay/verify', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: createdOrder.id,
            status: 'FAILED',
            reason,
            razorpayPaymentId: resp?.error?.metadata?.payment_id,
          }),
        }).catch(() => {});
        setStage('failed');
        setStatusMessage(reason);
      });

      rzp.open();
    } catch {
      setStage('failed');
      setStatusMessage('Network error while starting Razorpay Checkout.');
    }
  };

  const handleReconcile = async () => {
    if (!order) return;
    setStage('processing');
    setStatusMessage('Reconciling payment status with Razorpay...');
    try {
      const res = await fetch(`/api/payments/razorpay/status?orderId=${encodeURIComponent(order.id)}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      if (res.ok && data.order?.paymentStatus === 'CAPTURED') {
        setOrder(data.order);
        setTxId(data.payment?.razorpayPaymentId || data.order.razorpayOrderId);
        setStage('success');
        setStatusMessage('Payment confirmed via reconciliation!');
        onPaymentSuccess(data.order);
      } else {
        setStage('failed');
        setStatusMessage(data.error || 'Payment not captured yet. You can retry payment.');
      }
    } catch {
      setStage('failed');
      setStatusMessage('Unable to reconcile right now.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-gradient-to-br from-[#FFFDF5] via-white to-[#F7FBF9] rounded-3xl max-w-md w-full border-2 border-amber-200/90 shadow-2xl overflow-hidden">
        <div className="h-1.5 w-full bg-gradient-to-r from-amber-400 via-orange-400 to-emerald-500" />
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black uppercase tracking-wider border border-amber-200">
                Secure Checkout
              </span>
              <h3 className="text-lg font-black text-slate-900 mt-1">{itemTitle}</h3>
              <p className="text-xs text-slate-500 mt-0.5">{itemDescription}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-white border border-slate-200 text-slate-500 hover:text-slate-900"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Transparent Price & Fee Breakdown */}
          <div className="bg-white rounded-2xl p-4 border border-amber-200/80 space-y-2.5 text-xs">
            <div className="flex items-center justify-between text-slate-600">
              <span>Base Order Amount</span>
              <span className="font-bold text-slate-900">₹{amountInr.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>Payment Processing & Handling Fee</span>
              <span className="font-bold text-slate-900">
                +₹{(order?.handlingChargeInr ?? Math.round(amountInr * 3) / 100).toLocaleString('en-IN', {
                  minimumFractionDigits: Math.round((order?.handlingChargeInr ?? Math.round(amountInr * 3) / 100) * 100) % 100 !== 0 ? 2 : 0,
                  maximumFractionDigits: 2,
                })}
              </span>
            </div>
            <div className="pt-2.5 border-t border-amber-200/70 flex items-center justify-between text-sm font-black text-slate-900">
              <span>Total Payable</span>
              <span className="flex items-center gap-0.5 text-lg text-emerald-700">
                <IndianRupee className="w-4 h-4" />
                {(order?.finalPayableInr ?? Math.round(amountInr * 103) / 100).toLocaleString('en-IN', {
                  minimumFractionDigits: Math.round((order?.finalPayableInr ?? Math.round(amountInr * 103) / 100) * 100) % 100 !== 0 ? 2 : 0,
                  maximumFractionDigits: 2,
                })}
              </span>
            </div>
          </div>

          {stage === 'summary' && (
            <button
              type="button"
              onClick={startCheckout}
              className="btn-shimmer w-full py-3.5 rounded-full bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-black shadow-md flex items-center justify-center gap-2"
            >
              <CreditCard className="w-4 h-4 text-amber-300" />
              <span>
                Pay ₹
                {(order?.finalPayableInr ?? Math.round(amountInr * 103) / 100).toLocaleString('en-IN', {
                  minimumFractionDigits: Math.round((order?.finalPayableInr ?? Math.round(amountInr * 103) / 100) * 100) % 100 !== 0 ? 2 : 0,
                  maximumFractionDigits: 2,
                })}{' '}
                Now
              </span>
            </button>
          )}

          {stage === 'processing' && (
            <div className="py-5 text-center space-y-2">
              <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
              <p className="text-xs font-bold text-slate-700">{statusMessage}</p>
            </div>
          )}

          {stage === 'success' && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <h4 className="text-sm font-black text-emerald-900">Order Confirmed!</h4>
              <p className="text-xs text-emerald-800">{statusMessage}</p>
              {txId && (
                <p className="text-[11px] font-mono text-emerald-700 bg-white px-2.5 py-1 rounded-lg border border-emerald-200">
                  Transaction: {txId}
                </p>
              )}
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 rounded-full bg-emerald-600 text-white text-xs font-black mt-2"
              >
                Done
              </button>
            </div>
          )}

          {stage === 'pending' && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2.5 text-center">
              <Clock className="w-7 h-7 text-amber-600 mx-auto" />
              <p className="text-xs font-bold text-amber-900">{statusMessage}</p>
              <button
                type="button"
                onClick={handleReconcile}
                className="px-4 py-2 rounded-full bg-[#0F172A] text-amber-300 text-xs font-black inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Check & Reconcile Status</span>
              </button>
            </div>
          )}

          {stage === 'failed' && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-2.5 text-center">
              <AlertTriangle className="w-7 h-7 text-rose-600 mx-auto" />
              <p className="text-xs font-bold text-rose-800">{statusMessage}</p>
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={startCheckout}
                  className="px-4 py-2 rounded-full bg-[#0F172A] text-amber-300 text-xs font-black inline-flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retry Payment</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-full bg-white border border-slate-200 text-slate-700 text-xs font-bold"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <p className="text-[10px] text-center text-slate-400 flex items-center justify-center gap-1 font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>256-bit Encrypted • Server-Verified Payment Signature</span>
          </p>
        </div>
      </div>
    </div>
  );
};
