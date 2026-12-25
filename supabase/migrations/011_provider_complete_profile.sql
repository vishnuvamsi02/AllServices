-- ============================================================================
-- Migration 011: Complete Provider Business Profile & Separate WhatsApp Contact
-- Adds business address, coverage areas, working days, separate WhatsApp
-- number + country codes, portfolio gallery, and certifications to providers.
-- ============================================================================

ALTER TABLE public.providers
  ADD COLUMN IF NOT EXISTS calling_country_code TEXT NOT NULL DEFAULT '+91',
  ADD COLUMN IF NOT EXISTS whatsapp_country_code TEXT NOT NULL DEFAULT '+91',
  ADD COLUMN IF NOT EXISTS whatsapp_same_as_calling BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS email TEXT,
  ADD COLUMN IF NOT EXISTS subcategory TEXT,
  ADD COLUMN IF NOT EXISTS address TEXT,
  ADD COLUMN IF NOT EXISTS city TEXT,
  ADD COLUMN IF NOT EXISTS state TEXT DEFAULT 'Andhra Pradesh',
  ADD COLUMN IF NOT EXISTS pincode TEXT,
  ADD COLUMN IF NOT EXISTS service_areas TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS working_days TEXT[] NOT NULL DEFAULT '{Mon,Tue,Wed,Thu,Fri,Sat}',
  ADD COLUMN IF NOT EXISTS certifications TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS gallery TEXT[] NOT NULL DEFAULT '{}';
