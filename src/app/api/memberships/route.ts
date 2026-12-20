import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getServerSessionUser, requireApiAuth } from '@/lib/auth/session';
import {
  getMembershipForOwner,
  getTotalPlatformEarnings,
  listMembershipPlans,
  purchaseMembershipPlan,
} from '@/lib/db/memberships';

const purchaseSchema = z.object({
  planId: z.string().trim().min(2).max(64),
});

export async function GET() {
  const user = await getServerSessionUser();
  const role = user?.role || 'guest';

  // Customers are completely free — never expose subscription purchase prompts to customer role
  if (role === 'customer') {
    return NextResponse.json({
      customerFree: true,
      plans: [],
      membership: null,
      totalPlatformEarnings: null,
    });
  }

  const plans = await listMembershipPlans();
  const membership =
    user && (user.role === 'provider' || user.role === 'business')
      ? await getMembershipForOwner(user.id)
      : null;

  // Strictly aggregate sum of succeeded membership payments (never exposing individual payments)
  const totalPlatformEarnings =
    user && (user.role === 'provider' || user.role === 'business' || user.role === 'village_admin' || user.role === 'super_admin')
      ? await getTotalPlatformEarnings()
      : null;

  return NextResponse.json({
    customerFree: false,
    plans,
    membership,
    totalPlatformEarnings,
  });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(['provider', 'business']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = await request.json();
    const parsed = purchaseSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Please select a valid membership plan.' }, { status: 400 });
    }

    const result = await purchaseMembershipPlan({
      ownerId: auth.user.id,
      ownerRole: auth.user.role as 'provider' | 'business',
      planId: parsed.data.planId,
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: result.statusCode || 400 });
    }

    return NextResponse.json(
      {
        success: true,
        membership: result.membership,
        totalPlatformEarnings: result.totalPlatformEarnings,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: 'Unable to process membership purchase.' }, { status: 500 });
  }
}
