-- 018_coupons_and_loyalty_codes.sql
-- Adds signup promotional coupons, unique 7-day loyalty reward coupons (LOYAL-XXXXXX),
-- one-time atomic redemption RPC, and applied_coupon_code column on profiles.

ALTER TABLE IF EXISTS public.profiles
  ADD COLUMN IF NOT EXISTS applied_coupon_code TEXT,
  ADD COLUMN IF NOT EXISTS applied_coupon_benefit TEXT;

-- 1. Signup Promotional / Referral / Invitation Coupons
CREATE TABLE IF NOT EXISTS public.signup_coupons (
  code TEXT PRIMARY KEY,
  description TEXT NOT NULL DEFAULT '',
  benefit_label TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  max_uses INTEGER,
  used_count INTEGER NOT NULL DEFAULT 0,
  allowed_roles TEXT[] NOT NULL DEFAULT ARRAY['customer', 'provider'],
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed starter valid signup coupon codes (idempotent)
INSERT INTO public.signup_coupons (code, description, benefit_label, is_active, max_uses, allowed_roles, expires_at)
VALUES
  ('WELCOME10', 'New member welcome offer', '10% Welcome Savings (up to ₹300)', TRUE, NULL, ARRAY['customer', 'provider'], NOW() + INTERVAL '365 days'),
  ('LOCAL50', 'Local area launch invitation coupon', '₹50 Launch Credit on your first booking', TRUE, NULL, ARRAY['customer', 'provider'], NOW() + INTERVAL '365 days'),
  ('REFER50', 'Referral bonus invitation code', '₹50 Referral Welcome Bonus', TRUE, NULL, ARRAY['customer', 'provider'], NOW() + INTERVAL '365 days'),
  ('PROLAUNCH', 'Provider onboarding promo coupon', 'Priority Profile Listing Boost', TRUE, NULL, ARRAY['provider'], NOW() + INTERVAL '365 days')
ON CONFLICT (code) DO NOTHING;

-- 2. Signup Coupon Redemptions (strictly prevents duplicate application per account)
CREATE TABLE IF NOT EXISTS public.signup_coupon_redemptions (
  id BIGSERIAL PRIMARY KEY,
  code TEXT NOT NULL REFERENCES public.signup_coupons(code) ON DELETE RESTRICT,
  user_id TEXT NOT NULL,
  user_email TEXT,
  user_phone TEXT,
  user_role TEXT NOT NULL,
  benefit_label TEXT NOT NULL,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (code, user_id)
);

CREATE INDEX IF NOT EXISTS idx_signup_coupon_redemptions_user ON public.signup_coupon_redemptions(user_id);

-- 3. Unique Loyalty Reward Coupons (LOYAL-XXXXXX, 7-day validity, one-time redemption)
CREATE TABLE IF NOT EXISTS public.reward_coupons (
  id BIGSERIAL PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  claim_id TEXT NOT NULL UNIQUE,
  customer_id TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT,
  reward_id TEXT NOT NULL,
  reward_name TEXT NOT NULL,
  reward_description TEXT NOT NULL DEFAULT '',
  store_name TEXT NOT NULL,
  redemption_location TEXT NOT NULL,
  redemption_instructions TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'REDEEMED', 'EXPIRED')),
  generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  redeemed_at TIMESTAMPTZ,
  redeemed_by TEXT,
  redeemed_by_name TEXT,
  CONSTRAINT chk_reward_coupon_format CHECK (code ~ '^LOYAL-[A-Z0-9]{6}$')
);

CREATE INDEX IF NOT EXISTS idx_reward_coupons_customer ON public.reward_coupons(customer_id);
CREATE INDEX IF NOT EXISTS idx_reward_coupons_status ON public.reward_coupons(status);
CREATE INDEX IF NOT EXISTS idx_reward_coupons_expires_at ON public.reward_coupons(expires_at);

-- 4. Transactional One-Time Redemption Function (row-level lock prevents race conditions)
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
  v_row public.reward_coupons%ROWTYPE;
BEGIN
  SELECT * INTO v_row
  FROM public.reward_coupons
  WHERE code = UPPER(TRIM(p_code))
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', FALSE, 'error', 'Invalid reward coupon code.', 'status_code', 404);
  END IF;

  IF v_row.status = 'REDEEMED' THEN
    RETURN jsonb_build_object('success', FALSE, 'error', 'This coupon code has already been redeemed.', 'status_code', 409, 'status', 'REDEEMED');
  END IF;

  IF v_row.status = 'EXPIRED' OR v_row.expires_at <= NOW() THEN
    UPDATE public.reward_coupons
    SET status = 'EXPIRED'
    WHERE id = v_row.id AND status <> 'EXPIRED';

    RETURN jsonb_build_object('success', FALSE, 'error', 'This coupon code has expired.', 'status_code', 410, 'status', 'EXPIRED');
  END IF;

  UPDATE public.reward_coupons
  SET status = 'REDEEMED',
      redeemed_at = NOW(),
      redeemed_by = p_redeemed_by,
      redeemed_by_name = p_redeemed_by_name
  WHERE id = v_row.id
  RETURNING * INTO v_row;

  RETURN jsonb_build_object(
    'success', TRUE,
    'status', v_row.status,
    'code', v_row.code,
    'claim_id', v_row.claim_id,
    'customer_id', v_row.customer_id,
    'customer_name', v_row.customer_name,
    'reward_name', v_row.reward_name,
    'store_name', v_row.store_name,
    'redemption_location', v_row.redemption_location,
    'redeemed_at', v_row.redeemed_at,
    'redeemed_by_name', v_row.redeemed_by_name
  );
END;
$$;
