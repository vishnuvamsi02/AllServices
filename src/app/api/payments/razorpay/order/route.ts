import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiAuth } from '@/lib/auth/session';
import { stripClientAuditFields } from '@/lib/db/audit';
import {
  createRazorpayOrderForUser,
  listUserTransactions,
  sanitizeOrderForCustomer,
} from '@/lib/db/razorpayStore';
import { checkRateLimit, extractClientIp, rateLimitErrorResponse } from '@/lib/security/rateLimit';

export const dynamic = 'force-dynamic';

const billingSchema = z.object({
  name: z.string().trim().min(2, 'Billing name is required').max(100),
  email: z.string().trim().email('Valid billing email is required').max(120),
  phone: z.string().trim().min(8, 'Valid phone number is required').max(20),
  address: z.string().trim().max(300).optional().default(''),
});

const createOrderSchema = z.object({
  orderType: z.enum(['membership', 'paid_ad', 'service_booking']),
  referenceId: z.string().trim().min(2, 'Reference ID is required').max(120),
  quantity: z.number().int().min(1).max(20).optional().default(1),
  couponCode: z.string().trim().max(40).optional().nullable(),
  billingDetails: billingSchema.optional().nullable(),
  idempotencyKey: z.string().trim().max(120).optional(),
  retryOrderId: z.string().trim().max(120).optional(),
});

export async function GET() {
  const auth = await requireApiAuth([
    'customer',
    'provider',
    'business',
    'property_owner',
    'village_admin',
    'super_admin',
  ]);
  if ('errorResponse' in auth) return auth.errorResponse;

  const data = listUserTransactions(auth.user.id);
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const ip = extractClientIp(request);
  const rl = checkRateLimit(`rzp:order:${ip}`, 20, 60_000);
  if (!rl.allowed) return rateLimitErrorResponse(rl.resetInSeconds);

  const auth = await requireApiAuth([
    'customer',
    'provider',
    'business',
    'property_owner',
    'village_admin',
    'super_admin',
  ]);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = stripClientAuditFields(await request.json());
    const parsed = createOrderSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid order request.' },
        { status: 400 }
      );
    }

    const result = await createRazorpayOrderForUser({
      actor: auth.user,
      orderType: parsed.data.orderType,
      referenceId: parsed.data.referenceId,
      quantity: parsed.data.quantity,
      couponCode: parsed.data.couponCode,
      billingDetails: parsed.data.billingDetails ?? null,
      idempotencyKey: parsed.data.idempotencyKey,
      retryOrderId: parsed.data.retryOrderId,
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: result.statusCode || 400 });
    }

    return NextResponse.json(
      {
        success: true,
        order: result.order ? sanitizeOrderForCustomer(result.order) : undefined,
        payment: result.payment,
        keyId: result.keyId,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: 'Unable to create Razorpay order.' }, { status: 500 });
  }
}
