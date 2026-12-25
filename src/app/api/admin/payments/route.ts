import { NextResponse } from 'next/server';
import { requireApiAuth } from '@/lib/auth/session';
import { listAdminPaymentsOverview } from '@/lib/db/razorpayStore';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = await requireApiAuth(['village_admin', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const overview = listAdminPaymentsOverview({
    status: searchParams.get('status') || undefined,
    search: searchParams.get('search') || undefined,
  });

  return NextResponse.json(overview);
}
