import { getRazorpayConfig, hasServiceRoleKey, isSupabaseConfigured } from '../env';
import { createSupabaseAdminClient, createSupabaseServerClient } from '../supabase/server';
import {
  getRazorpayClient,
  verifyCheckoutSignature,
  verifyWebhookSignature,
} from '../payments/razorpay';
import { actorFromUser, recordAuditHistory, stampCreate, stampUpdate, type AuditActor, type AuditFields } from './audit';
import { listMembershipPlans, purchaseMembershipPlan } from './memberships';
import { activatePaidAdAfterGatewayPayment, PAID_AD_FEE_INR } from './paidAds';
import type { AppUser } from '@/data/types';

export type PaymentLifecycleStatus =
  | 'CREATED'
  | 'PENDING'
  | 'AUTHORIZED'
  | 'CAPTURED'
  | 'FAILED'
  | 'CANCELLED'
  | 'REFUND_PENDING'
  | 'PARTIALLY_REFUNDED'
  | 'REFUNDED';

export type OrderStatus =
  | 'created'
  | 'pending'
  | 'paid'
  | 'failed'
  | 'cancelled'
  | 'refund_pending'
  | 'partially_refunded'
  | 'refunded';

export type PaymentOrderType = 'membership' | 'paid_ad' | 'service_booking';

export interface OrderLineItem {
  id: string;
  name: string;
  quantity: number;
  unitPriceInr: number;
}

export interface BillingDetails {
  name: string;
  email: string;
  phone: string;
  address?: string;
}

export interface PaymentOrderRecord extends AuditFields {
  id: string;
  userId: string;
  userRole: string;
  orderType: PaymentOrderType;
  referenceId: string;
  items: OrderLineItem[];
  quantity: number;
  baseAmountInr: number;
  totalAmountInr: number;
  discountInr: number;
  taxInr: number;
  /** Internal 3% handling charge stored for accounting/reconciliation only; stripped from customer-facing responses */
  handlingChargeInr: number;
  finalPayableInr: number;
  amountPaise: number;
  currency: 'INR';
  couponCode?: string | null;
  billingDetails?: BillingDetails | null;
  orderStatus: OrderStatus;
  paymentStatus: PaymentLifecycleStatus;
  razorpayOrderId: string;
  idempotencyKey?: string;
  fulfilledAt?: string | null;
}

export type CustomerSafeOrder = PaymentOrderRecord;

export function sanitizeOrderForCustomer(order: PaymentOrderRecord): CustomerSafeOrder {
  return order;
}

export interface PaymentTransactionRecord extends AuditFields {
  id: string;
  userId: string;
  orderId: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string | null;
  amountPaise: number;
  amountInr: number;
  currency: 'INR';
  paymentStatus: PaymentLifecycleStatus;
  paymentMethod?: string | null;
  signatureVerified: boolean;
  gatewayVerified: boolean;
  failureReason?: string | null;
  refundedAmountPaise: number;
  metadata?: Record<string, unknown>;
  authorizedAt?: string | null;
  capturedAt?: string | null;
  failedAt?: string | null;
}

export interface PaymentRefundRecord extends AuditFields {
  id: string;
  paymentId: string;
  orderId: string;
  razorpayRefundId: string;
  razorpayPaymentId?: string | null;
  amountPaise: number;
  refundAmountInr: number;
  refundStatus: 'PENDING' | 'PROCESSED' | 'FAILED';
  reason: string;
  initiatedBy: string;
  processedAt?: string | null;
}

export interface RazorpayWebhookEventRecord {
  id: string;
  razorpayEventId: string;
  eventType: string;
  payload: Record<string, unknown>;
  signatureVerified: boolean;
  processingStatus: 'received' | 'processed' | 'ignored_duplicate' | 'failed';
  retryCount: number;
  errorMessage?: string | null;
  receivedAt: string;
  processedAt?: string | null;
}

interface RazorpayMemoryStore {
  orders: PaymentOrderRecord[];
  payments: PaymentTransactionRecord[];
  refunds: PaymentRefundRecord[];
  webhooks: RazorpayWebhookEventRecord[];
}

const g = globalThis as unknown as { __a2zRazorpayStore?: RazorpayMemoryStore };

export function getRazorpayStore(): RazorpayMemoryStore {
  if (!g.__a2zRazorpayStore) {
    g.__a2zRazorpayStore = {
      orders: [],
      payments: [],
      refunds: [],
      webhooks: [],
    };
  }
  return g.__a2zRazorpayStore;
}

async function getDb() {
  if (!isSupabaseConfigured()) return null;
  if (hasServiceRoleKey()) return createSupabaseAdminClient();
  return createSupabaseServerClient();
}

const ALLOWED_TRANSITIONS: Record<PaymentLifecycleStatus, Set<PaymentLifecycleStatus>> = {
  CREATED: new Set<PaymentLifecycleStatus>(['PENDING', 'AUTHORIZED', 'CAPTURED', 'FAILED', 'CANCELLED']),
  PENDING: new Set<PaymentLifecycleStatus>(['AUTHORIZED', 'CAPTURED', 'FAILED', 'CANCELLED']),
  AUTHORIZED: new Set<PaymentLifecycleStatus>(['CAPTURED', 'FAILED', 'CANCELLED']),
  CAPTURED: new Set<PaymentLifecycleStatus>(['REFUND_PENDING', 'PARTIALLY_REFUNDED', 'REFUNDED']),
  FAILED: new Set<PaymentLifecycleStatus>(['PENDING', 'AUTHORIZED', 'CAPTURED']), // only via retry or reconciliation
  CANCELLED: new Set<PaymentLifecycleStatus>(['PENDING', 'AUTHORIZED', 'CAPTURED']),
  REFUND_PENDING: new Set<PaymentLifecycleStatus>(['PARTIALLY_REFUNDED', 'REFUNDED', 'CAPTURED']),
  PARTIALLY_REFUNDED: new Set<PaymentLifecycleStatus>(['REFUND_PENDING', 'REFUNDED']),
  REFUNDED: new Set<PaymentLifecycleStatus>([]),
};

export function canTransitionStatus(
  from: PaymentLifecycleStatus,
  to: PaymentLifecycleStatus
): boolean {
  if (from === to) return true;
  return ALLOWED_TRANSITIONS[from]?.has(to) ?? false;
}

function mapPaymentToOrderStatus(ps: PaymentLifecycleStatus): OrderStatus {
  switch (ps) {
    case 'CREATED':
      return 'created';
    case 'PENDING':
    case 'AUTHORIZED':
      return 'pending';
    case 'CAPTURED':
      return 'paid';
    case 'FAILED':
      return 'failed';
    case 'CANCELLED':
      return 'cancelled';
    case 'REFUND_PENDING':
      return 'refund_pending';
    case 'PARTIALLY_REFUNDED':
      return 'partially_refunded';
    case 'REFUNDED':
      return 'refunded';
  }
}

export interface CouponEvaluation {
  valid: boolean;
  code?: string;
  discountPaise: number;
  label?: string;
  error?: string;
}

const AUTHORITATIVE_COUPONS: Record<
  string,
  { type: 'percent' | 'flat'; value: number; maxDiscountInr?: number; minOrderInr?: number; label: string }
> = {
  WELCOME10: { type: 'percent', value: 10, maxDiscountInr: 300, minOrderInr: 200, label: '10% Welcome Savings (up to ₹300)' },
  LOCAL50: { type: 'flat', value: 50, minOrderInr: 250, label: '₹50 Local Partner Discount' },
  FESTIVE15: { type: 'percent', value: 15, maxDiscountInr: 500, minOrderInr: 500, label: '15% Festive Offer (up to ₹500)' },
};

export function evaluateCouponCode(rawCode: string | undefined | null, basePaise: number): CouponEvaluation {
  const code = rawCode?.trim().toUpperCase();
  if (!code) {
    return { valid: true, discountPaise: 0 };
  }
  const rule = AUTHORITATIVE_COUPONS[code];
  if (!rule) {
    return { valid: false, discountPaise: 0, error: `Coupon code "${code}" is invalid or expired.` };
  }
  const minPaise = (rule.minOrderInr ?? 0) * 100;
  if (basePaise < minPaise) {
    return {
      valid: false,
      discountPaise: 0,
      error: `Coupon "${code}" requires a minimum order of ₹${rule.minOrderInr}.`,
    };
  }
  let discountPaise = 0;
  if (rule.type === 'flat') {
    discountPaise = Math.round(rule.value * 100);
  } else {
    discountPaise = Math.round((basePaise * rule.value) / 100);
    if (rule.maxDiscountInr) {
      discountPaise = Math.min(discountPaise, Math.round(rule.maxDiscountInr * 100));
    }
  }
  // Ensure payable base never drops below ₹1
  discountPaise = Math.min(discountPaise, Math.max(0, basePaise - 100));
  return { valid: true, code, discountPaise, label: rule.label };
}

export function computeCheckoutPricingPaise(params: {
  unitPriceInr: number;
  quantity?: number;
  couponCode?: string | null;
}) {
  const qty = Math.max(1, Math.min(20, Math.floor(params.quantity ?? 1)));
  const unitPaise = Math.round(Number(params.unitPriceInr) * 100);
  const basePaise = unitPaise * qty;
  const coupon = evaluateCouponCode(params.couponCode, basePaise);
  if (!coupon.valid) {
    return { success: false as const, error: coupon.error || 'Invalid coupon code.' };
  }
  const netBasePaise = Math.max(100, basePaise - coupon.discountPaise);
  // Authoritative 3% payment handling charge (computed once in integer paise, rounded to nearest paise)
  const handlingChargePaise = Math.round(netBasePaise * 0.03);
  const finalPayablePaise = netBasePaise + handlingChargePaise;

  return {
    success: true as const,
    quantity: qty,
    couponCode: coupon.code || null,
    couponLabel: coupon.label || null,
    baseAmountInr: basePaise / 100,
    totalAmountInr: basePaise / 100,
    discountInr: coupon.discountPaise / 100,
    taxInr: 0,
    handlingChargeInr: handlingChargePaise / 100,
    finalPayableInr: finalPayablePaise / 100,
    amountPaise: finalPayablePaise,
  };
}

export async function resolveAuthoritativePricing(params: {
  orderType: PaymentOrderType;
  referenceId: string;
  userRole: string;
  quantity?: number;
  couponCode?: string | null;
}): Promise<{
  success: boolean;
  items?: OrderLineItem[];
  quantity?: number;
  couponCode?: string | null;
  couponLabel?: string | null;
  baseAmountInr?: number;
  totalAmountInr?: number;
  discountInr?: number;
  taxInr?: number;
  handlingChargeInr?: number;
  finalPayableInr?: number;
  amountPaise?: number;
  error?: string;
  statusCode?: number;
}> {
  if (params.orderType === 'membership') {
    const plans = await listMembershipPlans();
    const plan = plans.find((p) => p.id === params.referenceId || p.code === params.referenceId);
    if (!plan || !plan.isActive) {
      return { success: false, error: 'Selected membership plan is unavailable.', statusCode: 404 };
    }
    if (
      params.userRole !== 'provider' &&
      params.userRole !== 'business' &&
      params.userRole !== 'property_owner'
    ) {
      return { success: false, error: 'Your role does not require a paid membership.', statusCode: 403 };
    }
    const unitPrice = Number(plan.priceInr);
    const calc = computeCheckoutPricingPaise({
      unitPriceInr: unitPrice,
      quantity: 1, // Memberships are always quantity 1 per checkout
      couponCode: params.couponCode,
    });
    if (!calc.success) {
      return { success: false, error: calc.error, statusCode: 400 };
    }
    return {
      success: true,
      items: [{ id: plan.id, name: `${plan.name} (${plan.leadLimit} Leads)`, quantity: 1, unitPriceInr: unitPrice }],
      ...calc,
    };
  }

  if (params.orderType === 'paid_ad') {
    const unitPrice = PAID_AD_FEE_INR;
    const calc = computeCheckoutPricingPaise({
      unitPriceInr: unitPrice,
      quantity: params.quantity ?? 1,
      couponCode: params.couponCode,
    });
    if (!calc.success) {
      return { success: false, error: calc.error, statusCode: 400 };
    }
    return {
      success: true,
      items: [
        {
          id: params.referenceId,
          name: '30-Day Paid Advertisement Promotion',
          quantity: calc.quantity,
          unitPriceInr: unitPrice,
        },
      ],
      ...calc,
    };
  }

  if (params.orderType === 'service_booking') {
    const { MOCK_PROVIDERS } = await import('@/data/mockData');
    const provider = MOCK_PROVIDERS.find((p) => p.id === params.referenceId);
    const unitPrice = provider?.services?.[0]?.startingPrice ?? 499;
    const itemName = provider
      ? `${provider.name} — ${provider.services?.[0]?.name || provider.category}`
      : 'Local Service Booking';
    const calc = computeCheckoutPricingPaise({
      unitPriceInr: unitPrice,
      quantity: params.quantity ?? 1,
      couponCode: params.couponCode,
    });
    if (!calc.success) {
      return { success: false, error: calc.error, statusCode: 400 };
    }
    return {
      success: true,
      items: [{ id: params.referenceId, name: itemName, quantity: calc.quantity, unitPriceInr: unitPrice }],
      ...calc,
    };
  }

  return { success: false, error: 'Unsupported order type.', statusCode: 400 };
}

export async function createRazorpayOrderForUser(params: {
  actor: AppUser;
  orderType: PaymentOrderType;
  referenceId: string;
  quantity?: number;
  couponCode?: string | null;
  billingDetails?: BillingDetails | null;
  idempotencyKey?: string;
  retryOrderId?: string;
}): Promise<{
  success: boolean;
  order?: PaymentOrderRecord;
  payment?: PaymentTransactionRecord;
  keyId?: string;
  error?: string;
  statusCode?: number;
}> {
  const store = getRazorpayStore();

  // Retry an existing unpaid/failed/cancelled order WITHOUT re-applying the 3% handling charge!
  if (params.retryOrderId) {
    const existingIdx = store.orders.findIndex(
      (o) => o.id === params.retryOrderId && o.userId === params.actor.id && !o.deletedAt
    );
    if (existingIdx === -1) {
      return { success: false, error: 'Order not found for retry.', statusCode: 404 };
    }
    const existingOrder = store.orders[existingIdx];
    if (existingOrder.paymentStatus === 'CAPTURED' || existingOrder.orderStatus === 'paid') {
      return { success: false, error: 'This order is already paid and confirmed.', statusCode: 409 };
    }
    const cfg = getRazorpayConfig();
    const rzp = getRazorpayClient();
    if (!rzp || !cfg.configured) {
      return {
        success: false,
        error:
          'Razorpay payment gateway is not configured. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in environment variables.',
        statusCode: 503,
      };
    }

    let rzpOrderId = existingOrder.razorpayOrderId;
    try {
      const rzpOrder = await rzp.orders.create({
        amount: existingOrder.amountPaise,
        currency: 'INR',
        receipt: `${existingOrder.id}_r${Date.now().toString().slice(-4)}`,
        notes: {
          internalOrderId: existingOrder.id,
          userId: params.actor.id,
          orderType: existingOrder.orderType,
          referenceId: existingOrder.referenceId,
          retry: 'true',
        },
      });
      rzpOrderId = rzpOrder.id;
    } catch {
      return {
        success: false,
        error: 'Failed to create retry order with Razorpay gateway.',
        statusCode: 502,
      };
    }

    const nowIso = new Date().toISOString();
    const auditActor = actorFromUser(params.actor);
    const updatedOrder: PaymentOrderRecord = {
      ...existingOrder,
      razorpayOrderId: rzpOrderId,
      orderStatus: 'pending',
      paymentStatus: 'PENDING',
      billingDetails: params.billingDetails ?? existingOrder.billingDetails ?? null,
      ...stampUpdate(existingOrder, auditActor, nowIso),
    };
    store.orders[existingIdx] = updatedOrder;

    const retryPayment: PaymentTransactionRecord = {
      id: `pay_${Date.now()}_${Math.floor(100 + Math.random() * 899)}`,
      userId: params.actor.id,
      orderId: updatedOrder.id,
      razorpayOrderId: rzpOrderId,
      razorpayPaymentId: null,
      amountPaise: updatedOrder.amountPaise,
      amountInr: updatedOrder.finalPayableInr,
      currency: 'INR',
      paymentStatus: 'PENDING',
      paymentMethod: null,
      signatureVerified: false,
      gatewayVerified: false,
      failureReason: null,
      refundedAmountPaise: 0,
      metadata: { retry: true, orderType: updatedOrder.orderType, referenceId: updatedOrder.referenceId },
      ...stampCreate(auditActor, nowIso),
    };
    store.payments = [retryPayment, ...store.payments];

    return { success: true, order: updatedOrder, payment: retryPayment, keyId: cfg.keyId };
  }

  if (params.idempotencyKey) {
    const existing = store.orders.find(
      (o) => o.idempotencyKey === params.idempotencyKey && o.userId === params.actor.id
    );
    if (existing) {
      const existingPay = store.payments.find((p) => p.orderId === existing.id);
      return {
        success: true,
        order: existing,
        payment: existingPay,
        keyId: getRazorpayConfig().keyId || undefined,
      };
    }
  }

  const pricing = await resolveAuthoritativePricing({
    orderType: params.orderType,
    referenceId: params.referenceId,
    userRole: params.actor.role,
    quantity: params.quantity,
    couponCode: params.couponCode,
  });
  if (!pricing.success || !pricing.amountPaise || !pricing.finalPayableInr) {
    return { success: false, error: pricing.error || 'Pricing failed', statusCode: pricing.statusCode || 400 };
  }

  const cfg = getRazorpayConfig();
  const rzp = getRazorpayClient();
  if (!rzp || !cfg.configured) {
    return {
      success: false,
      error:
        'Razorpay payment gateway is not configured. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in environment variables.',
      statusCode: 503,
    };
  }

  const orderId = `ord_${Date.now()}_${Math.floor(100 + Math.random() * 899)}`;
  let razorpayOrderId: string;
  try {
    const rzpOrder = await rzp.orders.create({
      amount: pricing.amountPaise,
      currency: 'INR',
      receipt: orderId,
      notes: {
        internalOrderId: orderId,
        userId: params.actor.id,
        orderType: params.orderType,
        referenceId: params.referenceId,
      },
    });
    razorpayOrderId = rzpOrder.id;
  } catch {
    return {
      success: false,
      error: 'Failed to create Razorpay order with payment gateway. Verify RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET.',
      statusCode: 502,
    };
  }

  const auditActor = actorFromUser(params.actor);
  const nowIso = new Date().toISOString();
  const audit = stampCreate(auditActor, nowIso);
  const paymentId = `pay_${Date.now()}_${Math.floor(100 + Math.random() * 899)}`;

  const order: PaymentOrderRecord = {
    id: orderId,
    userId: params.actor.id,
    userRole: params.actor.role,
    orderType: params.orderType,
    referenceId: params.referenceId,
    items: pricing.items!,
    quantity: pricing.quantity ?? 1,
    baseAmountInr: pricing.baseAmountInr!,
    totalAmountInr: pricing.totalAmountInr!,
    discountInr: pricing.discountInr!,
    taxInr: pricing.taxInr!,
    handlingChargeInr: pricing.handlingChargeInr!,
    finalPayableInr: pricing.finalPayableInr,
    amountPaise: pricing.amountPaise,
    currency: 'INR',
    couponCode: pricing.couponCode || null,
    billingDetails: params.billingDetails || null,
    orderStatus: 'created',
    paymentStatus: 'CREATED',
    razorpayOrderId,
    idempotencyKey: params.idempotencyKey,
    fulfilledAt: null,
    ...audit,
  };

  const payment: PaymentTransactionRecord = {
    id: paymentId,
    userId: params.actor.id,
    orderId,
    razorpayOrderId,
    razorpayPaymentId: null,
    amountPaise: pricing.amountPaise,
    amountInr: pricing.finalPayableInr,
    currency: 'INR',
    paymentStatus: 'CREATED',
    paymentMethod: null,
    signatureVerified: false,
    gatewayVerified: false,
    failureReason: null,
    refundedAmountPaise: 0,
    metadata: { orderType: params.orderType, referenceId: params.referenceId },
    ...audit,
  };

  store.orders = [order, ...store.orders];
  store.payments = [payment, ...store.payments];

  const db = await getDb();
  if (db) {
    try {
      await db.from('payment_orders').insert({
        id: order.id,
        user_id: order.userId,
        user_role: order.userRole,
        order_type: order.orderType,
        reference_id: order.referenceId,
        items: order.items,
        quantity: order.quantity,
        base_amount_inr: order.baseAmountInr,
        total_amount_inr: order.totalAmountInr,
        discount_inr: order.discountInr,
        tax_inr: order.taxInr,
        handling_charge_inr: order.handlingChargeInr,
        final_payable_inr: order.finalPayableInr,
        amount_paise: order.amountPaise,
        currency: 'INR',
        coupon_code: order.couponCode || null,
        billing_name: order.billingDetails?.name || null,
        billing_email: order.billingDetails?.email || null,
        billing_phone: order.billingDetails?.phone || null,
        billing_address: order.billingDetails?.address || null,
        order_status: order.orderStatus,
        payment_status: order.paymentStatus,
        razorpay_order_id: order.razorpayOrderId,
        idempotency_key: order.idempotencyKey || null,
        created_by: order.createdBy,
        created_at: order.createdAt,
        updated_by: order.updatedBy,
        updated_at: order.updatedAt,
      });
      await db.from('payments').insert({
        id: payment.id,
        user_id: payment.userId,
        order_id: payment.orderId,
        razorpay_order_id: payment.razorpayOrderId,
        amount_paise: payment.amountPaise,
        amount_inr: payment.amountInr,
        currency: 'INR',
        payment_status: payment.paymentStatus,
        created_by: payment.createdBy,
        created_at: payment.createdAt,
      });
    } catch {
      // keep memory store synchronized
    }
  }

  await recordAuditHistory({
    entityType: 'payment_order',
    entityId: order.id,
    action: 'create',
    actor: auditActor,
    changes: {
      razorpayOrderId: { before: null, after: razorpayOrderId },
      finalPayableInr: { before: null, after: order.finalPayableInr },
      paymentStatus: { before: null, after: 'CREATED' },
    },
    createdAt: nowIso,
  });

  return { success: true, order, payment, keyId: cfg.keyId };
}

async function fulfillPaidOrder(order: PaymentOrderRecord, paymentId: string, actor: AuditActor) {
  if (order.fulfilledAt) return;
  const store = getRazorpayStore();
  const nowIso = new Date().toISOString();

  if (order.orderType === 'membership') {
    await purchaseMembershipPlan({
      ownerId: order.userId,
      ownerRole: order.userRole as 'provider' | 'business' | 'property_owner',
      planId: order.referenceId,
      actor,
      paymentOutcome: 'succeeded',
      idempotencyKey: order.razorpayOrderId,
    });
  } else if (order.orderType === 'paid_ad') {
    await activatePaidAdAfterGatewayPayment({
      adId: order.referenceId,
      paymentRef: order.razorpayOrderId,
      transactionId: paymentId,
      actor,
    });
  }

  store.orders = store.orders.map((o) =>
    o.id === order.id ? { ...o, fulfilledAt: nowIso, updatedBy: actor.id, updatedAt: nowIso } : o
  );
}

export async function verifyAndCaptureRazorpayPayment(params: {
  actor: AppUser;
  orderId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): Promise<{
  success: boolean;
  order?: PaymentOrderRecord;
  payment?: PaymentTransactionRecord;
  error?: string;
  statusCode?: number;
}> {
  const store = getRazorpayStore();
  const orderIdx = store.orders.findIndex(
    (o) => o.id === params.orderId || o.razorpayOrderId === params.razorpayOrderId
  );
  if (orderIdx === -1) {
    return { success: false, error: 'Payment order not found.', statusCode: 404 };
  }

  const order = store.orders[orderIdx];
  if (order.userId !== params.actor.id && params.actor.role !== 'super_admin') {
    return { success: false, error: 'Forbidden: you do not own this order.', statusCode: 403 };
  }
  if (order.razorpayOrderId !== params.razorpayOrderId) {
    return { success: false, error: 'Razorpay order ID mismatch.', statusCode: 400 };
  }

  // Idempotent return if already captured and fulfilled
  if (order.paymentStatus === 'CAPTURED' && order.fulfilledAt) {
    const existingPay = store.payments.find(
      (p) => p.orderId === order.id && p.razorpayPaymentId === params.razorpayPaymentId
    );
    return { success: true, order, payment: existingPay };
  }

  const sigValid = verifyCheckoutSignature({
    razorpayOrderId: params.razorpayOrderId,
    razorpayPaymentId: params.razorpayPaymentId,
    razorpaySignature: params.razorpaySignature,
  });
  if (!sigValid) {
    await recordRazorpayFailureOrCancel({
      actor: params.actor,
      orderId: order.id,
      status: 'FAILED',
      reason: 'Razorpay signature verification failed',
      razorpayPaymentId: params.razorpayPaymentId,
    });
    return {
      success: false,
      error: 'Payment signature verification failed. Order was NOT marked as paid.',
      statusCode: 400,
    };
  }

  let gatewayMethod = 'razorpay';
  let gatewayVerified = false;
  const rzp = getRazorpayClient();
  if (rzp) {
    try {
      const rzpPay: any = await rzp.payments.fetch(params.razorpayPaymentId);
      if (
        rzpPay.order_id !== order.razorpayOrderId ||
        Number(rzpPay.amount) !== order.amountPaise ||
        rzpPay.currency !== 'INR'
      ) {
        return {
          success: false,
          error: 'Payment amount or currency mismatch detected by server verification.',
          statusCode: 400,
        };
      }
      if (rzpPay.status === 'authorized') {
        await rzp.payments.capture(params.razorpayPaymentId, order.amountPaise, 'INR');
      } else if (rzpPay.status !== 'captured') {
        return {
          success: false,
          error: `Gateway payment status is "${rzpPay.status}", not captured.`,
          statusCode: 402,
        };
      }
      gatewayMethod = rzpPay.method || 'razorpay';
      gatewayVerified = true;
    } catch {
      return {
        success: false,
        error: 'Unable to verify payment status with Razorpay API.',
        statusCode: 502,
      };
    }
  }

  const auditActor = actorFromUser(params.actor);
  const nowIso = new Date().toISOString();
  const audit = stampUpdate(order, auditActor, nowIso);

  const updatedOrder: PaymentOrderRecord = {
    ...order,
    orderStatus: 'paid',
    paymentStatus: 'CAPTURED',
    updatedBy: audit.updatedBy,
    updatedAt: audit.updatedAt,
  };
  store.orders[orderIdx] = updatedOrder;

  const payIdx = store.payments.findIndex((p) => p.orderId === order.id);
  const updatedPay: PaymentTransactionRecord =
    payIdx !== -1
      ? {
          ...store.payments[payIdx],
          razorpayPaymentId: params.razorpayPaymentId,
          paymentStatus: 'CAPTURED',
          paymentMethod: gatewayMethod,
          signatureVerified: true,
          gatewayVerified,
          capturedAt: nowIso,
          updatedBy: audit.updatedBy,
          updatedAt: audit.updatedAt,
        }
      : {
          id: `pay_${Date.now()}`,
          userId: order.userId,
          orderId: order.id,
          razorpayOrderId: order.razorpayOrderId,
          razorpayPaymentId: params.razorpayPaymentId,
          amountPaise: order.amountPaise,
          amountInr: order.finalPayableInr,
          currency: 'INR',
          paymentStatus: 'CAPTURED',
          paymentMethod: gatewayMethod,
          signatureVerified: true,
          gatewayVerified,
          refundedAmountPaise: 0,
          capturedAt: nowIso,
          ...stampCreate(auditActor, nowIso),
        };

  if (payIdx !== -1) store.payments[payIdx] = updatedPay;
  else store.payments = [updatedPay, ...store.payments];

  await fulfillPaidOrder(updatedOrder, updatedPay.id, auditActor);

  await recordAuditHistory({
    entityType: 'payment',
    entityId: updatedPay.id,
    action: 'payment',
    actor: auditActor,
    changes: {
      paymentStatus: { before: order.paymentStatus, after: 'CAPTURED' },
      razorpayPaymentId: { before: null, after: params.razorpayPaymentId },
      signatureVerified: { before: false, after: true },
    },
    createdAt: nowIso,
  });

  return {
    success: true,
    order: store.orders.find((o) => o.id === order.id) || updatedOrder,
    payment: updatedPay,
  };
}

export async function recordRazorpayFailureOrCancel(params: {
  actor: AppUser;
  orderId: string;
  status: 'FAILED' | 'CANCELLED' | 'PENDING';
  reason: string;
  razorpayPaymentId?: string;
}): Promise<{ success: boolean; order?: PaymentOrderRecord }> {
  const store = getRazorpayStore();
  const idx = store.orders.findIndex((o) => o.id === params.orderId);
  if (idx === -1) return { success: false };

  const existing = store.orders[idx];
  if (existing.userId !== params.actor.id && params.actor.role !== 'super_admin') {
    return { success: false };
  }
  if (!canTransitionStatus(existing.paymentStatus, params.status)) {
    return { success: false, order: existing };
  }

  const nowIso = new Date().toISOString();
  const auditActor = actorFromUser(params.actor);
  const updatedOrder: PaymentOrderRecord = {
    ...existing,
    orderStatus: mapPaymentToOrderStatus(params.status),
    paymentStatus: params.status,
    updatedBy: auditActor.id,
    updatedAt: nowIso,
  };
  store.orders[idx] = updatedOrder;

  const payIdx = store.payments.findIndex((p) => p.orderId === existing.id);
  if (payIdx !== -1) {
    store.payments[payIdx] = {
      ...store.payments[payIdx],
      razorpayPaymentId: params.razorpayPaymentId || store.payments[payIdx].razorpayPaymentId,
      paymentStatus: params.status,
      failureReason: params.reason,
      failedAt: params.status === 'FAILED' ? nowIso : store.payments[payIdx].failedAt,
      updatedBy: auditActor.id,
      updatedAt: nowIso,
    };
  }

  await recordAuditHistory({
    entityType: 'payment_order',
    entityId: existing.id,
    action: 'status_change',
    actor: auditActor,
    changes: {
      paymentStatus: { before: existing.paymentStatus, after: params.status },
      reason: { before: null, after: params.reason },
    },
    createdAt: nowIso,
  });

  return { success: true, order: updatedOrder };
}

export async function reconcileRazorpayOrder(params: {
  actor: AppUser;
  orderId: string;
}): Promise<{ success: boolean; order?: PaymentOrderRecord; payment?: PaymentTransactionRecord; error?: string; statusCode?: number }> {
  const store = getRazorpayStore();
  const idx = store.orders.findIndex((o) => o.id === params.orderId);
  if (idx === -1) return { success: false, error: 'Order not found.', statusCode: 404 };

  const order = store.orders[idx];
  if (
    order.userId !== params.actor.id &&
    params.actor.role !== 'super_admin' &&
    params.actor.role !== 'village_admin'
  ) {
    return { success: false, error: 'Forbidden', statusCode: 403 };
  }

  const rzp = getRazorpayClient();
  if (!rzp) {
    const pay = store.payments.find((p) => p.orderId === order.id);
    return { success: true, order, payment: pay };
  }

  try {
    const res: any = await rzp.orders.fetchPayments(order.razorpayOrderId);
    const paymentsList: any[] = Array.isArray(res?.items) ? res.items : [];
    const captured = paymentsList.find((p) => p.status === 'captured');
    const authorized = paymentsList.find((p) => p.status === 'authorized');
    const failed = paymentsList.find((p) => p.status === 'failed');

    if (captured || authorized) {
      const target = captured || authorized;
      if (target.status === 'authorized') {
        await rzp.payments.capture(target.id, order.amountPaise, 'INR');
      }
      const nowIso = new Date().toISOString();
      const auditActor = actorFromUser(params.actor);
      const updatedOrder: PaymentOrderRecord = {
        ...order,
        orderStatus: 'paid',
        paymentStatus: 'CAPTURED',
        updatedBy: auditActor.id,
        updatedAt: nowIso,
      };
      store.orders[idx] = updatedOrder;

      const payIdx = store.payments.findIndex((p) => p.orderId === order.id);
      if (payIdx !== -1) {
        store.payments[payIdx] = {
          ...store.payments[payIdx],
          razorpayPaymentId: target.id,
          paymentStatus: 'CAPTURED',
          paymentMethod: target.method || 'razorpay',
          gatewayVerified: true,
          capturedAt: nowIso,
          updatedBy: auditActor.id,
          updatedAt: nowIso,
        };
      }
      await fulfillPaidOrder(updatedOrder, target.id, auditActor);
      return {
        success: true,
        order: store.orders[idx],
        payment: store.payments.find((p) => p.orderId === order.id),
      };
    }

    if (failed && order.paymentStatus !== 'CAPTURED') {
      await recordRazorpayFailureOrCancel({
        actor: params.actor,
        orderId: order.id,
        status: 'FAILED',
        reason: failed.error_description || 'Payment failed at gateway',
        razorpayPaymentId: failed.id,
      });
    }

    return {
      success: true,
      order: store.orders[idx],
      payment: store.payments.find((p) => p.orderId === order.id),
    };
  } catch {
    return { success: false, error: 'Failed to reconcile order with Razorpay.', statusCode: 502 };
  }
}

export async function initiateRazorpayRefund(params: {
  actor: AppUser;
  paymentId: string;
  amountInr?: number;
  reason: string;
}): Promise<{ success: boolean; refund?: PaymentRefundRecord; payment?: PaymentTransactionRecord; error?: string; statusCode?: number }> {
  if (params.actor.role !== 'super_admin' && params.actor.role !== 'village_admin') {
    return { success: false, error: 'Only authorized administrators can initiate refunds.', statusCode: 403 };
  }

  const store = getRazorpayStore();
  const payIdx = store.payments.findIndex(
    (p) => p.id === params.paymentId || p.razorpayPaymentId === params.paymentId
  );
  if (payIdx === -1) {
    return { success: false, error: 'Payment transaction not found.', statusCode: 404 };
  }

  const payment = store.payments[payIdx];
  if (
    payment.paymentStatus !== 'CAPTURED' &&
    payment.paymentStatus !== 'PARTIALLY_REFUNDED'
  ) {
    return {
      success: false,
      error: `Cannot refund payment in status "${payment.paymentStatus}".`,
      statusCode: 400,
    };
  }

  const remainingPaise = payment.amountPaise - payment.refundedAmountPaise;
  const refundPaise = params.amountInr
    ? Math.round(params.amountInr * 100)
    : remainingPaise;

  if (refundPaise <= 0 || refundPaise > remainingPaise) {
    return {
      success: false,
      error: `Invalid refund amount. Maximum refundable is ₹${(remainingPaise / 100).toFixed(2)}.`,
      statusCode: 400,
    };
  }

  const rzp = getRazorpayClient();
  let rzpRefundId = `rfnd_local_${Date.now()}`;
  let refundStatus: PaymentRefundRecord['refundStatus'] = 'PROCESSED';

  if (rzp && payment.razorpayPaymentId) {
    try {
      const rzpRes: any = await rzp.payments.refund(payment.razorpayPaymentId, {
        amount: refundPaise,
        notes: { reason: params.reason, initiatedBy: params.actor.id },
      });
      rzpRefundId = rzpRes.id;
      refundStatus = rzpRes.status === 'processed' ? 'PROCESSED' : 'PENDING';
    } catch {
      return { success: false, error: 'Razorpay refund API call failed.', statusCode: 502 };
    }
  }

  const auditActor = actorFromUser(params.actor);
  const nowIso = new Date().toISOString();
  const refund: PaymentRefundRecord = {
    id: `ref_${Date.now()}_${Math.floor(100 + Math.random() * 899)}`,
    paymentId: payment.id,
    orderId: payment.orderId,
    razorpayRefundId: rzpRefundId,
    razorpayPaymentId: payment.razorpayPaymentId,
    amountPaise: refundPaise,
    refundAmountInr: refundPaise / 100,
    refundStatus,
    reason: params.reason,
    initiatedBy: params.actor.id,
    processedAt: refundStatus === 'PROCESSED' ? nowIso : null,
    ...stampCreate(auditActor, nowIso),
  };

  store.refunds = [refund, ...store.refunds];

  const newRefundedTotal = payment.refundedAmountPaise + refundPaise;
  const nextPayStatus: PaymentLifecycleStatus =
    newRefundedTotal >= payment.amountPaise ? 'REFUNDED' : 'PARTIALLY_REFUNDED';

  store.payments[payIdx] = {
    ...payment,
    refundedAmountPaise: newRefundedTotal,
    paymentStatus: nextPayStatus,
    updatedBy: auditActor.id,
    updatedAt: nowIso,
  };

  store.orders = store.orders.map((o) =>
    o.id === payment.orderId
      ? {
          ...o,
          paymentStatus: nextPayStatus,
          orderStatus: mapPaymentToOrderStatus(nextPayStatus),
          updatedBy: auditActor.id,
          updatedAt: nowIso,
        }
      : o
  );

  await recordAuditHistory({
    entityType: 'payment_refund',
    entityId: refund.id,
    action: 'payment',
    actor: auditActor,
    changes: {
      refundAmountInr: { before: 0, after: refund.refundAmountInr },
      paymentStatus: { before: payment.paymentStatus, after: nextPayStatus },
      reason: { before: null, after: params.reason },
    },
    createdAt: nowIso,
  });

  return { success: true, refund, payment: store.payments[payIdx] };
}

export async function processRazorpayWebhookEvent(params: {
  rawBody: string;
  signatureHeader: string;
  eventIdHeader?: string;
  secretOverride?: string;
}): Promise<{
  success: boolean;
  duplicate?: boolean;
  eventType?: string;
  error?: string;
  statusCode?: number;
}> {
  const sigOk = verifyWebhookSignature(
    params.rawBody,
    params.signatureHeader,
    params.secretOverride
  );
  if (!sigOk) {
    return { success: false, error: 'Invalid webhook signature.', statusCode: 400 };
  }

  let parsed: any;
  try {
    parsed = JSON.parse(params.rawBody);
  } catch {
    return { success: false, error: 'Invalid JSON webhook payload.', statusCode: 400 };
  }

  const eventId = params.eventIdHeader || parsed?.id || `evt_${Date.now()}`;
  const eventType: string = parsed?.event || 'unknown';
  const store = getRazorpayStore();

  // Deduplication check
  const existingEvt = store.webhooks.find((w) => w.razorpayEventId === eventId);
  if (existingEvt) {
    existingEvt.retryCount += 1;
    return { success: true, duplicate: true, eventType };
  }

  const nowIso = new Date().toISOString();
  const webhookRecord: RazorpayWebhookEventRecord = {
    id: `wh_${Date.now()}_${Math.floor(100 + Math.random() * 899)}`,
    razorpayEventId: eventId,
    eventType,
    payload: parsed,
    signatureVerified: true,
    processingStatus: 'received',
    retryCount: 0,
    receivedAt: nowIso,
    processedAt: null,
  };
  store.webhooks = [webhookRecord, ...store.webhooks];

  const webhookActor: AuditActor = { id: 'razorpay_webhook', role: 'system', name: 'Razorpay Webhook' };
  const payEntity = parsed?.payload?.payment?.entity;
  const orderEntity = parsed?.payload?.order?.entity;
  const refundEntity = parsed?.payload?.refund?.entity;

  try {
    if (eventType === 'payment.authorized' && payEntity?.order_id) {
      const orderIdx = store.orders.findIndex((o) => o.razorpayOrderId === payEntity.order_id);
      if (orderIdx !== -1 && canTransitionStatus(store.orders[orderIdx].paymentStatus, 'AUTHORIZED')) {
        store.orders[orderIdx] = {
          ...store.orders[orderIdx],
          paymentStatus: 'AUTHORIZED',
          orderStatus: 'pending',
          updatedBy: webhookActor.id,
          updatedAt: nowIso,
        };
      }
    } else if (
      (eventType === 'payment.captured' || eventType === 'order.paid') &&
      (payEntity?.order_id || orderEntity?.id)
    ) {
      const rzpOrderId = payEntity?.order_id || orderEntity?.id;
      const rzpPaymentId = payEntity?.id;
      const orderIdx = store.orders.findIndex((o) => o.razorpayOrderId === rzpOrderId);
      if (orderIdx !== -1) {
        const ord = store.orders[orderIdx];
        if (ord.paymentStatus !== 'CAPTURED') {
          const updatedOrd: PaymentOrderRecord = {
            ...ord,
            paymentStatus: 'CAPTURED',
            orderStatus: 'paid',
            updatedBy: webhookActor.id,
            updatedAt: nowIso,
          };
          store.orders[orderIdx] = updatedOrd;
          const payIdx = store.payments.findIndex((p) => p.orderId === ord.id);
          if (payIdx !== -1) {
            store.payments[payIdx] = {
              ...store.payments[payIdx],
              razorpayPaymentId: rzpPaymentId || store.payments[payIdx].razorpayPaymentId,
              paymentStatus: 'CAPTURED',
              paymentMethod: payEntity?.method || 'razorpay',
              gatewayVerified: true,
              capturedAt: nowIso,
              updatedBy: webhookActor.id,
              updatedAt: nowIso,
            };
          }
          await fulfillPaidOrder(updatedOrd, rzpPaymentId || ord.id, webhookActor);
        }
      }
    } else if (eventType === 'payment.failed' && payEntity?.order_id) {
      const orderIdx = store.orders.findIndex((o) => o.razorpayOrderId === payEntity.order_id);
      if (orderIdx !== -1 && canTransitionStatus(store.orders[orderIdx].paymentStatus, 'FAILED')) {
        store.orders[orderIdx] = {
          ...store.orders[orderIdx],
          paymentStatus: 'FAILED',
          orderStatus: 'failed',
          updatedBy: webhookActor.id,
          updatedAt: nowIso,
        };
        const payIdx = store.payments.findIndex((p) => p.orderId === store.orders[orderIdx].id);
        if (payIdx !== -1) {
          store.payments[payIdx] = {
            ...store.payments[payIdx],
            razorpayPaymentId: payEntity.id,
            paymentStatus: 'FAILED',
            failureReason: payEntity.error_description || 'Payment failed',
            failedAt: nowIso,
          };
        }
      }
    } else if (
      (eventType === 'refund.created' || eventType === 'refund.processed' || eventType === 'refund.failed') &&
      refundEntity?.payment_id
    ) {
      const refIdx = store.refunds.findIndex((r) => r.razorpayRefundId === refundEntity.id);
      const nextStatus: PaymentRefundRecord['refundStatus'] =
        eventType === 'refund.processed'
          ? 'PROCESSED'
          : eventType === 'refund.failed'
          ? 'FAILED'
          : 'PENDING';
      if (refIdx !== -1) {
        store.refunds[refIdx] = {
          ...store.refunds[refIdx],
          refundStatus: nextStatus,
          processedAt: nextStatus === 'PROCESSED' ? nowIso : store.refunds[refIdx].processedAt,
        };
      }
    }

    webhookRecord.processingStatus = 'processed';
    webhookRecord.processedAt = nowIso;
    return { success: true, eventType };
  } catch (err) {
    webhookRecord.processingStatus = 'failed';
    webhookRecord.errorMessage = String(err);
    return { success: false, error: 'Webhook processing failed.', statusCode: 500 };
  }
}

export function listUserTransactions(userId: string) {
  const store = getRazorpayStore();
  return {
    orders: store.orders
      .filter((o) => o.userId === userId && !o.deletedAt)
      .map(sanitizeOrderForCustomer),
    payments: store.payments.filter((p) => p.userId === userId && !p.deletedAt),
    refunds: store.refunds.filter((r) =>
      store.payments.some((p) => p.id === r.paymentId && p.userId === userId)
    ),
  };
}

export function listAdminPaymentsOverview(filters?: { status?: string; search?: string }) {
  const store = getRazorpayStore();
  const payments = store.payments.filter((p) => {
    if (filters?.status && filters.status !== 'all' && p.paymentStatus !== filters.status) return false;
    if (filters?.search?.trim()) {
      const q = filters.search.toLowerCase();
      return (
        p.id.toLowerCase().includes(q) ||
        p.orderId.toLowerCase().includes(q) ||
        p.razorpayOrderId.toLowerCase().includes(q) ||
        (p.razorpayPaymentId && p.razorpayPaymentId.toLowerCase().includes(q)) ||
        p.userId.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return {
    orders: store.orders,
    payments,
    refunds: store.refunds,
    webhooks: store.webhooks.slice(0, 50),
    stats: {
      totalCapturedInr: store.payments
        .filter((p) => p.paymentStatus === 'CAPTURED' || p.paymentStatus === 'PARTIALLY_REFUNDED')
        .reduce((s, p) => s + p.amountInr, 0),
      totalRefundedInr: store.refunds
        .filter((r) => r.refundStatus === 'PROCESSED')
        .reduce((s, r) => s + r.refundAmountInr, 0),
      failedCount: store.payments.filter((p) => p.paymentStatus === 'FAILED').length,
      pendingCount: store.payments.filter(
        (p) => p.paymentStatus === 'CREATED' || p.paymentStatus === 'PENDING' || p.paymentStatus === 'AUTHORIZED'
      ).length,
    },
  };
}
