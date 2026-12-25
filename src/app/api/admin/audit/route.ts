import { NextResponse } from 'next/server';
import { requireApiAuth } from '@/lib/auth/session';
import { listAuditHistory } from '@/lib/db/audit';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = await requireApiAuth(['village_admin', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const entityType = searchParams.get('entityType') || undefined;
  const entityId = searchParams.get('entityId') || undefined;
  const action = searchParams.get('action') || undefined;
  const actorId = searchParams.get('actorId') || undefined;
  const limitParam = Number(searchParams.get('limit') || 100);

  const items = await listAuditHistory({
    entityType,
    entityId,
    action,
    actorId,
    limit: Number.isFinite(limitParam) ? limitParam : 100,
  });

  return NextResponse.json({
    items,
    total: items.length,
  });
}
