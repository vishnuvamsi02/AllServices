import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getServerSessionUser, requireApiAuth } from '@/lib/auth/session';
import {
  createAdminPromoAd,
  deleteAdminPromoAd,
  listManagedPromoAds,
  listPublicPromoAds,
  updateAdminPromoAd,
} from '@/lib/db/promoAds';
import { normalizeIndianPhone, sanitizeSafeImageUrl, sanitizeText } from '@/lib/security/sanitize';
import { stripClientAuditFields } from '@/lib/db/audit';

export const dynamic = 'force-dynamic';

function sanitizeExternalUrl(raw: string | undefined): string | undefined {
  if (!raw || !raw.trim()) return undefined;
  try {
    const u = new URL(raw.trim());
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.toString();
  } catch {
    return undefined;
  }
  return undefined;
}

const adminAdCreateSchema = z.object({
  adType: z.enum(['offer', 'poster']).default('poster'),
  tagEn: z.string().trim().min(2).max(80).default('FEATURED AD'),
  tagTe: z.string().trim().max(80).optional(),
  titleEn: z.string().trim().min(2, 'Title is required').max(140),
  titleTe: z.string().trim().max(140).optional(),
  subtitleEn: z.string().trim().min(2, 'Description is required').max(300),
  subtitleTe: z.string().trim().max(300).optional(),
  locationEn: z.string().trim().min(2).max(120).default('All Hubs'),
  locationTe: z.string().trim().max(120).optional(),
  phone: z.string().trim().min(8).max(15).default('9848000000'),
  posterImageUrl: z.string().trim().max(400000).optional(),
  externalLink: z.string().trim().max(500).optional(),
  startDate: z.string().trim().max(64).optional(),
  endDate: z.string().trim().max(64).optional(),
  isActive: z.boolean().default(true),
  targetRoles: z.array(z.string().trim().max(40)).default(['guest', 'customer', 'provider', 'business', 'property_owner']),
  targetVillageIds: z.array(z.string().trim().max(64)).default(['all']),
  gradient: z.string().trim().max(120).optional(),
});

const adminAdUpdateSchema = z.object({
  id: z.string().trim().min(2).max(120),
  adType: z.enum(['offer', 'poster']).optional(),
  tagEn: z.string().trim().min(2).max(80).optional(),
  titleEn: z.string().trim().min(2).max(140).optional(),
  subtitleEn: z.string().trim().min(2).max(300).optional(),
  locationEn: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().min(8).max(15).optional(),
  posterImageUrl: z.string().trim().max(400000).optional().nullable(),
  externalLink: z.string().trim().max(500).optional().nullable(),
  startDate: z.string().trim().max(64).optional().nullable(),
  endDate: z.string().trim().max(64).optional().nullable(),
  isActive: z.boolean().optional(),
  targetRoles: z.array(z.string().trim().max(40)).optional(),
  targetVillageIds: z.array(z.string().trim().max(64)).optional(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const manage = searchParams.get('manage') === 'true';

  if (manage) {
    const auth = await requireApiAuth(['village_admin', 'super_admin']);
    if ('errorResponse' in auth) return auth.errorResponse;
    const includeDeleted = searchParams.get('includeDeleted') === 'true';
    const items = await listManagedPromoAds(auth.user, { includeDeleted });
    return NextResponse.json({ items, total: items.length });
  }

  const user = await getServerSessionUser();
  const villageId = searchParams.get('villageId') || user?.villageId || 'all';
  const items = await listPublicPromoAds({
    role: user?.role || 'guest',
    villageId,
  });

  return NextResponse.json({ items, total: items.length });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(['village_admin', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = stripClientAuditFields(await request.json());
    const parsed = adminAdCreateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid advertisement details' },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const safePosterUrl = d.posterImageUrl ? sanitizeSafeImageUrl(d.posterImageUrl) : undefined;
    if (d.posterImageUrl && !safePosterUrl) {
      return NextResponse.json(
        { error: 'Invalid poster image URL. Only HTTPS URLs or PNG/JPEG/WEBP/GIF images are allowed.' },
        { status: 400 }
      );
    }

    const safeExternalLink = d.externalLink ? sanitizeExternalUrl(d.externalLink) : undefined;
    if (d.externalLink && !safeExternalLink) {
      return NextResponse.json({ error: 'Invalid external URL. Use https://...' }, { status: 400 });
    }

    const ad = await createAdminPromoAd(auth.user, {
      adType: d.adType,
      tagEn: sanitizeText(d.tagEn, 80),
      tagTe: d.tagTe ? sanitizeText(d.tagTe, 80) : undefined,
      titleEn: sanitizeText(d.titleEn, 140),
      titleTe: d.titleTe ? sanitizeText(d.titleTe, 140) : undefined,
      subtitleEn: sanitizeText(d.subtitleEn, 300),
      subtitleTe: d.subtitleTe ? sanitizeText(d.subtitleTe, 300) : undefined,
      locationEn: sanitizeText(d.locationEn, 120),
      locationTe: d.locationTe ? sanitizeText(d.locationTe, 120) : undefined,
      phone: normalizeIndianPhone(d.phone),
      posterImageUrl: safePosterUrl,
      externalLink: safeExternalLink,
      startDate: d.startDate || undefined,
      endDate: d.endDate || undefined,
      isActive: d.isActive,
      targetRoles: d.targetRoles,
      targetVillageIds: d.targetVillageIds,
      gradient: d.gradient,
    });

    return NextResponse.json({ success: true, ad }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to publish advertisement' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth(['village_admin', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = stripClientAuditFields(await request.json());
    const parsed = adminAdUpdateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid update payload' },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const safePosterUrl =
      d.posterImageUrl === null
        ? undefined
        : d.posterImageUrl
        ? sanitizeSafeImageUrl(d.posterImageUrl)
        : undefined;
    if (d.posterImageUrl && !safePosterUrl) {
      return NextResponse.json({ error: 'Invalid poster image URL.' }, { status: 400 });
    }

    const safeExternalLink =
      d.externalLink === null
        ? undefined
        : d.externalLink
        ? sanitizeExternalUrl(d.externalLink)
        : undefined;
    if (d.externalLink && !safeExternalLink) {
      return NextResponse.json({ error: 'Invalid external link.' }, { status: 400 });
    }

    const result = await updateAdminPromoAd(auth.user, d.id, {
      ...(d.adType !== undefined ? { adType: d.adType } : {}),
      ...(d.tagEn ? { tagEn: sanitizeText(d.tagEn, 80) } : {}),
      ...(d.titleEn ? { titleEn: sanitizeText(d.titleEn, 140) } : {}),
      ...(d.subtitleEn ? { subtitleEn: sanitizeText(d.subtitleEn, 300) } : {}),
      ...(d.locationEn ? { locationEn: sanitizeText(d.locationEn, 120) } : {}),
      ...(d.phone ? { phone: normalizeIndianPhone(d.phone) } : {}),
      ...(d.posterImageUrl !== undefined ? { posterImageUrl: safePosterUrl } : {}),
      ...(d.externalLink !== undefined ? { externalLink: safeExternalLink } : {}),
      ...(d.startDate !== undefined ? { startDate: d.startDate || undefined } : {}),
      ...(d.endDate !== undefined ? { endDate: d.endDate || undefined } : {}),
      ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
      ...(d.targetRoles !== undefined ? { targetRoles: d.targetRoles } : {}),
      ...(d.targetVillageIds !== undefined ? { targetVillageIds: d.targetVillageIds } : {}),
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: result.statusCode || 400 });
    }

    return NextResponse.json({ success: true, ad: result.ad });
  } catch {
    return NextResponse.json({ error: 'Unable to update advertisement' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth(['village_admin', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Advertisement id is required' }, { status: 400 });
  }

  const result = await deleteAdminPromoAd(auth.user, id);
  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: result.statusCode || 400 });
  }

  return NextResponse.json({ success: true });
}
