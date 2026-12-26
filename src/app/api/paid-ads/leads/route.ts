import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getServerSessionUser, requireApiAuth } from '@/lib/auth/session';
import { stripClientAuditFields } from '@/lib/db/audit';
import {
  listPaidAdLeadsForAdmin,
  listPaidAdLeadsForAdvertiser,
  submitPaidAdLead,
  updatePaidAdLeadStatus,
} from '@/lib/db/paidAds';
import { normalizeIndianPhone, sanitizeText } from '@/lib/security/sanitize';

export const dynamic = 'force-dynamic';

const submitLeadSchema = z.object({
  adId: z.string().trim().min(2).max(120),
  leadName: z.string().trim().min(2, 'Your name is required').max(120),
  contactPhone: z.string().trim().min(10, 'Valid 10-digit mobile number is required').max(15),
  email: z.string().trim().email().optional().or(z.literal('')),
  message: z.string().trim().min(3, 'Please enter your enquiry message').max(800),
  consentShared: z.boolean().default(true),
});

const updateLeadSchema = z.object({
  leadId: z.string().trim().min(2).max(120),
  leadStatus: z.enum(['new', 'contacted', 'follow_up_required', 'converted', 'not_interested']),
  followUpNotes: z.string().trim().max(500).optional(),
});

export async function GET() {
  const auth = await requireApiAuth([
    'provider',
    'business',
    'property_owner',
    'village_admin',
    'super_admin',
  ]);
  if ('errorResponse' in auth) return auth.errorResponse;

  const items =
    auth.user.role === 'village_admin' || auth.user.role === 'super_admin'
      ? await listPaidAdLeadsForAdmin(auth.user)
      : await listPaidAdLeadsForAdvertiser(auth.user.id);

  return NextResponse.json({ items, total: items.length });
}

export async function POST(request: Request) {
  try {
    const raw = stripClientAuditFields(await request.json());
    const parsed = submitLeadSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid enquiry payload' },
        { status: 400 }
      );
    }

    const user = await getServerSessionUser();
    const d = parsed.data;
    const cleanPhone = normalizeIndianPhone(d.contactPhone);
    if (cleanPhone.length < 10) {
      return NextResponse.json({ error: 'Enter a valid 10-digit mobile number.' }, { status: 400 });
    }

    const result = await submitPaidAdLead({
      adId: d.adId,
      customerId: user?.id || null,
      leadName: sanitizeText(d.leadName, 120),
      contactPhone: cleanPhone,
      email: d.email?.trim() || undefined,
      message: sanitizeText(d.message, 800),
      consentShared: d.consentShared,
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: result.statusCode || 400 });
    }

    return NextResponse.json({ success: true, lead: result.lead }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to submit advertisement enquiry.' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth(['provider', 'business', 'property_owner', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = stripClientAuditFields(await request.json());
    const parsed = updateLeadSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid lead update' },
        { status: 400 }
      );
    }

    const result = await updatePaidAdLeadStatus({
      actor: auth.user,
      leadId: parsed.data.leadId,
      leadStatus: parsed.data.leadStatus,
      followUpNotes: parsed.data.followUpNotes
        ? sanitizeText(parsed.data.followUpNotes, 500)
        : undefined,
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: result.statusCode || 400 });
    }

    return NextResponse.json({ success: true, lead: result.lead });
  } catch {
    return NextResponse.json({ error: 'Unable to update lead status.' }, { status: 500 });
  }
}
