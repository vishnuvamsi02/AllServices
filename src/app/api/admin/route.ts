import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/auth/session';
import {
  createVillageHubRecord,
  getAdminOverview,
  processPendingApproval,
} from '@/lib/db/repository';
import { sanitizeText } from '@/lib/security/sanitize';

const adminDecisionSchema = z.object({
  id: z.string().min(2).max(120),
  decision: z.enum(['approve', 'reject']),
});

const createVillageSchema = z.object({
  name: z.string().min(2).max(100),
  mandal: z.string().min(2).max(100),
  district: z.string().min(2).max(100),
  pincode: z.string().regex(/^\d{6}$/, 'Enter a valid 6-digit pincode'),
  adminName: z.string().min(2).max(100),
  adminPhone: z.string().min(8).max(20),
});

export async function GET() {
  const auth = await requireApiAuth(['village_admin', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  return NextResponse.json(getAdminOverview(auth.user));
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth(['village_admin', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = await request.json();
    const parsed = adminDecisionSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid approval payload' }, { status: 400 });
    }

    const result = processPendingApproval(
      auth.user,
      sanitizeText(parsed.data.id, 120),
      parsed.data.decision
    );

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: result.statusCode || 400 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to process approval action' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(['super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = await request.json();
    const parsed = createVillageSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid hub details' },
        { status: 400 }
      );
    }

    const result = createVillageHubRecord(auth.user, {
      name: sanitizeText(parsed.data.name, 100),
      mandal: sanitizeText(parsed.data.mandal, 100),
      district: sanitizeText(parsed.data.district, 100),
      pincode: parsed.data.pincode,
      adminName: sanitizeText(parsed.data.adminName, 100),
      adminPhone: sanitizeText(parsed.data.adminPhone, 20),
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: result.statusCode || 400 });
    }

    return NextResponse.json({ success: true, village: result.village }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create hub' }, { status: 500 });
  }
}
