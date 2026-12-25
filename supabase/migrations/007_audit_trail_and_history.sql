-- ============================================================================
-- Migration 007: Standardized Audit Trail, Soft Deletion & Immutable History
-- Ensures every core table has:
--   created_by, created_at, updated_by, updated_at, deleted_by, deleted_at
-- Plus immutable public.audit_history for multi-change troubleshooting.
-- ============================================================================

DO $$
DECLARE
  tbl TEXT;
  target_tables TEXT[] := ARRAY[
    'villages',
    'profiles',
    'service_categories',
    'providers',
    'provider_services',
    'businesses',
    'properties',
    'customer_vehicles',
    'enquiries',
    'reviews',
    'service_completions',
    'monthly_reward_progress',
    'reward_definitions',
    'reward_system_config',
    'reward_claims',
    'reward_audit_logs',
    'notifications',
    'support_tickets',
    'promo_ads',
    'membership_plans',
    'user_memberships',
    'membership_payments',
    'lead_allocations',
    'success_stories'
  ];
BEGIN
  FOREACH tbl IN ARRAY target_tables LOOP
    IF EXISTS (
      SELECT 1 FROM information_schema.tables
      WHERE table_schema = 'public' AND table_name = tbl
    ) THEN
      EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS created_by TEXT NOT NULL DEFAULT ''system'';', tbl);
      EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();', tbl);
      EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS updated_by TEXT;', tbl);
      EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;', tbl);
      EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS deleted_by TEXT;', tbl);
      EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;', tbl);
      EXECUTE format('CREATE INDEX IF NOT EXISTS %I ON public.%I (deleted_at) WHERE deleted_at IS NULL;', 'idx_' || tbl || '_active', tbl);
    END IF;
  END LOOP;
END $$;

-- Protect original created_by and created_at from ever being overwritten on UPDATE
CREATE OR REPLACE FUNCTION public.protect_created_audit_fields()
RETURNS TRIGGER AS $$
BEGIN
  NEW.created_by := OLD.created_by;
  NEW.created_at := OLD.created_at;
  IF NEW.updated_at IS NULL THEN
    NEW.updated_at := NOW();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Immutable multi-change audit history log
CREATE TABLE IF NOT EXISTS public.audit_history (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('create', 'update', 'soft_delete', 'restore', 'approve', 'reject', 'status_change', 'payment')),
  actor_id TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  actor_name TEXT NOT NULL,
  changes JSONB NOT NULL DEFAULT '{}'::jsonb,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_history_entity ON public.audit_history (entity_type, entity_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_history_actor ON public.audit_history (actor_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_history_created ON public.audit_history (created_at DESC);

ALTER TABLE public.audit_history ENABLE ROW LEVEL SECURITY;

-- Only authenticated administrators can read audit history; nobody on client can insert/update/delete it
DROP POLICY IF EXISTS "Admins can view audit history" ON public.audit_history;
CREATE POLICY "Admins can view audit history"
  ON public.audit_history
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role IN ('village_admin', 'super_admin')
    )
  );
