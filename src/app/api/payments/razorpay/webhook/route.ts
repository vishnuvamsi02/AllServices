import { NextResponse } from 'next/server';
import { processRazorpayWebhookEvent } from '@/lib/db/razorpayStore';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signatureHeader = request.headers.get('x-razorpay-signature') || '';
    const eventIdHeader = request.headers.get('x-razorpay-event-id') || undefined;

    if (!signatureHeader) {
      return NextResponse.json({ error: 'Missing X-Razorpay-Signature header.' }, { status: 400 });
    }

    const result = await processRazorpayWebhookEvent({
      rawBody,
      signatureHeader,
      eventIdHeader,
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: result.statusCode || 400 });
    }

    return NextResponse.json({
      received: true,
      duplicate: Boolean(result.duplicate),
      eventType: result.eventType,
    });
  } catch {
    return NextResponse.json({ error: 'Webhook processing error.' }, { status: 500 });
  }
}
