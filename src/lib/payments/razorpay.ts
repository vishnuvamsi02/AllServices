import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import { getRazorpayConfig } from '../env';

let cachedClient: Razorpay | null = null;
let cachedKeyPair = '';

export function getRazorpayClient(): Razorpay | null {
  const cfg = getRazorpayConfig();
  if (!cfg.configured) return null;
  const pair = `${cfg.keyId}:${cfg.keySecret}`;
  if (!cachedClient || cachedKeyPair !== pair) {
    cachedClient = new Razorpay({
      key_id: cfg.keyId,
      key_secret: cfg.keySecret,
    });
    cachedKeyPair = pair;
  }
  return cachedClient;
}

function timingSafeHexEqual(expectedHex: string, actualHex: string): boolean {
  const a = Buffer.from(expectedHex.trim().toLowerCase(), 'utf8');
  const b = Buffer.from(actualHex.trim().toLowerCase(), 'utf8');
  if (a.length !== b.length || a.length === 0) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Verifies Razorpay Checkout signature:
 * HMAC_SHA256(razorpay_order_id + "|" + razorpay_payment_id, RAZORPAY_KEY_SECRET)
 */
export function verifyCheckoutSignature(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  secretOverride?: string;
}): boolean {
  const secret = params.secretOverride || getRazorpayConfig().keySecret;
  if (!secret || !params.razorpayOrderId || !params.razorpayPaymentId || !params.razorpaySignature) {
    return false;
  }
  const payload = `${params.razorpayOrderId}|${params.razorpayPaymentId}`;
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return timingSafeHexEqual(expected, params.razorpaySignature);
}

/**
 * Verifies Razorpay Webhook signature using exact raw request body:
 * HMAC_SHA256(rawBody, RAZORPAY_WEBHOOK_SECRET)
 */
export function verifyWebhookSignature(
  rawBody: string,
  signatureHeader: string,
  secretOverride?: string
): boolean {
  const secret = secretOverride || getRazorpayConfig().webhookSecret;
  if (!secret || !rawBody || !signatureHeader) {
    return false;
  }
  const expected = crypto.createHmac('sha256', secret).update(rawBody, 'utf8').digest('hex');
  return timingSafeHexEqual(expected, signatureHeader);
}
