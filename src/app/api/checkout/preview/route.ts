import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/auth/session';
import { resolveAuthoritativePricing } from '@/lib/db/razorpayStore';
import { checkRateLimit, extractClientIp, rateLimitErrorResponse } from '@/lib/security/rateLimit';

export const dynamic = 'force-dynamic';

const previewSchema = z.object({
  orderType: z.enum(['membership', 'paid_ad', 'service_booking']),
  referenceId: z.string().trim().min(2, 'Reference ID is required').max(120),
  quantity: z.number().int().min(1).max(20).optional().default(1),
  couponCode: z.string().trim().max(40).optional().nullable(),
});

export async function POST(request: Request) {
  const ip = extractClientIp(request);
  const rl = checkRateLimit(`checkout:preview:${ip}`, 40, 60_000);
  if (!rl.allowed) return rateLimitErrorResponse(rl.resetInSeconds);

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
    const body = await request.json();
    const parsed = previewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid checkout preview request.' },
        { status: 400 }
      );
    }

    const pricing = await resolveAuthoritativePricing({
      orderType: parsed.data.orderType,
      referenceId: parsed.data.referenceId,
      userRole: auth.user.role,
      quantity: parsed.data.quantity,
      couponCode: parsed.data.couponCode,
    });

    if (!pricing.success) {
      return NextResponse.json(
        { error: pricing.error || 'Unable to compute checkout pricing.' },
        { status: pricing.statusCode || 400 }
      );
    }

    // Transparent checkout breakdown for customer summary
    return NextResponse.json({
      success: true,
      orderType: parsed.data.orderType,
      referenceId: parsed.data.referenceId,
      items: pricing.items,
      quantity: pricing.quantity ?? 1,
      originalAmountInr: pricing.totalAmountInr,
      discountInr: pricing.discountInr ?? 0,
      handlingChargeInr: pricing.handlingChargeInr ?? 0,
      taxInr: pricing.taxInr ?? 0,
      couponCode: pricing.couponCode ?? null,
      couponLabel: pricing.couponLabel ?? null,
      finalPayableInr: pricing.finalPayableInr,
      amountPaise: pricing.amountPaise,
      currency: 'INR',
      prefill: {
        name: auth.user.name || '',
        email: auth.user.email || '',
        phone: auth.user.phone || '',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Unable to load checkout summary.' }, { status: 500 });
  }
}
