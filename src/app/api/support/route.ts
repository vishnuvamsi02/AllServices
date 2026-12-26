import { NextResponse } from 'next/server';
import { requireApiAuth } from '@/lib/auth/session';
import {
  createSupportTicketRecord,
  listSupportTicketsForUser,
  updateSupportTicketRecord,
} from '@/lib/db/repository';
import {
  normalizeIndianPhone,
  sanitizeSafeImageUrl,
  sanitizeText,
  supportTicketCreateSchema,
  supportTicketUpdateSchema,
} from '@/lib/security/sanitize';
import { checkRateLimit, extractClientIp, rateLimitErrorResponse } from '@/lib/security/rateLimit';

export async function GET() {
  const auth = await requireApiAuth();
  if ('errorResponse' in auth) return auth.errorResponse;

  const items = await listSupportTicketsForUser(auth.user);
  return NextResponse.json({ items, total: items.length });
}

export async function POST(request: Request) {
  const ip = extractClientIp(request);
  const rl = checkRateLimit(`support:post:${ip}`, 15, 60_000);
  if (!rl.allowed) return rateLimitErrorResponse(rl.resetInSeconds);

  const auth = await requireApiAuth();
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = await request.json();
    const parsed = supportTicketCreateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid support ticket payload' },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const safeAttachmentUrl = d.attachmentUrl ? sanitizeSafeImageUrl(d.attachmentUrl) || undefined : undefined;
    const ticket = await createSupportTicketRecord(auth.user, {
      customerName: auth.user.name || (d.customerName ? sanitizeText(d.customerName, 120) : 'User'),
      customerPhone: auth.user.phone || (d.customerPhone ? normalizeIndianPhone(d.customerPhone) : ''),
      villageName: auth.user.villageName || (d.villageName ? sanitizeText(d.villageName, 80) : 'Kaza'),
      category: sanitizeText(d.category, 60),
      categoryLabel: d.categoryLabel ? sanitizeText(d.categoryLabel, 80) : undefined,
      subject: sanitizeText(d.subject, 180),
      description: sanitizeText(d.description, 2000),
      priority: d.priority,
      relatedBookingId: d.relatedBookingId ? sanitizeText(d.relatedBookingId, 80) : undefined,
      attachmentName: d.attachmentName ? sanitizeText(d.attachmentName, 180) : undefined,
      attachmentSize: d.attachmentSize ? sanitizeText(d.attachmentSize, 40) : undefined,
      attachmentUrl: safeAttachmentUrl,
    });

    return NextResponse.json({ success: true, ticket }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to submit support ticket' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth(['village_admin', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = await request.json();
    const parsed = supportTicketUpdateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid ticket update request' }, { status: 400 });
    }

    const updated = await updateSupportTicketRecord(auth.user, parsed.data.ticketId, {
      status: parsed.data.status,
      adminResponse: parsed.data.adminResponse ? sanitizeText(parsed.data.adminResponse, 2000) : undefined,
      internalNote: parsed.data.internalNote ? sanitizeText(parsed.data.internalNote, 2000) : undefined,
    });

    if (!updated) {
      return NextResponse.json({ error: 'Support ticket not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, ticket: updated });
  } catch {
    return NextResponse.json({ error: 'Failed to update support ticket' }, { status: 500 });
  }
}
