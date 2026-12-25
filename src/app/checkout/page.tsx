'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  Tag,
  Lock,
  AlertTriangle,
  Clock,
  RefreshCw,
  Loader2,
  User,
  Mail,
  Phone,
  MapPin,
  Sparkles,
  Plus,
  Minus,
  Receipt,
  ArrowRight,
  X,
  Info,
} from 'lucide-react';
import { AppCard } from '@/components/common/AppCard';
import { useAuth } from '@/context/AuthContext';
import type { CustomerSafeOrder, OrderLineItem, PaymentOrderType } from '@/lib/db/razorpayStore';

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

function formatInr(amount: number): string {
  const hasDecimals = Math.round(amount * 100) % 100 !== 0;
  return amount.toLocaleString('en-IN', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  });
}

interface PreviewData {
  orderType: PaymentOrderType;
  referenceId: string;
  items: OrderLineItem[];
  quantity: number;
  originalAmountInr: number;
  discountInr: number;
  handlingChargeInr: number;
  taxInr: number;
  couponCode: string | null;
  couponLabel: string | null;
  finalPayableInr: number;
  amountPaise: number;
  currency: 'INR';
  prefill: {
    name: string;
    email: string;
    phone: string;
  };
}

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isLoggedIn, role, isAuthLoading: authLoading } = useAuth();

  const rawType = searchParams.get('type') || 'membership';
  const orderType: PaymentOrderType =
    rawType === 'paid_ad' || rawType === 'service_booking' ? rawType : 'membership';
  const referenceId = searchParams.get('id') || 'plan_growth';
  const initialQty = Math.max(1, Math.min(20, Number(searchParams.get('qty') || 1) || 1));

  const [quantity, setQuantity] = useState<number>(orderType === 'membership' ? 1 : initialQty);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponFeedback, setCouponFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [preview, setPreview] = useState<PreviewData | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(true);
  const [isUpdatingSummary, setIsUpdatingSummary] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);

  const [billingName, setBillingName] = useState('');
  const [billingEmail, setBillingEmail] = useState('');
  const [billingPhone, setBillingPhone] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);

  const [stage, setStage] = useState<'checkout' | 'processing' | 'success' | 'pending' | 'failed'>('checkout');
  const [statusMessage, setStatusMessage] = useState('');
  const [activeOrder, setActiveOrder] = useState<CustomerSafeOrder | null>(null);
  const [txId, setTxId] = useState('');
  const [isPaying, setIsPaying] = useState(false);
  const [idempotencyKey] = useState(() => `chk_${Date.now()}_${Math.floor(1000 + Math.random() * 8999)}`);

  const fetchPreview = useCallback(
    async (qty: number, coupon: string | null, inline = false) => {
      if (inline) {
        setIsUpdatingSummary(true);
      } else {
        setLoadingPreview(true);
      }
      setPreviewError(null);
      try {
        const res = await fetch('/api/checkout/preview', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderType,
            referenceId,
            quantity: orderType === 'membership' ? 1 : qty,
            couponCode: coupon,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          if (coupon) {
            setCouponFeedback({ type: 'error', text: data.error || 'Invalid coupon code.' });
          } else {
            setPreviewError(data.error || 'Unable to load checkout details.');
          }
          return false;
        }
        setPreview(data);
        setBillingName((prev) => prev || data.prefill?.name || '');
        setBillingEmail((prev) => prev || data.prefill?.email || '');
        setBillingPhone((prev) => prev || data.prefill?.phone || '');
        if (coupon && data.couponCode) {
          setCouponFeedback({
            type: 'success',
            text: `${data.couponCode} applied — ${data.couponLabel || `Saved ₹${formatInr(data.discountInr)}`}`,
          });
        }
        return true;
      } catch {
        if (coupon) {
          setCouponFeedback({ type: 'error', text: 'Network error while validating coupon code.' });
        } else {
          setPreviewError('Network error while loading order summary.');
        }
        return false;
      } finally {
        setLoadingPreview(false);
        setIsUpdatingSummary(false);
      }
    },
    [orderType, referenceId]
  );

  useEffect(() => {
    if (authLoading) return;
    if (!isLoggedIn) {
      setLoadingPreview(false);
      return;
    }
    void fetchPreview(quantity, appliedCoupon, Boolean(preview));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, isLoggedIn, quantity, appliedCoupon]);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponFeedback({ type: 'error', text: 'Please enter a promo or coupon code.' });
      return;
    }
    setCouponFeedback(null);
    const ok = await fetchPreview(quantity, code, true);
    if (ok) {
      setAppliedCoupon(code);
    }
  };

  const handleRemoveCoupon = () => {
    setCouponInput('');
    setAppliedCoupon(null);
    setCouponFeedback(null);
  };

  const dashboardHref = useMemo(() => {
    if (role === 'provider') return '/dashboard/provider';
    if (role === 'business') return '/dashboard/business';
    if (role === 'property_owner') return '/dashboard/property-owner';
    if (role === 'village_admin') return '/dashboard/village-admin';
    if (role === 'super_admin') return '/dashboard/super-admin';
    return '/orders';
  }, [role]);

  const validateForm = (): boolean => {
    if (!billingName.trim() || billingName.trim().length < 2) {
      setFormError('Please enter your full billing name.');
      return false;
    }
    if (!billingEmail.trim() || !billingEmail.includes('@')) {
      setFormError('Please enter a valid email address.');
      return false;
    }
    if (!billingPhone.trim() || billingPhone.trim().length < 8) {
      setFormError('Please enter a valid contact phone number.');
      return false;
    }
    if (!acceptedTerms) {
      setFormError('Please acknowledge the Terms & Conditions to proceed.');
      return false;
    }
    setFormError(null);
    return true;
  };

  const handlePayNow = async (useRetryOrder = false) => {
    if (isPaying || !preview) return;
    if (!validateForm()) return;

    setIsPaying(true);
    setStage('processing');
    setStatusMessage('Initializing secure payment order...');

    try {
      const payload =
        useRetryOrder && activeOrder
          ? {
              orderType,
              referenceId,
              retryOrderId: activeOrder.id,
              billingDetails: {
                name: billingName.trim(),
                email: billingEmail.trim(),
                phone: billingPhone.trim(),
                address: billingAddress.trim(),
              },
            }
          : {
              orderType,
              referenceId,
              quantity: preview.quantity,
              couponCode: appliedCoupon,
              idempotencyKey,
              billingDetails: {
                name: billingName.trim(),
                email: billingEmail.trim(),
                phone: billingPhone.trim(),
                address: billingAddress.trim(),
              },
            };

      const orderRes = await fetch('/api/payments/razorpay/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const orderData = await orderRes.json();

      if (!orderRes.ok || !orderData.success || !orderData.order || !orderData.keyId) {
        setStage('failed');
        setStatusMessage(orderData.error || 'Unable to initialize payment order. Please try again.');
        setIsPaying(false);
        return;
      }

      const createdOrder: CustomerSafeOrder = orderData.order;
      setActiveOrder(createdOrder);

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setStage('failed');
        setStatusMessage('Unable to load payment checkout. Check your connection and retry.');
        setIsPaying(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: createdOrder.amountPaise,
        currency: createdOrder.currency,
        name: 'A to Z Services',
        description: preview.items[0]?.name || 'Order Checkout',
        order_id: createdOrder.razorpayOrderId,
        prefill: {
          name: billingName.trim(),
          email: billingEmail.trim(),
          contact: billingPhone.trim(),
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
            setStatusMessage('Payment checkout was closed before completion. You can safely retry.');
            setIsPaying(false);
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
                verData.error || 'Verification is pending confirmation. Click Check Status below to reconcile.'
              );
              setIsPaying(false);
              return;
            }
            setActiveOrder(verData.order);
            setTxId(response.razorpay_payment_id);
            setStage('success');
            setStatusMessage('Your payment has been verified and your order is confirmed.');
          } catch {
            setStage('pending');
            setStatusMessage('Network interruption during verification. Use Check Status to confirm your order.');
          } finally {
            setIsPaying(false);
          }
        },
      });

      rzp.on('payment.failed', async (resp: any) => {
        const reason = resp?.error?.description || 'Payment failed at payment gateway.';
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
        setIsPaying(false);
      });

      rzp.open();
    } catch {
      setStage('failed');
      setStatusMessage('Unexpected network error while starting checkout.');
      setIsPaying(false);
    }
  };

  const handleReconcile = async () => {
    if (!activeOrder) return;
    setStage('processing');
    setStatusMessage('Checking authoritative payment status...');
    try {
      const res = await fetch(`/api/payments/razorpay/status?orderId=${encodeURIComponent(activeOrder.id)}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      if (res.ok && data.order?.paymentStatus === 'CAPTURED') {
        setActiveOrder(data.order);
        setTxId(data.payment?.razorpayPaymentId || data.order.razorpayOrderId);
        setStage('success');
        setStatusMessage('Payment confirmed via server reconciliation.');
      } else {
        setStage('failed');
        setStatusMessage(data.error || 'Payment has not been captured yet. You can retry payment.');
      }
    } catch {
      setStage('failed');
      setStatusMessage('Unable to reconcile payment status right now.');
    }
  };

  if (!authLoading && !isLoggedIn) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-10 bg-gradient-to-br from-[#FFFDF5] via-white to-[#F7FBF9]">
        <AppCard className="max-w-md w-full">
          <div className="text-center space-y-5 py-2">
            <div className="w-14 h-14 rounded-2xl bg-amber-100 border border-amber-200 flex items-center justify-center mx-auto">
              <Lock className="w-7 h-7 text-amber-700" />
            </div>
            <div className="space-y-2">
              <h1 className="text-xl font-black text-slate-900">Sign In to Complete Checkout</h1>
              <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
                Please sign in to your A to Z Services account so we can securely link your order and payment receipt.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                router.push(`/auth/login?redirect=${encodeURIComponent(`/checkout?type=${orderType}&id=${referenceId}`)}`)
              }
              className="w-full py-3.5 rounded-full bg-[#0F172A] text-white text-sm font-black shadow-md hover:bg-slate-800 transition-colors"
            >
              Sign In & Continue to Checkout
            </button>
          </div>
        </AppCard>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFFDF5] via-[#FFFCF4] to-[#F4FAF7] py-6 sm:py-10 px-4 sm:px-6 pb-28">
      <div className="max-w-5xl mx-auto space-y-7">
        {/* Branded Checkout Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <Link
              href={dashboardHref}
              className="w-10 h-10 rounded-full bg-white border border-amber-200 flex items-center justify-center text-slate-700 hover:bg-amber-50 transition-colors shadow-xs"
              aria-label="Back to dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#0F172A] text-amber-300 flex items-center justify-center font-black text-sm shadow-sm">
                A2Z
              </div>
              <div className="space-y-0.5">
                <p className="text-[11px] font-black uppercase tracking-wider text-amber-700">A to Z Services</p>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">Secure Checkout</h1>
              </div>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold shadow-2xs">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>256-Bit Encrypted Secure Checkout</span>
          </div>
        </div>

        {/* Loading State */}
        {loadingPreview && stage === 'checkout' && (
          <AppCard>
            <div className="py-12 text-center space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-amber-600 mx-auto" />
              <p className="text-sm font-bold text-slate-700">Loading verified order summary...</p>
            </div>
          </AppCard>
        )}

        {/* Unavailable / Preview Error State */}
        {!loadingPreview && previewError && stage === 'checkout' && (
          <AppCard>
            <div className="py-10 text-center space-y-4">
              <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto" />
              <div className="space-y-1.5">
                <h2 className="text-lg font-black text-slate-900">Checkout Item Unavailable</h2>
                <p className="text-xs sm:text-sm text-slate-600 font-medium">{previewError}</p>
              </div>
              <Link
                href={dashboardHref}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0F172A] text-white text-xs font-black"
              >
                Return to Dashboard
              </Link>
            </div>
          </AppCard>
        )}

        {/* Order Confirmation Screen (Verified Success) */}
        {stage === 'success' && activeOrder && (
          <AppCard className="max-w-2xl mx-auto">
            <div className="text-center space-y-6 py-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 border-2 border-emerald-300 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9 text-emerald-600" />
              </div>
              <div className="space-y-2">
                <span className="inline-block px-3.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-black uppercase tracking-wider">
                  Payment Verified & Confirmed
                </span>
                <h2 className="text-2xl font-black text-slate-900">Thank You! Order Confirmed</h2>
                <p className="text-xs sm:text-sm text-slate-600 font-medium">{statusMessage}</p>
              </div>

              <div className="bg-white rounded-2xl border border-amber-200/80 p-5 text-left space-y-3.5 text-xs sm:text-sm">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <span className="text-slate-500 font-semibold">Order Reference</span>
                  <span className="font-mono font-bold text-slate-900">{activeOrder.id}</span>
                </div>
                {txId && (
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <span className="text-slate-500 font-semibold">Transaction Reference</span>
                    <span className="font-mono font-bold text-emerald-700">{txId}</span>
                  </div>
                )}
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <span className="text-slate-500 font-semibold">Purchased Item</span>
                  <span className="font-bold text-slate-900 text-right">{activeOrder.items[0]?.name}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 font-semibold">Base Amount</span>
                  <span className="font-bold text-slate-900">₹{formatInr(activeOrder.baseAmountInr)}</span>
                </div>
                {activeOrder.discountInr > 0 && (
                  <div className="flex items-center justify-between gap-2 text-emerald-700 font-semibold">
                    <span>Discount ({activeOrder.couponCode})</span>
                    <span>-₹{formatInr(activeOrder.discountInr)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 font-semibold">Payment Processing & Handling Fee</span>
                  <span className="font-bold text-slate-900">+₹{formatInr(activeOrder.handlingChargeInr)}</span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-3 border-t border-amber-200/70">
                  <span className="text-slate-900 font-black">Total Amount Paid</span>
                  <span className="text-lg font-black text-emerald-700">
                    ₹{formatInr(activeOrder.finalPayableInr)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <Link
                  href={dashboardHref}
                  className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-[#0F172A] text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 shadow-md hover:bg-slate-800"
                >
                  <span>Access Your Purchase</span>
                  <ArrowRight className="w-4 h-4 text-amber-300" />
                </Link>
                <Link
                  href="/settings/subscription-model"
                  className="w-full sm:w-auto px-5 py-3.5 rounded-full bg-white border border-amber-200 text-slate-800 text-xs sm:text-sm font-bold"
                >
                  View Membership & Plans
                </Link>
              </div>
            </div>
          </AppCard>
        )}

        {/* Main 2-Column Checkout Form + Order Summary */}
        {!loadingPreview && !previewError && preview && stage !== 'success' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-start">
            {/* Left Column: Billing Info, Coupon & Payment Status */}
            <div className="lg:col-span-7 space-y-6">
              <AppCard>
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-3 pb-4 border-b border-amber-200/80">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-amber-100/90 border border-amber-200 flex items-center justify-center">
                        <User className="w-4 h-4 text-amber-700" />
                      </div>
                      <h2 className="text-base font-black text-slate-900">Billing & Customer Details</h2>
                    </div>
                    <span className="text-[11px] font-bold text-slate-500">Required for receipt</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    <label className="block space-y-1.5 text-xs font-bold text-slate-700">
                      <span className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-slate-400" /> Full Name *
                      </span>
                      <input
                        type="text"
                        value={billingName}
                        onChange={(e) => setBillingName(e.target.value)}
                        placeholder="Enter your full name"
                        className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 focus:border-amber-500 focus:outline-none text-sm font-medium text-slate-900 transition-colors"
                      />
                    </label>

                    <label className="block space-y-1.5 text-xs font-bold text-slate-700">
                      <span className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-slate-400" /> Phone Number *
                      </span>
                      <input
                        type="tel"
                        value={billingPhone}
                        onChange={(e) => setBillingPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 focus:border-amber-500 focus:outline-none text-sm font-medium text-slate-900 transition-colors"
                      />
                    </label>

                    <label className="block sm:col-span-2 space-y-1.5 text-xs font-bold text-slate-700">
                      <span className="flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-slate-400" /> Email Address *
                      </span>
                      <input
                        type="email"
                        value={billingEmail}
                        onChange={(e) => setBillingEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 focus:border-amber-500 focus:outline-none text-sm font-medium text-slate-900 transition-colors"
                      />
                    </label>

                    <label className="block sm:col-span-2 space-y-1.5 text-xs font-bold text-slate-700">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" /> Billing Address / Local Area
                      </span>
                      <input
                        type="text"
                        value={billingAddress}
                        onChange={(e) => setBillingAddress(e.target.value)}
                        placeholder="Door No, Street, Town / Mandal"
                        className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 focus:border-amber-500 focus:outline-none text-sm font-medium text-slate-900 transition-colors"
                      />
                    </label>
                  </div>
                </div>
              </AppCard>

              {/* Coupon / Promo Code Card */}
              <AppCard>
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-amber-200/70">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center">
                        <Tag className="w-4 h-4 text-emerald-600" />
                      </div>
                      <h2 className="text-sm sm:text-base font-black text-slate-900">Have a Promo or Coupon Code?</h2>
                    </div>
                    {appliedCoupon && (
                      <button
                        type="button"
                        onClick={handleRemoveCoupon}
                        className="text-xs font-bold text-rose-600 hover:underline inline-flex items-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" /> Remove
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleApplyCoupon} className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Enter promo code (e.g. WELCOME10)"
                      disabled={Boolean(appliedCoupon)}
                      className="flex-1 px-4 py-3 rounded-xl bg-white border border-slate-200 focus:border-amber-500 focus:outline-none text-xs sm:text-sm font-bold uppercase tracking-wide text-slate-900 disabled:bg-slate-50"
                    />
                    <button
                      type="submit"
                      disabled={Boolean(appliedCoupon) || !couponInput.trim() || isUpdatingSummary}
                      className="px-6 py-3 rounded-xl bg-[#0F172A] text-white text-xs sm:text-sm font-black hover:bg-slate-800 disabled:opacity-50 transition-colors inline-flex items-center justify-center gap-2"
                    >
                      {isUpdatingSummary && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>{isUpdatingSummary ? 'Applying...' : 'Apply Coupon'}</span>
                    </button>
                  </form>

                  {couponFeedback && (
                    <p
                      className={`text-xs font-bold ${
                        couponFeedback.type === 'success' ? 'text-emerald-700' : 'text-rose-600'
                      }`}
                    >
                      {couponFeedback.text}
                    </p>
                  )}
                </div>
              </AppCard>

              {/* Payment Status Banners (Processing / Pending / Failed) */}
              {stage === 'processing' && (
                <AppCard className="bg-amber-50/80 border-amber-300">
                  <div className="flex items-center gap-3.5 py-1">
                    <Loader2 className="w-6 h-6 animate-spin text-amber-600 shrink-0" />
                    <div className="space-y-0.5">
                      <p className="text-sm font-black text-slate-900">Processing Payment</p>
                      <p className="text-xs text-slate-600 font-medium">{statusMessage}</p>
                    </div>
                  </div>
                </AppCard>
              )}

              {stage === 'pending' && (
                <AppCard className="bg-amber-50 border-amber-300">
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <Clock className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="text-sm font-black text-amber-950">Payment Confirmation Pending</p>
                        <p className="text-xs text-amber-900 font-medium">{statusMessage}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleReconcile}
                      className="px-5 py-2.5 rounded-full bg-[#0F172A] text-amber-300 text-xs font-black inline-flex items-center gap-2"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Check & Reconcile Status</span>
                    </button>
                  </div>
                </AppCard>
              )}

              {stage === 'failed' && (
                <AppCard className="bg-rose-50 border-rose-200">
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="text-sm font-black text-rose-950">Payment Incomplete</p>
                        <p className="text-xs text-rose-800 font-medium">{statusMessage}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={isPaying}
                      onClick={() => handlePayNow(Boolean(activeOrder))}
                      className="px-5 py-2.5 rounded-full bg-[#0F172A] text-amber-300 text-xs font-black inline-flex items-center gap-2 disabled:opacity-60"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Retry Payment (₹{formatInr(preview.finalPayableInr)})</span>
                    </button>
                  </div>
                </AppCard>
              )}
            </div>

            {/* Right Column: Order Summary, Transparent Fee Breakdown & Pay Now */}
            <div className="lg:col-span-5">
              <AppCard className="lg:sticky lg:top-6">
                <div className="space-y-5">
                  {/* Header with clean bottom padding before divider */}
                  <div className="flex items-center justify-between gap-2 pb-4 border-b border-amber-200/80">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-amber-100/90 border border-amber-200 flex items-center justify-center">
                        <Receipt className="w-4 h-4 text-amber-700" />
                      </div>
                      <h2 className="text-base font-black text-slate-900">Order Summary</h2>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black uppercase tracking-wider border border-amber-200/80">
                      {orderType.replace('_', ' ')}
                    </span>
                  </div>

                  {/* Selected Item Card */}
                  <div className="bg-white rounded-2xl p-4 border border-amber-200/80 space-y-3 shadow-2xs">
                    {preview.items.map((item) => (
                      <div key={item.id} className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <p className="text-sm font-black text-slate-900 leading-snug">{item.name}</p>
                          <p className="text-xs font-semibold text-slate-500">
                            Unit Price: ₹{formatInr(item.unitPriceInr)}
                          </p>
                        </div>
                        <span className="text-sm font-black text-slate-900 shrink-0 tabular-nums">
                          ₹{formatInr(item.unitPriceInr * item.quantity)}
                        </span>
                      </div>
                    ))}

                    {orderType !== 'membership' && (
                      <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs font-bold text-slate-700">
                        <span>Quantity</span>
                        <div className="inline-flex items-center gap-2.5 bg-slate-50 border border-slate-200 rounded-full px-2.5 py-1">
                          <button
                            type="button"
                            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                            className="p-1 text-slate-600 hover:text-slate-900"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-5 text-center font-black tabular-nums">{quantity}</span>
                          <button
                            type="button"
                            onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                            className="p-1 text-slate-600 hover:text-slate-900"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Transparent Payout & Amount Summary */}
                  <div
                    className={`bg-white/80 rounded-2xl p-4 border border-amber-200/70 space-y-3 text-xs sm:text-sm transition-opacity ${
                      isUpdatingSummary ? 'opacity-65' : 'opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="font-semibold">Base Order Amount</span>
                      <span className="font-bold text-slate-900 tabular-nums">
                        ₹{formatInr(preview.originalAmountInr)}
                      </span>
                    </div>

                    {preview.discountInr > 0 && (
                      <div className="flex items-center justify-between text-emerald-700 font-bold">
                        <span>Coupon Discount ({preview.couponCode})</span>
                        <span className="tabular-nums">-₹{formatInr(preview.discountInr)}</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-3 text-slate-600">
                      <span className="font-semibold text-slate-700">
                        Payment Processing & Handling Fee
                      </span>
                      <span className="font-bold text-slate-900 shrink-0 tabular-nums">
                        +₹{formatInr(preview.handlingChargeInr)}
                      </span>
                    </div>

                    <div className="pt-3.5 mt-1 border-t border-amber-200/80 flex items-center justify-between">
                      <div>
                        <span className="text-sm sm:text-base font-black text-slate-900 block">Total Payable</span>
                        <span className="text-[11px] font-medium text-slate-500">
                          Includes base price & payment processing fee
                        </span>
                      </div>
                      <span className="text-2xl font-black text-emerald-700 tabular-nums">
                        ₹{formatInr(preview.finalPayableInr)}
                      </span>
                    </div>
                  </div>

                  {/* Transparent Notice Pill */}
                  <div className="flex items-start gap-2 rounded-xl bg-amber-50/90 border border-amber-200/80 px-3.5 py-2.5 text-[11px] text-amber-900 font-medium leading-relaxed">
                    <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      The total payable reflects your selected item plus the payment processing & handling fee. No hidden charges apply.
                    </span>
                  </div>

                  {/* Terms & Conditions Acknowledgement */}
                  <label className="flex items-start gap-2.5 text-xs text-slate-600 font-medium cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(e) => setAcceptedTerms(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                    />
                    <span className="leading-relaxed">
                      I agree to the{' '}
                      <Link href="/terms" className="text-slate-900 font-bold underline">
                        Terms & Conditions
                      </Link>{' '}
                      and{' '}
                      <Link href="/privacy" className="text-slate-900 font-bold underline">
                        Privacy Policy
                      </Link>
                      .
                    </span>
                  </label>

                  {formError && (
                    <p className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
                      {formError}
                    </p>
                  )}

                  <button
                    type="button"
                    disabled={isPaying || stage === 'processing'}
                    onClick={() => handlePayNow(false)}
                    className="btn-shimmer w-full py-4 px-5 rounded-full bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-black shadow-lg flex items-center justify-center gap-2 disabled:opacity-60 transition-all"
                  >
                    <CreditCard className="w-4 h-4 text-amber-300" />
                    <span>
                      {isPaying ? 'Opening Payment...' : `Pay ₹${formatInr(preview.finalPayableInr)} Now`}
                    </span>
                  </button>
                </div>
              </AppCard>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#FFFDF5]">
          <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
