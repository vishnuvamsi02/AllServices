import { NextResponse } from 'next/server';
import { requireApiAuth } from '@/lib/auth/session';
import { submitVerifiedReviewRecord } from '@/lib/db/repository';
import { createReviewSchema, sanitizeText } from '@/lib/security/sanitize';

export async function POST(request: Request) {
  const auth = await requireApiAuth(['customer', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = await request.json();
    const parsed = createReviewSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid review submission' },
        { status: 400 }
      );
    }

    const result = await submitVerifiedReviewRecord({
      actor: auth.user,
      bookingId: parsed.data.bookingId,
      rating: parsed.data.rating,
      comment: sanitizeText(parsed.data.comment, 1000),
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: result.statusCode || 400 });
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to publish verified review' }, { status: 500 });
  }
}
