import { NextResponse } from 'next/server';
import { requireApiAuth } from '@/lib/auth/session';
import { createPromoAdRecord, queryMarketplaceSnapshot } from '@/lib/db/repository';
import { createPromoAdSchema, normalizeIndianPhone, sanitizeSafeImageUrl, sanitizeText } from '@/lib/security/sanitize';

export async function GET() {
  const snapshot = await queryMarketplaceSnapshot();
  return NextResponse.json({ items: snapshot.promoAds });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(['provider', 'business', 'village_admin', 'super_admin', 'customer']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = await request.json();
    const parsed = createPromoAdSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid promo ad details' },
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

    const ad = createPromoAdRecord({
      adType: d.adType,
      tagEn: sanitizeText(d.tagEn, 80),
      tagTe: sanitizeText(d.tagTe || d.tagEn, 80),
      titleEn: sanitizeText(d.titleEn, 140),
      titleTe: sanitizeText(d.titleTe || d.titleEn, 140),
      subtitleEn: sanitizeText(d.subtitleEn, 260),
      subtitleTe: sanitizeText(d.subtitleTe || d.subtitleEn, 260),
      locationEn: sanitizeText(d.locationEn, 120),
      locationTe: sanitizeText(d.locationTe || d.locationEn, 120),
      rating: '4.9 ★ (Verified Local)',
      phone: normalizeIndianPhone(d.phone),
      posterImageUrl: safePosterUrl,
      gradient: d.gradient || 'from-[#0F172A] via-[#1E3A8A] to-[#0F766E]',
      badgeBg: 'bg-amber-400 text-slate-950',
      borderAccent: 'border-blue-400/30',
    });

    return NextResponse.json({ success: true, ad }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to publish promo ad' }, { status: 500 });
  }
}
