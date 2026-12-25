export const SUPABASE_PROJECT_REF = 'pbzdxgceouxlddmdjaht';
export const DEFAULT_SUPABASE_URL = `https://${SUPABASE_PROJECT_REF}.supabase.co`;

let ephemeralDevSessionSecret: string | null = null;

export function getPublicEnv() {
  return {
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || DEFAULT_SUPABASE_URL,
    supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
  };
}

export function isSupabaseConfigured(): boolean {
  const { supabaseUrl, supabaseAnonKey } = getPublicEnv();
  return Boolean(
    supabaseUrl &&
      supabaseAnonKey &&
      !supabaseAnonKey.includes('your_supabase_anon_key_here')
  );
}

export function hasServiceRoleKey(): boolean {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  return Boolean(key && !key.includes('your_supabase_service_role_key_here'));
}

export function getSessionSecret(): string {
  const configured = process.env.SESSION_HMAC_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (configured && !configured.includes('replace_with_32_char') && configured.length >= 32) {
    return configured;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SECURITY MISCONFIGURATION: SESSION_HMAC_SECRET must be set in production.');
  }
  if (!ephemeralDevSessionSecret) {
    const bytes = new Uint8Array(32);
    globalThis.crypto.getRandomValues(bytes);
    ephemeralDevSessionSecret = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return ephemeralDevSessionSecret;
}

export function getRazorpayConfig() {
  const keyId = (process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  const webhookSecret = (process.env.RAZORPAY_WEBHOOK_SECRET || '').trim();
  const configured = Boolean(keyId && keySecret);
  const isTestMode = keyId.startsWith('rzp_test_');
  const isLiveMode = keyId.startsWith('rzp_live_');

  return {
    keyId,
    keySecret,
    webhookSecret,
    configured,
    webhookConfigured: Boolean(webhookSecret),
    isTestMode,
    isLiveMode,
  };
}

export function getThirdPartyStatus() {
  const rzp = getRazorpayConfig();
  return {
    supabaseAuthAndDb: isSupabaseConfigured(),
    supabaseAdminPrivileged: isSupabaseConfigured() && hasServiceRoleKey(),
    emailResend: Boolean(process.env.RESEND_API_KEY),
    smsMsg91: Boolean(process.env.MSG91_AUTH_KEY),
    smsTwilio: Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN),
    paymentsRazorpay: rzp.configured,
    razorpayWebhook: rzp.webhookConfigured,
    googleMaps: Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY),
  };
}
