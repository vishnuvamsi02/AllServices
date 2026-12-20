-- ==============================================================================
-- A to Z Services — Row Level Security (RLS) & Access Hierarchy
-- Project Ref: pbzdxgceouxlddmdjaht
-- ==============================================================================

-- Helper functions evaluated per authenticated user
CREATE OR REPLACE FUNCTION public.get_my_profile_id()
RETURNS TEXT LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT id FROM public.profiles WHERE auth_user_id = auth.uid() LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS public.user_role LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE((SELECT role FROM public.profiles WHERE auth_user_id = auth.uid() LIMIT 1), 'guest'::public.user_role);
$$;

CREATE OR REPLACE FUNCTION public.get_my_village_id()
RETURNS TEXT LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT village_id FROM public.profiles WHERE auth_user_id = auth.uid() LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_admin_or_super()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.get_my_role() IN ('village_admin', 'super_admin');
$$;

-- Enable RLS across all tables
ALTER TABLE public.villages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.provider_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.monthly_reward_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reward_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reward_system_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reward_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reward_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promo_ads ENABLE ROW LEVEL SECURITY;

-- 1. Public Catalog Reads (villages, categories, active providers/services/businesses/properties/ads, rewards)
DROP POLICY IF EXISTS "Public read villages" ON public.villages;
CREATE POLICY "Public read villages" ON public.villages FOR SELECT USING (true);
DROP POLICY IF EXISTS "Super admin manage villages" ON public.villages;
CREATE POLICY "Super admin manage villages" ON public.villages FOR ALL USING (public.get_my_role() = 'super_admin');

DROP POLICY IF EXISTS "Public read categories" ON public.service_categories;
CREATE POLICY "Public read categories" ON public.service_categories FOR SELECT USING (true);
DROP POLICY IF EXISTS "Super admin manage categories" ON public.service_categories;
CREATE POLICY "Super admin manage categories" ON public.service_categories FOR ALL USING (public.get_my_role() = 'super_admin');

DROP POLICY IF EXISTS "Public read providers" ON public.providers;
CREATE POLICY "Public read providers" ON public.providers FOR SELECT USING (status = 'active' OR profile_id = public.get_my_profile_id() OR public.is_admin_or_super());
DROP POLICY IF EXISTS "Provider update own profile" ON public.providers;
CREATE POLICY "Provider update own profile" ON public.providers FOR UPDATE USING (profile_id = public.get_my_profile_id() OR public.is_admin_or_super());
DROP POLICY IF EXISTS "Super admin manage providers" ON public.providers;
CREATE POLICY "Super admin manage providers" ON public.providers FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Public read provider services" ON public.provider_services;
CREATE POLICY "Public read provider services" ON public.provider_services FOR SELECT USING (true);
DROP POLICY IF EXISTS "Provider manage own services" ON public.provider_services;
CREATE POLICY "Provider manage own services" ON public.provider_services FOR ALL USING (
  EXISTS (SELECT 1 FROM public.providers p WHERE p.id = provider_id AND p.profile_id = public.get_my_profile_id())
  OR public.is_admin_or_super()
);

DROP POLICY IF EXISTS "Public read businesses" ON public.businesses;
CREATE POLICY "Public read businesses" ON public.businesses FOR SELECT USING (status = 'active' OR profile_id = public.get_my_profile_id() OR public.is_admin_or_super());
DROP POLICY IF EXISTS "Business manage own shop" ON public.businesses;
CREATE POLICY "Business manage own shop" ON public.businesses FOR ALL USING (profile_id = public.get_my_profile_id() OR public.is_admin_or_super());

DROP POLICY IF EXISTS "Public read properties" ON public.properties;
CREATE POLICY "Public read properties" ON public.properties FOR SELECT USING (status = 'active' OR owner_id = public.get_my_profile_id() OR public.is_admin_or_super());
DROP POLICY IF EXISTS "Owner manage properties" ON public.properties;
CREATE POLICY "Owner manage properties" ON public.properties FOR ALL USING (owner_id = public.get_my_profile_id() OR public.is_admin_or_super() OR auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Public read promo ads" ON public.promo_ads;
CREATE POLICY "Public read promo ads" ON public.promo_ads FOR SELECT USING (is_active = true OR owner_id = public.get_my_profile_id() OR public.is_admin_or_super());
DROP POLICY IF EXISTS "Auth users post promo ads" ON public.promo_ads;
CREATE POLICY "Auth users post promo ads" ON public.promo_ads FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
DROP POLICY IF EXISTS "Owner or admin edit promo ads" ON public.promo_ads;
CREATE POLICY "Owner or admin edit promo ads" ON public.promo_ads FOR UPDATE USING (owner_id = public.get_my_profile_id() OR public.is_admin_or_super());

-- 2. Profiles (strictly prevent self role escalation)
DROP POLICY IF EXISTS "Profile visibility" ON public.profiles;
CREATE POLICY "Profile visibility" ON public.profiles FOR SELECT USING (
  auth_user_id = auth.uid()
  OR public.get_my_role() = 'super_admin'
  OR (public.get_my_role() = 'village_admin' AND village_id = public.get_my_village_id())
);
DROP POLICY IF EXISTS "Update own profile safely" ON public.profiles;
CREATE POLICY "Update own profile safely" ON public.profiles FOR UPDATE USING (
  auth_user_id = auth.uid() OR public.get_my_role() = 'super_admin'
) WITH CHECK (
  role = (SELECT p.role FROM public.profiles p WHERE p.auth_user_id = auth.uid())
  OR public.get_my_role() = 'super_admin'
);

-- 3. Vehicles
DROP POLICY IF EXISTS "Customer manage own vehicles" ON public.customer_vehicles;
CREATE POLICY "Customer manage own vehicles" ON public.customer_vehicles FOR ALL USING (
  customer_id = public.get_my_profile_id() OR public.is_admin_or_super()
);

-- 4. Enquiries / Bookings
DROP POLICY IF EXISTS "Enquiries scoped read" ON public.enquiries;
CREATE POLICY "Enquiries scoped read" ON public.enquiries FOR SELECT USING (
  customer_id = public.get_my_profile_id()
  OR EXISTS (SELECT 1 FROM public.providers p WHERE p.id = target_id AND p.profile_id = public.get_my_profile_id())
  OR EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = target_id AND b.profile_id = public.get_my_profile_id())
  OR public.get_my_role() = 'super_admin'
  OR (public.get_my_role() = 'village_admin' AND village_id = public.get_my_village_id())
);
DROP POLICY IF EXISTS "Authenticated users create enquiry" ON public.enquiries;
CREATE POLICY "Authenticated users create enquiry" ON public.enquiries FOR INSERT WITH CHECK (
  customer_id = public.get_my_profile_id() OR public.is_admin_or_super()
);
DROP POLICY IF EXISTS "Provider or admin update enquiry status" ON public.enquiries;
CREATE POLICY "Provider or admin update enquiry status" ON public.enquiries FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.providers p WHERE p.id = target_id AND p.profile_id = public.get_my_profile_id())
  OR EXISTS (SELECT 1 FROM public.businesses b WHERE b.id = target_id AND b.profile_id = public.get_my_profile_id())
  OR customer_id = public.get_my_profile_id()
  OR public.is_admin_or_super()
);

-- 5. Reviews (only verified completed bookings owned by caller)
DROP POLICY IF EXISTS "Public read reviews" ON public.reviews;
CREATE POLICY "Public read reviews" ON public.reviews FOR SELECT USING (true);
DROP POLICY IF EXISTS "Verified completed booking review insert" ON public.reviews;
CREATE POLICY "Verified completed booking review insert" ON public.reviews FOR INSERT WITH CHECK (
  customer_id = public.get_my_profile_id()
  AND EXISTS (
    SELECT 1 FROM public.enquiries e
    WHERE e.id = booking_id
      AND e.customer_id = public.get_my_profile_id()
      AND e.status = 'completed'
      AND e.review_submitted = false
  )
);

-- 6. Completions, Monthly Rewards & Claims
DROP POLICY IF EXISTS "Completions scoped read" ON public.service_completions;
CREATE POLICY "Completions scoped read" ON public.service_completions FOR SELECT USING (
  customer_id = public.get_my_profile_id() OR public.is_admin_or_super()
);

DROP POLICY IF EXISTS "Monthly progress read" ON public.monthly_reward_progress;
CREATE POLICY "Monthly progress read" ON public.monthly_reward_progress FOR SELECT USING (
  customer_id = public.get_my_profile_id() OR public.is_admin_or_super()
);

DROP POLICY IF EXISTS "Public read reward defs" ON public.reward_definitions;
CREATE POLICY "Public read reward defs" ON public.reward_definitions FOR SELECT USING (true);
DROP POLICY IF EXISTS "Super admin manage reward defs" ON public.reward_definitions;
CREATE POLICY "Super admin manage reward defs" ON public.reward_definitions FOR ALL USING (public.get_my_role() = 'super_admin');

DROP POLICY IF EXISTS "Read system reward config" ON public.reward_system_config;
CREATE POLICY "Read system reward config" ON public.reward_system_config FOR SELECT USING (true);
DROP POLICY IF EXISTS "Super admin update reward config" ON public.reward_system_config;
CREATE POLICY "Super admin update reward config" ON public.reward_system_config FOR ALL USING (public.get_my_role() = 'super_admin');

DROP POLICY IF EXISTS "Reward claims read" ON public.reward_claims;
CREATE POLICY "Reward claims read" ON public.reward_claims FOR SELECT USING (
  customer_id = public.get_my_profile_id()
  OR public.get_my_role() = 'super_admin'
  OR (public.get_my_role() = 'village_admin' AND (village_id IS NULL OR village_id = public.get_my_village_id()))
);
DROP POLICY IF EXISTS "Customer submit eligible claim" ON public.reward_claims;
CREATE POLICY "Customer submit eligible claim" ON public.reward_claims FOR INSERT WITH CHECK (
  customer_id = public.get_my_profile_id()
  AND EXISTS (
    SELECT 1 FROM public.monthly_reward_progress mrp
    WHERE mrp.customer_id = public.get_my_profile_id()
      AND mrp.month = reward_claims.month
      AND mrp.year = reward_claims.year
      AND mrp.reward_unlocked = true
  )
);
DROP POLICY IF EXISTS "Admin manage claims" ON public.reward_claims;
CREATE POLICY "Admin manage claims" ON public.reward_claims FOR UPDATE USING (public.is_admin_or_super());

DROP POLICY IF EXISTS "Admin read audit logs" ON public.reward_audit_logs;
CREATE POLICY "Admin read audit logs" ON public.reward_audit_logs FOR SELECT USING (public.is_admin_or_super());

-- 7. Notifications (strictly private per user/role)
DROP POLICY IF EXISTS "Own notifications read" ON public.notifications;
CREATE POLICY "Own notifications read" ON public.notifications FOR SELECT USING (
  user_id = public.get_my_profile_id()
  OR (user_role = public.get_my_role() AND (user_role IN ('village_admin', 'super_admin')))
);
DROP POLICY IF EXISTS "Own notifications update" ON public.notifications;
CREATE POLICY "Own notifications update" ON public.notifications FOR UPDATE USING (
  user_id = public.get_my_profile_id() OR public.is_admin_or_super()
);

-- 8. Support Tickets
DROP POLICY IF EXISTS "Support tickets scoped read" ON public.support_tickets;
CREATE POLICY "Support tickets scoped read" ON public.support_tickets FOR SELECT USING (
  customer_id = public.get_my_profile_id() OR public.is_admin_or_super()
);
DROP POLICY IF EXISTS "Create support ticket" ON public.support_tickets;
CREATE POLICY "Create support ticket" ON public.support_tickets FOR INSERT WITH CHECK (
  customer_id = public.get_my_profile_id()
);
DROP POLICY IF EXISTS "Admin update support tickets" ON public.support_tickets;
CREATE POLICY "Admin update support tickets" ON public.support_tickets FOR UPDATE USING (public.is_admin_or_super());
