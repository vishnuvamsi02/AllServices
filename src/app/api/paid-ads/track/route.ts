import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getServerSessionUser } from '@/lib/auth/session';
import { trackPaidAdEvent } from '@/lib/db/paidAds';
import { extractClientIp } from '@/lib/security/rateLimit';

const trackSchema = z.object({
  adId: z.string().trim().min(2).max(120),
  eventType: z.enum(['impression', 'click']),
});

export async function POST(request: Request) {
  try {
    const raw = await request.json();
    const parsed = trackSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ tracked: false }, { status: 400 });
    }

    const user = await getServerSessionUser();
    const ip = extractClientIp(request);
    const fingerprint = user?.id || ip;

    const result = trackPaidAdEvent({
      adId: parsed.data.adId,
      eventType: parsed.data.eventType,
      sessionFingerprint: fingerprint,
    });

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ tracked: false }, { status: 500 });
  }
}
