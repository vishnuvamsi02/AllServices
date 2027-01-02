import crypto from 'crypto';
import { getSessionSecret, hasServiceRoleKey, isSupabaseConfigured } from '../env';
import { createSupabaseAdminClient, createSupabaseServerClient } from '../supabase/server';

export const OTP_EXPIRY_MINUTES = 10;
export const OTP_EXPIRY_MS = OTP_EXPIRY_MINUTES * 60 * 1000;
export const OTP_RESEND_COOLDOWN_SECONDS = 60;
export const OTP_RESEND_COOLDOWN_MS = OTP_RESEND_COOLDOWN_SECONDS * 1000;
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_MAX_RESENDS = 5;

export interface PendingRegistrationPayload {
  fullName: string;
  email: string;
  phone: string;
  rawPassword?: string;
  passwordHash: string;
  role: 'customer' | 'provider';
  villageId: string;
  businessName?: string;
  category?: string;
  couponCode?: string;
  couponBenefit?: string;
  callingCountryCode?: string;
  whatsapp?: string;
  whatsappCountryCode?: string;
  whatsappSameAsCalling?: boolean;
}

export interface EmailOtpRecord {
  email: string;
  otpHash: string;
  payload: PendingRegistrationPayload;
  attempts: number;
  maxAttempts: number;
  resendCount: number;
  lastSentAt: string;
  expiresAt: string;
  verifiedAt?: string | null;
}

interface OtpStore {
  records: Map<string, EmailOtpRecord>;
  locks: Set<string>;
}

const globalOtpStore = globalThis as unknown as { __a2zEmailOtpStore?: OtpStore };

function getOtpStore(): OtpStore {
  if (!globalOtpStore.__a2zEmailOtpStore) {
    globalOtpStore.__a2zEmailOtpStore = {
      records: new Map(),
      locks: new Set(),
    };
  }
  return globalOtpStore.__a2zEmailOtpStore;
}

async function getDb() {
  if (!isSupabaseConfigured()) return null;
  if (hasServiceRoleKey()) return createSupabaseAdminClient();
  return createSupabaseServerClient();
}

export function normalizeOtpEmail(email: string): string {
  return (email || '').trim().toLowerCase();
}

export function generateSixDigitOtp(): string {
  return String(crypto.randomInt(100000, 1000000));
}

export function hashOtpCode(email: string, otp: string): string {
  const secret = getSessionSecret();
  return crypto
    .createHmac('sha256', secret)
    .update(`${normalizeOtpEmail(email)}::${otp.trim()}`)
    .digest('hex');
}

function safeHashEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'hex');
  const bufB = Buffer.from(b, 'hex');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function maskEmailAddress(email: string): string {
  const clean = normalizeOtpEmail(email);
  const [local, domain] = clean.split('@');
  if (!local || !domain) return clean;
  if (local.length <= 2) return `${local[0]}***@${domain}`;
  return `${local.slice(0, 2)}***${local.slice(-1)}@${domain}`;
}

export async function getPendingOtpRecord(rawEmail: string): Promise<EmailOtpRecord | null> {
  const email = normalizeOtpEmail(rawEmail);
  const store = getOtpStore();
  let rec = store.records.get(email) || null;

  const db = await getDb();
  if (db) {
    try {
      const { data } = await db
        .from('email_verification_otps')
        .select('*')
        .eq('email', email)
        .maybeSingle();
      if (data) {
        rec = {
          email: data.email,
          otpHash: data.otp_hash,
          payload: data.payload_json as PendingRegistrationPayload,
          attempts: Number(data.attempts || 0),
          maxAttempts: Number(data.max_attempts || OTP_MAX_ATTEMPTS),
          resendCount: Number(data.resend_count || 0),
          lastSentAt: data.last_sent_at,
          expiresAt: data.expires_at,
          verifiedAt: data.verified_at || null,
        };
        store.records.set(email, rec);
      }
    } catch {
      // Fallback to in-memory store if migration 022 not yet applied
    }
  }

  return rec;
}

export async function createOrReplaceEmailOtp(params: {
  email: string;
  payload: PendingRegistrationPayload;
  isResend?: boolean;
}): Promise<{
  success: boolean;
  otp?: string;
  expiresAt?: string;
  cooldownSeconds?: number;
  error?: string;
  statusCode?: number;
  retryAfterSeconds?: number;
}> {
  const email = normalizeOtpEmail(params.email);
  const store = getOtpStore();
  const existing = await getPendingOtpRecord(email);
  const nowMs = Date.now();

  if (existing && !existing.verifiedAt) {
    const lastSentMs = new Date(existing.lastSentAt).getTime();
    const elapsed = nowMs - lastSentMs;
    if (params.isResend && elapsed < OTP_RESEND_COOLDOWN_MS) {
      const retryAfterSeconds = Math.max(1, Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000));
      return {
        success: false,
        error: `Please wait ${retryAfterSeconds}s before requesting a new verification code.`,
        statusCode: 429,
        retryAfterSeconds,
      };
    }

    if (params.isResend && existing.resendCount >= OTP_MAX_RESENDS) {
      return {
        success: false,
        error: 'Too many resend attempts. Please wait a while and try registering again.',
        statusCode: 429,
        retryAfterSeconds: 600,
      };
    }
  }

  const otp = generateSixDigitOtp();
  const otpHash = hashOtpCode(email, otp);
  const nowIso = new Date(nowMs).toISOString();
  const expiresAt = new Date(nowMs + OTP_EXPIRY_MS).toISOString();
  const nextResendCount = params.isResend && existing ? existing.resendCount + 1 : 0;

  const record: EmailOtpRecord = {
    email,
    otpHash,
    payload: params.payload,
    attempts: 0,
    maxAttempts: OTP_MAX_ATTEMPTS,
    resendCount: nextResendCount,
    lastSentAt: nowIso,
    expiresAt,
    verifiedAt: null,
  };

  store.records.set(email, record);

  const db = await getDb();
  if (db) {
    try {
      await db.from('email_verification_otps').upsert(
        {
          email: record.email,
          otp_hash: record.otpHash,
          payload_json: {
            ...record.payload,
            // Never persist raw password in DB table
            rawPassword: '',
          },
          attempts: 0,
          max_attempts: record.maxAttempts,
          resend_count: record.resendCount,
          last_sent_at: record.lastSentAt,
          expires_at: record.expiresAt,
          verified_at: null,
        },
        { onConflict: 'email' }
      );
    } catch {
      // Keep local fallback if migration 022 isn't applied yet
    }
  }

  return {
    success: true,
    otp,
    expiresAt,
    cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
  };
}

export async function verifyAndConsumeEmailOtp(
  rawEmail: string,
  rawOtp: string
): Promise<{
  success: boolean;
  payload?: PendingRegistrationPayload;
  error?: string;
  statusCode?: number;
}> {
  const email = normalizeOtpEmail(rawEmail);
  const otp = (rawOtp || '').replace(/\D/g, '');
  if (!email || otp.length !== 6) {
    return {
      success: false,
      error: 'Please enter the valid 6-digit verification code sent to your email.',
      statusCode: 400,
    };
  }

  const store = getOtpStore();
  if (store.locks.has(email)) {
    return {
      success: false,
      error: 'Verification is already in progress. Please wait a moment.',
      statusCode: 409,
    };
  }
  store.locks.add(email);

  try {
    const rec = await getPendingOtpRecord(email);
    if (!rec) {
      return {
        success: false,
        error: 'No pending verification code found for this email. Please request a new code.',
        statusCode: 404,
      };
    }

    if (rec.verifiedAt) {
      return {
        success: false,
        error: 'This verification code has already been used. Please sign in or request a new code.',
        statusCode: 409,
      };
    }

    if (new Date(rec.expiresAt).getTime() <= Date.now()) {
      return {
        success: false,
        error: 'Your verification code has expired. Please click Resend Code to get a new one.',
        statusCode: 410,
      };
    }

    if (rec.attempts >= rec.maxAttempts) {
      return {
        success: false,
        error: 'Maximum incorrect attempts reached. Please click Resend Code to get a new code.',
        statusCode: 429,
      };
    }

    const candidateHash = hashOtpCode(email, otp);
    const db = await getDb();

    if (!safeHashEqual(rec.otpHash, candidateHash)) {
      rec.attempts += 1;
      store.records.set(email, rec);
      if (db) {
        Promise.resolve(
          db.from('email_verification_otps').update({ attempts: rec.attempts }).eq('email', email)
        ).catch(() => {});
      }
      const remaining = Math.max(0, rec.maxAttempts - rec.attempts);
      return {
        success: false,
        error:
          remaining > 0
            ? `Incorrect verification code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`
            : 'Maximum incorrect attempts reached. Please click Resend Code to get a new code.',
        statusCode: 400,
      };
    }

    // Consume OTP strictly once (one-time use)
    const verifiedAt = new Date().toISOString();
    rec.verifiedAt = verifiedAt;
    store.records.set(email, rec);
    if (db) {
      try {
        await db
          .from('email_verification_otps')
          .update({ verified_at: verifiedAt })
          .eq('email', email)
          .is('verified_at', null);
      } catch {
        // fallback
      }
    }

    return {
      success: true,
      payload: rec.payload,
    };
  } finally {
    store.locks.delete(email);
  }
}

export async function clearEmailOtp(rawEmail: string) {
  const email = normalizeOtpEmail(rawEmail);
  const store = getOtpStore();
  store.records.delete(email);
  const db = await getDb();
  if (db) {
    Promise.resolve(db.from('email_verification_otps').delete().eq('email', email)).catch(() => {});
  }
}
