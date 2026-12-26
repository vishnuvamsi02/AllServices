-- ============================================================================
-- Migration 016: Per-User Saved Favourites (Providers, Businesses, Properties)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.user_favorites (
  user_id TEXT PRIMARY KEY,
  providers JSONB NOT NULL DEFAULT '[]'::jsonb,
  businesses JSONB NOT NULL DEFAULT '[]'::jsonb,
  properties JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
