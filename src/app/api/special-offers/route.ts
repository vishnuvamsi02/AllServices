import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getServerSessionUser, requireApiAuth } from '@/lib/auth/session';
import {
  createSpecialOffer,
  deleteSpecialOffer,
  listAllSpecialOffers,
  listTargetedSpecialOffers,
  updateSpecialOffer,
} from '@/lib/db/specialOffers';
import { pushOfferBroadcastNotifications } from '@/lib/db/repository';
import { sanitizeText } from '@/lib/security/sanitize';
import type { UserRole } from '@/data/types';

const targetRoleEnum = z.enum(['customer', 'provider', 'business', 'property_owner', 'village_admin']);

const createOfferSchema = z.object({
  title: z.string().trim().min(3, 'Offer title must be at least 3 characters.').max(140),
  description: z.string().trim().max(500).optional(),
  discountType: z.enum(['percentage', 'flat', 'custom']).default('percentage'),
  discountLabel: z.string().trim().min(2, 'Discount label is required (e.g. 20% OFF).').max(40),
  promoCode: z.string().trim().max(32).nullable().optional(),
  targetAudience: z.enum(['all', 'roles', 'areas', 'roles_and_areas']).default('all'),
  targetRoles: z.array(targetRoleEnum).optional(),
  targetAreaIds: z.array(z.string().trim().max(64)).optional(),
  startsAt: z.string().trim().optional(),
  expiresAt: z.string().trim().min(4, 'Expiration date is required.'),
  ctaLabel: z.string().trim().max(40).nullable().optional(),
  ctaUrl: z.string().trim().max(200).nullable().optional(),
  status: z.enum(['active', 'paused']).default('active'),
});

const updateOfferSchema = createOfferSchema.partial().extend({
  id: z.string().trim().min(1).max(80),
  status: z.enum(['active', 'paused', 'expired']).optional(),
});

function sanitizeUrl(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/')) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return '/services';
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const scope = searchParams.get('scope');
  const queryVillageId = searchParams.get('villageId');
  const user = await getServerSessionUser();

  if (scope === 'admin') {
    const auth = await requireApiAuth(['super_admin']);
    if ('errorResponse' in auth) return auth.errorResponse;

    const all = await listAllSpecialOffers();
    const summary = {
      total: all.length,
      active: all.filter((o) => o.status === 'active').length,
      paused: all.filter((o) => o.status === 'paused').length,
      expired: all.filter((o) => o.status === 'expired').length,
    };
    return NextResponse.json({ items: all, summary });
  }

  const viewerRole: UserRole = user?.role || 'guest';
  // Prefer queryVillageId when user switches active location on Home, else fall back to account's villageId
  const viewerVillageId = queryVillageId || user?.villageId || '';
  const items = await listTargetedSpecialOffers({ role: viewerRole, villageId: viewerVillageId });
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(['super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = await request.json();
    const parsed = createOfferSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid special offer details.' },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if ((data.targetAudience === 'roles' || data.targetAudience === 'roles_and_areas') && (!data.targetRoles || data.targetRoles.length === 0)) {
      return NextResponse.json({ error: 'Select at least one target user role.' }, { status: 400 });
    }
    if ((data.targetAudience === 'areas' || data.targetAudience === 'roles_and_areas') && (!data.targetAreaIds || data.targetAreaIds.length === 0)) {
      return NextResponse.json({ error: 'Select at least one target geographical area.' }, { status: 400 });
    }

    const expiresDate = new Date(data.expiresAt);
    if (Number.isNaN(expiresDate.getTime()) || expiresDate.getTime() <= Date.now()) {
      return NextResponse.json({ error: 'Expiration date must be in the future.' }, { status: 400 });
    }

    const offer = await createSpecialOffer(auth.user, {
      ...data,
      title: sanitizeText(data.title, 140),
      description: data.description ? sanitizeText(data.description, 500) : '',
      discountLabel: sanitizeText(data.discountLabel, 40),
      ctaLabel: data.ctaLabel ? sanitizeText(data.ctaLabel, 40) : 'View Offer',
      ctaUrl: sanitizeUrl(data.ctaUrl),
      expiresAt: expiresDate.toISOString(),
    });

    if (offer.status === 'active') {
      pushOfferBroadcastNotifications({
        title: `Special Offer: ${offer.discountLabel}`,
        message: `${offer.title}${offer.promoCode ? ` (Code: ${offer.promoCode})` : ''}`,
        targetRoles: offer.targetAudience === 'all' || offer.targetAudience === 'areas' ? [] : offer.targetRoles,
        actionUrl: offer.ctaUrl || '/services',
      });
    }

    return NextResponse.json({ success: true, offer }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to create special offer.' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth(['super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = await request.json();
    const parsed = updateOfferSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid update payload.' },
        { status: 400 }
      );
    }

    const { id, ...rest } = parsed.data;
    const updated = await updateSpecialOffer(id, {
      ...rest,
      ...(rest.title ? { title: sanitizeText(rest.title, 140) } : {}),
      ...(rest.description !== undefined ? { description: sanitizeText(rest.description, 500) } : {}),
      ...(rest.discountLabel ? { discountLabel: sanitizeText(rest.discountLabel, 40) } : {}),
      ...(rest.ctaLabel !== undefined ? { ctaLabel: rest.ctaLabel ? sanitizeText(rest.ctaLabel, 40) : null } : {}),
      ...(rest.ctaUrl !== undefined ? { ctaUrl: sanitizeUrl(rest.ctaUrl) } : {}),
    });

    if (!updated) {
      return NextResponse.json({ error: 'Special offer not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, offer: updated });
  } catch {
    return NextResponse.json({ error: 'Unable to update special offer.' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth(['super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id') || '';
  if (!id.trim()) {
    return NextResponse.json({ error: 'Offer id is required.' }, { status: 400 });
  }

  await deleteSpecialOffer(id.trim());
  return NextResponse.json({ success: true });
}
