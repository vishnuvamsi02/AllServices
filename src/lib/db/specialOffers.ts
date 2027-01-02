import type {
  AppUser,
  SpecialOffer,
  SpecialOfferAudience,
  SpecialOfferDiscountType,
  SpecialOfferStatus,
  UserRole,
} from '@/data/types';
import { isSupabaseConfigured, hasServiceRoleKey } from '../env';
import { createSupabaseAdminClient, createSupabaseServerClient } from '../supabase/server';

interface SpecialOffersStore {
  offers: Map<string, SpecialOffer>;
}

const globalOffersStore = globalThis as unknown as { __a2zSpecialOffersStore?: SpecialOffersStore };

function getOffersStore(): SpecialOffersStore {
  if (!globalOffersStore.__a2zSpecialOffersStore) {
    globalOffersStore.__a2zSpecialOffersStore = {
      offers: new Map(),
    };
  }
  return globalOffersStore.__a2zSpecialOffersStore;
}

async function getDb() {
  if (!isSupabaseConfigured()) return null;
  if (hasServiceRoleKey()) return createSupabaseAdminClient();
  return createSupabaseServerClient();
}

function mapRow(row: Record<string, any>): SpecialOffer {
  return {
    id: row.id,
    title: row.title,
    description: row.description || '',
    discountType: (row.discount_type || 'percentage') as SpecialOfferDiscountType,
    discountLabel: row.discount_label,
    promoCode: row.promo_code || null,
    targetAudience: (row.target_audience || 'all') as SpecialOfferAudience,
    targetRoles: Array.isArray(row.target_roles) ? row.target_roles : [],
    targetAreaIds: Array.isArray(row.target_area_ids) ? row.target_area_ids : [],
    startsAt: row.starts_at,
    expiresAt: row.expires_at,
    ctaLabel: row.cta_label || null,
    ctaUrl: row.cta_url || null,
    status: (row.status || 'active') as SpecialOfferStatus,
    createdBy: row.created_by || 'super_admin',
    createdByName: row.created_by_name || 'Super Admin',
    createdAt: row.created_at,
    updatedAt: row.updated_at || row.created_at,
  };
}

export function resolveEffectiveOfferStatus(offer: Pick<SpecialOffer, 'status' | 'expiresAt'>): SpecialOfferStatus {
  if (offer.status === 'paused') return 'paused';
  if (offer.expiresAt && new Date(offer.expiresAt).getTime() <= Date.now()) return 'expired';
  return offer.status;
}

export function doesOfferMatchViewer(
  offer: SpecialOffer,
  viewer: { role?: UserRole; villageId?: string | null }
): boolean {
  const effectiveStatus = resolveEffectiveOfferStatus(offer);
  if (effectiveStatus !== 'active') return false;

  const nowMs = Date.now();
  if (offer.startsAt && new Date(offer.startsAt).getTime() > nowMs) return false;
  if (offer.expiresAt && new Date(offer.expiresAt).getTime() <= nowMs) return false;

  const role = viewer.role || 'guest';
  const villageId = viewer.villageId || '';
  const allAreaMatch = !villageId || villageId === 'all';

  if (offer.targetAudience === 'all') {
    return true;
  }

  if (offer.targetAudience === 'roles') {
    if (role === 'guest') return false;
    return offer.targetRoles.includes(role);
  }

  if (offer.targetAudience === 'areas') {
    if (offer.targetAreaIds.length === 0) return true;
    if (allAreaMatch) return false;
    return offer.targetAreaIds.includes(villageId);
  }

  // roles_and_areas
  if (role === 'guest') return false;
  const roleMatches = offer.targetRoles.length === 0 || offer.targetRoles.includes(role);
  const areaMatches =
    offer.targetAreaIds.length === 0 || (!allAreaMatch && offer.targetAreaIds.includes(villageId));
  return roleMatches && areaMatches;
}

export async function listAllSpecialOffers(): Promise<SpecialOffer[]> {
  const store = getOffersStore();
  const db = await getDb();

  if (db) {
    try {
      const { data } = await db
        .from('special_offers')
        .select('*')
        .order('created_at', { ascending: false });
      if (Array.isArray(data)) {
        for (const row of data) {
          const mapped = mapRow(row);
          store.offers.set(mapped.id, mapped);
        }
      }
    } catch {
      // Fallback to in-memory store if migration 021 not yet applied
    }
  }

  const list: SpecialOffer[] = [];
  for (const [id, offer] of Array.from(store.offers.entries())) {
    const eff = resolveEffectiveOfferStatus(offer);
    if (eff === 'expired' && offer.status === 'active') {
      offer.status = 'expired';
      store.offers.set(id, offer);
      if (db) {
        Promise.resolve(
          db.from('special_offers').update({ status: 'expired' }).eq('id', id).eq('status', 'active')
        ).catch(() => {});
      }
    }
    list.push({ ...offer, status: eff });
  }

  return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function listTargetedSpecialOffers(viewer: {
  role?: UserRole;
  villageId?: string | null;
}): Promise<SpecialOffer[]> {
  const all = await listAllSpecialOffers();
  return all.filter((offer) => doesOfferMatchViewer(offer, viewer));
}

export interface SpecialOfferInput {
  title: string;
  description?: string;
  discountType?: SpecialOfferDiscountType;
  discountLabel: string;
  promoCode?: string | null;
  targetAudience: SpecialOfferAudience;
  targetRoles?: UserRole[];
  targetAreaIds?: string[];
  startsAt?: string;
  expiresAt: string;
  ctaLabel?: string | null;
  ctaUrl?: string | null;
  status?: SpecialOfferStatus;
}

export async function createSpecialOffer(
  actor: AppUser,
  input: SpecialOfferInput
): Promise<SpecialOffer> {
  const store = getOffersStore();
  const nowIso = new Date().toISOString();
  const id = `offer_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

  const offer: SpecialOffer = {
    id,
    title: input.title.trim(),
    description: (input.description || '').trim(),
    discountType: input.discountType || 'percentage',
    discountLabel: input.discountLabel.trim(),
    promoCode: input.promoCode ? input.promoCode.trim().toUpperCase() : null,
    targetAudience: input.targetAudience,
    targetRoles: Array.isArray(input.targetRoles) ? input.targetRoles : [],
    targetAreaIds: Array.isArray(input.targetAreaIds) ? input.targetAreaIds : [],
    startsAt: input.startsAt || nowIso,
    expiresAt: input.expiresAt,
    ctaLabel: input.ctaLabel?.trim() || 'View Offer',
    ctaUrl: input.ctaUrl?.trim() || '/services',
    status: input.status || 'active',
    createdBy: actor.id,
    createdByName: actor.name,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  store.offers.set(id, offer);

  const db = await getDb();
  if (db) {
    try {
      await db.from('special_offers').insert({
        id: offer.id,
        title: offer.title,
        description: offer.description,
        discount_type: offer.discountType,
        discount_label: offer.discountLabel,
        promo_code: offer.promoCode,
        target_audience: offer.targetAudience,
        target_roles: offer.targetRoles,
        target_area_ids: offer.targetAreaIds,
        starts_at: offer.startsAt,
        expires_at: offer.expiresAt,
        cta_label: offer.ctaLabel,
        cta_url: offer.ctaUrl,
        status: offer.status,
        created_by: offer.createdBy,
        created_by_name: offer.createdByName,
        created_at: offer.createdAt,
        updated_at: offer.updatedAt,
      });
    } catch {
      // Fallback to memory store if migration 021 not yet applied
    }
  }

  return offer;
}

export async function updateSpecialOffer(
  id: string,
  input: Partial<SpecialOfferInput>
): Promise<SpecialOffer | null> {
  const store = getOffersStore();
  let existing = store.offers.get(id) || null;
  if (!existing) {
    const all = await listAllSpecialOffers();
    existing = all.find((o) => o.id === id) || null;
  }
  if (!existing) return null;

  const updated: SpecialOffer = {
    ...existing,
    ...(input.title !== undefined ? { title: input.title.trim() } : {}),
    ...(input.description !== undefined ? { description: input.description.trim() } : {}),
    ...(input.discountType !== undefined ? { discountType: input.discountType } : {}),
    ...(input.discountLabel !== undefined ? { discountLabel: input.discountLabel.trim() } : {}),
    ...(input.promoCode !== undefined
      ? { promoCode: input.promoCode ? input.promoCode.trim().toUpperCase() : null }
      : {}),
    ...(input.targetAudience !== undefined ? { targetAudience: input.targetAudience } : {}),
    ...(input.targetRoles !== undefined ? { targetRoles: input.targetRoles } : {}),
    ...(input.targetAreaIds !== undefined ? { targetAreaIds: input.targetAreaIds } : {}),
    ...(input.startsAt !== undefined ? { startsAt: input.startsAt } : {}),
    ...(input.expiresAt !== undefined ? { expiresAt: input.expiresAt } : {}),
    ...(input.ctaLabel !== undefined ? { ctaLabel: input.ctaLabel?.trim() || null } : {}),
    ...(input.ctaUrl !== undefined ? { ctaUrl: input.ctaUrl?.trim() || null } : {}),
    ...(input.status !== undefined ? { status: input.status } : {}),
    updatedAt: new Date().toISOString(),
  };

  store.offers.set(id, updated);

  const db = await getDb();
  if (db) {
    try {
      await db
        .from('special_offers')
        .update({
          title: updated.title,
          description: updated.description,
          discount_type: updated.discountType,
          discount_label: updated.discountLabel,
          promo_code: updated.promoCode,
          target_audience: updated.targetAudience,
          target_roles: updated.targetRoles,
          target_area_ids: updated.targetAreaIds,
          starts_at: updated.startsAt,
          expires_at: updated.expiresAt,
          cta_label: updated.ctaLabel,
          cta_url: updated.ctaUrl,
          status: updated.status,
          updated_at: updated.updatedAt,
        })
        .eq('id', id);
    } catch {
      // ignore if migration 021 not applied
    }
  }

  return updated;
}

export async function deleteSpecialOffer(id: string): Promise<boolean> {
  const store = getOffersStore();
  const existed = store.offers.delete(id);

  const db = await getDb();
  if (db) {
    try {
      await db.from('special_offers').delete().eq('id', id);
      return true;
    } catch {
      // ignore if migration 021 not applied
    }
  }

  return existed;
}
