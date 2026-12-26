import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/auth/session';
import { getUserFavorites, toggleUserFavorite } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

const toggleSchema = z.object({
  type: z.enum(['providers', 'businesses', 'properties']),
  id: z.string().trim().min(1).max(160),
});

export async function GET() {
  const auth = await requireApiAuth();
  if ('errorResponse' in auth) return auth.errorResponse;

  const favorites = await getUserFavorites(auth.user.id);
  return NextResponse.json({ favorites });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth();
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = await request.json();
    const parsed = toggleSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid favorite payload' }, { status: 400 });
    }
    const favorites = await toggleUserFavorite(auth.user.id, parsed.data.type, parsed.data.id);
    return NextResponse.json({ success: true, favorites });
  } catch {
    return NextResponse.json({ error: 'Unable to save favourite' }, { status: 500 });
  }
}
