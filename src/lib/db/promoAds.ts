import { isSupabaseConfigured, hasServiceRoleKey } from '../env';
import { createSupabaseAdminClient, createSupabaseServerClient } from '../supabase/server';
import {
  actorFromUser,
  diffChanges,
  recordAuditHistory,
  stampCreate,
  stampSoftDelete,
  stampUpdate,
  type AuditFields,
} from './audit';
import type { AppUser, PromoCarouselAd, UserRole } from '@/data/types';

export interface ManagedPromoAd extends PromoCarouselAd, Partial<AuditFields> {
  externalLink?: string;
  startDate?: string;
  endDate?: string;
  isActive: boolean;
  targetRoles: string[];
  targetVillageIds: string[];
  createdById?: string;
  createdByRole?: 'super_admin' | 'village_admin';
  createdByVillageId?: string;
}

const g = globalThis as unknown as { __a2zPromoAdsStore?: ManagedPromoAd[] };

function getMemAds(): ManagedPromoAd[] {
  if (!g.__a2zPromoAdsStore) {
    g.__a2zPromoAdsStore = [
      {
        id: 'promo_1',
        adType: 'offer',
        tagEn: 'SEASONAL OFFER',
        tagTe: 'సీజనల్ ఆఫర్',
        titleEn: 'Summer AC, RO & Home Deep Cleaning',
        titleTe: 'వేసవి ఏసీ, ఆర్వో & హోమ్ డీప్ క్లీనింగ్',
        subtitleEn: 'Direct verified local technicians across your area with zero middleman fees.',
        subtitleTe: 'ఎలాంటి మధ్యవర్తి రుసుము లేకుండా ధృవీకరించిన స్థానిక నిపుణులు.',
        locationEn: 'All Hubs',
        locationTe: 'అన్ని ప్రాంతాలు',
        rating: '4.9 ★ (Verified Local)',
        phone: '9848000000',
        gradient: 'from-[#0F172A] via-[#1E3A8A] to-[#0F766E]',
        badgeBg: 'bg-amber-400 text-slate-950',
        borderAccent: 'border-blue-400/30',
        isActive: true,
        targetRoles: ['guest', 'customer', 'provider', 'business', 'property_owner'],
        targetVillageIds: ['all'],
        createdById: 'super_admin_1',
        createdByRole: 'super_admin',
        createdBy: 'super_admin_1',
        createdAt: new Date().toISOString(),
        updatedBy: 'super_admin_1',
        updatedAt: new Date().toISOString(),
        deletedBy: null,
        deletedAt: null,
      },
    ];
  }
  return g.__a2zPromoAdsStore;
}

async function getDb() {
  if (!isSupabaseConfigured()) return null;
  if (hasServiceRoleKey()) return createSupabaseAdminClient();
  return createSupabaseServerClient();
}

function mapDbRow(row: any): ManagedPromoAd {
  return {
    id: row.id,
    adType: row.ad_type || 'offer',
    tagEn: row.tag_en,
    tagTe: row.tag_te || row.tag_en,
    titleEn: row.title_en,
    titleTe: row.title_te || row.title_en,
    subtitleEn: row.subtitle_en,
    subtitleTe: row.subtitle_te || row.subtitle_en,
    locationEn: row.location_en,
    locationTe: row.location_te || row.location_en,
    rating: row.rating || '4.9 ★ (Verified Local)',
    phone: row.phone || '',
    posterImageUrl: row.poster_image_url || undefined,
    gradient: row.gradient || 'from-[#0F172A] via-[#1E3A8A] to-[#0F766E]',
    badgeBg: row.badge_bg || 'bg-amber-400 text-slate-950',
    borderAccent: row.border_accent || 'border-blue-400/30',
    externalLink: row.external_link || undefined,
    startDate: row.start_date || undefined,
    endDate: row.end_date || undefined,
    isActive: row.is_active !== false,
    targetRoles: Array.isArray(row.target_roles) && row.target_roles.length > 0
      ? row.target_roles
      : ['guest', 'customer', 'provider', 'business', 'property_owner'],
    targetVillageIds: Array.isArray(row.target_village_ids) && row.target_village_ids.length > 0
      ? row.target_village_ids
      : ['all'],
    createdById: row.created_by_id || undefined,
    createdByRole: row.created_by_role || 'super_admin',
    createdByVillageId: row.created_by_village_id || undefined,
    createdBy: row.created_by || row.created_by_id || 'system',
    createdAt: row.created_at || undefined,
    updatedBy: row.updated_by || null,
    updatedAt: row.updated_at || null,
    deletedBy: row.deleted_by || null,
    deletedAt: row.deleted_at || null,
  };
}

function isWithinSchedule(ad: ManagedPromoAd, nowMs: number): boolean {
  if (ad.deletedAt) return false;
  if (!ad.isActive) return false;
  if (ad.startDate) {
    const start = new Date(ad.startDate).getTime();
    if (!Number.isNaN(start) && nowMs < start) return false;
  }
  if (ad.endDate) {
    const end = new Date(ad.endDate).getTime();
    if (!Number.isNaN(end) && nowMs > end) return false;
  }
  return true;
}

export async function listAllManagedAdsFromSource(): Promise<ManagedPromoAd[]> {
  const db = await getDb();
  if (db) {
    try {
      const { data, error } = await db
        .from('promo_ads')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) {
        const memById = new Map((g.__a2zPromoAdsStore || []).map((m) => [m.id, m]));
        const mapped = data.map((row: any) => {
          const dbItem = mapDbRow(row);
          const memItem = memById.get(dbItem.id);
          return memItem
            ? {
                ...dbItem,
                createdBy: dbItem.createdBy !== 'system' ? dbItem.createdBy : memItem.createdBy,
                updatedBy: dbItem.updatedBy ?? memItem.updatedBy,
                updatedAt: dbItem.updatedAt ?? memItem.updatedAt,
                deletedBy: dbItem.deletedBy ?? memItem.deletedBy,
                deletedAt: dbItem.deletedAt ?? memItem.deletedAt,
              }
            : dbItem;
        });
        if (mapped.length > 0) {
          g.__a2zPromoAdsStore = mapped;
          return mapped;
        }
      }
    } catch {
      // fall back cleanly
    }
  }
  return getMemAds();
}

export async function listPublicPromoAds(params: {
  role?: UserRole;
  villageId?: string;
}): Promise<ManagedPromoAd[]> {
  const all = await listAllManagedAdsFromSource();
  const nowMs = Date.now();
  const userRole = params.role || 'guest';
  const villageId = params.villageId || 'all';

  return all.filter((ad) => {
    if (!isWithinSchedule(ad, nowMs)) return false;

    const roleMatches =
      userRole === 'super_admin' ||
      userRole === 'village_admin' ||
      ad.targetRoles.includes('all') ||
      ad.targetRoles.includes(userRole);
    if (!roleMatches) return false;

    const areaMatches =
      villageId === 'all' ||
      ad.targetVillageIds.includes('all') ||
      ad.targetVillageIds.includes(villageId);

    return areaMatches;
  });
}

export async function listManagedPromoAds(
  actor: AppUser,
  options?: { includeDeleted?: boolean }
): Promise<ManagedPromoAd[]> {
  const all = await listAllManagedAdsFromSource();
  const visible = options?.includeDeleted ? all : all.filter((ad) => !ad.deletedAt);
  if (actor.role === 'super_admin') return visible;

  const adminVillage = actor.villageId || 'v_kaza';
  return visible.filter(
    (ad) =>
      ad.createdByVillageId === adminVillage ||
      ad.targetVillageIds.includes(adminVillage)
  );
}

export async function createAdminPromoAd(
  actor: AppUser,
  payload: {
    adType: 'offer' | 'poster';
    tagEn: string;
    tagTe?: string;
    titleEn: string;
    titleTe?: string;
    subtitleEn: string;
    subtitleTe?: string;
    locationEn: string;
    locationTe?: string;
    phone: string;
    posterImageUrl?: string;
    externalLink?: string;
    startDate?: string;
    endDate?: string;
    isActive: boolean;
    targetRoles: string[];
    targetVillageIds: string[];
    gradient?: string;
  }
): Promise<ManagedPromoAd> {
  const id = `ad_${Date.now()}_${Math.floor(100 + Math.random() * 899)}`;
  const isLocalAdmin = actor.role === 'village_admin';
  const lockedVillageIds = isLocalAdmin
    ? [actor.villageId || 'v_kaza']
    : payload.targetVillageIds.length > 0
    ? payload.targetVillageIds
    : ['all'];

  const auditActor = actorFromUser(actor);
  const audit = stampCreate(auditActor);

  const created: ManagedPromoAd = {
    id,
    adType: payload.adType,
    tagEn: payload.tagEn,
    tagTe: payload.tagTe || payload.tagEn,
    titleEn: payload.titleEn,
    titleTe: payload.titleTe || payload.titleEn,
    subtitleEn: payload.subtitleEn,
    subtitleTe: payload.subtitleTe || payload.subtitleEn,
    locationEn: payload.locationEn,
    locationTe: payload.locationTe || payload.locationEn,
    rating: '4.9 ★ (Verified Local)',
    phone: payload.phone,
    posterImageUrl: payload.posterImageUrl,
    gradient: payload.gradient || 'from-[#0F172A] via-[#1E3A8A] to-[#0F766E]',
    badgeBg: 'bg-amber-400 text-slate-950',
    borderAccent: 'border-blue-400/30',
    externalLink: payload.externalLink,
    startDate: payload.startDate,
    endDate: payload.endDate,
    isActive: payload.isActive,
    targetRoles: payload.targetRoles.length > 0 ? payload.targetRoles : ['guest', 'customer', 'provider', 'business', 'property_owner'],
    targetVillageIds: lockedVillageIds,
    createdById: actor.id,
    createdByRole: isLocalAdmin ? 'village_admin' : 'super_admin',
    createdByVillageId: isLocalAdmin ? actor.villageId || 'v_kaza' : undefined,
    ...audit,
  };

  g.__a2zPromoAdsStore = [created, ...getMemAds()];

  const db = await getDb();
  if (db) {
    const baseRow = {
      id: created.id,
      ad_type: created.adType,
      tag_en: created.tagEn,
      tag_te: created.tagTe,
      title_en: created.titleEn,
      title_te: created.titleTe,
      subtitle_en: created.subtitleEn,
      subtitle_te: created.subtitleTe,
      location_en: created.locationEn,
      location_te: created.locationTe,
      rating: created.rating,
      phone: created.phone,
      poster_image_url: created.posterImageUrl || null,
      gradient: created.gradient,
      badge_bg: created.badgeBg,
      border_accent: created.borderAccent,
      external_link: created.externalLink || null,
      start_date: created.startDate || null,
      end_date: created.endDate || null,
      is_active: created.isActive,
      target_roles: created.targetRoles,
      target_village_ids: created.targetVillageIds,
      created_by_id: created.createdById || null,
      created_by_role: created.createdByRole || 'super_admin',
      created_by_village_id: created.createdByVillageId || null,
    };
    const { error: insErr } = await db.from('promo_ads').insert({
      ...baseRow,
      created_by: created.createdBy,
      created_at: created.createdAt,
      updated_by: created.updatedBy,
      updated_at: created.updatedAt,
      deleted_by: null,
      deleted_at: null,
    });
    if (insErr) {
      await db.from('promo_ads').insert(baseRow);
    }
  }

  await recordAuditHistory({
    entityType: 'promo_ad',
    entityId: created.id,
    action: 'create',
    actor: auditActor,
    changes: {
      titleEn: { before: null, after: created.titleEn },
      adType: { before: null, after: created.adType },
      isActive: { before: null, after: created.isActive },
    },
    createdAt: audit.createdAt,
  });

  return created;
}

export async function updateAdminPromoAd(
  actor: AppUser,
  id: string,
  updates: Partial<{
    adType: 'offer' | 'poster';
    tagEn: string;
    titleEn: string;
    subtitleEn: string;
    locationEn: string;
    phone: string;
    posterImageUrl?: string;
    externalLink?: string;
    startDate?: string;
    endDate?: string;
    isActive: boolean;
    targetRoles: string[];
    targetVillageIds: string[];
  }>
): Promise<{ success: boolean; ad?: ManagedPromoAd; error?: string; statusCode?: number }> {
  const all = await listAllManagedAdsFromSource();
  const existing = all.find((a) => a.id === id && !a.deletedAt);
  if (!existing) {
    return { success: false, error: 'Advertisement not found.', statusCode: 404 };
  }

  if (actor.role === 'village_admin') {
    const adminVillage = actor.villageId || 'v_kaza';
    if (existing.createdByRole === 'super_admin' || (existing.createdByVillageId && existing.createdByVillageId !== adminVillage)) {
      return { success: false, error: 'Local Admin cannot modify advertisements outside their assigned area.', statusCode: 403 };
    }
  }

  const auditActor = actorFromUser(actor);
  const audit = stampUpdate(existing, auditActor);

  const next: ManagedPromoAd = {
    ...existing,
    ...updates,
    targetVillageIds:
      actor.role === 'village_admin'
        ? [actor.villageId || 'v_kaza']
        : updates.targetVillageIds || existing.targetVillageIds,
    createdBy: existing.createdBy || existing.createdById || audit.createdBy,
    createdAt: existing.createdAt || audit.createdAt,
    updatedBy: audit.updatedBy,
    updatedAt: audit.updatedAt,
  };

  g.__a2zPromoAdsStore = all.map((a) => (a.id === id ? next : a));

  const db = await getDb();
  if (db) {
    const baseUpdate = {
      ad_type: next.adType,
      tag_en: next.tagEn,
      title_en: next.titleEn,
      subtitle_en: next.subtitleEn,
      location_en: next.locationEn,
      phone: next.phone,
      poster_image_url: next.posterImageUrl || null,
      external_link: next.externalLink || null,
      start_date: next.startDate || null,
      end_date: next.endDate || null,
      is_active: next.isActive,
      target_roles: next.targetRoles,
      target_village_ids: next.targetVillageIds,
      updated_at: audit.updatedAt,
    };
    const { error: updErr } = await db
      .from('promo_ads')
      .update({
        ...baseUpdate,
        updated_by: audit.updatedBy,
      })
      .eq('id', id);
    if (updErr) {
      await db.from('promo_ads').update(baseUpdate).eq('id', id);
    }
  }

  const changes = diffChanges(
    existing as unknown as Record<string, unknown>,
    next as unknown as Record<string, unknown>
  );
  await recordAuditHistory({
    entityType: 'promo_ad',
    entityId: id,
    action: 'update',
    actor: auditActor,
    changes,
    createdAt: audit.updatedAt || undefined,
  });

  return { success: true, ad: next };
}

export async function deleteAdminPromoAd(
  actor: AppUser,
  id: string
): Promise<{ success: boolean; error?: string; statusCode?: number }> {
  const all = await listAllManagedAdsFromSource();
  const existing = all.find((a) => a.id === id && !a.deletedAt);
  if (!existing) {
    return { success: false, error: 'Advertisement not found.', statusCode: 404 };
  }

  if (actor.role === 'village_admin') {
    const adminVillage = actor.villageId || 'v_kaza';
    if (existing.createdByRole === 'super_admin' || (existing.createdByVillageId && existing.createdByVillageId !== adminVillage)) {
      return { success: false, error: 'Local Admin cannot delete advertisements outside their assigned area.', statusCode: 403 };
    }
  }

  const auditActor = actorFromUser(actor);
  const audit = stampSoftDelete(existing, auditActor);
  const softDeleted: ManagedPromoAd = {
    ...existing,
    isActive: false,
    ...audit,
  };

  g.__a2zPromoAdsStore = all.map((a) => (a.id === id ? softDeleted : a));

  const db = await getDb();
  if (db) {
    const { error: delErr } = await db
      .from('promo_ads')
      .update({
        is_active: false,
        updated_by: audit.updatedBy,
        updated_at: audit.updatedAt,
        deleted_by: audit.deletedBy,
        deleted_at: audit.deletedAt,
      })
      .eq('id', id);
    if (delErr) {
      await db
        .from('promo_ads')
        .update({ is_active: false, updated_at: audit.updatedAt })
        .eq('id', id);
    }
  }

  await recordAuditHistory({
    entityType: 'promo_ad',
    entityId: id,
    action: 'soft_delete',
    actor: auditActor,
    changes: {
      isActive: { before: existing.isActive, after: false },
      deletedBy: { before: null, after: audit.deletedBy },
      deletedAt: { before: null, after: audit.deletedAt },
    },
    createdAt: audit.deletedAt || undefined,
  });

  return { success: true };
}
