import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/auth/session';
import { stripClientAuditFields } from '@/lib/db/audit';
import { getRazorpayStore, initiateRazorpayRefund } from '@/lib/db/razorpayStore';
import { sanitizeText } from '@/lib/security/sanitize';

export const dynamic = 'force-dynamic';

const refundSchema = z.object({
  paymentId: z.string().trim().min(2).max(120),
  amountInr: z.number().positive().optional(),
  reason: z.string().trim().min(3, 'Refund reason is required').max(300),
});

export async function GET() {
  const auth = await requireApiAuth(['village_admin', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  const store = getRazorpayStore();
  return NextResponse.json({ items: store.refunds, total: store.refunds.length });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(['village_admin', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = stripClientAuditFields(await request.json());
    const parsed = refundSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid refund request.' },
        { status: 400 }
      );
    }

    const res = await initiateRazorpayRefund({
      actor: auth.user,
      paymentId: parsed.data.paymentId,
      amountInr: parsed.data.amountInr,
      reason: sanitizeText(parsed.data.reason, 300),
    });

    if (!res.success) {
      return NextResponse.json({ error: res.error }, { status: res.statusCode || 400 });
    }

    return NextResponse.json({
      success: true,
      refund: res.refund,
      payment: res.payment,
    });
  } catch {
    return NextResponse.json({ error: 'Unable to initiate refund.' }, { status: 500 });
  }
}
