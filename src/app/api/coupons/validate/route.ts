import { NextResponse } from 'next/server';
import { z } from 'zod';
import { validateSignupCoupon } from '@/lib/db/coupons';
import { checkRateLimit, extractClientIp, rateLimitErrorResponse } from '@/lib/security/rateLimit';

const validateSchema = z.object({
  code: z.string().trim().min(1, 'Coupon Is Invalid').max(40),
  role: z.enum(['customer', 'provider']).optional(),
});

export async function POST(request: Request) {
  const ip = extractClientIp(request);
  const rl = checkRateLimit(`coupons:validate:${ip}`, 30, 60_000);
  if (!rl.allowed) return rateLimitErrorResponse(rl.resetInSeconds);

  try {
    const raw = await request.json();
    const parsed = validateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ valid: false, error: 'Coupon Is Invalid' }, { status: 400 });
    }

    const res = await validateSignupCoupon(parsed.data.code, parsed.data.role);
    if (!res.valid) {
      const exactError = res.error === 'Coupon Is Expired' ? 'Coupon Is Expired' : 'Coupon Is Invalid';
      return NextResponse.json({ valid: false, error: exactError }, { status: 400 });
    }

    return NextResponse.json({
      valid: true,
      code: res.code,
      benefitLabel: 'Coupon Applied Successfully',
      message: 'Coupon Applied Successfully',
    });
  } catch {
    return NextResponse.json({ valid: false, error: 'Coupon Is Invalid' }, { status: 500 });
  }
}
