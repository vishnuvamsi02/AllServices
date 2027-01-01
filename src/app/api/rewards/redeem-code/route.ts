import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/auth/session';
import {
  isCouponAssignedToActor,
  listRewardCoupons,
  lookupRewardCouponByCode,
  redeemRewardCouponCode,
} from '@/lib/db/coupons';
import { markClaimRedeemedByCode } from '@/lib/db/repository';
import type { RewardCouponStatus } from '@/data/types';

const redeemSchema = z.object({
  code: z.string().trim().min(4, 'Enter a valid reward coupon code.').max(40),
});

export async function GET(request: Request) {
  const auth = await requireApiAuth(['provider', 'business', 'village_admin', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code') || '';
  const isAdmin = auth.user.role === 'village_admin' || auth.user.role === 'super_admin';

  // Mode 1: List assigned coupons + overview stats (Provider/Business see ONLY their assigned coupons!)
  if (!code.trim()) {
    const statusParam = (searchParams.get('status') || 'ALL').toUpperCase() as RewardCouponStatus | 'ALL';
    const providerFilter = isAdmin ? searchParams.get('providerId') || undefined : auth.user.id;
    const customerFilter = isAdmin ? searchParams.get('customerId') || undefined : undefined;

    const allAssigned = await listRewardCoupons({
      assignedProviderId: providerFilter,
      customerId: customerFilter,
    });

    const filtered =
      statusParam && statusParam !== 'ALL'
        ? allAssigned.filter((c) => c.status === statusParam)
        : allAssigned;

    const summary = {
      total: allAssigned.length,
      active: allAssigned.filter((c) => c.status === 'ACTIVE').length,
      redeemed: allAssigned.filter((c) => c.status === 'REDEEMED').length,
      expired: allAssigned.filter((c) => c.status === 'EXPIRED').length,
    };

    return NextResponse.json({ items: filtered, summary });
  }

  // Mode 2: Verify a specific coupon code
  const coupon = await lookupRewardCouponByCode(code);
  if (!coupon) {
    return NextResponse.json(
      { error: `Coupon code "${code.trim().toUpperCase()}" not found.` },
      { status: 404 }
    );
  }

  // Strict provider/business ownership validation!
  if (!isAdmin && !isCouponAssignedToActor(auth.user, coupon)) {
    return NextResponse.json(
      {
        error: `Unauthorized: This coupon is assigned to ${coupon.assignedProviderName || coupon.storeName} and cannot be redeemed by your account.`,
      },
      { status: 403 }
    );
  }

  return NextResponse.json({ coupon });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(['provider', 'business']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = await request.json();
    const parsed = redeemSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid coupon code.' },
        { status: 400 }
      );
    }

    const res = await redeemRewardCouponCode(auth.user, parsed.data.code);
    if (!res.success || !res.coupon) {
      return NextResponse.json(
        { error: res.error || 'Unable to redeem coupon code.' },
        { status: res.statusCode || 400 }
      );
    }

    markClaimRedeemedByCode(res.coupon.code, auth.user.name, auth.user.id);

    return NextResponse.json({
      success: true,
      message: `Reward coupon ${res.coupon.code} redeemed successfully!`,
      coupon: res.coupon,
    });
  } catch {
    return NextResponse.json({ error: 'Unable to process coupon redemption.' }, { status: 500 });
  }
}
