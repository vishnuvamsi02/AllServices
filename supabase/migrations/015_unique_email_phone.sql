-- ============================================================================
-- Migration 015: Globally Unique Normalized Email & Phone on public.profiles
-- Prevents duplicate accounts across all roles (customer, provider, business,
-- property_owner, admins) even under concurrent registration requests.
-- ============================================================================

-- Normalize existing email whitespace/casing safely without deleting accounts
UPDATE public.profiles
SET email = LOWER(TRIM(email))
WHERE email IS NOT NULL AND email <> LOWER(TRIM(email));

-- Enforce global uniqueness on normalized email (case-insensitive, trimmed)
CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_unique_email_lower
  ON public.profiles (LOWER(TRIM(email)))
  WHERE email IS NOT NULL AND TRIM(email) <> '';

-- Enforce global uniqueness on normalized 10-digit phone number
CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_unique_phone_digits
  ON public.profiles (RIGHT(REGEXP_REPLACE(phone, '[^0-9]', '', 'g'), 10))
  WHERE phone IS NOT NULL AND LENGTH(REGEXP_REPLACE(phone, '[^0-9]', '', 'g')) >= 10;
