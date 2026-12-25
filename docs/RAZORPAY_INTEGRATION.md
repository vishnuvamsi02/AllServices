# Razorpay Production Payment Integration Guide

## 1. Architecture Overview
- **SDK & Client**: Official `razorpay` Node SDK initialized server-side in `src/lib/payments/razorpay.ts`.
- **Authoritative Pricing**: All order totals (`membership` plans and `paid_ad` ₹499 promotions) are resolved exclusively on the server in `resolveAuthoritativePricing()` (`src/lib/db/razorpayStore.ts`). Client-supplied prices are never accepted.
- **No Mock Successes**: Missing `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` returns HTTP `503` rather than faking payment success.

## 2. Database Schema (`supabase/migrations/009_razorpay_payments_orders_refunds_webhooks.sql`)
- `public.payment_orders` — internal order ID, user ID, order type (`membership` | `paid_ad`), items, subtotal/discount/tax/final payable INR & paise, `razorpay_order_id` (`UNIQUE`), `idempotency_key` (`UNIQUE`), lifecycle statuses, and audit columns.
- `public.payments` — internal payment ID, FK `order_id`, `razorpay_payment_id` (`UNIQUE`), `signature_verified`, `gateway_verified`, `refunded_amount_paise`, `failure_reason`, and timestamps.
- `public.payment_refunds` — refund ID, FKs `payment_id` & `order_id`, `razorpay_refund_id` (`UNIQUE`), full/partial amount, status (`PENDING` | `PROCESSED` | `FAILED`), reason, and `initiated_by`.
- `public.razorpay_webhook_events` — `razorpay_event_id` (`UNIQUE`), `event_type`, `signature_verified`, `processing_status`, `retry_count`.

## 3. Backend API Endpoints
| Endpoint | Method(s) | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `/api/payments/razorpay/order` | `POST`, `GET` | Authenticated user | Create idempotent Razorpay order / list user orders & transactions |
| `/api/payments/razorpay/verify` | `POST`, `PATCH` | Authenticated owner | Verify HMAC-SHA256 Checkout signature, capture & fulfill / record failure or cancellation |
| `/api/payments/razorpay/status` | `GET` | Owner or Admin | Reconcile order status directly against Razorpay `orders.fetchPayments` |
| `/api/payments/razorpay/refund` | `POST`, `GET` | `village_admin`, `super_admin` | Initiate full or partial refunds via Razorpay API & list refunds |
| `/api/payments/razorpay/webhook` | `POST` | Razorpay HMAC signature | Raw-body signature verification & idempotent event processing |
| `/api/admin/payments` | `GET` | `village_admin`, `super_admin` | Admin payment overview, failed txns, refunds & webhook log |

## 4. Webhook Setup & Supported Events
Configure your Razorpay Dashboard Webhook URL to:
`https://<your-domain>/api/payments/razorpay/webhook`

Supported events:
- `payment.authorized`
- `payment.captured`
- `payment.failed`
- `order.paid`
- `refund.created`
- `refund.processed`
- `refund.failed`

Signature verification uses `crypto.timingSafeEqual` on `HMAC_SHA256(rawBody, RAZORPAY_WEBHOOK_SECRET)`. Duplicate deliveries are deduplicated by `razorpay_event_id`.

## 5. Payment Lifecycle States
`CREATED` → `PENDING` → `AUTHORIZED` → `CAPTURED` → `REFUND_PENDING` → `PARTIALLY_REFUNDED` / `REFUNDED`, or `FAILED` / `CANCELLED`.

## 6. Environment Variables
Add these to `.env.local` (and Vercel Project Environment Variables — never commit secrets):
```env
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxx
RAZORPAY_WEBHOOK_SECRET=xxxxxxxxxxxxxxxxxxxx
DATABASE_URL=postgresql://...
```

## 7. Testing & Production Checklist
1. Run `npx tsc --noEmit` and `node --test tests/razorpay-e2e.test.mjs`.
2. Apply `supabase/migrations/009_razorpay_payments_orders_refunds_webhooks.sql` in Supabase SQL Editor.
3. Configure `RAZORPAY_KEY_ID` (`rzp_test_` for staging, `rzp_live_` for production), `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET`.
4. Verify CSP headers in `next.config.js` allow `https://checkout.razorpay.com` and `https://api.razorpay.com`.
