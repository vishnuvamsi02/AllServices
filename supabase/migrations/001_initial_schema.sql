-- ==============================================================================
-- A to Z Services — Initial PostgreSQL Schema for Supabase
-- Project Ref: pbzdxgceouxlddmdjaht
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Enum Types
DO $$ BEGIN
  CREATE TYPE public.user_role AS ENUM (
    'guest', 'customer', 'provider', 'business', 'property_owner', 'village_admin', 'super_admin'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.booking_status AS ENUM (
    'new', 'accepted', 'in_progress', 'completed', 'cancelled', 'rejected', 'viewed', 'contacted'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.reward_claim_status AS ENUM (
    'pending_admin_approval', 'approved', 'rejected', 'redeemed'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.ticket_status AS ENUM (
    'submitted', 'in_progress', 'resolved', 'closed'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.notification_type AS ENUM (
    'booking', 'reward', 'system'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 2. Villages / Local Hubs
CREATE TABLE IF NOT EXISTS public.villages (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  telugu_name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  mandal TEXT NOT NULL,
  district TEXT NOT NULL,
  pincode TEXT NOT NULL,
  population INTEGER NOT NULL DEFAULT 5000 CHECK (population >= 0),
  admin_name TEXT NOT NULL DEFAULT 'Local Admin Officer',
  admin_phone TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  customers_count INTEGER NOT NULL DEFAULT 0,
  providers_count INTEGER NOT NULL DEFAULT 0,
  businesses_count INTEGER NOT NULL DEFAULT 0,
  properties_count INTEGER NOT NULL DEFAULT 0,
  enquiries_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. User Profiles (linked to auth.users when registered via Supabase Auth)
CREATE TABLE IF NOT EXISTS public.profiles (
  id TEXT PRIMARY KEY,
  auth_user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT,
  phone TEXT UNIQUE NOT NULL,
  role public.user_role NOT NULL DEFAULT 'customer',
  village_id TEXT REFERENCES public.villages(id) ON DELETE SET NULL,
  village_name TEXT,
  trade_category TEXT,
  business_name TEXT,
  language_preference TEXT NOT NULL DEFAULT 'en' CHECK (language_preference IN ('en', 'te')),
  is_verified BOOLEAN NOT NULL DEFAULT false,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Service Categories
CREATE TABLE IF NOT EXISTS public.service_categories (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  telugu_name TEXT NOT NULL,
  icon TEXT NOT NULL,
  description TEXT NOT NULL,
  telugu_description TEXT NOT NULL,
  group_name TEXT NOT NULL DEFAULT 'home_service',
  bg_tint TEXT,
  popular_services JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Service Providers
CREATE TABLE IF NOT EXISTS public.providers (
  id TEXT PRIMARY KEY,
  profile_id TEXT REFERENCES public.profiles(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  telugu_name TEXT NOT NULL,
  village_id TEXT NOT NULL REFERENCES public.villages(id) ON DELETE RESTRICT,
  village_name TEXT NOT NULL,
  village_telugu TEXT NOT NULL,
  category TEXT NOT NULL,
  category_telugu TEXT NOT NULL,
  phone TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  experience_years INTEGER NOT NULL DEFAULT 1 CHECK (experience_years >= 0),
  rating NUMERIC(3,2) NOT NULL DEFAULT 4.8 CHECK (rating >= 0 AND rating <= 5),
  review_count INTEGER NOT NULL DEFAULT 0 CHECK (review_count >= 0),
  is_verified BOOLEAN NOT NULL DEFAULT false,
  avatar TEXT NOT NULL,
  about TEXT NOT NULL DEFAULT '',
  about_telugu TEXT NOT NULL DEFAULT '',
  working_hours TEXT NOT NULL DEFAULT '8:00 AM - 8:00 PM',
  working_hours_telugu TEXT NOT NULL DEFAULT 'ఉదయం 8:00 - రాత్రి 8:00',
  featured_service_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  gallery JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'pending', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Provider Services & Starting Prices (3NF normalized table)
CREATE TABLE IF NOT EXISTS public.provider_services (
  id TEXT PRIMARY KEY DEFAULT ('srv_' || replace(gen_random_uuid()::text, '-', '')),
  provider_id TEXT NOT NULL REFERENCES public.providers(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  telugu_name TEXT NOT NULL,
  description TEXT,
  telugu_description TEXT,
  starting_price NUMERIC(10,2) NOT NULL CHECK (starting_price >= 0),
  price_display TEXT NOT NULL,
  unit TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. Local Businesses
CREATE TABLE IF NOT EXISTS public.businesses (
  id TEXT PRIMARY KEY,
  profile_id TEXT REFERENCES public.profiles(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  telugu_name TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  village_id TEXT NOT NULL REFERENCES public.villages(id) ON DELETE RESTRICT,
  village_name TEXT NOT NULL,
  village_telugu TEXT NOT NULL,
  category TEXT NOT NULL,
  category_telugu TEXT NOT NULL,
  phone TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  image TEXT NOT NULL,
  rating NUMERIC(3,2) NOT NULL DEFAULT 4.8,
  review_count INTEGER NOT NULL DEFAULT 0,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  address TEXT NOT NULL,
  address_telugu TEXT NOT NULL,
  opening_hours TEXT NOT NULL DEFAULT '8:00 AM - 9:00 PM',
  highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'pending', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. Properties
CREATE TABLE IF NOT EXISTS public.properties (
  id TEXT PRIMARY KEY DEFAULT ('prop_' || replace(gen_random_uuid()::text, '-', '')),
  owner_id TEXT REFERENCES public.profiles(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  telugu_title TEXT NOT NULL,
  village_id TEXT NOT NULL REFERENCES public.villages(id) ON DELETE RESTRICT,
  village_name TEXT NOT NULL,
  village_telugu TEXT NOT NULL,
  property_type TEXT NOT NULL CHECK (property_type IN ('agricultural', 'residential', 'commercial', 'plot', 'pg', 'lease')),
  listing_type TEXT NOT NULL CHECK (listing_type IN ('sale', 'rent', 'lease')),
  price TEXT NOT NULL,
  size TEXT NOT NULL,
  image TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  owner_phone TEXT NOT NULL,
  amenities JSONB NOT NULL DEFAULT '[]'::jsonb,
  description TEXT NOT NULL DEFAULT '',
  is_featured BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'pending', 'sold')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 9. Customer Vehicles
CREATE TABLE IF NOT EXISTS public.customer_vehicles (
  id TEXT PRIMARY KEY DEFAULT ('veh_' || replace(gen_random_uuid()::text, '-', '')),
  customer_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  vehicle_type TEXT NOT NULL CHECK (vehicle_type IN ('bike', 'car', 'commercial')),
  year INTEGER NOT NULL CHECK (year >= 1980 AND year <= 2100),
  reg_number TEXT NOT NULL,
  fuel_type TEXT NOT NULL CHECK (fuel_type IN ('petrol', 'diesel', 'ev', 'cng')),
  is_default BOOLEAN NOT NULL DEFAULT false,
  image TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 10. Enquiries / Service Bookings
CREATE TABLE IF NOT EXISTS public.enquiries (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  target_type TEXT NOT NULL CHECK (target_type IN ('provider', 'business', 'property')),
  target_id TEXT NOT NULL,
  target_name TEXT NOT NULL,
  village_id TEXT NOT NULL REFERENCES public.villages(id) ON DELETE RESTRICT,
  village_name TEXT NOT NULL,
  service_requested TEXT NOT NULL,
  booking_date TEXT,
  preferred_time TEXT,
  location TEXT,
  message TEXT NOT NULL DEFAULT '',
  urgent BOOLEAN NOT NULL DEFAULT false,
  status public.booking_status NOT NULL DEFAULT 'new',
  vehicle_id TEXT,
  vehicle_details TEXT,
  amount_display TEXT,
  work_description TEXT,
  amount_charged NUMERIC(10,2) CHECK (amount_charged IS NULL OR amount_charged >= 0),
  completed_at TIMESTAMPTZ,
  completion_confirmed_by_provider BOOLEAN NOT NULL DEFAULT false,
  completion_notes TEXT,
  eligible_for_reward BOOLEAN NOT NULL DEFAULT false,
  review_submitted BOOLEAN NOT NULL DEFAULT false,
  rating INTEGER CHECK (rating IS NULL OR (rating >= 1 AND rating <= 5)),
  review_comment TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 11. Verified Service Reviews (strictly tied 1:1 to a completed booking)
CREATE TABLE IF NOT EXISTS public.reviews (
  id TEXT PRIMARY KEY DEFAULT ('rev_' || replace(gen_random_uuid()::text, '-', '')),
  booking_id TEXT UNIQUE NOT NULL REFERENCES public.enquiries(id) ON DELETE CASCADE,
  customer_id TEXT NOT NULL,
  provider_id TEXT NOT NULL REFERENCES public.providers(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 12. Service Completion Records (strict 1:1 with booking_id to prevent double loyalty credit)
CREATE TABLE IF NOT EXISTS public.service_completions (
  id TEXT PRIMARY KEY,
  booking_id TEXT UNIQUE NOT NULL REFERENCES public.enquiries(id) ON DELETE CASCADE,
  customer_id TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  provider_id TEXT NOT NULL,
  provider_name TEXT NOT NULL,
  service_id TEXT,
  service_name TEXT NOT NULL,
  vehicle_details TEXT DEFAULT 'Standard Service',
  actual_amount NUMERIC(10,2) NOT NULL CHECK (actual_amount > 0),
  completion_notes TEXT NOT NULL DEFAULT '',
  provider_confirmation BOOLEAN NOT NULL DEFAULT true CHECK (provider_confirmation = true),
  completion_month INTEGER NOT NULL CHECK (completion_month >= 1 AND completion_month <= 12),
  completion_year INTEGER NOT NULL CHECK (completion_year >= 2024),
  status TEXT NOT NULL DEFAULT 'verified' CHECK (status IN ('verified', 'disputed', 'refunded')),
  completed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 13. Monthly Reward Progress (Server-Calculated Source of Truth)
CREATE TABLE IF NOT EXISTS public.monthly_reward_progress (
  id TEXT PRIMARY KEY DEFAULT ('mrp_' || replace(gen_random_uuid()::text, '-', '')),
  customer_id TEXT NOT NULL,
  month INTEGER NOT NULL CHECK (month >= 1 AND month <= 12),
  year INTEGER NOT NULL CHECK (year >= 2024),
  eligible_service_count INTEGER NOT NULL DEFAULT 0 CHECK (eligible_service_count >= 0),
  reward_unlocked BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (customer_id, month, year)
);

-- 14. Reward Definitions & System Configuration
CREATE TABLE IF NOT EXISTS public.reward_definitions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  telugu_name TEXT NOT NULL,
  description TEXT NOT NULL,
  telugu_description TEXT NOT NULL,
  retail_value NUMERIC(10,2) NOT NULL DEFAULT 0,
  icon TEXT NOT NULL,
  badge TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT true,
  inventory_count INTEGER NOT NULL DEFAULT 100 CHECK (inventory_count >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.reward_system_config (
  id TEXT PRIMARY KEY DEFAULT 'SYSTEM_CONFIG',
  required_completed_services INTEGER NOT NULL DEFAULT 10 CHECK (required_completed_services >= 1),
  reset_day_of_month INTEGER NOT NULL DEFAULT 1 CHECK (reset_day_of_month >= 1 AND reset_day_of_month <= 28),
  enabled BOOLEAN NOT NULL DEFAULT true,
  eligibility_period TEXT NOT NULL DEFAULT 'calendar_month',
  allowed_reward_ids JSONB NOT NULL DEFAULT '["rwd_wash","rwd_oil","rwd_ac"]'::jsonb,
  approval_required BOOLEAN NOT NULL DEFAULT true,
  auto_notify_users BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 15. Reward Claims & Audit Logs
CREATE TABLE IF NOT EXISTS public.reward_claims (
  id TEXT PRIMARY KEY,
  unique_claim_id TEXT UNIQUE NOT NULL,
  customer_id TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  village_id TEXT REFERENCES public.villages(id) ON DELETE SET NULL,
  month INTEGER NOT NULL CHECK (month >= 1 AND month <= 12),
  year INTEGER NOT NULL CHECK (year >= 2024),
  reward_id TEXT NOT NULL REFERENCES public.reward_definitions(id) ON DELETE RESTRICT,
  reward_name TEXT NOT NULL,
  status public.reward_claim_status NOT NULL DEFAULT 'pending_admin_approval',
  voucher_code TEXT UNIQUE,
  approved_by TEXT,
  approved_at TIMESTAMPTZ,
  rejected_reason TEXT,
  redeemed_at TIMESTAMPTZ,
  redeemed_by TEXT,
  contributing_bookings_count INTEGER NOT NULL DEFAULT 10,
  total_service_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  contributing_booking_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  requested_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Prevent duplicate active/approved/redeemed claims for same customer in same month/year
CREATE UNIQUE INDEX IF NOT EXISTS uniq_customer_monthly_nonrejected_claim
  ON public.reward_claims (customer_id, month, year)
  WHERE status <> 'rejected';

CREATE TABLE IF NOT EXISTS public.reward_audit_logs (
  id TEXT PRIMARY KEY DEFAULT ('aud_' || replace(gen_random_uuid()::text, '-', '')),
  actor_id TEXT NOT NULL,
  actor_name TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  previous_status TEXT,
  new_status TEXT,
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 16. Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id TEXT PRIMARY KEY DEFAULT ('notif_' || replace(gen_random_uuid()::text, '-', '')),
  user_id TEXT NOT NULL,
  user_role public.user_role NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type public.notification_type NOT NULL DEFAULT 'system',
  read BOOLEAN NOT NULL DEFAULT false,
  action_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 17. Support Tickets & Feedback
CREATE TABLE IF NOT EXISTS public.support_tickets (
  id TEXT PRIMARY KEY DEFAULT ('tkt_' || replace(gen_random_uuid()::text, '-', '')),
  ticket_code TEXT UNIQUE NOT NULL,
  customer_id TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  village_name TEXT,
  category TEXT NOT NULL,
  category_label TEXT,
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  status public.ticket_status NOT NULL DEFAULT 'submitted',
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal', 'high', 'urgent')),
  related_booking_id TEXT,
  attachment_name TEXT,
  attachment_size TEXT,
  admin_response TEXT,
  resolved_by TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 18. Promotional Ads & Posters
CREATE TABLE IF NOT EXISTS public.promo_ads (
  id TEXT PRIMARY KEY DEFAULT ('ad_' || replace(gen_random_uuid()::text, '-', '')),
  owner_id TEXT,
  village_id TEXT REFERENCES public.villages(id) ON DELETE SET NULL,
  ad_type TEXT NOT NULL DEFAULT 'offer' CHECK (ad_type IN ('offer', 'poster')),
  tag_en TEXT NOT NULL,
  tag_te TEXT NOT NULL,
  title_en TEXT NOT NULL,
  title_te TEXT NOT NULL,
  subtitle_en TEXT NOT NULL,
  subtitle_te TEXT NOT NULL,
  location_en TEXT NOT NULL,
  location_te TEXT NOT NULL,
  rating TEXT NOT NULL DEFAULT '4.9',
  phone TEXT NOT NULL,
  poster_image_url TEXT,
  gradient TEXT NOT NULL DEFAULT 'from-[#0F172A] via-[#1E3A8A] to-[#0F766E]',
  badge_bg TEXT NOT NULL DEFAULT 'bg-amber-400 text-slate-950',
  border_accent TEXT NOT NULL DEFAULT 'border-blue-400/30',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 19. Performance Indexes
CREATE INDEX IF NOT EXISTS idx_providers_village_cat ON public.providers (village_id, category, status);
CREATE INDEX IF NOT EXISTS idx_provider_services_pid ON public.provider_services (provider_id, is_featured);
CREATE INDEX IF NOT EXISTS idx_businesses_village ON public.businesses (village_id, category, status);
CREATE INDEX IF NOT EXISTS idx_properties_village ON public.properties (village_id, property_type, status);
CREATE INDEX IF NOT EXISTS idx_enquiries_customer ON public.enquiries (customer_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_target ON public.enquiries (target_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_village ON public.enquiries (village_id, status);
CREATE INDEX IF NOT EXISTS idx_service_completions_month ON public.service_completions (customer_id, completion_year, completion_month);
CREATE INDEX IF NOT EXISTS idx_notifications_user_role ON public.notifications (user_role, user_id, read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_support_tickets_status ON public.support_tickets (status, created_at DESC);

-- 20. Trigger Helpers (Updated timestamps, Server Loyalty Sync, Rating Sync, Auth Profile Hook)
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DO $$
DECLARE tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY['villages','profiles','providers','provider_services','businesses','properties','enquiries','monthly_reward_progress','reward_definitions','reward_system_config']
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_touch_%I ON public.%I', tbl, tbl);
    EXECUTE format('CREATE TRIGGER trg_touch_%I BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at()', tbl, tbl);
  END LOOP;
END $$;

-- Recalculate customer monthly loyalty counter from verified completions
CREATE OR REPLACE FUNCTION public.sync_monthly_reward_progress()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_customer TEXT;
  v_month INTEGER;
  v_year INTEGER;
  v_count INTEGER;
  v_req INTEGER;
BEGIN
  v_customer := COALESCE(NEW.customer_id, OLD.customer_id);
  v_month := COALESCE(NEW.completion_month, OLD.completion_month);
  v_year := COALESCE(NEW.completion_year, OLD.completion_year);

  SELECT required_completed_services INTO v_req FROM public.reward_system_config WHERE id = 'SYSTEM_CONFIG';
  v_req := COALESCE(v_req, 10);

  SELECT COUNT(*) INTO v_count
  FROM public.service_completions
  WHERE customer_id = v_customer
    AND completion_month = v_month
    AND completion_year = v_year
    AND status = 'verified'
    AND provider_confirmation = true
    AND actual_amount > 0;

  INSERT INTO public.monthly_reward_progress (customer_id, month, year, eligible_service_count, reward_unlocked)
  VALUES (v_customer, v_month, v_year, v_count, v_count >= v_req)
  ON CONFLICT (customer_id, month, year)
  DO UPDATE SET
    eligible_service_count = EXCLUDED.eligible_service_count,
    reward_unlocked = EXCLUDED.reward_unlocked,
    updated_at = now();

  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_reward_progress ON public.service_completions;
CREATE TRIGGER trg_sync_reward_progress
AFTER INSERT OR UPDATE OR DELETE ON public.service_completions
FOR EACH ROW EXECUTE FUNCTION public.sync_monthly_reward_progress();

-- Auto-create profile when Supabase Auth signs up a user
CREATE OR REPLACE FUNCTION public.handle_auth_user_created()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_role public.user_role := 'customer';
BEGIN
  IF (NEW.raw_user_meta_data ->> 'role') IN ('customer', 'provider', 'business', 'property_owner') THEN
    v_role := (NEW.raw_user_meta_data ->> 'role')::public.user_role;
  END IF;

  INSERT INTO public.profiles (id, auth_user_id, full_name, email, phone, role, village_id, trade_category, business_name)
  VALUES (
    NEW.id::text,
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', 'A to Z User'),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'phone', COALESCE(NEW.phone, '99' || substr(replace(NEW.id::text, '-', ''), 1, 8))),
    v_role,
    NEW.raw_user_meta_data ->> 'village_id',
    NEW.raw_user_meta_data ->> 'trade_category',
    NEW.raw_user_meta_data ->> 'business_name'
  )
  ON CONFLICT (auth_user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_auth_user_created();
