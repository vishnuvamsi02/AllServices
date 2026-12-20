import { NextResponse } from 'next/server';
import { getServerSessionUser } from '@/lib/auth/session';

export async function GET() {
  const user = await getServerSessionUser();
  return NextResponse.json({
    authenticated: Boolean(user && user.role !== 'guest'),
    user: user || null,
  });
}
