-- ============================================================================
-- Migration 012: Structured Provider Business Hours Schedule
-- Adds business_schedule JSONB column to public.providers for per-day timings.
-- ============================================================================

ALTER TABLE public.providers
  ADD COLUMN IF NOT EXISTS business_schedule JSONB DEFAULT '[]'::jsonb;
