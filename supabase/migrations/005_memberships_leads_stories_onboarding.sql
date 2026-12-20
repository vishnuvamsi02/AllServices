-- ==============================================================================
-- A to Z Services — Memberships, Lead Allocations, Platform Earnings,
-- Success Stories & Super Admin User Onboarding Schema
-- ==============================================================================

-- 1. Account active flag on profiles for Super Admin activation / deactivation
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;

-- 2. Dynamic Membership Plans (Provider & Business ONLY; Customers are always free)
CREATE TABLE IF NOT EXISTS public.membership_plans (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  telugu_name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  lead_limit INTEGER NOT NULL CHECK (lead_limit > 0),
  price_inr NUMERIC(12,2) NOT NULL CHECK (price_inr >= 0),
  duration_days INTEGER NOT NULL DEFAULT 30 CHECK (duration_days > 0),
  applicable_roles TEXT[] NOT NULL DEFAULT ARRAY['provider', 'business'],
  features TEXT[] NOT NULL DEFAULT '{}',
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Active / Historical Memberships for Providers & Businesses
CREATE TABLE IF NOT EXISTS public.user_memberships (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  owner_role TEXT NOT NULL CHECK (owner_role IN ('provider', 'business')),
  plan_id TEXT NOT NULL REFERENCES public.membership_plans(id) ON DELETE RESTRICT,
  total_leads INTEGER NOT NULL CHECK (total_leads > 0),
  leads_used INTEGER NOT NULL DEFAULT 0 CHECK (leads_used >= 0),
  activated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'exhausted', 'inactive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_user_memberships_owner ON public.user_memberships(owner_id, owner_role, status);

-- 4. Membership Payment Records (strictly private; only aggregate succeeded sum shown publicly to partners)
CREATE TABLE IF NOT EXISTS public.membership_payments (
  id TEXT PRIMARY KEY,
  membership_id TEXT REFERENCES public.user_memberships(id) ON DELETE SET NULL,
  owner_id TEXT NOT NULL,
  owner_role TEXT NOT NULL CHECK (owner_role IN ('provider', 'business')),
  plan_id TEXT NOT NULL REFERENCES public.membership_plans(id) ON DELETE RESTRICT,
  amount_inr NUMERIC(12,2) NOT NULL CHECK (amount_inr >= 0),
  payment_status TEXT NOT NULL CHECK (payment_status IN ('succeeded', 'pending', 'failed', 'refunded', 'cancelled')),
  payment_ref TEXT UNIQUE NOT NULL,
  payment_method TEXT NOT NULL DEFAULT 'upi_verified',
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_membership_payments_status ON public.membership_payments(payment_status);

-- 5. Lead Allocations (prevents duplicate lead charging for the same booking/enquiry)
CREATE TABLE IF NOT EXISTS public.lead_allocations (
  id TEXT PRIMARY KEY,
  enquiry_id TEXT NOT NULL,
  owner_id TEXT NOT NULL,
  owner_role TEXT NOT NULL CHECK (owner_role IN ('provider', 'business')),
  membership_id TEXT NOT NULL REFERENCES public.user_memberships(id) ON DELETE RESTRICT,
  allocated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (enquiry_id, owner_id)
);

-- 6. Database-driven Customer & Partner Success Stories
CREATE TABLE IF NOT EXISTS public.success_stories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  telugu_name TEXT NOT NULL,
  owner TEXT NOT NULL,
  category TEXT NOT NULL,
  segment TEXT NOT NULL CHECK (segment IN ('repairs', 'retail', 'home')),
  location TEXT NOT NULL,
  avatar TEXT NOT NULL,
  before_stat TEXT NOT NULL,
  after_stat TEXT NOT NULL,
  growth_metric TEXT NOT NULL,
  secondary_metric TEXT NOT NULL,
  quote_en TEXT NOT NULL,
  quote_te TEXT NOT NULL,
  accent_gradient TEXT NOT NULL DEFAULT 'from-blue-600 to-indigo-700',
  badge_class TEXT NOT NULL DEFAULT 'bg-blue-50 text-blue-700 border-blue-200',
  is_published BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.membership_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membership_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.success_stories ENABLE ROW LEVEL SECURITY;

-- Policies
DROP POLICY IF EXISTS "plans_public_read" ON public.membership_plans;
CREATE POLICY "plans_public_read" ON public.membership_plans FOR SELECT USING (is_active = true OR public.is_admin_or_super());

DROP POLICY IF EXISTS "stories_public_read" ON public.success_stories;
CREATE POLICY "stories_public_read" ON public.success_stories FOR SELECT USING (is_published = true OR public.is_admin_or_super());

DROP POLICY IF EXISTS "memberships_owner_or_admin" ON public.user_memberships;
CREATE POLICY "memberships_owner_or_admin" ON public.user_memberships FOR SELECT
  USING (owner_id = public.get_my_profile_id() OR public.is_admin_or_super());

DROP POLICY IF EXISTS "payments_owner_or_super" ON public.membership_payments;
CREATE POLICY "payments_owner_or_super" ON public.membership_payments FOR SELECT
  USING (owner_id = public.get_my_profile_id() OR public.get_my_role() = 'super_admin');

DROP POLICY IF EXISTS "allocations_owner_or_admin" ON public.lead_allocations;
CREATE POLICY "allocations_owner_or_admin" ON public.lead_allocations FOR SELECT
  USING (owner_id = public.get_my_profile_id() OR public.is_admin_or_super());

-- Grants (RLS strictly governs row visibility)
GRANT SELECT ON public.membership_plans, public.success_stories TO anon;
GRANT SELECT ON public.membership_plans, public.user_memberships, public.membership_payments, public.lead_allocations, public.success_stories TO authenticated;
GRANT ALL PRIVILEGES ON public.membership_plans, public.user_memberships, public.membership_payments, public.lead_allocations, public.success_stories TO service_role;

-- Seed Membership Plans
INSERT INTO public.membership_plans (id, code, name, telugu_name, description, lead_limit, price_inr, duration_days, applicable_roles, features, sort_order)
VALUES
  ('plan_basic_10', 'basic_10', 'Basic Membership', 'బేసిక్ మెంబర్‌షిప్', 'Start receiving verified customer leads with 0% job commission.', 10, 499, 30, ARRAY['provider','business'], ARRAY['Up to 10 verified leads','Listed in customer search & discovery','Instant booking notifications','0% commission on completed jobs'], 1),
  ('plan_growth_30', 'growth_30', 'Growth Membership', 'గ్రోత్ మెంబర్‌షిప్', 'Ideal for busy workshops and growing local stores.', 30, 1199, 60, ARRAY['provider','business'], ARRAY['Up to 30 verified leads','Priority local hub visibility','Instant booking & WhatsApp alerts','Dedicated earnings & lead dashboard'], 2),
  ('plan_pro_100', 'pro_100', 'Pro Membership', 'ప్రో మెంబర్‌షిప్', 'Maximum lead capacity for established service teams and retailers.', 100, 2999, 90, ARRAY['provider','business'], ARRAY['Up to 100 verified leads','Top discovery placement','Featured promotional banner eligibility','Full analytics & priority support'], 3)
ON CONFLICT (id) DO NOTHING;

-- Seed Active Memberships for existing demo Providers & Businesses
INSERT INTO public.user_memberships (id, owner_id, owner_role, plan_id, total_leads, leads_used, activated_at, expires_at, status)
VALUES
  ('mem_p_1', 'p_1', 'provider', 'plan_basic_10', 10, 7, now() - interval '12 days', now() + interval '18 days', 'active'),
  ('mem_p_2', 'p_2', 'provider', 'plan_growth_30', 30, 11, now() - interval '15 days', now() + interval '45 days', 'active'),
  ('mem_p_3', 'p_3', 'provider', 'plan_basic_10', 10, 4, now() - interval '7 days', now() + interval '23 days', 'active'),
  ('mem_b_1', 'b_1', 'business', 'plan_growth_30', 30, 9, now() - interval '10 days', now() + interval '50 days', 'active'),
  ('mem_b_2', 'b_2', 'business', 'plan_basic_10', 10, 5, now() - interval '8 days', now() + interval '22 days', 'active'),
  ('mem_b_3', 'b_3', 'business', 'plan_pro_100', 100, 24, now() - interval '20 days', now() + interval '70 days', 'active')
ON CONFLICT (id) DO NOTHING;

-- Seed Membership Payments (includes succeeded + non-succeeded records to verify aggregate excludes failed/pending/refunded)
INSERT INTO public.membership_payments (id, membership_id, owner_id, owner_role, plan_id, amount_inr, payment_status, payment_ref, paid_at)
VALUES
  ('pay_1', 'mem_p_1', 'p_1', 'provider', 'plan_basic_10', 499, 'succeeded', 'A2Z-PAY-1001', now() - interval '12 days'),
  ('pay_2', 'mem_p_2', 'p_2', 'provider', 'plan_growth_30', 1199, 'succeeded', 'A2Z-PAY-1002', now() - interval '15 days'),
  ('pay_3', 'mem_p_3', 'p_3', 'provider', 'plan_basic_10', 499, 'succeeded', 'A2Z-PAY-1003', now() - interval '7 days'),
  ('pay_4', 'mem_b_1', 'b_1', 'business', 'plan_growth_30', 1199, 'succeeded', 'A2Z-PAY-1004', now() - interval '10 days'),
  ('pay_5', 'mem_b_2', 'b_2', 'business', 'plan_basic_10', 499, 'succeeded', 'A2Z-PAY-1005', now() - interval '8 days'),
  ('pay_6', 'mem_b_3', 'b_3', 'business', 'plan_pro_100', 2999, 'succeeded', 'A2Z-PAY-1006', now() - interval '20 days'),
  ('pay_pending', NULL, 'p_1', 'provider', 'plan_basic_10', 499, 'pending', 'A2Z-PAY-1007', NULL),
  ('pay_failed', NULL, 'b_2', 'business', 'plan_growth_30', 1199, 'failed', 'A2Z-PAY-1008', NULL),
  ('pay_refunded', NULL, 'p_3', 'provider', 'plan_basic_10', 499, 'refunded', 'A2Z-PAY-1009', now() - interval '25 days')
ON CONFLICT (id) DO NOTHING;

-- Seed 6 Genuine Success Stories (first 3 shown initially; View All reveals all 6)
INSERT INTO public.success_stories (id, name, telugu_name, owner, category, segment, location, avatar, before_stat, after_stat, growth_metric, secondary_metric, quote_en, quote_te, accent_gradient, badge_class, sort_order)
VALUES
  ('story_1', 'Babu Rao Multi-Service Hub', 'బాబు రావు మల్టీ-సర్వీస్ హబ్', 'N. Babu Rao • Lead Technician', 'Auto & Field Repairs', 'repairs', 'Kaza & Nearby Towns', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300', '12 jobs/mo', '41 jobs/mo', '+3.4x Monthly Bookings', '₹0 Commission', 'Customers used to find me only by word-of-mouth on one street. With A to Z Services, verified homeowners and commuters from 6 nearby towns book me every day.', 'ఏ టు జెడ్ సర్వీసెస్ లో చేరిన తర్వాత రోజువారీ బుకింగ్‌లు 3.4 రెట్లు పెరిగాయి. ఎలాంటి కమీషన్ లేకుండా 100% ఆదాయం నాకే వస్తోంది.', 'from-blue-600 to-indigo-700', 'bg-blue-50 text-blue-700 border-blue-200', 1),
  ('story_2', 'Sri Vijaya Agro & Hardware Store', 'శ్రీ విజయ ఆగ్రో & హార్డ్‌వేర్ స్టోర్', 'M. Krishna Murthy • Proprietor', 'Local Retail Shop', 'retail', 'Chinchinaada Hub', 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=300', '45 calls/mo', '180+ calls/mo', '+180 Store Enquiries', '4.9 ★ Verified Shop', 'Sharing our seasonal poster ad on the home feed brought 180+ direct WhatsApp enquiries within three weeks. Both store walk-ins and home deliveries doubled.', 'మా దుకాణం పోస్టర్ ప్రకటన ద్వారా కేవలం మూడు వారాల్లోనే 180+ కొత్త కస్టమర్ల నుండి విచారణలు వచ్చాయి.', 'from-emerald-600 to-teal-700', 'bg-emerald-50 text-emerald-700 border-emerald-200', 2),
  ('story_3', 'Godavari Cooling & Home Care Team', 'గోదావరి కూలింగ్ & హోమ్ కేర్ టీమ్', 'S. Ramesh Naidu • AC & Appliance Tech', 'AC, RO & Electrical', 'home', 'Palakollu & Bhimavaram', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=300', '38% repeat', '92% repeat', '92% Repeat Customers', 'Rewards Partner', 'Transparent starting prices plus 10-service monthly loyalty rewards encourage families to book verified professionals directly instead of risky unverified contacts.', 'స్పష్టమైన ప్రారంభ ధరలు మరియు నెలవారీ 10 సేవల లాయల్టీ ప్రోగ్రామ్ వల్ల కస్టమర్లు మళ్లీ మళ్లీ మమ్మల్నే బుక్ చేసుకుంటున్నారు.', 'from-amber-500 to-orange-600', 'bg-amber-50 text-amber-800 border-amber-200', 3),
  ('story_4', 'Lakshmi Electrical & Inverter Solutions', 'లక్ష్మి ఎలక్ట్రికల్ & ఇన్వర్టర్ సొల్యూషన్స్', 'P. Subba Rao • Licensed Wireman', 'Electrical & Solar', 'home', 'Kaza & Pedakakani', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=300', '9 jobs/mo', '29 jobs/mo', '+220% House Wiring Calls', 'Aadhaar Verified', 'Before joining A2Z Services my inverter installation business slowed down every off-season. Verified local leads keep our two-person team booked all week.', 'ఆఫ్-సీజన్ లో కూడా ఇప్పుడు ప్రతి వారం పూర్తి పని లభిస్తోంది. స్థానిక కుటుంబాల నుండి నేరుగా కాల్స్ వస్తున్నాయి.', 'from-indigo-600 to-violet-700', 'bg-indigo-50 text-indigo-700 border-indigo-200', 4),
  ('story_5', 'Srinivasa Motors & Tyre Point', 'శ్రీనివాస మోటార్స్ & టైర్ పాయింట్', 'V. Appa Rao • Workshop Owner', 'Two-Wheeler & Car Care', 'repairs', 'Vijayawada Rural', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=300', '25 visits/mo', '78 visits/mo', '3x Workshop Footfall', '100% Lead Tracking', 'Tracking our remaining Basic membership leads inside the dashboard helps us plan spare-parts stock and upgrade right before peak festival weeks.', 'డ్యాష్‌బోర్డ్‌లో మిగిలిన లీడ్స్ సులభంగా కనిపించడం వల్ల మా వర్క్‌షాప్ పనులను ముందుగానే ప్లాన్ చేసుకోగలుగుతున్నాము.', 'from-rose-600 to-pink-700', 'bg-rose-50 text-rose-700 border-rose-200', 5),
  ('story_6', 'Annapurna Catering & Event Essentials', 'అన్నపూర్ణ క్యాటరింగ్ & ఈవెంట్స్', 'G. Padmavathi • Founder', 'Events & Catering', 'retail', 'Bhimavaram & Nearby', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300', '3 events/mo', '11 events/mo', '+8 Monthly Event Orders', 'Verified Local Brand', 'Families love checking verified ratings before booking wedding and housewarming catering. We grew from small orders to full mandal coverage in two months.', 'పెళ్లిళ్లు & గృహప్రవేశాలకు మాకు ఇప్పుడు సమీప గ్రామాల నుండి కూడా ఆర్డర్లు వస్తున్నాయి.', 'from-teal-600 to-cyan-700', 'bg-teal-50 text-teal-700 border-teal-200', 6)
ON CONFLICT (id) DO NOTHING;
