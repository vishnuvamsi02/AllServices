-- ============================================================================
-- Migration 017: Suggestions & Complaints Enhancements on public.support_tickets
-- ============================================================================

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_type WHERE typname = 'ticket_status') THEN
    ALTER TYPE public.ticket_status ADD VALUE IF NOT EXISTS 'under_review';
  END IF;
END $$;

ALTER TABLE public.support_tickets
  ADD COLUMN IF NOT EXISTS account_type TEXT DEFAULT 'customer',
  ADD COLUMN IF NOT EXISTS attachment_url TEXT,
  ADD COLUMN IF NOT EXISTS internal_note TEXT,
  ADD COLUMN IF NOT EXISTS responded_at TIMESTAMPTZ;
