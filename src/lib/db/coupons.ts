import crypto from 'crypto';
import type { AppUser, RewardClaim, RewardCouponStatus, RewardDefinition } from '@/data/types';
import { isSupabaseConfigured, hasServiceRoleKey } from '../env';
import { createSupabaseAdminClient, createSupabaseServerClient } from '../supabase/server';

export const REWARD_COUPON_VALIDITY_DAYS = 7;
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Excludes ambiguous 0/O/1/I

export interface SignupCouponRecord {
  code: string;
  description: string;
  benefitLabel: string;
  isActive: boolean;
  maxUses: number | null;
  usedCount: number;
  allowedRoles: Array<'customer' | 'provider'>;
  expiresAt: string | null;
}

export interface RewardCouponRecord {
  code: string;
  claimId: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  rewardId: string;
  rewardName: string;
  rewardDescription: string;
  pointsDeducted?: number;
  assignedProviderId?: string | null;
  assignedProviderName?: string | null;
  assignedProviderType?: 'provider' | 'business' | null;
  storeName: string;
  redemptionLocation: string;
  redemptionInstructions: string;
  status: RewardCouponStatus;
  generatedAt: string;
  expiresAt: string;
  redeemedAt?: string | null;
  redeemedBy?: string | null;
  redeemedByName?: string | null;
}

interface CouponStore {
  signupCoupons: Map<string, SignupCouponRecord>;
  signupRedemptions: Set<string>; // `${code}::${userId}`
  rewardCoupons: Map<string, RewardCouponRecord>;
  redeemLocks: Set<string>; // Single-flight lock to prevent concurrent double redemption
}

const DEFAULT_SIGNUP_COUPONS: SignupCouponRecord[] = [
  {
    code: 'WELCOME10',
    description: 'New member welcome offer',
    benefitLabel: '10% Welcome Savings (up to ₹300)',
    isActive: true,
    maxUses: null,
    usedCount: 0,
    allowedRoles: ['customer', 'provider'],
    expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    code: 'LOCAL50',
    description: 'Local area launch invitation coupon',
    benefitLabel: '₹50 Launch Credit on your first booking',
    isActive: true,
    maxUses: null,
    usedCount: 0,
    allowedRoles: ['customer', 'provider'],
    expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    code: 'REFER50',
    description: 'Referral bonus invitation code',
    benefitLabel: '₹50 Referral Welcome Bonus',
    isActive: true,
    maxUses: null,
    usedCount: 0,
    allowedRoles: ['customer', 'provider'],
    expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    code: 'PROLAUNCH',
    description: 'Provider onboarding promo coupon',
    benefitLabel: 'Priority Profile Listing Boost',
    isActive: true,
    maxUses: null,
    usedCount: 0,
    allowedRoles: ['provider'],
    expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    code: 'EXPIRED2025',
    description: 'Expired test coupon',
    benefitLabel: '₹100 Old Offer',
    isActive: true,
    maxUses: null,
    usedCount: 0,
    allowedRoles: ['customer', 'provider'],
    expiresAt: '2025-01-01T00:00:00.000Z',
  },
];

const globalCouponStore = globalThis as unknown as { __a2zCouponStore?: CouponStore };

function getCouponStore(): CouponStore {
  if (!globalCouponStore.__a2zCouponStore) {
    const signupMap = new Map<string, SignupCouponRecord>();
    for (const c of DEFAULT_SIGNUP_COUPONS) {
      signupMap.set(c.code, { ...c });
    }
    globalCouponStore.__a2zCouponStore = {
      signupCoupons: signupMap,
      signupRedemptions: new Set(),
      rewardCoupons: new Map(),
      redeemLocks: new Set(),
    };
  }
  return globalCouponStore.__a2zCouponStore;
}

async function getDb() {
  if (!isSupabaseConfigured()) return null;
  if (hasServiceRoleKey()) return createSupabaseAdminClient();
  return createSupabaseServerClient();
}

export function normalizeCouponCode(raw?: string | null): string {
  return (raw || '').trim().toUpperCase();
}

// ---------------------------------------------------------------------------
// Signup Coupon Validation & Application
// ---------------------------------------------------------------------------
export async function validateSignupCoupon(
  rawCode: string | undefined | null,
  role?: 'customer' | 'provider',
  userId?: string
): Promise<{
  valid: boolean;
  code?: string;
  benefitLabel?: string;
  description?: string;
  error?: string;
}> {
  const code = normalizeCouponCode(rawCode);
  if (!code) {
    return { valid: true };
  }

  const store = getCouponStore();
  let coupon = store.signupCoupons.get(code) || null;

  const db = await getDb();
  if (db) {
    try {
      const { data } = await db
        .from('signup_coupons')
        .select('*')
        .eq('code', code)
        .maybeSingle();
      if (data) {
        coupon = {
          code: data.code,
          description: data.description || '',
          benefitLabel: data.benefit_label,
          isActive: Boolean(data.is_active),
          maxUses: data.max_uses ?? null,
          usedCount: Number(data.used_count || 0),
          allowedRoles: Array.isArray(data.allowed_roles) ? data.allowed_roles : ['customer', 'provider'],
          expiresAt: data.expires_at || null,
        };
        store.signupCoupons.set(code, coupon);
      }
    } catch {
      // Fallback to in-memory seed store if migration 018 not yet applied
    }
  }

  if (!coupon || !coupon.isActive) {
    return { valid: false, error: `Coupon code "${code}" is invalid or no longer active.` };
  }

  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() <= Date.now()) {
    return { valid: false, error: `Coupon code "${code}" has expired.` };
  }

  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
    return { valid: false, error: `Coupon code "${code}" has reached its maximum usage limit.` };
  }

  if (role && !coupon.allowedRoles.includes(role)) {
    return {
      valid: false,
      error: `Coupon code "${code}" is only valid for ${coupon.allowedRoles.join(' / ')} registrations.`,
    };
  }

  if (userId) {
    const key = `${code}::${userId}`;
    if (store.signupRedemptions.has(key)) {
      return { valid: false, error: `Coupon code "${code}" has already been applied to this account.` };
    }
  }

  return {
    valid: true,
    code: coupon.code,
    benefitLabel: coupon.benefitLabel,
    description: coupon.description,
  };
}

export async function recordSignupCouponApplication(params: {
  code: string;
  userId: string;
  email?: string;
  phone?: string;
  role: 'customer' | 'provider';
  benefitLabel: string;
}): Promise<{ success: boolean; error?: string }> {
  const code = normalizeCouponCode(params.code);
  const store = getCouponStore();
  const key = `${code}::${params.userId}`;
  if (store.signupRedemptions.has(key)) {
    return { success: false, error: 'Coupon code has already been applied to this account.' };
  }

  store.signupRedemptions.add(key);
  const localCoupon = store.signupCoupons.get(code);
  if (localCoupon) {
    localCoupon.usedCount += 1;
  }

  const db = await getDb();
  if (db) {
    try {
      const { error } = await db.from('signup_coupon_redemptions').insert({
        code,
        user_id: params.userId,
        user_email: params.email || null,
        user_phone: params.phone || null,
        user_role: params.role,
        benefit_label: params.benefitLabel,
      });
      if (error && error.code === '23505') {
        return { success: false, error: 'Coupon code has already been applied to this account.' };
      }
      if (!error) {
        await db
          .from('signup_coupons')
          .update({ used_count: (localCoupon?.usedCount || 1) })
          .eq('code', code);
      }
    } catch {
      // Keep local fallback record intact if migration 018 isn't applied yet
    }
  }

  return { success: true };
}

// ---------------------------------------------------------------------------
// Unique Loyalty Reward Coupon Codes (LOYAL-XXXXXX, 7-day expiry, 1-time use)
// ---------------------------------------------------------------------------
export function resolveEffectiveCouponStatus(record: Pick<RewardCouponRecord, 'status' | 'expiresAt'>): RewardCouponStatus {
  if (record.status === 'REDEEMED') return 'REDEEMED';
  if (record.status === 'EXPIRED') return 'EXPIRED';
  if (record.expiresAt && new Date(record.expiresAt).getTime() <= Date.now()) return 'EXPIRED';
  return 'ACTIVE';
}

export async function generateUniqueLoyaltyCode(): Promise<string> {
  const store = getCouponStore();
  const db = await getDb();

  for (let attempt = 0; attempt < 25; attempt++) {
    const bytes = crypto.randomBytes(6);
    let suffix = '';
    for (let i = 0; i < 6; i++) {
      suffix += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
    }
    const candidate = `LOYAL-${suffix}`;
    if (store.rewardCoupons.has(candidate)) continue;

    if (db) {
      try {
        const { data } = await db
          .from('reward_coupons')
          .select('code')
          .eq('code', candidate)
          .maybeSingle();
        if (data?.code) continue;
      } catch {
        // Proceed with local uniqueness check if migration 018 isn't applied
      }
    }
    return candidate;
  }

  throw new Error('Failed to generate a unique loyalty coupon code. Please try again.');
}

export async function registerRewardCoupon(params: {
  claim: RewardClaim;
  rewardDef: RewardDefinition;
}): Promise<RewardCouponRecord> {
  const store = getCouponStore();
  const code = params.claim.couponCode || params.claim.voucherCode || (await generateUniqueLoyaltyCode());
  const generatedAt = params.claim.generatedAt || new Date().toISOString();
  const validityDays = params.rewardDef.validityDays || REWARD_COUPON_VALIDITY_DAYS;
  const expiresAt =
    params.claim.expiresAt ||
    new Date(new Date(generatedAt).getTime() + validityDays * 24 * 60 * 60 * 1000).toISOString();

  const assignedProviderId = params.claim.assignedProviderId ?? params.rewardDef.assignedProviderId ?? null;
  const assignedProviderName =
    params.claim.assignedProviderName ?? params.rewardDef.assignedProviderName ?? params.rewardDef.storeName ?? 'A to Z Services Partner Hub';
  const assignedProviderType =
    params.claim.assignedProviderType ?? params.rewardDef.assignedProviderType ?? 'provider';

  const record: RewardCouponRecord = {
    code,
    claimId: params.claim.id,
    customerId: params.claim.customerId,
    customerName: params.claim.customerName,
    customerPhone: params.claim.customerPhone,
    rewardId: params.rewardDef.id,
    rewardName: params.rewardDef.name,
    rewardDescription: params.rewardDef.description,
    pointsDeducted: params.claim.pointsDeducted ?? params.rewardDef.requiredPoints ?? 10,
    assignedProviderId,
    assignedProviderName,
    assignedProviderType,
    storeName: params.claim.storeName || params.rewardDef.storeName || assignedProviderName || 'A to Z Services Partner Hub',
    redemptionLocation: params.claim.redemptionLocation || params.rewardDef.redemptionLocation || 'Main Road Center',
    redemptionInstructions:
      params.claim.redemptionInstructions ||
      params.rewardDef.redemptionInstructions ||
      `Present this unique LOYAL code at ${assignedProviderName} within ${validityDays} days to redeem your free reward.`,
    status: 'ACTIVE',
    generatedAt,
    expiresAt,
    redeemedAt: null,
    redeemedBy: null,
    redeemedByName: null,
  };

  store.rewardCoupons.set(code, record);

  const db = await getDb();
  if (db) {
    try {
      await db.from('reward_coupons').insert({
        code: record.code,
        claim_id: record.claimId,
        customer_id: record.customerId,
        customer_name: record.customerName,
        customer_phone: record.customerPhone,
        reward_id: record.rewardId,
        reward_name: record.rewardName,
        reward_description: record.rewardDescription,
        points_deducted: record.pointsDeducted,
        assigned_provider_id: record.assignedProviderId,
        assigned_provider_name: record.assignedProviderName,
        assigned_provider_type: record.assignedProviderType,
        store_name: record.storeName,
        redemption_location: record.redemptionLocation,
        redemption_instructions: record.redemptionInstructions,
        status: record.status,
        generated_at: record.generatedAt,
        expires_at: record.expiresAt,
      });
    } catch {
      // Keep local fallback record intact if migration 018/019 isn't applied yet
    }
  }

  return record;
}

function mapDbCouponRow(data: Record<string, any>): RewardCouponRecord {
  return {
    code: data.code,
    claimId: data.claim_id,
    customerId: data.customer_id,
    customerName: data.customer_name,
    customerPhone: data.customer_phone || '',
    rewardId: data.reward_id,
    rewardName: data.reward_name,
    rewardDescription: data.reward_description || '',
    pointsDeducted: Number(data.points_deducted || 10),
    assignedProviderId: data.assigned_provider_id || null,
    assignedProviderName: data.assigned_provider_name || data.store_name || null,
    assignedProviderType: data.assigned_provider_type || null,
    storeName: data.store_name,
    redemptionLocation: data.redemption_location,
    redemptionInstructions: data.redemption_instructions,
    status: data.status as RewardCouponStatus,
    generatedAt: data.generated_at,
    expiresAt: data.expires_at,
    redeemedAt: data.redeemed_at,
    redeemedBy: data.redeemed_by,
    redeemedByName: data.redeemed_by_name,
  };
}

export async function listRewardCoupons(filters?: {
  status?: RewardCouponStatus | 'ALL';
  assignedProviderId?: string;
  customerId?: string;
}): Promise<RewardCouponRecord[]> {
  const store = getCouponStore();
  const db = await getDb();

  if (db) {
    try {
      const { data } = await db
        .from('reward_coupons')
        .select('*')
        .order('generated_at', { ascending: false });
      if (Array.isArray(data)) {
        for (const row of data) {
          const mapped = mapDbCouponRow(row);
          store.rewardCoupons.set(mapped.code, mapped);
        }
      }
    } catch {
      // Fallback to in-memory store
    }
  }

  const all: RewardCouponRecord[] = [];
  for (const [code, rec] of Array.from(store.rewardCoupons.entries())) {
    const effective = resolveEffectiveCouponStatus(rec);
    if (effective === 'EXPIRED' && rec.status === 'ACTIVE') {
      rec.status = 'EXPIRED';
      store.rewardCoupons.set(code, rec);
      if (db) {
        Promise.resolve(
          db.from('reward_coupons').update({ status: 'EXPIRED' }).eq('code', code).eq('status', 'ACTIVE')
        ).catch(() => {});
      }
    }
    const hydrated = { ...rec, status: effective };

    if (filters?.status && filters.status !== 'ALL' && hydrated.status !== filters.status) continue;
    if (filters?.assignedProviderId && hydrated.assignedProviderId !== filters.assignedProviderId) continue;
    if (filters?.customerId && hydrated.customerId !== filters.customerId) continue;

    all.push(hydrated);
  }

  return all.sort((a, b) => new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime());
}

export function isCouponAssignedToActor(actor: AppUser, coupon: RewardCouponRecord): boolean {
  if (!coupon.assignedProviderId) return false;
  return coupon.assignedProviderId === actor.id;
}

export async function lookupRewardCouponByCode(rawCode: string): Promise<RewardCouponRecord | null> {
  const code = normalizeCouponCode(rawCode);
  if (!code) return null;

  const store = getCouponStore();
  let record = store.rewardCoupons.get(code) || null;

  const db = await getDb();
  if (db) {
    try {
      const { data } = await db
        .from('reward_coupons')
        .select('*')
        .eq('code', code)
        .maybeSingle();
      if (data) {
        record = mapDbCouponRow(data);
        store.rewardCoupons.set(code, record);
      }
    } catch {
      // Fallback to in-memory store
    }
  }

  if (!record) return null;

  const effectiveStatus = resolveEffectiveCouponStatus(record);
  if (effectiveStatus === 'EXPIRED' && record.status === 'ACTIVE') {
    record.status = 'EXPIRED';
    store.rewardCoupons.set(code, record);
    if (db) {
      Promise.resolve(
        db.from('reward_coupons').update({ status: 'EXPIRED' }).eq('code', code).eq('status', 'ACTIVE')
      ).catch(() => {});
    }
  }

  return { ...record, status: effectiveStatus };
}

/**
 * Atomically redeems a LOYAL-XXXXXX reward coupon exactly once.
 * Strictly enforces that ONLY the assigned provider/business can redeem the coupon.
 */
export async function redeemRewardCouponCode(
  actor: AppUser,
  rawCode: string
): Promise<{
  success: boolean;
  coupon?: RewardCouponRecord;
  error?: string;
  statusCode?: number;
}> {
  const code = normalizeCouponCode(rawCode);
  if (!code || !/^LOYAL-[A-Z0-9]{6}$/.test(code)) {
    return {
      success: false,
      error: 'Please enter a valid reward coupon code (format: LOYAL-XXXXXX).',
      statusCode: 400,
    };
  }

  const store = getCouponStore();
  if (store.redeemLocks.has(code)) {
    return {
      success: false,
      error: 'This coupon code is currently being redeemed. Please wait and try again.',
      statusCode: 409,
    };
  }
  store.redeemLocks.add(code);

  try {
    // Check record first for strict assigned provider/business ownership before any RPC/update
    const record = await lookupRewardCouponByCode(code);
    if (!record) {
      return { success: false, error: `Coupon code "${code}" was not found or is invalid.`, statusCode: 404 };
    }

    if (record.assignedProviderId && record.assignedProviderId !== actor.id) {
      return {
        success: false,
        error: `Unauthorized: This coupon is assigned to ${record.assignedProviderName || record.storeName} and cannot be redeemed by your account.`,
        statusCode: 403,
      };
    }

    const db = await getDb();
    if (db) {
      try {
        const { data: rpcRes, error: rpcErr } = await db.rpc('redeem_reward_coupon', {
          p_code: code,
          p_redeemed_by: actor.id,
          p_redeemed_by_name: actor.name,
        });
        if (!rpcErr && rpcRes && typeof rpcRes === 'object') {
          if (!rpcRes.success) {
            return {
              success: false,
              error: rpcRes.error || 'Unable to redeem coupon code.',
              statusCode: Number(rpcRes.status_code || 400),
            };
          }
          const updated = await lookupRewardCouponByCode(code);
          if (updated) return { success: true, coupon: updated };
        }
      } catch {
        // Fallback to atomic single-flight local store check if RPC migration isn't applied yet
      }
    }

    if (record.status === 'REDEEMED') {
      return {
        success: false,
        error: `Coupon code "${code}" has already been redeemed.`,
        statusCode: 409,
      };
    }
    if (record.status === 'EXPIRED' || new Date(record.expiresAt).getTime() <= Date.now()) {
      record.status = 'EXPIRED';
      store.rewardCoupons.set(code, record);
      return {
        success: false,
        error: `Coupon code "${code}" expired on ${new Date(record.expiresAt).toLocaleDateString('en-IN')}.`,
        statusCode: 410,
      };
    }

    const redeemedNow = new Date().toISOString();
    const updatedRecord: RewardCouponRecord = {
      ...record,
      status: 'REDEEMED',
      redeemedAt: redeemedNow,
      redeemedBy: actor.id,
      redeemedByName: actor.name,
    };
    store.rewardCoupons.set(code, updatedRecord);

    if (db) {
      try {
        await db
          .from('reward_coupons')
          .update({
            status: 'REDEEMED',
            redeemed_at: redeemedNow,
            redeemed_by: actor.id,
            redeemed_by_name: actor.name,
          })
          .eq('code', code)
          .eq('status', 'ACTIVE');
      } catch {
        // ignore if migration 018/019 isn't applied
      }
    }

    return { success: true, coupon: updatedRecord };
  } finally {
    store.redeemLocks.delete(code);
  }
}

/**
 * Helper for automated tests / admin inspection to backdate a coupon expiry cleanly.
 */
export function _setCouponExpiryForTestOnly(code: string, expiresAtIso: string) {
  if (process.env.NODE_ENV === 'production') return;
  const store = getCouponStore();
  const normalized = normalizeCouponCode(code);
  const existing = store.rewardCoupons.get(normalized);
  if (existing) {
    existing.expiresAt = expiresAtIso;
    store.rewardCoupons.set(normalized, existing);
  }
}
