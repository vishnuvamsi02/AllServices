import { NextResponse } from 'next/server';
import { requireApiAuth } from '@/lib/auth/session';
import { reconcileRazorpayOrder, sanitizeOrderForCustomer } from '@/lib/db/razorpayStore';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = await requireApiAuth([
    'customer',
    'provider',
    'business',
    'property_owner',
    'village_admin',
    'super_admin',
  ]);
  if ('errorResponse' in auth) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const orderId = searchParams.get('orderId');
  if (!orderId) {
    return NextResponse.json({ error: 'orderId query parameter is required.' }, { status: 400 });
  }

  const result = await reconcileRazorpayOrder({ actor: auth.user, orderId });
  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: result.statusCode || 400 });
  }

  return NextResponse.json({
    success: true,
    order: result.order ? sanitizeOrderForCustomer(result.order) : undefined,
    payment: result.payment,
  });
}
