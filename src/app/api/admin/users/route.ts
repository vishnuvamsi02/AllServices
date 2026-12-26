import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/auth/session';
import {
  listOnboardedUsers,
  onboardUserByAdmin,
  resetUserPasswordByAdmin,
  softDeleteOnboardedUser,
  toggleUserActiveStatus,
} from '@/lib/db/memberships';
import { normalizeIndianPhone, sanitizeText } from '@/lib/security/sanitize';
import { actorFromUser, stripClientAuditFields } from '@/lib/db/audit';
import { MOCK_VILLAGES } from '@/data/mockData';

const DESIGNATED_SUPER_ADMIN_EMAIL = (
  process.env.ADMIN_SUPER_EMAIL || 'vamsiveera02@gmail.com'
)
  .trim()
  .toLowerCase();

const onboardSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  phone: z.string().trim().min(10, 'Valid 10-digit mobile number required').max(15),
  email: z.string().trim().min(1, 'Email address is required').email('Valid email address is required'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128),
  role: z.enum(['customer', 'provider', 'business', 'property_owner', 'village_admin', 'super_admin']),
  villageId: z.string().trim().min(2, 'Assigned hub is required').max(64),
  businessName: z.string().trim().max(120).optional(),
  category: z.string().trim().max(80).optional(),
});

const toggleStatusSchema = z.object({
  userId: z.string().trim().min(2).max(120),
  isActive: z.boolean().optional(),
  newPassword: z.string().min(6, 'Password must be at least 6 characters').max(128).optional(),
});

export async function GET() {
  const auth = await requireApiAuth(['village_admin', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  const users = await listOnboardedUsers();
  if (auth.user.role === 'village_admin') {
    const scopeVillage = auth.user.villageId || 'v_kaza';
    const scoped = users.filter(
      (u) => u.role !== 'super_admin' && (!u.villageId || u.villageId === scopeVillage)
    );
    return NextResponse.json({ items: scoped, total: scoped.length });
  }

  return NextResponse.json({ items: users, total: users.length });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(['village_admin', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = stripClientAuditFields(await request.json());
    const parsed = onboardSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid onboarding details' },
        { status: 400 }
      );
    }

    if (
      auth.user.role === 'village_admin' &&
      (parsed.data.role === 'village_admin' || parsed.data.role === 'super_admin')
    ) {
      return NextResponse.json(
        { error: 'Local Admins can only onboard Customer, Provider, Business, or Property Owner accounts.' },
        { status: 403 }
      );
    }

    if (parsed.data.role === 'super_admin') {
      const callerEmail = (auth.user.email || '').trim().toLowerCase();
      const isDesignatedSuperAdmin =
        auth.user.role === 'super_admin' &&
        (callerEmail === DESIGNATED_SUPER_ADMIN_EMAIL || auth.user.id === 'super_admin_ap');
      if (!isDesignatedSuperAdmin) {
        return NextResponse.json(
          { error: 'Only the authorized Super Admin identity can manage Super Admin accounts.' },
          { status: 403 }
        );
      }
      const existingUsers = await listOnboardedUsers();
      if (existingUsers.some((u) => u.role === 'super_admin' && u.email?.trim().toLowerCase() === parsed.data.email.trim().toLowerCase())) {
        return NextResponse.json(
          { error: 'A Super Admin account with this email already exists.' },
          { status: 409 }
        );
      }
    }

    if (
      (parsed.data.role === 'provider' || parsed.data.role === 'business') &&
      (!parsed.data.businessName?.trim() || parsed.data.businessName.trim().length < 2)
    ) {
      return NextResponse.json(
        { error: 'Shop / Workshop name is required for Providers and Local Businesses.' },
        { status: 400 }
      );
    }

    if (
      (parsed.data.role === 'provider' ||
        parsed.data.role === 'business' ||
        parsed.data.role === 'property_owner') &&
      !parsed.data.category?.trim()
    ) {
      return NextResponse.json(
        { error: 'Please select which category this user belongs to.' },
        { status: 400 }
      );
    }

    const cleanPhone = normalizeIndianPhone(parsed.data.phone);
    if (cleanPhone.length < 10) {
      return NextResponse.json({ error: 'Enter a valid 10-digit phone number.' }, { status: 400 });
    }

    const targetVillageId =
      auth.user.role === 'village_admin' ? auth.user.villageId || 'v_kaza' : parsed.data.villageId;
    const village = MOCK_VILLAGES.find((v) => v.id === targetVillageId) || MOCK_VILLAGES[0];
    const result = await onboardUserByAdmin({
      fullName: sanitizeText(parsed.data.fullName, 120),
      phone: cleanPhone,
      email: parsed.data.email?.trim() || undefined,
      password: parsed.data.password,
      role: parsed.data.role,
      villageId: village.id,
      villageName: village.name,
      businessName: parsed.data.businessName ? sanitizeText(parsed.data.businessName, 120) : undefined,
      category: parsed.data.category ? sanitizeText(parsed.data.category, 80) : undefined,
      actor: actorFromUser(auth.user),
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: result.statusCode || 400 });
    }

    return NextResponse.json({ success: true, user: result.user }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to onboard user account.' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth(['village_admin', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = stripClientAuditFields(await request.json());
    const parsed = toggleStatusSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid status toggle payload.' }, { status: 400 });
    }

    if (auth.user.role === 'village_admin') {
      const existing = (await listOnboardedUsers()).find((u) => u.id === parsed.data.userId);
      if (
        existing &&
        (existing.role === 'super_admin' ||
          existing.role === 'village_admin' ||
          (existing.villageId && existing.villageId !== (auth.user.villageId || 'v_kaza')))
      ) {
        return NextResponse.json(
          { error: 'Forbidden: cannot modify accounts outside your assigned local hub.' },
          { status: 403 }
        );
      }
    }

    if (typeof parsed.data.newPassword === 'string') {
      const resetRes = await resetUserPasswordByAdmin(
        parsed.data.userId,
        parsed.data.newPassword,
        actorFromUser(auth.user)
      );
      if (!resetRes.success) {
        return NextResponse.json(
          { error: resetRes.error || 'Failed to reset password.' },
          { status: resetRes.statusCode || 400 }
        );
      }
      return NextResponse.json({ success: true, passwordReset: true });
    }

    if (typeof parsed.data.isActive !== 'boolean') {
      return NextResponse.json({ error: 'isActive or newPassword is required.' }, { status: 400 });
    }

    const result = await toggleUserActiveStatus(
      parsed.data.userId,
      parsed.data.isActive,
      actorFromUser(auth.user)
    );
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: 'Unable to update user status.' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth(['village_admin', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    let userId = searchParams.get('userId')?.trim() || '';
    if (!userId) {
      const body = await request.json().catch(() => ({}));
      userId = typeof body?.userId === 'string' ? body.userId.trim() : '';
    }
    if (!userId) {
      return NextResponse.json({ error: 'userId is required to delete a user.' }, { status: 400 });
    }
    if (userId === auth.user.id) {
      return NextResponse.json({ error: 'You cannot delete your own active admin account.' }, { status: 400 });
    }

    const existing = (await listOnboardedUsers()).find((u) => u.id === userId);
    if (!existing) {
      return NextResponse.json({ error: 'User account not found or already deleted.' }, { status: 404 });
    }

    if (auth.user.role === 'village_admin') {
      if (
        existing.role === 'super_admin' ||
        existing.role === 'village_admin' ||
        (existing.villageId && existing.villageId !== (auth.user.villageId || 'v_kaza'))
      ) {
        return NextResponse.json(
          { error: 'Forbidden: cannot delete accounts outside your assigned local hub.' },
          { status: 403 }
        );
      }
    }

    const result = await softDeleteOnboardedUser(userId, actorFromUser(auth.user));
    if (!result.success) {
      return NextResponse.json({ error: result.error || 'Failed to delete user.' }, { status: result.statusCode || 400 });
    }

    return NextResponse.json({ success: true, userId });
  } catch {
    return NextResponse.json({ error: 'Unable to delete user account.' }, { status: 500 });
  }
}
