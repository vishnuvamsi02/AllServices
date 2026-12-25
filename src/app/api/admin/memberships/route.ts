import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/auth/session';
import { actorFromUser, stripClientAuditFields } from '@/lib/db/audit';
import {
  adminUpdateMembershipStatus,
  listAllMembershipsForAdmin,
  listMembershipPlans,
} from '@/lib/db/memberships';

export const dynamic = 'force-dynamic';

const adminActionSchema = z.object({
  ownerId: z.string().trim().min(2).max(120),
  ownerRole: z.enum(['provider', 'business', 'property_owner']),
  action: z.enum(['activate', 'suspend', 'cancel', 'expire']),
  planId: z.string().trim().max(64).optional(),
  reason: z.string().trim().max(300).optional(),
});

export async function GET(request: Request) {
  const auth = await requireApiAuth(['village_admin', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const role = searchParams.get('role') || undefined;
  const status = searchParams.get('status') || undefined;
  const requestedVillage = searchParams.get('villageId') || undefined;
  const villageId =
    auth.user.role === 'village_admin' ? auth.user.villageId || 'v_kaza' : requestedVillage;

  const [items, plans] = await Promise.all([
    listAllMembershipsForAdmin({ role, villageId, status }),
    listMembershipPlans(),
  ]);

  return NextResponse.json({ items, plans, total: items.length });
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth(['village_admin', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = stripClientAuditFields(await request.json());
    const parsed = adminActionSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid membership action' },
        { status: 400 }
      );
    }

    if (auth.user.role === 'village_admin') {
      const scopedList = await listAllMembershipsForAdmin({
        villageId: auth.user.villageId || 'v_kaza',
      });
      const inScope = scopedList.some((m) => m.ownerId === parsed.data.ownerId);
      if (!inScope) {
        return NextResponse.json(
          { error: 'Forbidden: Local Admin can only manage memberships within their assigned hub.' },
          { status: 403 }
        );
      }
      if (parsed.data.action === 'cancel' || parsed.data.action === 'expire') {
        return NextResponse.json(
          { error: 'Only Super Admin can cancel or expire memberships.' },
          { status: 403 }
        );
      }
    }

    const result = await adminUpdateMembershipStatus({
      actor: actorFromUser(auth.user),
      ownerId: parsed.data.ownerId,
      ownerRole: parsed.data.ownerRole,
      action: parsed.data.action,
      planId: parsed.data.planId,
      reason: parsed.data.reason,
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: result.statusCode || 400 });
    }

    return NextResponse.json({ success: true, membership: result.membership });
  } catch {
    return NextResponse.json({ error: 'Unable to update membership status.' }, { status: 500 });
  }
}
