import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/auth/session';
import { stripClientAuditFields } from '@/lib/db/audit';
import {
  recordRazorpayFailureOrCancel,
  sanitizeOrderForCustomer,
  verifyAndCaptureRazorpayPayment,
} from '@/lib/db/razorpayStore';

const verifySchema = z.object({
  orderId: z.string().trim().min(2).max(120),
  razorpayOrderId: z.string().trim().min(2).max(120),
  razorpayPaymentId: z.string().trim().min(2).max(120),
  razorpaySignature: z.string().trim().min(10).max(256),
});

const failureSchema = z.object({
  orderId: z.string().trim().min(2).max(120),
  status: z.enum(['FAILED', 'CANCELLED', 'PENDING']),
  reason: z.string().trim().max(300).default('Checkout cancelled or failed'),
  razorpayPaymentId: z.string().trim().max(120).optional(),
});

export async function POST(request: Request) {
  const auth = await requireApiAuth([
    'customer',
    'provider',
    'business',
    'property_owner',
    'village_admin',
    'super_admin',
  ]);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = stripClientAuditFields(await request.json());
    const parsed = verifySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid payment verification payload.' },
        { status: 400 }
      );
    }

    const result = await verifyAndCaptureRazorpayPayment({
      actor: auth.user,
      orderId: parsed.data.orderId,
      razorpayOrderId: parsed.data.razorpayOrderId,
      razorpayPaymentId: parsed.data.razorpayPaymentId,
      razorpaySignature: parsed.data.razorpaySignature,
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: result.statusCode || 400 });
    }

    return NextResponse.json({
      success: true,
      order: result.order ? sanitizeOrderForCustomer(result.order) : undefined,
      payment: result.payment,
    });
  } catch {
    return NextResponse.json({ error: 'Unable to verify payment signature.' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth([
    'customer',
    'provider',
    'business',
    'property_owner',
    'village_admin',
    'super_admin',
  ]);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = stripClientAuditFields(await request.json());
    const parsed = failureSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid status update payload.' }, { status: 400 });
    }

    const res = await recordRazorpayFailureOrCancel({
      actor: auth.user,
      orderId: parsed.data.orderId,
      status: parsed.data.status,
      reason: parsed.data.reason,
      razorpayPaymentId: parsed.data.razorpayPaymentId,
    });

    return NextResponse.json({ success: res.success, order: res.order });
  } catch {
    return NextResponse.json({ error: 'Unable to update payment status.' }, { status: 500 });
  }
}
