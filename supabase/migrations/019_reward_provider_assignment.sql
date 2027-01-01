-- Migration 019: Admin-Controlled Reward Catalog, Provider Assignment & Loyalty Point Ledger
-- Run in Supabase SQL Editor after migration 018_coupons_and_loyalty_codes.sql.

-- 1. Reward Catalog managed by Admin with required provider/business assignment
CREATE TABLE IF NOT EXISTS public.rewards_catalog (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  telugu_name TEXT,
  description TEXT NOT NULL DEFAULT '',
  telugu_description TEXT,
  image_url TEXT,
  required_points INTEGER NOT NULL DEFAULT 10 CHECK (required_points > 0),
  retail_value NUMERIC(10, 2) NOT NULL DEFAULT 0,
  validity_days INTEGER NOT NULL DEFAULT 7 CHECK (validity_days BETWEEN 1 AND 365),
  inventory_count INTEGER NOT NULL DEFAULT 50 CHECK (inventory_count >= 0),
  one_time_per_customer BOOLEAN NOT NULL DEFAULT FALSE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  assigned_provider_id TEXT,
  assigned_provider_name TEXT,
  assigned_provider_type TEXT CHECK (assigned_provider_type IN ('provider', 'business')),
  store_name TEXT,
  redemption_location TEXT,
  redemption_instructions TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Immutable Loyalty Point Transactions (prevents duplicate deductions)
CREATE TABLE IF NOT EXISTS public.loyalty_point_transactions (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL,
  tx_type TEXT NOT NULL CHECK (tx_type IN ('earned', 'deducted')),
  points INTEGER NOT NULL CHECK (points > 0),
  balance_after INTEGER,
  reason TEXT NOT NULL,
  reference_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (customer_id, tx_type, reference_id)
);

CREATE INDEX IF NOT EXISTS idx_loyalty_tx_customer
  ON public.loyalty_point_transactions(customer_id, created_at DESC);

-- 3. Snapshot assigned provider/business directly on issued reward_coupons
ALTER TABLE public.reward_coupons
  ADD COLUMN IF NOT EXISTS assigned_provider_id TEXT,
  ADD COLUMN IF NOT EXISTS assigned_provider_name TEXT,
  ADD COLUMN IF NOT EXISTS assigned_provider_type TEXT CHECK (assigned_provider_type IN ('provider', 'business')),
  ADD COLUMN IF NOT EXISTS points_deducted INTEGER NOT NULL DEFAULT 10;

CREATE INDEX IF NOT EXISTS idx_reward_coupons_assigned_provider
  ON public.reward_coupons(assigned_provider_id, status);

-- 4. Atomic Redemption RPC with STRICT Assigned Provider/Business Ownership Check
CREATE OR REPLACE FUNCTION public.redeem_reward_coupon(
  p_code TEXT,
  p_redeemed_by TEXT,
  p_redeemed_by_name TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_coupon public.reward_coupons%ROWTYPE;
BEGIN
  SELECT * INTO v_coupon
  FROM public.reward_coupons
  WHERE code = UPPER(TRIM(p_code))
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', FALSE, 'error', 'Coupon code not found.', 'status_code', 404);
  END IF;

  -- Strictly enforce assigned provider/business ownership!
  IF v_coupon.assigned_provider_id IS NOT NULL AND v_coupon.assigned_provider_id <> p_redeemed_by THEN
    RETURN jsonb_build_object(
      'success', FALSE,
      'error', format('Unauthorized: This coupon is assigned to %s and cannot be redeemed by your account.', COALESCE(v_coupon.assigned_provider_name, v_coupon.store_name)),
      'status_code', 403
    );
  END IF;

  IF v_coupon.status = 'REDEEMED' THEN
    RETURN jsonb_build_object('success', FALSE, 'error', 'This coupon has already been redeemed.', 'status_code', 409);
  END IF;

  IF v_coupon.status = 'EXPIRED' OR v_coupon.expires_at <= NOW() THEN
    UPDATE public.reward_coupons SET status = 'EXPIRED' WHERE code = v_coupon.code;
    RETURN jsonb_build_object('success', FALSE, 'error', 'This coupon has expired (7-day validity ended).', 'status_code', 410);
  END IF;

  UPDATE public.reward_coupons
  SET status = 'REDEEMED',
      redeemed_at = NOW(),
      redeemed_by = p_redeemed_by,
      redeemed_by_name = p_redeemed_by_name
  WHERE code = v_coupon.code;

  RETURN jsonb_build_object(
    'success', TRUE,
    'code', v_coupon.code,
    'reward_name', v_coupon.reward_name,
    'customer_name', v_coupon.customer_name,
    'assigned_provider_name', COALESCE(v_coupon.assigned_provider_name, v_coupon.store_name),
    'status', 'REDEEMED'
  );
END;
$$;
