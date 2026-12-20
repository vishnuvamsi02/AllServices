import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/auth/session';
import {
  listOnboardedUsers,
  onboardUserByAdmin,
  toggleUserActiveStatus,
} from '@/lib/db/memberships';
import { normalizeIndianPhone, sanitizeText } from '@/lib/security/sanitize';
import { MOCK_VILLAGES } from '@/data/mockData';

const onboardSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  phone: z.string().trim().min(10, 'Valid 10-digit mobile number required').max(15),
  email: z.string().trim().email('Invalid email').optional().or(z.literal('')),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128),
  role: z.enum(['customer', 'provider', 'business', 'property_owner', 'village_admin', 'super_admin']),
  villageId: z.string().trim().min(2).max(64).default('v_kaza'),
  businessName: z.string().trim().max(120).optional(),
  category: z.string().trim().max(80).optional(),
});

const toggleStatusSchema = z.object({
  userId: z.string().trim().min(2).max(120),
  isActive: z.boolean(),
});

export async function GET() {
  const auth = await requireApiAuth(['super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  const users = await listOnboardedUsers();
  return NextResponse.json({ items: users, total: users.length });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(['super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = await request.json();
    const parsed = onboardSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid onboarding details' },
        { status: 400 }
      );
    }

    const cleanPhone = normalizeIndianPhone(parsed.data.phone);
    if (cleanPhone.length < 10) {
      return NextResponse.json({ error: 'Enter a valid 10-digit phone number.' }, { status: 400 });
    }

    const village = MOCK_VILLAGES.find((v) => v.id === parsed.data.villageId) || MOCK_VILLAGES[0];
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
  const auth = await requireApiAuth(['super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = await request.json();
    const parsed = toggleStatusSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid status toggle payload.' }, { status: 400 });
    }

    const result = await toggleUserActiveStatus(parsed.data.userId, parsed.data.isActive);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: 'Unable to update user status.' }, { status: 500 });
  }
}
