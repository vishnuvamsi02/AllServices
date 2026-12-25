-- ============================================================================
-- Migration 008: Paid Advertisement, Poster Promotion & Lead Generation System
-- Price: ₹499 for 30 Days | Mandatory Admin Approval | Full Audit Trail
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.paid_advertisements (
  id TEXT PRIMARY KEY,
  advertiser_id TEXT NOT NULL,
  advertiser_role TEXT NOT NULL CHECK (advertiser_role IN ('provider', 'business', 'property_owner')),
  advertiser_name TEXT NOT NULL,
  -- Basic Information
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  entity_name TEXT NOT NULL,
  short_description TEXT NOT NULL,
  detailed_description TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  whatsapp_number TEXT NOT NULL,
  email TEXT NOT NULL,
  -- Advertisement Content
  poster_image_url TEXT NOT NULL,
  additional_images JSONB NOT NULL DEFAULT '[]'::jsonb,
  headline TEXT NOT NULL,
  special_offers TEXT,
  promoted_items TEXT NOT NULL,
  website_or_social_link TEXT,
  -- Location Information
  state TEXT NOT NULL DEFAULT 'Andhra Pradesh',
  district TEXT NOT NULL,
  city_town TEXT NOT NULL,
  area_locality TEXT NOT NULL,
  village_id TEXT NOT NULL,
  full_address TEXT,
  -- Target Audience
  target_customer_category TEXT NOT NULL,
  target_location TEXT NOT NULL,
  target_service_category TEXT NOT NULL,
  -- Pricing & Lifecycle
  fee_inr NUMERIC(10, 2) NOT NULL DEFAULT 499,
  duration_days INTEGER NOT NULL DEFAULT 30,
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'succeeded', 'failed', 'cancelled', 'refunded')),
  advertisement_status TEXT NOT NULL DEFAULT 'draft' CHECK (
    advertisement_status IN (
      'draft',
      'payment_pending',
      'payment_failed',
      'paid_pending_approval',
      'approved',
      'active',
      'rejected',
      'expired',
      'cancelled'
    )
  ),
  -- Performance Metrics
  impressions INTEGER NOT NULL DEFAULT 0,
  clicks INTEGER NOT NULL DEFAULT 0,
  enquiries_count INTEGER NOT NULL DEFAULT 0,
  conversions_count INTEGER NOT NULL DEFAULT 0,
  -- Audit & Lifecycle Timestamps
  created_by TEXT NOT NULL DEFAULT 'system',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by TEXT,
  updated_at TIMESTAMPTZ,
  deleted_by TEXT,
  deleted_at TIMESTAMPTZ,
  submitted_at TIMESTAMPTZ,
  approved_by TEXT,
  approved_at TIMESTAMPTZ,
  rejected_by TEXT,
  rejected_at TIMESTAMPTZ,
  rejection_reason TEXT,
  published_at TIMESTAMPTZ,
  start_date TIMESTAMPTZ,
  expiry_date TIMESTAMPTZ,
  expired_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_paid_ads_advertiser ON public.paid_advertisements (advertiser_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_paid_ads_status ON public.paid_advertisements (advertisement_status, expiry_date);
CREATE INDEX IF NOT EXISTS idx_paid_ads_village ON public.paid_advertisements (village_id, advertisement_status);

CREATE TABLE IF NOT EXISTS public.paid_ad_payments (
  id TEXT PRIMARY KEY,
  ad_id TEXT NOT NULL REFERENCES public.paid_advertisements(id) ON DELETE CASCADE,
  advertiser_id TEXT NOT NULL,
  advertiser_role TEXT NOT NULL,
  amount_inr NUMERIC(10, 2) NOT NULL DEFAULT 499,
  payment_status TEXT NOT NULL CHECK (payment_status IN ('pending', 'succeeded', 'failed', 'cancelled', 'refunded')),
  payment_ref TEXT UNIQUE NOT NULL,
  transaction_id TEXT NOT NULL,
  idempotency_key TEXT UNIQUE,
  gateway_verified BOOLEAN NOT NULL DEFAULT FALSE,
  paid_at TIMESTAMPTZ,
  created_by TEXT NOT NULL DEFAULT 'system',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by TEXT,
  updated_at TIMESTAMPTZ,
  deleted_by TEXT,
  deleted_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.paid_ad_leads (
  id TEXT PRIMARY KEY,
  ad_id TEXT NOT NULL REFERENCES public.paid_advertisements(id) ON DELETE CASCADE,
  ad_title TEXT NOT NULL,
  advertiser_id TEXT NOT NULL,
  advertiser_role TEXT NOT NULL,
  customer_id TEXT,
  lead_name TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  email TEXT,
  message TEXT NOT NULL,
  consent_shared BOOLEAN NOT NULL DEFAULT TRUE,
  lead_status TEXT NOT NULL DEFAULT 'new' CHECK (lead_status IN ('new', 'contacted', 'follow_up_required', 'converted', 'not_interested')),
  follow_up_notes TEXT,
  created_by TEXT NOT NULL DEFAULT 'system',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by TEXT,
  updated_at TIMESTAMPTZ,
  deleted_by TEXT,
  deleted_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_paid_ad_leads_advertiser ON public.paid_ad_leads (advertiser_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_paid_ad_leads_ad ON public.paid_ad_leads (ad_id, created_at DESC);
