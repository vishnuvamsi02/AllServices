-- ============================================================================
-- Migration 009: Production Razorpay Payment Architecture
-- Tables: payment_orders, payments, payment_refunds, razorpay_webhook_events
-- Includes foreign keys, unique constraints, indexes, idempotency & RLS.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.payment_orders (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  user_role TEXT NOT NULL,
  order_type TEXT NOT NULL CHECK (order_type IN ('membership', 'paid_ad', 'service_booking')),
  reference_id TEXT NOT NULL,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  total_amount_inr NUMERIC(12, 2) NOT NULL,
  discount_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  tax_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  final_payable_inr NUMERIC(12, 2) NOT NULL,
  amount_paise INTEGER NOT NULL CHECK (amount_paise > 0),
  currency TEXT NOT NULL DEFAULT 'INR',
  order_status TEXT NOT NULL DEFAULT 'created' CHECK (
    order_status IN (
      'created',
      'pending',
      'paid',
      'failed',
      'cancelled',
      'refund_pending',
      'partially_refunded',
      'refunded'
    )
  ),
  payment_status TEXT NOT NULL DEFAULT 'CREATED' CHECK (
    payment_status IN (
      'CREATED',
      'PENDING',
      'AUTHORIZED',
      'CAPTURED',
      'FAILED',
      'CANCELLED',
      'REFUND_PENDING',
      'PARTIALLY_REFUNDED',
      'REFUNDED'
    )
  ),
  razorpay_order_id TEXT UNIQUE,
  idempotency_key TEXT UNIQUE,
  fulfilled_at TIMESTAMPTZ,
  created_by TEXT NOT NULL DEFAULT 'system',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by TEXT,
  updated_at TIMESTAMPTZ,
  deleted_by TEXT,
  deleted_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_payment_orders_user ON public.payment_orders (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payment_orders_rzp ON public.payment_orders (razorpay_order_id);

CREATE TABLE IF NOT EXISTS public.payments (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  order_id TEXT NOT NULL REFERENCES public.payment_orders(id) ON DELETE CASCADE,
  razorpay_order_id TEXT,
  razorpay_payment_id TEXT UNIQUE,
  amount_paise INTEGER NOT NULL CHECK (amount_paise > 0),
  amount_inr NUMERIC(12, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  payment_status TEXT NOT NULL DEFAULT 'CREATED' CHECK (
    payment_status IN (
      'CREATED',
      'PENDING',
      'AUTHORIZED',
      'CAPTURED',
      'FAILED',
      'CANCELLED',
      'REFUND_PENDING',
      'PARTIALLY_REFUNDED',
      'REFUNDED'
    )
  ),
  payment_method TEXT,
  signature_verified BOOLEAN NOT NULL DEFAULT FALSE,
  gateway_verified BOOLEAN NOT NULL DEFAULT FALSE,
  failure_reason TEXT,
  refunded_amount_paise INTEGER NOT NULL DEFAULT 0,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  authorized_at TIMESTAMPTZ,
  captured_at TIMESTAMPTZ,
  failed_at TIMESTAMPTZ,
  created_by TEXT NOT NULL DEFAULT 'system',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by TEXT,
  updated_at TIMESTAMPTZ,
  deleted_by TEXT,
  deleted_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_payments_user ON public.payments (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payments_order ON public.payments (order_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payments_status ON public.payments (payment_status, created_at DESC);

CREATE TABLE IF NOT EXISTS public.payment_refunds (
  id TEXT PRIMARY KEY,
  payment_id TEXT NOT NULL REFERENCES public.payments(id) ON DELETE CASCADE,
  order_id TEXT NOT NULL REFERENCES public.payment_orders(id) ON DELETE CASCADE,
  razorpay_refund_id TEXT UNIQUE,
  razorpay_payment_id TEXT,
  amount_paise INTEGER NOT NULL CHECK (amount_paise > 0),
  refund_amount_inr NUMERIC(12, 2) NOT NULL,
  refund_status TEXT NOT NULL DEFAULT 'PENDING' CHECK (refund_status IN ('PENDING', 'PROCESSED', 'FAILED')),
  reason TEXT NOT NULL,
  initiated_by TEXT NOT NULL,
  processed_at TIMESTAMPTZ,
  created_by TEXT NOT NULL DEFAULT 'system',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by TEXT,
  updated_at TIMESTAMPTZ,
  deleted_by TEXT,
  deleted_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_payment_refunds_payment ON public.payment_refunds (payment_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.razorpay_webhook_events (
  id TEXT PRIMARY KEY,
  razorpay_event_id TEXT UNIQUE NOT NULL,
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  signature_verified BOOLEAN NOT NULL DEFAULT FALSE,
  processing_status TEXT NOT NULL DEFAULT 'received' CHECK (
    processing_status IN ('received', 'processed', 'ignored_duplicate', 'failed')
  ),
  retry_count INTEGER NOT NULL DEFAULT 0,
  error_message TEXT,
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  processed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_rzp_webhooks_type ON public.razorpay_webhook_events (event_type, received_at DESC);

ALTER TABLE public.payment_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_refunds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.razorpay_webhook_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users read own payment_orders" ON public.payment_orders;
CREATE POLICY "Users read own payment_orders"
  ON public.payment_orders FOR SELECT
  USING (
    auth.uid()::text = user_id OR EXISTS (
      SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('village_admin', 'super_admin')
    )
  );

DROP POLICY IF EXISTS "Users read own payments" ON public.payments;
CREATE POLICY "Users read own payments"
  ON public.payments FOR SELECT
  USING (
    auth.uid()::text = user_id OR EXISTS (
      SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('village_admin', 'super_admin')
    )
  );

DROP POLICY IF EXISTS "Users read own refunds" ON public.payment_refunds;
CREATE POLICY "Users read own refunds"
  ON public.payment_refunds FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.payments pm WHERE pm.id = payment_id AND pm.user_id = auth.uid()::text
    ) OR EXISTS (
      SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('village_admin', 'super_admin')
    )
  );

DROP POLICY IF EXISTS "Admins read webhook events" ON public.razorpay_webhook_events;
CREATE POLICY "Admins read webhook events"
  ON public.razorpay_webhook_events FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('village_admin', 'super_admin')
    )
  );
