import { NextResponse } from 'next/server';
import { requireApiAuth } from '@/lib/auth/session';
import {
  listNotificationsForUser,
  markNotificationsRead,
} from '@/lib/db/repository';

export async function GET() {
  const auth = await requireApiAuth();
  if ('errorResponse' in auth) return auth.errorResponse;

  const items = listNotificationsForUser(auth.user);
  const unreadCount = items.filter((n) => !n.read).length;
  return NextResponse.json({ items, unreadCount });
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth();
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const body = await request.json().catch(() => ({}));
    markNotificationsRead(auth.user, typeof body.notificationId === 'string' ? body.notificationId : undefined);
    const updated = listNotificationsForUser(auth.user);
    return NextResponse.json({
      success: true,
      unreadCount: updated.filter((n) => !n.read).length,
    });
  } catch {
    return NextResponse.json({ error: 'Unable to update notifications' }, { status: 500 });
  }
}
