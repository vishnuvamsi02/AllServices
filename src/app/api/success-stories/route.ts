import { NextResponse } from 'next/server';
import { listSuccessStories } from '@/lib/db/memberships';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const showAll = searchParams.get('all') === 'true';
  const rawLimit = Number(searchParams.get('limit') || 3);
  const limit = showAll ? undefined : Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 50) : 3;

  const result = await listSuccessStories(limit);
  return NextResponse.json(result);
}
