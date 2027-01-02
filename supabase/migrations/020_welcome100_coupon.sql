-- Migration 020: Restrict public signup coupon strictly to WELCOME100
-- Deactivates older signup coupon seeds while preserving historical redemption rows.

INSERT INTO public.signup_coupons (
  code,
  description,
  benefit_label,
  is_active,
  max_uses,
  used_count,
  allowed_roles,
  expires_at
)
VALUES (
  'WELCOME100',
  'Welcome offer for new accounts',
  'Coupon Applied Successfully',
  TRUE,
  NULL,
  0,
  ARRAY['customer', 'provider'],
  NOW() + INTERVAL '1 year'
)
ON CONFLICT (code) DO UPDATE SET
  is_active = TRUE,
  allowed_roles = ARRAY['customer', 'provider'],
  benefit_label = 'Coupon Applied Successfully',
  expires_at = GREATEST(COALESCE(public.signup_coupons.expires_at, NOW() + INTERVAL '1 year'), NOW() + INTERVAL '1 year');

UPDATE public.signup_coupons
SET is_active = FALSE
WHERE code <> 'WELCOME100';
