import { NextResponse } from 'next/server';
import { requireApiAuth } from '@/lib/auth/session';
import { createPropertyRecord, queryMarketplaceSnapshot } from '@/lib/db/repository';
import { createPropertySchema, normalizeIndianPhone, sanitizeSafeImageUrl, sanitizeText } from '@/lib/security/sanitize';
import { actorFromUser, stripClientAuditFields } from '@/lib/db/audit';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const villageId = searchParams.get('villageId');
  const snapshot = await queryMarketplaceSnapshot();

  const items =
    villageId && villageId !== 'all'
      ? snapshot.properties.filter((p) => p.villageId === villageId)
      : snapshot.properties;

  return NextResponse.json({ items, total: items.length });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(['property_owner', 'business', 'customer', 'village_admin', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = stripClientAuditFields(await request.json());
    const parsed = createPropertySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid property details' },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const safeImage = d.image ? sanitizeSafeImageUrl(d.image) : undefined;
    if (d.image && !safeImage) {
      return NextResponse.json(
        { error: 'Invalid property image URL. Only HTTPS URLs or PNG/JPEG/WEBP/GIF images are allowed.' },
        { status: 400 }
      );
    }

    const created = createPropertyRecord({
      title: sanitizeText(d.title, 160),
      teluguTitle: sanitizeText(d.teluguTitle || d.title, 160),
      villageId: sanitizeText(d.villageId, 64),
      villageName: sanitizeText(d.villageName, 80),
      villageTelugu: sanitizeText(d.villageTelugu || d.villageName, 80),
      propertyType: d.propertyType,
      listingType: d.listingType,
      price: sanitizeText(d.price, 60),
      size: sanitizeText(d.size, 60),
      image:
        safeImage ||
        'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&q=80&w=600',
      ownerName: sanitizeText(d.ownerName, 120),
      ownerPhone: normalizeIndianPhone(d.ownerPhone),
      amenities: d.amenities.map((a) => sanitizeText(a, 60)),
      description: sanitizeText(d.description, 1500),
    }, actorFromUser(auth.user));

    return NextResponse.json({ success: true, property: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to publish property listing' }, { status: 500 });
  }
}
