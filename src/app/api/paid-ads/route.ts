import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getServerSessionUser, requireApiAuth } from '@/lib/auth/session';
import { stripClientAuditFields } from '@/lib/db/audit';
import {
  createAndPayPaidAd,
  deletePartnerPaidAd,
  listAdvertiserPaidAds,
  listPublicActivePaidAds,
  renewPaidAd,
  updatePartnerPaidAd,
} from '@/lib/db/paidAds';
import { normalizeIndianPhone, sanitizeSafeImageUrl, sanitizeText } from '@/lib/security/sanitize';

export const dynamic = 'force-dynamic';

const createPaidAdSchema = z.object({
  mode: z.enum(['draft', 'pay']).default('pay'),
  paymentOutcome: z.enum(['succeeded', 'pending', 'failed', 'cancelled']).optional(),
  idempotencyKey: z.string().trim().max(120).optional(),
  title: z.string().trim().min(3, 'Advertisement title is required').max(140),
  category: z.string().trim().min(2, 'Category is required').max(80),
  entityName: z.string().trim().min(2, 'Business / Service / Property name is required').max(140),
  shortDescription: z.string().trim().min(5, 'Short description is required').max(220),
  detailedDescription: z.string().trim().min(10, 'Detailed description is required').max(1500),
  contactName: z.string().trim().min(2, 'Contact person name is required').max(120),
  contactPhone: z.string().trim().min(10, 'Valid 10-digit contact phone is required').max(15),
  whatsappNumber: z.string().trim().min(10, 'Valid 10-digit WhatsApp number is required').max(15),
  email: z.string().trim().email('Valid email address is required'),
  posterImageUrl: z.string().trim().min(5, 'Poster image is required').max(600000),
  additionalImages: z.array(z.string().trim().max(600000)).max(5).optional(),
  headline: z.string().trim().min(3, 'Promotional headline is required').max(160),
  specialOffers: z.string().trim().max(240).optional(),
  promotedItems: z.string().trim().min(2, 'Promoted products or services required').max(300),
  websiteOrSocialLink: z.string().trim().max(400).optional(),
  state: z.string().trim().min(2).max(80).default('Andhra Pradesh'),
  district: z.string().trim().min(2, 'District is required').max(80),
  cityTown: z.string().trim().min(2, 'City / Town is required').max(80),
  areaLocality: z.string().trim().min(2, 'Area / Locality is required').max(120),
  villageId: z.string().trim().min(2).max(64).default('v_kaza'),
  fullAddress: z.string().trim().max(300).optional(),
  targetCustomerCategory: z.string().trim().min(2, 'Target customer category is required').max(100),
  targetLocation: z.string().trim().min(2, 'Please select at least one target area').max(400),
  targetServiceCategory: z.string().trim().min(2, 'Target service category is required').max(100),
});

const patchPaidAdSchema = z.object({
  adId: z.string().trim().min(2).max(120),
  action: z.enum(['edit', 'renew']),
  paymentOutcome: z.enum(['succeeded', 'pending', 'failed', 'cancelled']).optional(),
  idempotencyKey: z.string().trim().max(120).optional(),
  title: z.string().trim().min(3).max(140).optional(),
  category: z.string().trim().min(2).max(80).optional(),
  entityName: z.string().trim().min(2).max(140).optional(),
  shortDescription: z.string().trim().min(5).max(220).optional(),
  detailedDescription: z.string().trim().min(10).max(1500).optional(),
  contactName: z.string().trim().min(2).max(120).optional(),
  contactPhone: z.string().trim().min(10).max(15).optional(),
  whatsappNumber: z.string().trim().min(10).max(15).optional(),
  email: z.string().trim().email().optional(),
  posterImageUrl: z.string().trim().min(5).max(600000).optional(),
  headline: z.string().trim().min(3).max(160).optional(),
  specialOffers: z.string().trim().max(240).optional(),
  promotedItems: z.string().trim().min(2).max(300).optional(),
  cityTown: z.string().trim().min(2).max(80).optional(),
  areaLocality: z.string().trim().min(2).max(120).optional(),
  villageId: z.string().trim().min(2).max(64).optional(),
  targetLocation: z.string().trim().min(2).max(400).optional(),
  targetCustomerCategory: z.string().trim().min(2).max(100).optional(),
  targetServiceCategory: z.string().trim().min(2).max(100).optional(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const scope = searchParams.get('scope');

  if (scope === 'mine') {
    const auth = await requireApiAuth(['provider', 'business', 'property_owner']);
    if ('errorResponse' in auth) return auth.errorResponse;
    const items = await listAdvertiserPaidAds(auth.user.id);
    return NextResponse.json({ items, total: items.length });
  }

  const user = await getServerSessionUser();
  const villageId = searchParams.get('villageId') || user?.villageId || 'all';
  const category = searchParams.get('category') || 'all';
  const items = await listPublicActivePaidAds({ villageId, category });
  return NextResponse.json({ items, total: items.length });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(['provider', 'business', 'property_owner']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = stripClientAuditFields(await request.json());
    const parsed = createPaidAdSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid advertisement details' },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const safePoster = sanitizeSafeImageUrl(d.posterImageUrl);
    if (!safePoster) {
      return NextResponse.json(
        { error: 'Invalid poster image. Upload PNG/JPEG/WEBP or provide an HTTPS image URL.' },
        { status: 400 }
      );
    }

    const result = await createAndPayPaidAd({
      actor: auth.user,
      mode: d.mode,
      paymentOutcome: d.paymentOutcome,
      idempotencyKey: d.idempotencyKey,
      input: {
        title: sanitizeText(d.title, 140),
        category: sanitizeText(d.category, 80),
        entityName: sanitizeText(d.entityName, 140),
        shortDescription: sanitizeText(d.shortDescription, 220),
        detailedDescription: sanitizeText(d.detailedDescription, 1500),
        contactName: sanitizeText(d.contactName, 120),
        contactPhone: normalizeIndianPhone(d.contactPhone),
        whatsappNumber: normalizeIndianPhone(d.whatsappNumber),
        email: d.email.trim(),
        posterImageUrl: safePoster,
        additionalImages: (d.additionalImages || [])
          .map((u) => sanitizeSafeImageUrl(u))
          .filter((u): u is string => Boolean(u)),
        headline: sanitizeText(d.headline, 160),
        specialOffers: d.specialOffers ? sanitizeText(d.specialOffers, 240) : undefined,
        promotedItems: sanitizeText(d.promotedItems, 300),
        websiteOrSocialLink: d.websiteOrSocialLink ? sanitizeText(d.websiteOrSocialLink, 400) : undefined,
        state: sanitizeText(d.state, 80),
        district: sanitizeText(d.district, 80),
        cityTown: sanitizeText(d.cityTown, 80),
        areaLocality: sanitizeText(d.areaLocality, 120),
        villageId: sanitizeText(d.villageId, 64),
        fullAddress: d.fullAddress ? sanitizeText(d.fullAddress, 300) : undefined,
        targetCustomerCategory: sanitizeText(d.targetCustomerCategory, 100),
        targetLocation: sanitizeText(d.targetLocation, 400),
        targetServiceCategory: sanitizeText(d.targetServiceCategory, 100),
      },
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error, ad: result.ad, payment: result.payment },
        { status: result.statusCode || 400 }
      );
    }

    return NextResponse.json(
      { success: true, ad: result.ad, payment: result.payment },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: 'Unable to submit advertisement.' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth(['provider', 'business', 'property_owner']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = stripClientAuditFields(await request.json());
    const parsed = patchPaidAdSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid update payload' },
        { status: 400 }
      );
    }

    const d = parsed.data;
    if (d.action === 'renew') {
      const res = await renewPaidAd({
        actor: auth.user,
        adId: d.adId,
        paymentOutcome: d.paymentOutcome,
        idempotencyKey: d.idempotencyKey,
      });
      if (!res.success) {
        return NextResponse.json({ error: res.error, ad: res.ad }, { status: res.statusCode || 400 });
      }
      return NextResponse.json({ success: true, ad: res.ad });
    }

    let safePoster: string | undefined;
    if (d.posterImageUrl) {
      safePoster = sanitizeSafeImageUrl(d.posterImageUrl) || undefined;
      if (!safePoster) {
        return NextResponse.json(
          { error: 'Invalid poster image. Upload PNG/JPEG/WEBP or provide an HTTPS image URL.' },
          { status: 400 }
        );
      }
    }

    const res = await updatePartnerPaidAd({
      actor: auth.user,
      adId: d.adId,
      updates: {
        ...(d.title ? { title: sanitizeText(d.title, 140) } : {}),
        ...(d.category ? { category: sanitizeText(d.category, 80) } : {}),
        ...(d.entityName ? { entityName: sanitizeText(d.entityName, 140) } : {}),
        ...(d.shortDescription ? { shortDescription: sanitizeText(d.shortDescription, 220) } : {}),
        ...(d.detailedDescription ? { detailedDescription: sanitizeText(d.detailedDescription, 1500) } : {}),
        ...(d.contactName ? { contactName: sanitizeText(d.contactName, 120) } : {}),
        ...(d.contactPhone ? { contactPhone: normalizeIndianPhone(d.contactPhone) } : {}),
        ...(d.whatsappNumber ? { whatsappNumber: normalizeIndianPhone(d.whatsappNumber) } : {}),
        ...(d.email ? { email: d.email.trim() } : {}),
        ...(safePoster ? { posterImageUrl: safePoster } : {}),
        ...(d.headline ? { headline: sanitizeText(d.headline, 160) } : {}),
        ...(d.specialOffers !== undefined ? { specialOffers: sanitizeText(d.specialOffers, 240) } : {}),
        ...(d.promotedItems ? { promotedItems: sanitizeText(d.promotedItems, 300) } : {}),
        ...(d.cityTown ? { cityTown: sanitizeText(d.cityTown, 80) } : {}),
        ...(d.areaLocality ? { areaLocality: sanitizeText(d.areaLocality, 120) } : {}),
        ...(d.villageId ? { villageId: sanitizeText(d.villageId, 64) } : {}),
        ...(d.targetLocation ? { targetLocation: sanitizeText(d.targetLocation, 400) } : {}),
        ...(d.targetCustomerCategory ? { targetCustomerCategory: sanitizeText(d.targetCustomerCategory, 100) } : {}),
        ...(d.targetServiceCategory ? { targetServiceCategory: sanitizeText(d.targetServiceCategory, 100) } : {}),
      },
    });
    if (!res.success) {
      return NextResponse.json({ error: res.error }, { status: res.statusCode || 400 });
    }
    return NextResponse.json({ success: true, ad: res.ad });
  } catch {
    return NextResponse.json({ error: 'Unable to update advertisement.' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth(['provider', 'business', 'property_owner', 'village_admin', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    let adId = searchParams.get('adId') || '';
    if (!adId) {
      try {
        const body = await request.json();
        adId = typeof body?.adId === 'string' ? body.adId : '';
      } catch {
        // ignore missing body
      }
    }
    if (!adId.trim()) {
      return NextResponse.json({ error: 'adId is required.' }, { status: 400 });
    }
    const res = await deletePartnerPaidAd({ actor: auth.user, adId: adId.trim() });
    if (!res.success) {
      return NextResponse.json({ error: res.error }, { status: res.statusCode || 400 });
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Unable to delete advertisement.' }, { status: 500 });
  }
}
