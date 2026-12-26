-- Migration 014: Track lead interaction type (booking, call, whatsapp) and optional listing_id on enquiries
ALTER TABLE public.enquiries
  ADD COLUMN IF NOT EXISTS interaction_type TEXT DEFAULT 'booking';

ALTER TABLE public.enquiries
  ADD COLUMN IF NOT EXISTS listing_id TEXT;
