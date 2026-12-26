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

export async function GET(request: Request) {
  const auth = await requireApiAuth();
  if ('errorResponse' in auth) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const month = Number(searchParams.get('month') || 11);
  const year = Number(searchParams.get('year') || 2026);

  return NextResponse.json(await getRewardsSnapshot(auth.user, month, year));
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
      parsed.data.month || 11,
      parsed.data.year || 2026
    );

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: result.statusCode || 400 });
    }

    return NextResponse.json({ success: true, claim: result.claim }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to claim monthly reward' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth(['village_admin', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = await request.json();
    const parsed = adminRewardActionSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid admin reward payload' }, { status: 400 });
    }

    const result = performAdminRewardAction(auth.user, {
      ...parsed.data,
      reason: parsed.data.reason ? sanitizeText(parsed.data.reason, 500) : undefined,
      fulfilledBy: parsed.data.fulfilledBy ? sanitizeText(parsed.data.fulfilledBy, 120) : undefined,
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: result.statusCode || 400 });
    }

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: 'Failed to update reward claim' }, { status: 500 });
  }
}
