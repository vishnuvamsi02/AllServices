import { isSupabaseConfigured, hasServiceRoleKey } from '../env';
import { createSupabaseAdminClient, createSupabaseServerClient } from '../supabase/server';
import {
  actorFromUser,
  recordAuditHistory,
  stampCreate,
  stampUpdate,
  type AuditActor,
  type AuditFields,
} from './audit';
import type { AppUser } from '@/data/types';
import { MOCK_VILLAGES } from '@/data/mockData';

export const PAID_AD_FEE_INR = 499;
export const PAID_AD_DURATION_DAYS = 30;

export type PaidAdStatus =
  | 'draft'
  | 'payment_pending'
  | 'payment_failed'
  | 'paid_pending_approval'
  | 'approved'
  | 'active'
  | 'rejected'
  | 'expired'
  | 'cancelled';

export type PaidAdPaymentStatus = 'pending' | 'succeeded' | 'failed' | 'cancelled' | 'refunded';

export type PaidAdLeadStatus =
  | 'new'
  | 'contacted'
  | 'follow_up_required'
  | 'converted'
  | 'not_interested';

export interface PaidAdvertisementRecord extends AuditFields {
  id: string;
  advertiserId: string;
  advertiserRole: 'provider' | 'business' | 'property_owner';
  advertiserName: string;
  // Basic Information
  title: string;
  category: string;
  entityName: string;
  shortDescription: string;
  detailedDescription: string;
  contactName: string;
  contactPhone: string;
  whatsappNumber: string;
  email: string;
  // Content
  posterImageUrl: string;
  additionalImages: string[];
  headline: string;
  specialOffers?: string;
  promotedItems: string;
  websiteOrSocialLink?: string;
  // Location
  state: string;
  district: string;
  cityTown: string;
  areaLocality: string;
  villageId: string;
  fullAddress?: string;
  // Target Audience
  targetCustomerCategory: string;
  targetLocation: string;
  targetServiceCategory: string;
  // Pricing & Lifecycle
  feeInr: number;
  durationDays: number;
  paymentStatus: PaidAdPaymentStatus;
  advertisementStatus: PaidAdStatus;
  // Performance
  impressions: number;
  clicks: number;
  enquiriesCount: number;
  conversionsCount: number;
  // Lifecycle Dates
  submittedAt?: string | null;
  approvedBy?: string | null;
  approvedAt?: string | null;
  rejectedBy?: string | null;
  rejectedAt?: string | null;
  rejectionReason?: string | null;
  publishedAt?: string | null;
  startDate?: string | null;
  expiryDate?: string | null;
  expiredAt?: string | null;
  // Latest payment summary
  transactionId?: string | null;
  paymentRef?: string | null;
  paidAt?: string | null;
}

export interface PaidAdPaymentRecord extends AuditFields {
  id: string;
  adId: string;
  advertiserId: string;
  advertiserRole: 'provider' | 'business' | 'property_owner';
  amountInr: number;
  paymentStatus: PaidAdPaymentStatus;
  paymentRef: string;
  transactionId: string;
  idempotencyKey?: string;
  gatewayVerified: boolean;
  paidAt?: string | null;
}

export interface PaidAdLeadRecord extends AuditFields {
  id: string;
  adId: string;
  adTitle: string;
  advertiserId: string;
  advertiserRole: 'provider' | 'business' | 'property_owner';
  customerId?: string | null;
  leadName: string;
  contactPhone: string;
  email?: string;
  message: string;
  consentShared: boolean;
  leadStatus: PaidAdLeadStatus;
  followUpNotes?: string;
}

interface PaidAdsStore {
  ads: PaidAdvertisementRecord[];
  payments: PaidAdPaymentRecord[];
  leads: PaidAdLeadRecord[];
  eventDedupe: Set<string>;
  hydrated?: boolean;
}

const g = globalThis as unknown as { __a2zPaidAdsStore?: PaidAdsStore };

function getPaidAdsStore(): PaidAdsStore {
  if (!g.__a2zPaidAdsStore) {
    g.__a2zPaidAdsStore = {
      ads: [],
      payments: [],
      leads: [],
      eventDedupe: new Set<string>(),
      hydrated: false,
    };
  }
  return g.__a2zPaidAdsStore;
}

async function getDb() {
  if (!isSupabaseConfigured()) return null;
  if (hasServiceRoleKey()) return createSupabaseAdminClient();
  return createSupabaseServerClient();
}

function mapDbPaidAdRow(row: any): PaidAdvertisementRecord {
  return {
    id: row.id,
    advertiserId: row.advertiser_id,
    advertiserRole: row.advertiser_role,
    advertiserName: row.advertiser_name,
    title: row.title,
    category: row.category,
    entityName: row.entity_name,
    shortDescription: row.short_description,
    detailedDescription: row.detailed_description,
    contactName: row.contact_name,
    contactPhone: row.contact_phone,
    whatsappNumber: row.whatsapp_number,
    email: row.email,
    posterImageUrl: row.poster_image_url,
    additionalImages: Array.isArray(row.additional_images) ? row.additional_images : [],
    headline: row.headline,
    specialOffers: row.special_offers || undefined,
    promotedItems: row.promoted_items,
    websiteOrSocialLink: row.website_or_social_link || undefined,
    state: row.state || 'Andhra Pradesh',
    district: row.district,
    cityTown: row.city_town,
    areaLocality: row.area_locality,
    villageId: row.village_id,
    fullAddress: row.full_address || undefined,
    targetCustomerCategory: row.target_customer_category,
    targetLocation: row.target_location,
    targetServiceCategory: row.target_service_category,
    feeInr: Number(row.fee_inr || PAID_AD_FEE_INR),
    durationDays: Number(row.duration_days || PAID_AD_DURATION_DAYS),
    paymentStatus: row.payment_status,
    advertisementStatus: row.advertisement_status,
    impressions: Number(row.impressions || 0),
    clicks: Number(row.clicks || 0),
    enquiriesCount: Number(row.enquiries_count || 0),
    conversionsCount: Number(row.conversions_count || 0),
    submittedAt: row.submitted_at || null,
    approvedBy: row.approved_by || null,
    approvedAt: row.approved_at || null,
    rejectedBy: row.rejected_by || null,
    rejectedAt: row.rejected_at || null,
    rejectionReason: row.rejection_reason || null,
    publishedAt: row.published_at || null,
    startDate: row.start_date || null,
    expiryDate: row.expiry_date || null,
    expiredAt: row.expired_at || null,
    createdBy: row.created_by || 'system',
    createdAt: row.created_at || new Date().toISOString(),
    updatedBy: row.updated_by || undefined,
    updatedAt: row.updated_at || undefined,
    deletedBy: row.deleted_by || undefined,
    deletedAt: row.deleted_at || undefined,
  };
}

function mapDbPaidAdLeadRow(row: any): PaidAdLeadRecord {
  return {
    id: row.id,
    adId: row.ad_id,
    adTitle: row.ad_title,
    advertiserId: row.advertiser_id,
    advertiserRole: row.advertiser_role,
    customerId: row.customer_id || null,
    leadName: row.lead_name,
    contactPhone: row.contact_phone,
    email: row.email || undefined,
    message: row.message,
    consentShared: Boolean(row.consent_shared),
    leadStatus: row.lead_status || 'new',
    followUpNotes: row.follow_up_notes || undefined,
    createdBy: row.created_by || 'system',
    createdAt: row.created_at || new Date().toISOString(),
    updatedBy: row.updated_by || undefined,
    updatedAt: row.updated_at || undefined,
    deletedBy: row.deleted_by || undefined,
    deletedAt: row.deleted_at || undefined,
  };
}

async function ensurePaidAdsHydrated(): Promise<void> {
  const store = getPaidAdsStore();
  if (store.hydrated) return;
  const db = await getDb();
  if (!db) {
    store.hydrated = true;
    return;
  }
  try {
    const [{ data: adRows }, { data: leadRows }] = await Promise.all([
      db
        .from('paid_advertisements')
        .select('*')
        .is('deleted_at', null)
        .order('created_at', { ascending: false }),
      db
        .from('paid_ad_leads')
        .select('*')
        .is('deleted_at', null)
        .order('created_at', { ascending: false }),
    ]);
    if (Array.isArray(adRows)) {
      const dbAds = adRows.map(mapDbPaidAdRow);
      const dbIds = new Set(dbAds.map((a) => a.id));
      const memOnly = store.ads.filter((a) => !a.deletedAt && !dbIds.has(a.id));
      store.ads = [...memOnly, ...dbAds];
    }
    if (Array.isArray(leadRows)) {
      const dbLeads = leadRows.map(mapDbPaidAdLeadRow);
      const dbLeadIds = new Set(dbLeads.map((l) => l.id));
      const memOnlyLeads = store.leads.filter((l) => !l.deletedAt && !dbLeadIds.has(l.id));
      store.leads = [...memOnlyLeads, ...dbLeads];
    }
    store.hydrated = true;
  } catch {
    store.hydrated = true;
  }
}

/**
 * Automatically transitions any active/approved ad whose expiry_date <= now to EXPIRED,
 * preserving all ad details, payment details, metrics, and leads.
 */
export function syncAdExpiry(ad: PaidAdvertisementRecord, nowMs = Date.now()): PaidAdvertisementRecord {
  if (
    (ad.advertisementStatus === 'active' || ad.advertisementStatus === 'approved') &&
    ad.expiryDate &&
    new Date(ad.expiryDate).getTime() <= nowMs
  ) {
    const expiredIso = ad.expiredAt || new Date(nowMs).toISOString();
    const updated: PaidAdvertisementRecord = {
      ...ad,
      advertisementStatus: 'expired',
      expiredAt: expiredIso,
      updatedBy: 'system',
      updatedAt: expiredIso,
    };
    const store = getPaidAdsStore();
    store.ads = store.ads.map((a) => (a.id === ad.id ? updated : a));
    void recordAuditHistory({
      entityType: 'paid_ad',
      entityId: ad.id,
      action: 'status_change',
      actor: { id: 'system', role: 'system', name: 'Expiry Scheduler' },
      changes: {
        advertisementStatus: { before: ad.advertisementStatus, after: 'expired' },
        expiredAt: { before: null, after: expiredIso },
      },
      createdAt: expiredIso,
    });
    return updated;
  }
  return ad;
}

function getAllAdsSynced(): PaidAdvertisementRecord[] {
  const store = getPaidAdsStore();
  const nowMs = Date.now();
  return store.ads.map((ad) => syncAdExpiry(ad, nowMs)).filter((ad) => !ad.deletedAt);
}

export interface CreatePaidAdInput {
  title: string;
  category: string;
  entityName: string;
  shortDescription: string;
  detailedDescription: string;
  contactName: string;
  contactPhone: string;
  whatsappNumber: string;
  email: string;
  posterImageUrl: string;
  additionalImages?: string[];
  headline: string;
  specialOffers?: string;
  promotedItems: string;
  websiteOrSocialLink?: string;
  state: string;
  district: string;
  cityTown: string;
  areaLocality: string;
  villageId: string;
  fullAddress?: string;
  targetCustomerCategory: string;
  targetLocation: string;
  targetServiceCategory: string;
}

export async function createAndPayPaidAd(params: {
  actor: AppUser;
  input: CreatePaidAdInput;
  mode: 'draft' | 'pay';
  paymentOutcome?: 'succeeded' | 'pending' | 'failed' | 'cancelled';
  idempotencyKey?: string;
}): Promise<{
  success: boolean;
  ad?: PaidAdvertisementRecord;
  payment?: PaidAdPaymentRecord;
  error?: string;
  statusCode?: number;
}> {
  if (
    params.actor.role !== 'provider' &&
    params.actor.role !== 'business' &&
    params.actor.role !== 'property_owner'
  ) {
    return {
      success: false,
      error: 'Only Providers, Business Owners, and Property Owners can post advertisements.',
      statusCode: 403,
    };
  }

  const store = getPaidAdsStore();
  if (params.idempotencyKey) {
    const existingPay = store.payments.find((p) => p.idempotencyKey === params.idempotencyKey);
    if (existingPay) {
      const existingAd = store.ads.find((a) => a.id === existingPay.adId);
      return {
        success: existingPay.paymentStatus === 'succeeded',
        ad: existingAd,
        payment: existingPay,
        ...(existingPay.paymentStatus !== 'succeeded'
          ? { error: 'Duplicate payment callback ignored.', statusCode: 409 }
          : {}),
      };
    }
  }

  const auditActor = actorFromUser(params.actor);
  const nowIso = new Date().toISOString();
  const audit = stampCreate(auditActor, nowIso);
  const adId = `pad_${Date.now()}_${Math.floor(100 + Math.random() * 899)}`;

  const baseAd: PaidAdvertisementRecord = {
    id: adId,
    advertiserId: params.actor.id,
    advertiserRole: params.actor.role,
    advertiserName: params.actor.name,
    ...params.input,
    additionalImages: params.input.additionalImages || [],
    feeInr: PAID_AD_FEE_INR,
    durationDays: PAID_AD_DURATION_DAYS,
    paymentStatus: 'pending',
    advertisementStatus: 'draft',
    impressions: 0,
    clicks: 0,
    enquiriesCount: 0,
    conversionsCount: 0,
    ...audit,
  };

  if (params.mode === 'draft') {
    store.ads = [baseAd, ...store.ads];
    const db = await getDb();
    if (db) {
      try {
        await db.from('paid_advertisements').insert({
          id: baseAd.id,
          advertiser_id: baseAd.advertiserId,
          advertiser_role: baseAd.advertiserRole,
          advertiser_name: baseAd.advertiserName,
          title: baseAd.title,
          category: baseAd.category,
          entity_name: baseAd.entityName,
          short_description: baseAd.shortDescription,
          detailed_description: baseAd.detailedDescription,
          contact_name: baseAd.contactName,
          contact_phone: baseAd.contactPhone,
          whatsapp_number: baseAd.whatsappNumber,
          email: baseAd.email,
          poster_image_url: baseAd.posterImageUrl,
          additional_images: baseAd.additionalImages,
          headline: baseAd.headline,
          special_offers: baseAd.specialOffers || null,
          promoted_items: baseAd.promotedItems,
          website_or_social_link: baseAd.websiteOrSocialLink || null,
          state: baseAd.state,
          district: baseAd.district,
          city_town: baseAd.cityTown,
          area_locality: baseAd.areaLocality,
          village_id: baseAd.villageId,
          full_address: baseAd.fullAddress || null,
          target_customer_category: baseAd.targetCustomerCategory,
          target_location: baseAd.targetLocation,
          target_service_category: baseAd.targetServiceCategory,
          fee_inr: PAID_AD_FEE_INR,
          duration_days: PAID_AD_DURATION_DAYS,
          payment_status: baseAd.paymentStatus,
          advertisement_status: baseAd.advertisementStatus,
          submitted_at: baseAd.submittedAt,
          created_by: baseAd.createdBy,
          created_at: baseAd.createdAt,
          updated_by: baseAd.updatedBy,
          updated_at: baseAd.updatedAt,
        });
      } catch {
        // Fallback safely to in-memory store
      }
    }
    await recordAuditHistory({
      entityType: 'paid_ad',
      entityId: adId,
      action: 'create',
      actor: auditActor,
      changes: {
        title: { before: null, after: baseAd.title },
        advertisementStatus: { before: null, after: 'draft' },
      },
      createdAt: nowIso,
    });
    return { success: true, ad: baseAd };
  }

  const outcome = params.paymentOutcome || 'succeeded';
  const payId = `padpay_${Date.now()}_${Math.floor(100 + Math.random() * 899)}`;
  const paymentRef = params.idempotencyKey || `A2Z-AD-${Date.now()}-${Math.floor(1000 + Math.random() * 8999)}`;
  const transactionId = `TXN-${Date.now()}-${Math.floor(10000 + Math.random() * 89999)}`;

  const paymentStatus: PaidAdPaymentStatus =
    outcome === 'succeeded'
      ? 'succeeded'
      : outcome === 'pending'
      ? 'pending'
      : outcome === 'cancelled'
      ? 'cancelled'
      : 'failed';

  const adStatus: PaidAdStatus =
    outcome === 'succeeded'
      ? 'paid_pending_approval'
      : outcome === 'pending'
      ? 'payment_pending'
      : outcome === 'cancelled'
      ? 'cancelled'
      : 'payment_failed';

  const paymentRecord: PaidAdPaymentRecord = {
    id: payId,
    adId,
    advertiserId: params.actor.id,
    advertiserRole: params.actor.role,
    amountInr: PAID_AD_FEE_INR,
    paymentStatus,
    paymentRef,
    transactionId,
    idempotencyKey: params.idempotencyKey,
    gatewayVerified: outcome === 'succeeded',
    paidAt: outcome === 'succeeded' ? nowIso : null,
    ...audit,
  };

  const finalAd: PaidAdvertisementRecord = {
    ...baseAd,
    paymentStatus,
    advertisementStatus: adStatus,
    submittedAt: outcome === 'succeeded' ? nowIso : null,
    transactionId,
    paymentRef,
    paidAt: outcome === 'succeeded' ? nowIso : null,
  };

  store.ads = [finalAd, ...store.ads];
  store.payments = [paymentRecord, ...store.payments];

  const db = await getDb();
  if (db) {
    try {
      await db.from('paid_advertisements').insert({
        id: finalAd.id,
        advertiser_id: finalAd.advertiserId,
        advertiser_role: finalAd.advertiserRole,
        advertiser_name: finalAd.advertiserName,
        title: finalAd.title,
        category: finalAd.category,
        entity_name: finalAd.entityName,
        short_description: finalAd.shortDescription,
        detailed_description: finalAd.detailedDescription,
        contact_name: finalAd.contactName,
        contact_phone: finalAd.contactPhone,
        whatsapp_number: finalAd.whatsappNumber,
        email: finalAd.email,
        poster_image_url: finalAd.posterImageUrl,
        additional_images: finalAd.additionalImages,
        headline: finalAd.headline,
        special_offers: finalAd.specialOffers || null,
        promoted_items: finalAd.promotedItems,
        website_or_social_link: finalAd.websiteOrSocialLink || null,
        state: finalAd.state,
        district: finalAd.district,
        city_town: finalAd.cityTown,
        area_locality: finalAd.areaLocality,
        village_id: finalAd.villageId,
        full_address: finalAd.fullAddress || null,
        target_customer_category: finalAd.targetCustomerCategory,
        target_location: finalAd.targetLocation,
        target_service_category: finalAd.targetServiceCategory,
        fee_inr: PAID_AD_FEE_INR,
        duration_days: PAID_AD_DURATION_DAYS,
        payment_status: finalAd.paymentStatus,
        advertisement_status: finalAd.advertisementStatus,
        submitted_at: finalAd.submittedAt,
        created_by: finalAd.createdBy,
        created_at: finalAd.createdAt,
        updated_by: finalAd.updatedBy,
        updated_at: finalAd.updatedAt,
      });
      await db.from('paid_ad_payments').insert({
        id: paymentRecord.id,
        ad_id: paymentRecord.adId,
        advertiser_id: paymentRecord.advertiserId,
        advertiser_role: paymentRecord.advertiserRole,
        amount_inr: PAID_AD_FEE_INR,
        payment_status: paymentRecord.paymentStatus,
        payment_ref: paymentRecord.paymentRef,
        transaction_id: paymentRecord.transactionId,
        idempotency_key: paymentRecord.idempotencyKey || null,
        gateway_verified: paymentRecord.gatewayVerified,
        paid_at: paymentRecord.paidAt,
        created_by: paymentRecord.createdBy,
        created_at: paymentRecord.createdAt,
      });
    } catch {
      // keep memory store synchronized
    }
  }

  await recordAuditHistory({
    entityType: 'paid_ad',
    entityId: adId,
    action: 'create',
    actor: auditActor,
    changes: {
      title: { before: null, after: finalAd.title },
      paymentStatus: { before: null, after: paymentStatus },
      advertisementStatus: { before: null, after: adStatus },
    },
    createdAt: nowIso,
  });

  if (outcome !== 'succeeded') {
    return {
      success: false,
      ad: finalAd,
      payment: paymentRecord,
      error:
        outcome === 'pending'
          ? 'Payment is pending verification. Advertisement will be submitted for approval once payment succeeds.'
          : outcome === 'cancelled'
          ? 'Payment cancelled. Advertisement was not submitted.'
          : 'Payment failed. Please retry ₹499 payment to submit your advertisement.',
      statusCode: 402,
    };
  }

  return { success: true, ad: finalAd, payment: paymentRecord };
}

export async function renewPaidAd(params: {
  actor: AppUser;
  adId: string;
  paymentOutcome?: 'succeeded' | 'pending' | 'failed' | 'cancelled';
  idempotencyKey?: string;
}): Promise<{ success: boolean; ad?: PaidAdvertisementRecord; error?: string; statusCode?: number }> {
  const store = getPaidAdsStore();
  const existing = store.ads.find((a) => a.id === params.adId && !a.deletedAt);
  if (!existing) {
    return { success: false, error: 'Advertisement not found.', statusCode: 404 };
  }
  if (existing.advertiserId !== params.actor.id && params.actor.role !== 'super_admin') {
    return { success: false, error: 'Forbidden: you can only renew your own advertisements.', statusCode: 403 };
  }

  if (params.idempotencyKey) {
    const dup = store.payments.find((p) => p.idempotencyKey === params.idempotencyKey);
    if (dup) {
      return { success: dup.paymentStatus === 'succeeded', ad: existing };
    }
  }

  const outcome = params.paymentOutcome || 'succeeded';
  const nowIso = new Date().toISOString();
  const auditActor = actorFromUser(params.actor);
  const audit = stampUpdate(existing, auditActor, nowIso);
  const payId = `padpay_${Date.now()}_${Math.floor(100 + Math.random() * 899)}`;
  const paymentRef = params.idempotencyKey || `A2Z-REN-${Date.now()}-${Math.floor(1000 + Math.random() * 8999)}`;
  const transactionId = `TXN-REN-${Date.now()}`;

  const paymentStatus: PaidAdPaymentStatus =
    outcome === 'succeeded' ? 'succeeded' : outcome === 'pending' ? 'pending' : outcome === 'cancelled' ? 'cancelled' : 'failed';

  store.payments = [
    {
      id: payId,
      adId: existing.id,
      advertiserId: existing.advertiserId,
      advertiserRole: existing.advertiserRole,
      amountInr: PAID_AD_FEE_INR,
      paymentStatus,
      paymentRef,
      transactionId,
      idempotencyKey: params.idempotencyKey,
      gatewayVerified: outcome === 'succeeded',
      paidAt: outcome === 'succeeded' ? nowIso : null,
      ...stampCreate(auditActor, nowIso),
    },
    ...store.payments,
  ];

  if (outcome !== 'succeeded') {
    return { success: false, ad: existing, error: 'Renewal payment failed or pending.', statusCode: 402 };
  }

  const renewed: PaidAdvertisementRecord = {
    ...existing,
    paymentStatus: 'succeeded',
    advertisementStatus: 'paid_pending_approval',
    submittedAt: nowIso,
    transactionId,
    paymentRef,
    paidAt: nowIso,
    expiredAt: null,
    startDate: null,
    expiryDate: null,
    updatedBy: audit.updatedBy,
    updatedAt: audit.updatedAt,
  };

  store.ads = store.ads.map((a) => (a.id === existing.id ? renewed : a));

  const db = await getDb();
  if (db) {
    try {
      await db
        .from('paid_advertisements')
        .update({
          payment_status: renewed.paymentStatus,
          advertisement_status: renewed.advertisementStatus,
          submitted_at: renewed.submittedAt,
          start_date: null,
          expiry_date: null,
          expired_at: null,
          updated_by: renewed.updatedBy,
          updated_at: renewed.updatedAt,
        })
        .eq('id', existing.id);
    } catch {
      // keep memory store synchronized
    }
  }

  await recordAuditHistory({
    entityType: 'paid_ad',
    entityId: existing.id,
    action: 'update',
    actor: auditActor,
    changes: {
      advertisementStatus: { before: existing.advertisementStatus, after: 'paid_pending_approval' },
      renewalPaymentRef: { before: existing.paymentRef || null, after: paymentRef },
    },
    createdAt: nowIso,
  });

  return { success: true, ad: renewed };
}

export async function updatePartnerPaidAd(params: {
  actor: AppUser;
  adId: string;
  updates: Partial<CreatePaidAdInput>;
}): Promise<{ success: boolean; ad?: PaidAdvertisementRecord; error?: string; statusCode?: number }> {
  const store = getPaidAdsStore();
  const existing = store.ads.find((a) => a.id === params.adId && !a.deletedAt);
  if (!existing) return { success: false, error: 'Advertisement not found.', statusCode: 404 };
  if (existing.advertiserId !== params.actor.id && params.actor.role !== 'super_admin') {
    return { success: false, error: 'Forbidden: you can only edit your own advertisements.', statusCode: 403 };
  }

  const auditActor = actorFromUser(params.actor);
  const nowIso = new Date().toISOString();
  const audit = stampUpdate(existing, auditActor, nowIso);

  // If an active/approved ad is edited by partner, route back through moderation
  const nextStatus: PaidAdStatus =
    existing.advertisementStatus === 'active' || existing.advertisementStatus === 'approved'
      ? 'paid_pending_approval'
      : existing.advertisementStatus;

  const updated: PaidAdvertisementRecord = {
    ...existing,
    ...params.updates,
    advertisementStatus: nextStatus,
    updatedBy: audit.updatedBy,
    updatedAt: audit.updatedAt,
  };

  store.ads = store.ads.map((a) => (a.id === existing.id ? updated : a));

  const db = await getDb();
  if (db) {
    try {
      await db
        .from('paid_advertisements')
        .update({
          ...(params.updates.title ? { title: updated.title } : {}),
          ...(params.updates.category ? { category: updated.category } : {}),
          ...(params.updates.entityName ? { entity_name: updated.entityName } : {}),
          ...(params.updates.shortDescription ? { short_description: updated.shortDescription } : {}),
          ...(params.updates.detailedDescription ? { detailed_description: updated.detailedDescription } : {}),
          ...(params.updates.contactName ? { contact_name: updated.contactName } : {}),
          ...(params.updates.contactPhone ? { contact_phone: updated.contactPhone } : {}),
          ...(params.updates.whatsappNumber ? { whatsapp_number: updated.whatsappNumber } : {}),
          ...(params.updates.email ? { email: updated.email } : {}),
          ...(params.updates.posterImageUrl ? { poster_image_url: updated.posterImageUrl } : {}),
          ...(params.updates.headline ? { headline: updated.headline } : {}),
          ...(params.updates.specialOffers !== undefined ? { special_offers: updated.specialOffers || null } : {}),
          ...(params.updates.promotedItems ? { promoted_items: updated.promotedItems } : {}),
          ...(params.updates.villageId ? { village_id: updated.villageId } : {}),
          ...(params.updates.cityTown ? { city_town: updated.cityTown } : {}),
          advertisement_status: updated.advertisementStatus,
          updated_by: updated.updatedBy,
          updated_at: updated.updatedAt,
        })
        .eq('id', existing.id);
    } catch {
      // keep memory store synchronized
    }
  }

  await recordAuditHistory({
    entityType: 'paid_ad',
    entityId: existing.id,
    action: 'update',
    actor: auditActor,
    changes: {
      title: { before: existing.title, after: updated.title },
      advertisementStatus: { before: existing.advertisementStatus, after: nextStatus },
    },
    createdAt: nowIso,
  });

  return { success: true, ad: updated };
}

export async function deletePartnerPaidAd(params: {
  actor: AppUser;
  adId: string;
}): Promise<{ success: boolean; error?: string; statusCode?: number }> {
  await ensurePaidAdsHydrated();
  const store = getPaidAdsStore();
  const existing = store.ads.find((a) => a.id === params.adId && !a.deletedAt);
  if (!existing) return { success: false, error: 'Advertisement not found.', statusCode: 404 };

  const isAdmin =
    params.actor.role === 'super_admin' ||
    (params.actor.role === 'village_admin' &&
      (!params.actor.villageId || existing.villageId === params.actor.villageId));

  if (existing.advertiserId !== params.actor.id && !isAdmin) {
    return { success: false, error: 'Forbidden: you can only delete your own advertisements.', statusCode: 403 };
  }

  const nowIso = new Date().toISOString();
  const auditActor = actorFromUser(params.actor);
  store.ads = store.ads.map((a) =>
    a.id === existing.id ? { ...a, deletedAt: nowIso, deletedBy: params.actor.id } : a
  );

  const db = await getDb();
  if (db) {
    try {
      await db
        .from('paid_advertisements')
        .update({
          deleted_at: nowIso,
          deleted_by: params.actor.id,
        })
        .eq('id', existing.id);
    } catch {
      // keep memory store synchronized
    }
  }

  await recordAuditHistory({
    entityType: 'paid_ad',
    entityId: existing.id,
    action: 'soft_delete',
    actor: auditActor,
    changes: {
      deletedAt: { before: null, after: nowIso },
    },
    createdAt: nowIso,
  });

  return { success: true };
}

export async function adminModeratePaidAd(params: {
  actor: AppUser;
  adId: string;
  action: 'approve' | 'reject' | 'activate' | 'deactivate';
  reason?: string;
}): Promise<{ success: boolean; ad?: PaidAdvertisementRecord; error?: string; statusCode?: number }> {
  await ensurePaidAdsHydrated();
  const store = getPaidAdsStore();
  const existing = store.ads.find((a) => a.id === params.adId && !a.deletedAt);
  if (!existing) return { success: false, error: 'Advertisement not found.', statusCode: 404 };

  if (
    params.actor.role === 'village_admin' &&
    params.actor.villageId &&
    existing.villageId !== params.actor.villageId
  ) {
    return {
      success: false,
      error: 'Forbidden: Local Admin cannot moderate advertisements outside their assigned area.',
      statusCode: 403,
    };
  }

  if ((params.action === 'approve' || params.action === 'activate') && existing.advertisementStatus === 'active') {
    return {
      success: false,
      error: 'Advertisement is already approved and active.',
      statusCode: 409,
    };
  }

  if (params.action === 'reject' && existing.advertisementStatus === 'rejected') {
    return {
      success: false,
      error: 'Advertisement is already rejected.',
      statusCode: 409,
    };
  }

  const auditActor = actorFromUser(params.actor);
  const now = new Date();
  const nowIso = now.toISOString();
  const audit = stampUpdate(existing, auditActor, nowIso);
  let next: PaidAdvertisementRecord = { ...existing, updatedBy: audit.updatedBy, updatedAt: audit.updatedAt };

  if (params.action === 'approve' || params.action === 'activate') {
    if (existing.paymentStatus !== 'succeeded') {
      return {
        success: false,
        error: 'Cannot approve or activate an advertisement without verified ₹499 payment.',
        statusCode: 400,
      };
    }
    const startIso = existing.startDate || nowIso;
    const expiryIso =
      existing.expiryDate && new Date(existing.expiryDate).getTime() > now.getTime()
        ? existing.expiryDate
        : new Date(now.getTime() + PAID_AD_DURATION_DAYS * 86400_000).toISOString();

    next = {
      ...next,
      advertisementStatus: 'active',
      approvedBy: existing.approvedBy || params.actor.id,
      approvedAt: existing.approvedAt || nowIso,
      publishedAt: existing.publishedAt || nowIso,
      startDate: startIso,
      expiryDate: expiryIso,
      expiredAt: null,
    };
  } else if (params.action === 'reject') {
    next = {
      ...next,
      advertisementStatus: 'rejected',
      rejectedBy: params.actor.id,
      rejectedAt: nowIso,
      rejectionReason: params.reason || 'Advertisement did not meet publishing guidelines.',
    };
  } else if (params.action === 'deactivate') {
    next = {
      ...next,
      advertisementStatus: 'cancelled',
    };
  }

  store.ads = store.ads.map((a) => (a.id === existing.id ? next : a));

  const db = await getDb();
  if (db) {
    try {
      await db
        .from('paid_advertisements')
        .update({
          advertisement_status: next.advertisementStatus,
          approved_by: next.approvedBy || null,
          approved_at: next.approvedAt || null,
          rejected_by: next.rejectedBy || null,
          rejected_at: next.rejectedAt || null,
          rejection_reason: next.rejectionReason || null,
          published_at: next.publishedAt || null,
          start_date: next.startDate || null,
          expiry_date: next.expiryDate || null,
          updated_by: next.updatedBy,
          updated_at: next.updatedAt,
        })
        .eq('id', existing.id);
    } catch {
      // keep memory store synchronized
    }
  }

  await recordAuditHistory({
    entityType: 'paid_ad',
    entityId: existing.id,
    action: params.action === 'approve' ? 'approve' : params.action === 'reject' ? 'reject' : 'status_change',
    actor: auditActor,
    changes: {
      advertisementStatus: { before: existing.advertisementStatus, after: next.advertisementStatus },
      ...(params.reason ? { rejectionReason: { before: null, after: params.reason } } : {}),
    },
    createdAt: nowIso,
  });

  return { success: true, ad: next };
}

export async function listPublicActivePaidAds(filters?: { villageId?: string; category?: string }): Promise<PaidAdvertisementRecord[]> {
  await ensurePaidAdsHydrated();
  const all = getAllAdsSynced();
  return all.filter((ad) => {
    if (ad.advertisementStatus !== 'active' || ad.paymentStatus !== 'succeeded') return false;
    if (ad.expiryDate && new Date(ad.expiryDate).getTime() <= Date.now()) return false;
    if (filters?.villageId && filters.villageId !== 'all') {
      const targetLocRaw = (ad.targetLocation || '').trim().toLowerCase();
      const targetTokens = targetLocRaw
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const requestedVillage = MOCK_VILLAGES.find((v) => v.id === filters.villageId);
      const requestedName = requestedVillage?.name.trim().toLowerCase() || '';
      const isGlobal =
        targetLocRaw === 'all' ||
        targetLocRaw === 'all areas' ||
        targetLocRaw === 'all hubs' ||
        targetTokens.includes('all');
      const matchesTargetList =
        ad.villageId === filters.villageId ||
        targetTokens.includes(filters.villageId.toLowerCase()) ||
        (Boolean(requestedName) && targetTokens.includes(requestedName));

      if (!isGlobal && !matchesTargetList) {
        return false;
      }
    }
    if (
      filters?.category &&
      filters.category !== 'all' &&
      !ad.category.toLowerCase().includes(filters.category.toLowerCase()) &&
      !ad.targetServiceCategory.toLowerCase().includes(filters.category.toLowerCase())
    ) {
      return false;
    }
    return true;
  });
}

export async function listAdvertiserPaidAds(advertiserId: string): Promise<PaidAdvertisementRecord[]> {
  await ensurePaidAdsHydrated();
  return getAllAdsSynced().filter((ad) => ad.advertiserId === advertiserId);
}

export async function listAdminPaidAds(actor: AppUser, filters?: {
  role?: string;
  status?: string;
  paymentStatus?: string;
  dateRange?: 'all' | 'today' | '7d' | '30d' | 'this_month' | 'prev_month' | 'custom';
  fromDate?: string;
  toDate?: string;
}): Promise<PaidAdvertisementRecord[]> {
  await ensurePaidAdsHydrated();
  const all = getAllAdsSynced();
  const now = new Date();

  return all.filter((ad) => {
    if (actor.role === 'village_admin' && actor.villageId && ad.villageId !== actor.villageId) {
      return false;
    }
    if (filters?.role && filters.role !== 'all' && ad.advertiserRole !== filters.role) return false;
    if (filters?.status && filters.status !== 'all' && ad.advertisementStatus !== filters.status) return false;
    if (filters?.paymentStatus && filters.paymentStatus !== 'all' && ad.paymentStatus !== filters.paymentStatus) {
      return false;
    }

    if (filters?.dateRange && filters.dateRange !== 'all') {
      const createdMs = new Date(ad.createdAt).getTime();
      if (filters.dateRange === 'today') {
        const start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        if (createdMs < start) return false;
      } else if (filters.dateRange === '7d') {
        if (createdMs < now.getTime() - 7 * 86400_000) return false;
      } else if (filters.dateRange === '30d') {
        if (createdMs < now.getTime() - 30 * 86400_000) return false;
      } else if (filters.dateRange === 'this_month') {
        const start = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
        if (createdMs < start) return false;
      } else if (filters.dateRange === 'prev_month') {
        const start = new Date(now.getFullYear(), now.getMonth() - 1, 1).getTime();
        const end = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
        if (createdMs < start || createdMs >= end) return false;
      } else if (filters.dateRange === 'custom') {
        if (filters.fromDate && createdMs < new Date(filters.fromDate).getTime()) return false;
        if (filters.toDate && createdMs > new Date(filters.toDate).getTime() + 86400_000) return false;
      }
    }

    return true;
  });
}

export function trackPaidAdEvent(params: {
  adId: string;
  eventType: 'impression' | 'click';
  sessionFingerprint: string;
}): { tracked: boolean } {
  const store = getPaidAdsStore();
  const idx = store.ads.findIndex((a) => a.id === params.adId && !a.deletedAt);
  if (idx === -1) return { tracked: false };
  const ad = syncAdExpiry(store.ads[idx]);
  if (ad.advertisementStatus !== 'active') return { tracked: false };

  const dedupeKey = `${params.eventType}:${params.adId}:${params.sessionFingerprint}`;
  if (store.eventDedupe.has(dedupeKey)) {
    return { tracked: false };
  }
  store.eventDedupe.add(dedupeKey);

  store.ads[idx] = {
    ...ad,
    impressions: params.eventType === 'impression' ? ad.impressions + 1 : ad.impressions,
    clicks: params.eventType === 'click' ? ad.clicks + 1 : ad.clicks,
  };
  return { tracked: true };
}

export async function submitPaidAdLead(params: {
  adId: string;
  customerId?: string | null;
  leadName: string;
  contactPhone: string;
  email?: string;
  message: string;
  consentShared: boolean;
}): Promise<{ success: boolean; lead?: PaidAdLeadRecord; error?: string; statusCode?: number }> {
  const store = getPaidAdsStore();
  const idx = store.ads.findIndex((a) => a.id === params.adId && !a.deletedAt);
  if (idx === -1) return { success: false, error: 'Advertisement not found.', statusCode: 404 };

  const ad = syncAdExpiry(store.ads[idx]);
  if (ad.advertisementStatus !== 'active') {
    return { success: false, error: 'This advertisement is no longer active.', statusCode: 400 };
  }

  const actor: AuditActor = params.customerId
    ? { id: params.customerId, role: 'customer', name: params.leadName }
    : { id: `guest_${params.contactPhone}`, role: 'guest', name: params.leadName };
  const nowIso = new Date().toISOString();
  const audit = stampCreate(actor, nowIso);
  const leadId = `adlead_${Date.now()}_${Math.floor(100 + Math.random() * 899)}`;

  const lead: PaidAdLeadRecord = {
    id: leadId,
    adId: ad.id,
    adTitle: ad.title,
    advertiserId: ad.advertiserId,
    advertiserRole: ad.advertiserRole,
    customerId: params.customerId || null,
    leadName: params.leadName,
    contactPhone: params.contactPhone,
    email: params.email,
    message: params.message,
    consentShared: params.consentShared,
    leadStatus: 'new',
    ...audit,
  };

  store.leads = [lead, ...store.leads];
  store.ads[idx] = {
    ...ad,
    enquiriesCount: ad.enquiriesCount + 1,
  };

  const db = await getDb();
  if (db) {
    try {
      await db.from('paid_ad_leads').insert({
        id: lead.id,
        ad_id: lead.adId,
        ad_title: lead.adTitle,
        advertiser_id: lead.advertiserId,
        advertiser_role: lead.advertiserRole,
        customer_id: lead.customerId || null,
        lead_name: lead.leadName,
        contact_phone: lead.contactPhone,
        email: lead.email || null,
        message: lead.message,
        consent_shared: lead.consentShared,
        lead_status: lead.leadStatus,
        created_by: lead.createdBy,
        created_at: lead.createdAt,
      });
      await db
        .from('paid_advertisements')
        .update({ enquiries_count: ad.enquiriesCount + 1 })
        .eq('id', ad.id);
    } catch {
      // keep memory store synchronized
    }
  }

  await recordAuditHistory({
    entityType: 'paid_ad_lead',
    entityId: leadId,
    action: 'create',
    actor,
    changes: {
      adId: { before: null, after: ad.id },
      leadStatus: { before: null, after: 'new' },
    },
    createdAt: nowIso,
  });

  return { success: true, lead };
}

export async function listPaidAdLeadsForAdvertiser(advertiserId: string): Promise<PaidAdLeadRecord[]> {
  await ensurePaidAdsHydrated();
  return getPaidAdsStore().leads.filter((l) => l.advertiserId === advertiserId && !l.deletedAt);
}

export async function listPaidAdLeadsForAdmin(actor: AppUser): Promise<PaidAdLeadRecord[]> {
  await ensurePaidAdsHydrated();
  const store = getPaidAdsStore();
  if (actor.role === 'super_admin') return store.leads.filter((l) => !l.deletedAt);
  const allowedAdIds = new Set((await listAdminPaidAds(actor)).map((a) => a.id));
  return store.leads.filter((l) => !l.deletedAt && allowedAdIds.has(l.adId));
}

export async function updatePaidAdLeadStatus(params: {
  actor: AppUser;
  leadId: string;
  leadStatus: PaidAdLeadStatus;
  followUpNotes?: string;
}): Promise<{ success: boolean; lead?: PaidAdLeadRecord; error?: string; statusCode?: number }> {
  const store = getPaidAdsStore();
  const idx = store.leads.findIndex((l) => l.id === params.leadId && !l.deletedAt);
  if (idx === -1) return { success: false, error: 'Lead not found.', statusCode: 404 };

  const existing = store.leads[idx];
  if (existing.advertiserId !== params.actor.id && params.actor.role !== 'super_admin') {
    return { success: false, error: 'Forbidden: cannot update another advertiser lead.', statusCode: 403 };
  }

  const auditActor = actorFromUser(params.actor);
  const nowIso = new Date().toISOString();
  const audit = stampUpdate(existing, auditActor, nowIso);

  const updated: PaidAdLeadRecord = {
    ...existing,
    leadStatus: params.leadStatus,
    followUpNotes: params.followUpNotes ?? existing.followUpNotes,
    updatedBy: audit.updatedBy,
    updatedAt: audit.updatedAt,
  };
  store.leads[idx] = updated;

  const db = await getDb();
  if (db) {
    try {
      await db
        .from('paid_ad_leads')
        .update({
          lead_status: updated.leadStatus,
          follow_up_notes: updated.followUpNotes || null,
          updated_by: updated.updatedBy,
          updated_at: updated.updatedAt,
        })
        .eq('id', existing.id);
    } catch {
      // keep memory store synchronized
    }
  }

  // Update conversion count on parent ad if newly converted
  if (existing.leadStatus !== 'converted' && params.leadStatus === 'converted') {
    store.ads = store.ads.map((a) =>
      a.id === existing.adId ? { ...a, conversionsCount: a.conversionsCount + 1 } : a
    );
  } else if (existing.leadStatus === 'converted' && params.leadStatus !== 'converted') {
    store.ads = store.ads.map((a) =>
      a.id === existing.adId ? { ...a, conversionsCount: Math.max(0, a.conversionsCount - 1) } : a
    );
  }

  await recordAuditHistory({
    entityType: 'paid_ad_lead',
    entityId: existing.id,
    action: 'status_change',
    actor: auditActor,
    changes: {
      leadStatus: { before: existing.leadStatus, after: params.leadStatus },
    },
    createdAt: nowIso,
  });

  return { success: true, lead: updated };
}

export function getPaidAdsMonitoringSummary(ads: PaidAdvertisementRecord[]) {
  const nowMs = Date.now();
  const sevenDaysMs = 7 * 86400_000;
  return {
    totalReceived: ads.length,
    totalPaid: ads.filter((a) => a.paymentStatus === 'succeeded').length,
    totalActive: ads.filter((a) => a.advertisementStatus === 'active').length,
    totalPendingApproval: ads.filter((a) => a.advertisementStatus === 'paid_pending_approval').length,
    totalRejected: ads.filter((a) => a.advertisementStatus === 'rejected').length,
    totalExpired: ads.filter((a) => a.advertisementStatus === 'expired').length,
    totalRevenueInr: ads
      .filter((a) => a.paymentStatus === 'succeeded')
      .reduce((sum, a) => sum + a.feeInr, 0),
    totalLeads: ads.reduce((sum, a) => sum + a.enquiriesCount, 0),
    expiringSoonCount: ads.filter(
      (a) =>
        a.advertisementStatus === 'active' &&
        a.expiryDate &&
        new Date(a.expiryDate).getTime() - nowMs <= sevenDaysMs &&
        new Date(a.expiryDate).getTime() > nowMs
    ).length,
  };
}

export async function activatePaidAdAfterGatewayPayment(params: {
  adId: string;
  paymentRef: string;
  transactionId: string;
  actor: AuditActor;
}): Promise<PaidAdvertisementRecord | null> {
  const store = getPaidAdsStore();
  const idx = store.ads.findIndex((a) => a.id === params.adId && !a.deletedAt);
  if (idx === -1) return null;

  const existing = store.ads[idx];
  if (existing.paymentStatus === 'succeeded' && existing.advertisementStatus !== 'draft') {
    return existing;
  }

  const nowIso = new Date().toISOString();
  const audit = stampUpdate(existing, params.actor, nowIso);
  const updated: PaidAdvertisementRecord = {
    ...existing,
    paymentStatus: 'succeeded',
    advertisementStatus: 'paid_pending_approval',
    submittedAt: existing.submittedAt || nowIso,
    paymentRef: params.paymentRef,
    transactionId: params.transactionId,
    paidAt: nowIso,
    expiredAt: null,
    startDate: null,
    expiryDate: null,
    updatedBy: audit.updatedBy,
    updatedAt: audit.updatedAt,
  };
  store.ads[idx] = updated;

  const db = await getDb();
  if (db) {
    try {
      await db
        .from('paid_advertisements')
        .update({
          payment_status: 'succeeded',
          advertisement_status: 'paid_pending_approval',
          submitted_at: updated.submittedAt,
          updated_by: updated.updatedBy,
          updated_at: updated.updatedAt,
        })
        .eq('id', existing.id);
    } catch {
      // keep memory store synchronized
    }
  }

  await recordAuditHistory({
    entityType: 'paid_ad',
    entityId: existing.id,
    action: 'payment',
    actor: params.actor,
    changes: {
      paymentStatus: { before: existing.paymentStatus, after: 'succeeded' },
      advertisementStatus: { before: existing.advertisementStatus, after: 'paid_pending_approval' },
    },
    createdAt: nowIso,
  });

  return updated;
}
