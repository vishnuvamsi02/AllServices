-- ============================================================================
-- Migration 010: Checkout Orders Handling Charge, Coupons & Billing Metadata
-- Extends payment_orders with backend-only 3% handling charge tracking,
-- coupon codes, quantity, and billing customer details.
-- ============================================================================

ALTER TABLE public.payment_orders
  ADD COLUMN IF NOT EXISTS base_amount_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS handling_charge_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS coupon_code TEXT,
  ADD COLUMN IF NOT EXISTS quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  ADD COLUMN IF NOT EXISTS billing_name TEXT,
  ADD COLUMN IF NOT EXISTS billing_email TEXT,
  ADD COLUMN IF NOT EXISTS billing_phone TEXT,
  ADD COLUMN IF NOT EXISTS billing_address TEXT;

CREATE INDEX IF NOT EXISTS idx_payment_orders_coupon ON public.payment_orders (coupon_code) WHERE coupon_code IS NOT NULL;
