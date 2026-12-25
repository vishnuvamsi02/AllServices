-- ==============================================================================
-- A to Z Services — Centralized Admin Poster & Advertisement Management Schema
-- ==============================================================================

ALTER TABLE public.promo_ads
  ADD COLUMN IF NOT EXISTS external_link TEXT,
  ADD COLUMN IF NOT EXISTS start_date TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS end_date TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS target_roles TEXT[] NOT NULL DEFAULT ARRAY['guest','customer','provider','business','property_owner'],
  ADD COLUMN IF NOT EXISTS target_village_ids TEXT[] NOT NULL DEFAULT ARRAY['all'],
  ADD COLUMN IF NOT EXISTS created_by_id TEXT,
  ADD COLUMN IF NOT EXISTS created_by_role TEXT DEFAULT 'super_admin',
  ADD COLUMN IF NOT EXISTS created_by_village_id TEXT,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_promo_ads_active_dates
  ON public.promo_ads (is_active, start_date, end_date);

-- Tighten RLS: Only village_admin / super_admin may insert/update/delete promo_ads
DROP POLICY IF EXISTS "promo_ads_admin_manage" ON public.promo_ads;
CREATE POLICY "promo_ads_admin_manage" ON public.promo_ads
  FOR ALL
  USING (public.is_admin_or_super())
  WITH CHECK (public.is_admin_or_super());
