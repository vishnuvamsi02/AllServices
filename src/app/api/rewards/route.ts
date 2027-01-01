import { NextResponse } from 'next/server';
import { requireApiAuth } from '@/lib/auth/session';
import {
  getRewardsSnapshot,
  performAdminRewardAction,
  submitCustomerRewardClaim,
} from '@/lib/db/repository';
import {
  adminRewardActionSchema,
  claimRewardSchema,
  sanitizeText,
} from '@/lib/security/sanitize';
import type { RewardCouponStatus } from '@/data/types';

export async function GET(request: Request) {
  const auth = await requireApiAuth();
  if ('errorResponse' in auth) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const month = Number(searchParams.get('month') || 11);
  const year = Number(searchParams.get('year') || 2026);
  const statusParam = (searchParams.get('status') || 'ALL').toUpperCase() as RewardCouponStatus | 'ALL';
  const providerId = searchParams.get('providerId') || undefined;
  const customerId = searchParams.get('customerId') || undefined;

  return NextResponse.json(
    await getRewardsSnapshot(auth.user, month, year, {
      status: ['ALL', 'ACTIVE', 'REDEEMED', 'EXPIRED'].includes(statusParam) ? statusParam : 'ALL',
      providerId: providerId || undefined,
      customerId: customerId || undefined,
    })
  );
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(['customer']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = await request.json();
    const parsed = claimRewardSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid reward selection' }, { status: 400 });
    }

    const result = await submitCustomerRewardClaim(
      auth.user,
      parsed.data.rewardId,
      parsed.data.month || new Date().getMonth() + 1,
      parsed.data.year || new Date().getFullYear()
    );

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: result.statusCode || 400 });
    }

    return NextResponse.json(
      { success: true, claim: result.claim, coupon: result.coupon, points: result.points },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: 'Failed to claim reward' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth(['village_admin', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = await request.json();
    const parsed = adminRewardActionSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid admin reward payload' },
        { status: 400 }
      );
    }

    const result = await performAdminRewardAction(auth.user, {
      ...parsed.data,
      name: parsed.data.name ? sanitizeText(parsed.data.name, 120) : undefined,
      teluguName: parsed.data.teluguName ? sanitizeText(parsed.data.teluguName, 120) : undefined,
      description: parsed.data.description ? sanitizeText(parsed.data.description, 600) : undefined,
      teluguDescription: parsed.data.teluguDescription ? sanitizeText(parsed.data.teluguDescription, 600) : undefined,
      storeName: parsed.data.storeName ? sanitizeText(parsed.data.storeName, 160) : undefined,
      redemptionLocation: parsed.data.redemptionLocation
        ? sanitizeText(parsed.data.redemptionLocation, 260)
        : undefined,
      redemptionInstructions: parsed.data.redemptionInstructions
        ? sanitizeText(parsed.data.redemptionInstructions, 600)
        : undefined,
      reason: parsed.data.reason ? sanitizeText(parsed.data.reason, 500) : undefined,
      fulfilledBy: parsed.data.fulfilledBy ? sanitizeText(parsed.data.fulfilledBy, 120) : undefined,
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: result.statusCode || 400 });
    }

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: 'Failed to update reward management' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth(['village_admin', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const rewardId = searchParams.get('rewardId') || '';
  if (!rewardId.trim()) {
    return NextResponse.json({ error: 'rewardId is required.' }, { status: 400 });
  }

  const result = await performAdminRewardAction(auth.user, {
    action: 'delete_reward',
    rewardId: rewardId.trim(),
  });

  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: result.statusCode || 400 });
  }

  return NextResponse.json(result);
}
