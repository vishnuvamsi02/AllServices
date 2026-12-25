-- Migration 013: Multi-hub operating visibility for providers, businesses, properties, and profiles
ALTER TABLE public.providers
  ADD COLUMN IF NOT EXISTS operating_village_ids JSONB DEFAULT '[]'::jsonb;

ALTER TABLE public.businesses
  ADD COLUMN IF NOT EXISTS operating_village_ids JSONB DEFAULT '[]'::jsonb;

ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS operating_village_ids JSONB DEFAULT '[]'::jsonb;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS operating_village_ids JSONB DEFAULT '[]'::jsonb;
