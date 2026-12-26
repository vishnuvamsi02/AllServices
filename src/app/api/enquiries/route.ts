import { NextResponse } from 'next/server';
import { requireApiAuth } from '@/lib/auth/session';
import {
  createEnquiryRecord,
  listScopedEnquiries,
  transitionEnquiryStatus,
} from '@/lib/db/repository';
import { allocateLeadToOwner, getMembershipForOwner } from '@/lib/db/memberships';
import { checkRateLimit, extractClientIp, rateLimitErrorResponse } from '@/lib/security/rateLimit';
import {
  createEnquirySchema,
  normalizeIndianPhone,
  sanitizeText,
  updateEnquiryStatusSchema,
} from '@/lib/security/sanitize';

export async function GET(request: Request) {
  const auth = await requireApiAuth();
  if ('errorResponse' in auth) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const statusFilter = searchParams.get('status') || undefined;
  const villageFilter = searchParams.get('villageId') || undefined;

  const items = await listScopedEnquiries(auth.user, statusFilter, villageFilter);
  return NextResponse.json({ items, total: items.length });
}

export async function POST(request: Request) {
  const ip = extractClientIp(request);
  const rl = checkRateLimit(`enquiries:post:${ip}`, 20, 60_000);
  if (!rl.allowed) return rateLimitErrorResponse(rl.resetInSeconds);

  const auth = await requireApiAuth(['customer', 'provider', 'business', 'property_owner', 'village_admin', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = await request.json();
    const parsed = createEnquirySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid booking request' },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const targetId = sanitizeText(d.targetId, 80);

    // For initiated Call / WhatsApp leads, ensure customer profile has real name & phone
    const customerName = sanitizeText(d.customerName || auth.user.name || '', 120);
    const customerPhone = normalizeIndianPhone(d.customerPhone || auth.user.phone || '');
    if (!customerName || customerName.length < 2 || !customerPhone || customerPhone.length < 7) {
      return NextResponse.json(
        { error: 'Please complete your profile name and mobile number before contacting a partner.' },
        { status: 400 }
      );
    }

    // Pre-flight membership eligibility check (prevents creating enquiries for exhausted/expired partners)
    if (d.targetType === 'provider' || d.targetType === 'business' || d.targetType === 'property') {
      const mem = await getMembershipForOwner(targetId);
      if (mem && (mem.status !== 'active' || mem.remainingLeads <= 0)) {
        return NextResponse.json(
          {
            error:
              mem.status === 'exhausted'
                ? 'This partner has exhausted their membership lead limit and is temporarily unavailable.'
                : 'This partner does not currently have an active membership to receive new leads.',
          },
          { status: 409 }
        );
      }
    }

    const created = await createEnquiryRecord(auth.user, {
      customerName,
      customerPhone,
      targetType: d.targetType,
      targetId,
      targetName: sanitizeText(d.targetName, 160),
      listingId: d.listingId ? sanitizeText(d.listingId, 80) : undefined,
      interactionType: d.interactionType || 'booking',
      villageId: sanitizeText(d.villageId, 64),
      villageName: sanitizeText(d.villageName, 80),
      serviceRequested: sanitizeText(d.serviceRequested, 160),
      bookingDate: d.bookingDate ? sanitizeText(d.bookingDate, 60) : undefined,
      preferredTime: d.preferredTime ? sanitizeText(d.preferredTime, 80) : undefined,
      location: d.location ? sanitizeText(d.location, 250) : undefined,
      message: sanitizeText(d.message, 1000),
      urgent: d.urgent,
      vehicleId: d.vehicleId,
      vehicleDetails: d.vehicleDetails ? sanitizeText(d.vehicleDetails, 140) : undefined,
    });

    // Atomically record idempotent lead allocation after booking/lead creation
    let leadAllocation = null;
    if (d.targetType === 'provider' || d.targetType === 'business') {
      const alloc = await allocateLeadToOwner({
        enquiryId: created.id,
        ownerId: targetId,
        ownerRole: d.targetType,
      });
      if (alloc.allowed && alloc.membership) {
        leadAllocation = {
          planName: alloc.membership.planName,
          totalLeads: alloc.membership.totalLeads,
          leadsUsed: alloc.membership.leadsUsed,
          remainingLeads: alloc.membership.remainingLeads,
          status: alloc.membership.status,
        };
      }
    }

    return NextResponse.json({ success: true, enquiry: created, leadAllocation }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to submit booking enquiry' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth([
    'provider',
    'business',
    'property_owner',
    'customer',
    'village_admin',
    'super_admin',
  ]);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = await request.json();
    const parsed = updateEnquiryStatusSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid status update payload' },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const result = await transitionEnquiryStatus({
      id: d.id,
      actor: auth.user,
      nextStatus: d.status,
      workDescription: d.workDescription ? sanitizeText(d.workDescription, 1000) : undefined,
      amountCharged: d.amountCharged,
      completionNotes: d.completionNotes ? sanitizeText(d.completionNotes, 1000) : undefined,
      providerConfirmation: d.providerConfirmation,
    });

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: result.statusCode || 400 });
    }

    return NextResponse.json({ success: true, enquiry: result.enquiry });
  } catch {
    return NextResponse.json({ error: 'Failed to update enquiry status' }, { status: 500 });
  }
}
