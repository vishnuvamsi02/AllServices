-- Migration 021: Super Admin Special Offers & Discounts (Targeted Marketing Broadcasts)
-- Run in Supabase SQL Editor.

CREATE TABLE IF NOT EXISTS public.special_offers (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  discount_type TEXT NOT NULL DEFAULT 'percentage' CHECK (discount_type IN ('percentage', 'flat', 'custom')),
  discount_label TEXT NOT NULL,
  promo_code TEXT,
  target_audience TEXT NOT NULL DEFAULT 'all' CHECK (target_audience IN ('all', 'roles', 'areas', 'roles_and_areas')),
  target_roles TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  target_area_ids TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  starts_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  cta_label TEXT,
  cta_url TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'expired')),
  created_by TEXT NOT NULL,
  created_by_name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_special_offers_status_expiry
  ON public.special_offers(status, expires_at DESC);
