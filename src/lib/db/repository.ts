import {
  AppNotification,
  AppUser,
  BusinessListing,
  Enquiry,
  LoyaltyPointTransaction,
  PromoCarouselAd,
  PropertyListing,
  RewardAuditLog,
  RewardClaim,
  RewardCouponStatus,
  RewardDefinition,
  RewardSystemConfig,
  ServiceCompletionRecord,
  ServiceItem,
  ServiceProvider,
  SupportTicket,
  UserRole,
  Village,
} from '@/data/types';
import {
  MOCK_BUSINESSES,
  MOCK_CATEGORIES,
  MOCK_ENQUIRIES,
  MOCK_NOTIFICATIONS,
  MOCK_PENDING_APPROVALS,
  MOCK_PROPERTIES,
  MOCK_PROVIDERS,
  MOCK_REWARD_AUDIT_LOGS,
  MOCK_REWARD_CLAIMS,
  MOCK_REWARD_CONFIG,
  MOCK_REWARD_DEFINITIONS,
  MOCK_SERVICE_COMPLETIONS,
  MOCK_SUPPORT_TICKETS,
  MOCK_VILLAGES,
} from '@/data/mockData';
import { isSupabaseConfigured, hasServiceRoleKey } from '../env';
import { matchesOperatingHub, normalizeOperatingHubIds } from '@/lib/locations/hubs';
import { createSupabaseAdminClient, createSupabaseServerClient } from '../supabase/server';
import {
  actorFromUser,
  recordAuditHistory,
  stampCreate,
  stampSoftDelete,
  stampUpdate,
  SYSTEM_ACTOR,
  type AuditActor,
} from './audit';
import {
  generateUniqueLoyaltyCode,
  listRewardCoupons,
  registerRewardCoupon,
  resolveEffectiveCouponStatus,
  REWARD_COUPON_VALIDITY_DAYS,
} from './coupons';

const SEEDED_PROMO_ADS: PromoCarouselAd[] = [
  {
    id: 'ad_1',
    adType: 'offer',
    tagEn: 'Sponsored Spotlight • Bike & Car Care',
    tagTe: 'స్పాన్సర్డ్ ఆఫర్ • వాహన సేవలు',
    titleEn: 'Express Foam Wash + Oil Checkup Combo',
    titleTe: 'ఎక్స్‌ప్రెస్ ఫోమ్ వాష్ + ఆయిల్ చెకప్ ప్యాకేజీ',
    subtitleEn: 'Trusted local garage specialists for Hero, Honda, Royal Enfield & Swift periodic maintenance.',
    subtitleTe: 'హీరో, హోండా, రాయల్ ఎన్‌ఫీల్డ్ & కార్లకు వేగవంతమైన వాహన సర్వీసింగ్.',
    locationEn: 'Chinchinaada Center',
    locationTe: 'చించినాడ సెంటర్',
    rating: '4.9 ★',
    phone: '9849567890',
    gradient: 'from-[#0F172A] via-[#1E3A8A] to-[#0F766E]',
    badgeBg: 'bg-amber-400 text-slate-950',
    borderAccent: 'border-blue-400/30',
  },
];

interface ServerDbStore {
  villages: Village[];
  providers: ServiceProvider[];
  businesses: BusinessListing[];
  properties: PropertyListing[];
  enquiries: Enquiry[];
  serviceCompletions: ServiceCompletionRecord[];
  rewardDefinitions: RewardDefinition[];
  rewardConfig: RewardSystemConfig;
  rewardClaims: RewardClaim[];
  rewardAuditLogs: RewardAuditLog[];
  pointTransactions: LoyaltyPointTransaction[];
  claimLocks: Set<string>;
  notifications: AppNotification[];
  supportTickets: SupportTicket[];
  promoAds: PromoCarouselAd[];
  pendingApprovals: typeof MOCK_PENDING_APPROVALS;
  registeredUsers: Map<string, AppUser & { passwordHash?: string }>;
}

const globalDb = globalThis as unknown as { __a2zServerStore?: ServerDbStore };

function getStore(): ServerDbStore {
  if (!globalDb.__a2zServerStore) {
    globalDb.__a2zServerStore = {
      villages: structuredClone(MOCK_VILLAGES),
      providers: structuredClone(MOCK_PROVIDERS),
      businesses: structuredClone(MOCK_BUSINESSES),
      properties: structuredClone(MOCK_PROPERTIES),
      enquiries: structuredClone(MOCK_ENQUIRIES),
      serviceCompletions: structuredClone(MOCK_SERVICE_COMPLETIONS),
      rewardDefinitions: structuredClone(MOCK_REWARD_DEFINITIONS),
      rewardConfig: structuredClone(MOCK_REWARD_CONFIG),
      rewardClaims: structuredClone(MOCK_REWARD_CLAIMS),
      rewardAuditLogs: structuredClone(MOCK_REWARD_AUDIT_LOGS),
      pointTransactions: [],
      claimLocks: new Set(),
      notifications: structuredClone(MOCK_NOTIFICATIONS),
      supportTickets: structuredClone(MOCK_SUPPORT_TICKETS),
      promoAds: structuredClone(SEEDED_PROMO_ADS),
      pendingApprovals: structuredClone(MOCK_PENDING_APPROVALS),
      registeredUsers: new Map(),
    };
  }
  return globalDb.__a2zServerStore;
}

async function getDbClient() {
  if (!isSupabaseConfigured()) return null;
  if (hasServiceRoleKey()) {
    return createSupabaseAdminClient();
  }
  return createSupabaseServerClient();
}

export function getStorageMode(): 'supabase' | 'local_server_store' {
  return isSupabaseConfigured() ? 'supabase' : 'local_server_store';
}

// ---------------------------------------------------------------------------
// Marketplace Catalog Queries (with pagination, filtering, search, sorting)
// ---------------------------------------------------------------------------

export interface ProvidersQuery {
  villageId?: string;
  category?: string;
  q?: string;
  minRating?: number;
  verifiedOnly?: boolean;
  sort?: 'rating' | 'experience' | 'reviews';
  page?: number;
  limit?: number;
}

const META_PREFIX = '__a2z_meta__:';

function parseProviderMeta(gallery: unknown): Record<string, any> {
  if (!Array.isArray(gallery)) return {};
  const entry = gallery.find((item) => typeof item === 'string' && item.startsWith(META_PREFIX));
  if (!entry || typeof entry !== 'string') return {};
  try {
    return JSON.parse(entry.slice(META_PREFIX.length)) || {};
  } catch {
    return {};
  }
}

function mapDbProviderRow(row: any, services: ServiceItem[] = []): ServiceProvider {
  const meta = parseProviderMeta(row.gallery);
  const cleanGallery = Array.isArray(row.gallery)
    ? row.gallery.filter((item: unknown) => typeof item === 'string' && !item.startsWith(META_PREFIX))
    : [];

  return {
    id: row.id,
    name: row.name,
    teluguName: row.telugu_name,
    villageId: row.village_id,
    operatingVillageIds:
      Array.isArray(row.operating_village_ids) && row.operating_village_ids.length > 0
        ? row.operating_village_ids
        : Array.isArray(meta.operatingVillageIds) && meta.operatingVillageIds.length > 0
        ? meta.operatingVillageIds
        : [row.village_id],
    villageName: row.village_name,
    villageTelugu: row.village_telugu,
    category: row.category,
    categoryTelugu: row.category_telugu,
    phone: row.phone,
    callingCountryCode: row.calling_country_code || meta.callingCountryCode || '+91',
    whatsapp: row.whatsapp,
    whatsappCountryCode: row.whatsapp_country_code || meta.whatsappCountryCode || '+91',
    whatsappSameAsCalling:
      typeof row.whatsapp_same_as_calling === 'boolean'
        ? row.whatsapp_same_as_calling
        : typeof meta.whatsappSameAsCalling === 'boolean'
        ? meta.whatsappSameAsCalling
        : row.whatsapp === row.phone,
    email: row.email || meta.email || undefined,
    subcategory: row.subcategory || meta.subcategory || undefined,
    address: row.address || meta.address || undefined,
    city: row.city || meta.city || row.village_name || undefined,
    state: row.state || meta.state || 'Andhra Pradesh',
    pincode: row.pincode || meta.pincode || undefined,
    serviceAreas:
      Array.isArray(row.service_areas) && row.service_areas.length > 0
        ? row.service_areas
        : Array.isArray(meta.serviceAreas)
        ? meta.serviceAreas
        : [],
    workingDays:
      Array.isArray(row.working_days) && row.working_days.length > 0
        ? row.working_days
        : Array.isArray(meta.workingDays)
        ? meta.workingDays
        : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    businessSchedule:
      Array.isArray(row.business_schedule) && row.business_schedule.length > 0
        ? row.business_schedule
        : Array.isArray(meta.businessSchedule)
        ? meta.businessSchedule
        : undefined,
    certifications: Array.isArray(row.certifications) ? row.certifications : [],
    experienceYears: row.experience_years,
    rating: Number(row.rating),
    reviewCount: row.review_count,
    isVerified: Boolean(row.is_verified),
    avatar: row.avatar,
    about: row.about,
    aboutTelugu: row.about_telugu,
    services,
    featuredServiceIds: Array.isArray(row.featured_service_ids) ? row.featured_service_ids : undefined,
    workingHours: row.working_hours,
    workingHoursTelugu: row.working_hours_telugu,
    status: row.status,
    gallery: cleanGallery,
    reviewsList: [],
  };
}

export async function queryMarketplaceSnapshot() {
  const store = getStore();
  const db = await getDbClient();

  if (db) {
    try {
      const [
        { data: vData },
        { data: pData },
        { data: psData },
        { data: bData },
        { data: propData },
        { data: adData },
        { data: enqCountRows },
      ] = await Promise.all([
        db.from('villages').select('*'),
        db.from('providers').select('*').eq('status', 'active'),
        db.from('provider_services').select('*'),
        db.from('businesses').select('*').eq('status', 'active'),
        db.from('properties').select('*').eq('status', 'active'),
        db.from('promo_ads').select('*').eq('is_active', true).order('created_at', { ascending: false }),
        db.from('enquiries').select('id, target_id, status'),
      ]);

      if (vData && vData.length > 0 && pData) {
        const mappedProviders: ServiceProvider[] = pData.map((row: any) => {
          const services: ServiceItem[] = (psData || [])
            .filter((s: any) => s.provider_id === row.id)
            .map((s: any) => ({
              id: s.id,
              name: s.name,
              teluguName: s.telugu_name,
              description: s.description || undefined,
              teluguDescription: s.telugu_description || undefined,
              price: s.price_display,
              startingPrice: Number(s.starting_price),
              unit: s.unit || undefined,
            }));

          return mapDbProviderRow(row, services);
        });

        const mappedVillages: Village[] = vData.map((v: any) => ({
          id: v.id,
          name: v.name,
          teluguName: v.telugu_name,
          code: v.code,
          mandal: v.mandal,
          district: v.district,
          pincode: v.pincode,
          population: v.population,
          adminName: v.admin_name,
          adminPhone: v.admin_phone,
          status: v.status,
          registeredCount: {
            customers: v.customers_count,
            providers: v.providers_count,
            businesses: v.businesses_count,
            properties: v.properties_count,
            enquiries: v.enquiries_count,
          },
        }));

        const mappedBusinesses: BusinessListing[] = (bData || []).map((b: any) => ({
          id: b.id,
          name: b.name,
          teluguName: b.telugu_name,
          ownerName: b.owner_name,
          villageId: b.village_id,
          operatingVillageIds:
            Array.isArray(b.operating_village_ids) && b.operating_village_ids.length > 0
              ? b.operating_village_ids
              : [b.village_id],
          villageName: b.village_name,
          villageTelugu: b.village_telugu,
          category: b.category,
          categoryTelugu: b.category_telugu,
          phone: b.phone,
          whatsapp: b.whatsapp,
          image: b.image,
          rating: Number(b.rating),
          reviewCount: b.review_count,
          isVerified: Boolean(b.is_verified),
          address: b.address,
          addressTelugu: b.address_telugu,
          openingHours: b.opening_hours,
          highlights: Array.isArray(b.highlights) ? b.highlights : [],
          status: b.status,
        }));

        const memPropById = new Map(store.properties.map((pr) => [pr.id, pr]));
        const mappedProperties: PropertyListing[] = (propData || []).map((pr: any) => ({
          id: pr.id,
          title: pr.title,
          teluguTitle: pr.telugu_title,
          villageId: pr.village_id,
          operatingVillageIds:
            Array.isArray(pr.operating_village_ids) && pr.operating_village_ids.length > 0
              ? pr.operating_village_ids
              : [pr.village_id],
          villageName: pr.village_name,
          villageTelugu: pr.village_telugu,
          propertyType: pr.property_type,
          listingType: pr.listing_type,
          price: pr.price,
          size: pr.size,
          image: pr.image,
          ownerId: pr.owner_id || memPropById.get(pr.id)?.ownerId,
          ownerName: pr.owner_name,
          ownerPhone: pr.owner_phone,
          amenities: Array.isArray(pr.amenities) ? pr.amenities : [],
          status: pr.status,
          description: pr.description,
          isFeatured: Boolean(pr.is_featured),
        }));

        const mappedAds: PromoCarouselAd[] = (adData || []).map((a: any) => ({
          id: a.id,
          adType: a.ad_type,
          tagEn: a.tag_en,
          tagTe: a.tag_te,
          titleEn: a.title_en,
          titleTe: a.title_te,
          subtitleEn: a.subtitle_en,
          subtitleTe: a.subtitle_te,
          locationEn: a.location_en,
          locationTe: a.location_te,
          rating: a.rating,
          phone: a.phone,
          posterImageUrl: a.poster_image_url || undefined,
          gradient: a.gradient,
          badgeBg: a.badge_bg,
          borderAccent: a.border_accent,
        }));

        const dbProvIds = new Set(mappedProviders.map((p) => p.id));
        const dbBizIds = new Set(mappedBusinesses.map((b) => b.id));
        const dbPropIds = new Set(mappedProperties.map((pr) => pr.id));

        const bookingCounts: Record<string, number> = {};
        const seenEnqIds = new Set<string>();
        for (const r of enqCountRows || []) {
          if (!r?.target_id || r.status === 'cancelled') continue;
          seenEnqIds.add(r.id);
          bookingCounts[r.target_id] = (bookingCounts[r.target_id] || 0) + 1;
        }
        for (const e of store.enquiries) {
          if (!e?.targetId || e.status === 'cancelled' || seenEnqIds.has(e.id)) continue;
          bookingCounts[e.targetId] = (bookingCounts[e.targetId] || 0) + 1;
        }

        return {
          storageMode: 'supabase' as const,
          villages: mappedVillages,
          categories: MOCK_CATEGORIES,
          providers: [
            ...store.providers.filter((p) => !dbProvIds.has(p.id)),
            ...(mappedProviders.length > 0 ? mappedProviders : []),
          ],
          businesses: [
            ...store.businesses.filter((b) => !dbBizIds.has(b.id)),
            ...(mappedBusinesses.length > 0 ? mappedBusinesses : []),
          ],
          properties: [
            ...store.properties.filter((pr) => !dbPropIds.has(pr.id)),
            ...(mappedProperties.length > 0 ? mappedProperties : []),
          ],
          promoAds: mappedAds.length > 0 ? mappedAds : store.promoAds,
          bookingCounts,
        };
      }
    } catch {
      // Fall back to in-memory store without exposing internal DB error details
    }
  }

  const memBookingCounts: Record<string, number> = {};
  for (const e of store.enquiries) {
    if (!e?.targetId || e.status === 'cancelled') continue;
    memBookingCounts[e.targetId] = (memBookingCounts[e.targetId] || 0) + 1;
  }

  return {
    storageMode: getStorageMode(),
    villages: store.villages,
    categories: MOCK_CATEGORIES,
    providers: store.providers,
    businesses: store.businesses,
    properties: store.properties,
    promoAds: store.promoAds,
    bookingCounts: memBookingCounts,
  };
}

export async function queryProviders(params: ProvidersQuery) {
  const snapshot = await queryMarketplaceSnapshot();
  let list = [...snapshot.providers];

  if (params.villageId && params.villageId !== 'all' && params.villageId !== 'custom') {
    const targetVillageName = snapshot.villages
      .find((v) => v.id === params.villageId)
      ?.name.toLowerCase();
    const coversHub = (p: ServiceProvider) =>
      matchesOperatingHub(p, params.villageId!) ||
      (targetVillageName &&
        Array.isArray(p.serviceAreas) &&
        p.serviceAreas.some((a) => a.trim().toLowerCase() === targetVillageName));
    list.sort((a, b) => (coversHub(a) ? 0 : 1) - (coversHub(b) ? 0 : 1));
  }

  if (params.category && params.category !== 'all') {
    const catLower = params.category.toLowerCase();
    list = list.filter(
      (p) =>
        p.category.toLowerCase().includes(catLower) ||
        p.services.some((s) => s.name.toLowerCase().includes(catLower))
    );
  }

  if (params.verifiedOnly) {
    list = list.filter((p) => p.isVerified);
  }

  if (params.minRating && params.minRating > 0) {
    list = list.filter((p) => p.rating >= params.minRating!);
  }

  if (params.q && params.q.trim()) {
    const q = params.q.toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.subcategory && p.subcategory.toLowerCase().includes(q)) ||
        p.about.toLowerCase().includes(q) ||
        p.villageName.toLowerCase().includes(q) ||
        (p.city && p.city.toLowerCase().includes(q)) ||
        (Array.isArray(p.serviceAreas) && p.serviceAreas.some((a) => a.toLowerCase().includes(q))) ||
        p.services.some((s) => s.name.toLowerCase().includes(q))
    );
  }

  if (params.sort === 'experience') {
    list.sort((a, b) => b.experienceYears - a.experienceYears);
  } else if (params.sort === 'reviews') {
    list.sort((a, b) => b.reviewCount - a.reviewCount);
  } else {
    list.sort((a, b) => b.rating - a.rating);
  }

  const page = Math.max(1, params.page || 1);
  const limit = Math.min(50, Math.max(1, params.limit || 20));
  const total = list.length;
  const items = list.slice((page - 1) * limit, page * limit);

  return { items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

// ---------------------------------------------------------------------------
// Provider Services CRUD (starting prices + Top 3 featured toggles)
// ---------------------------------------------------------------------------

export async function addProviderServiceRecord(
  providerId: string,
  payload: {
    name: string;
    teluguName?: string;
    description?: string;
    teluguDescription?: string;
    startingPrice: number;
    unit?: string;
    isFeatured?: boolean;
  },
  actor?: AuditActor
): Promise<ServiceItem | null> {
  const store = getStore();
  const auditActor = actor || { id: providerId, role: 'provider', name: providerId };
  const audit = stampCreate(auditActor);
  const formattedPrice = `₹${payload.startingPrice.toLocaleString('en-IN')}`;
  const newItem: ServiceItem = {
    id: `srv_${Date.now()}`,
    name: payload.name,
    teluguName: payload.teluguName || payload.name,
    description: payload.description,
    teluguDescription: payload.teluguDescription,
    startingPrice: payload.startingPrice,
    price: formattedPrice,
    unit: payload.unit,
  };

  store.providers = store.providers.map((p) =>
    p.id === providerId
      ? {
          ...p,
          services: [newItem, ...p.services],
          featuredServiceIds: payload.isFeatured
            ? [newItem.id, ...(p.featuredServiceIds || []).slice(0, 2)]
            : p.featuredServiceIds,
        }
      : p
  );

  const db = await getDbClient();
  if (db) {
    await db.from('provider_services').insert({
      id: newItem.id,
      provider_id: providerId,
      name: newItem.name,
      telugu_name: newItem.teluguName,
      description: newItem.description || null,
      starting_price: payload.startingPrice,
      price_display: formattedPrice,
      unit: newItem.unit || null,
      is_featured: Boolean(payload.isFeatured),
      created_at: audit.createdAt,
      updated_at: audit.updatedAt,
    });
  }

  await recordAuditHistory({
    entityType: 'provider_service',
    entityId: newItem.id,
    action: 'create',
    actor: auditActor,
    changes: {
      name: { before: null, after: newItem.name },
      startingPrice: { before: null, after: payload.startingPrice },
    },
    createdAt: audit.createdAt,
  });

  return newItem;
}

export async function updateProviderProfileRecord(
  providerId: string,
  updates: Partial<ServiceProvider>,
  actor?: AuditActor
): Promise<{ provider?: ServiceProvider; error?: string }> {
  const store = getStore();
  let idx = store.providers.findIndex((p) => p.id === providerId);
  const db = await getDbClient();

  if (idx === -1 && db) {
    try {
      const [{ data: dbRow }, { data: psData }] = await Promise.all([
        db.from('providers').select('*').eq('id', providerId).maybeSingle(),
        db.from('provider_services').select('*').eq('provider_id', providerId),
      ]);
      if (dbRow) {
        const services: ServiceItem[] = (psData || []).map((s: any) => ({
          id: s.id,
          name: s.name,
          teluguName: s.telugu_name,
          description: s.description || undefined,
          teluguDescription: s.telugu_description || undefined,
          price: s.price_display,
          startingPrice: Number(s.starting_price),
          unit: s.unit || undefined,
        }));
        store.providers.push(mapDbProviderRow(dbRow, services));
        idx = store.providers.length - 1;
      }
    } catch {
      // Ignore lookup failure and fall through to store check
    }
  }

  if (idx === -1) {
    await queryMarketplaceSnapshot();
    idx = store.providers.findIndex((p) => p.id === providerId);
  }
  if (idx === -1) {
    // Auto-provision a provider catalog record if the authenticated user or DB profile is a provider
    let profileRow: any = null;
    if (db) {
      try {
        const { data } = await db
          .from('profiles')
          .select('id, full_name, phone, role, village_id')
          .eq('id', providerId)
          .maybeSingle();
        profileRow = data;
      } catch {
        // Ignore lookup error
      }
    }
    const isProviderActor = actor?.role === 'provider' || profileRow?.role === 'provider';
    if (isProviderActor) {
      const vId = profileRow?.village_id || 'v_kaza';
      const vObj = store.villages.find((v) => v.id === vId) || store.villages[0];
      await registerOnboardedListingInCatalog({
        id: providerId,
        role: 'provider',
        fullName: profileRow?.full_name || actor?.name || 'Service Provider',
        phone: profileRow?.phone || '',
        villageId: vId,
        villageName: vObj?.name || 'Kaza',
        category: updates.category || 'Electricians',
      });
      idx = store.providers.findIndex((p) => p.id === providerId);
    }
  }
  if (idx === -1) {
    return { error: 'Provider profile not found' };
  }
  const existing = store.providers[idx];
  const auditActor = actor || SYSTEM_ACTOR;
  const audit = stampUpdate(existing as any, auditActor);

  const normalizedHubIds = Array.isArray(updates.operatingVillageIds) && updates.operatingVillageIds.length > 0
    ? normalizeOperatingHubIds(updates.operatingVillageIds, updates.villageId || existing.villageId, store.villages)
    : undefined;
  const effectivePrimaryVillageId = normalizedHubIds ? normalizedHubIds[0] : updates.villageId;
  const villageOverride = effectivePrimaryVillageId
    ? store.villages.find((v) => v.id === effectivePrimaryVillageId)
    : undefined;

  const updated: ServiceProvider = {
    ...existing,
    ...(updates.name ? { name: updates.name, teluguName: updates.name } : {}),
    ...(updates.avatar !== undefined ? { avatar: updates.avatar } : {}),
    ...(normalizedHubIds ? { operatingVillageIds: normalizedHubIds } : {}),
    ...(villageOverride
      ? {
          villageId: villageOverride.id,
          villageName: villageOverride.name,
          villageTelugu: villageOverride.teluguName,
        }
      : effectivePrimaryVillageId
      ? {
          villageId: effectivePrimaryVillageId,
          ...(updates.villageName ? { villageName: updates.villageName } : {}),
          ...(updates.villageTelugu ? { villageTelugu: updates.villageTelugu } : {}),
        }
      : {}),
    ...(updates.category ? { category: updates.category, categoryTelugu: updates.category } : {}),
    ...(updates.subcategory !== undefined ? { subcategory: updates.subcategory } : {}),
    ...(updates.callingCountryCode ? { callingCountryCode: updates.callingCountryCode } : {}),
    ...(updates.phone ? { phone: updates.phone } : {}),
    ...(updates.whatsappCountryCode ? { whatsappCountryCode: updates.whatsappCountryCode } : {}),
    ...(updates.whatsapp ? { whatsapp: updates.whatsapp } : {}),
    ...(typeof updates.whatsappSameAsCalling === 'boolean'
      ? { whatsappSameAsCalling: updates.whatsappSameAsCalling }
      : {}),
    ...(updates.email !== undefined ? { email: updates.email } : {}),
    ...(updates.address !== undefined ? { address: updates.address } : {}),
    ...(updates.city !== undefined ? { city: updates.city } : {}),
    ...(updates.state !== undefined ? { state: updates.state } : {}),
    ...(updates.pincode !== undefined ? { pincode: updates.pincode } : {}),
    ...(Array.isArray(updates.serviceAreas) ? { serviceAreas: updates.serviceAreas } : {}),
    ...(Array.isArray(updates.workingDays) ? { workingDays: updates.workingDays } : {}),
    ...(Array.isArray(updates.businessSchedule) ? { businessSchedule: updates.businessSchedule } : {}),
    ...(updates.workingHours ? { workingHours: updates.workingHours, workingHoursTelugu: updates.workingHours } : {}),
    ...(typeof updates.experienceYears === 'number' ? { experienceYears: updates.experienceYears } : {}),
    ...(updates.about ? { about: updates.about, aboutTelugu: updates.about } : {}),
    ...(Array.isArray(updates.gallery) ? { gallery: updates.gallery } : {}),
    ...(Array.isArray(updates.certifications) ? { certifications: updates.certifications } : {}),
  };
  store.providers[idx] = updated;

  if (db) {
    try {
      const packedMeta = `${META_PREFIX}${JSON.stringify({
        subcategory: updated.subcategory || '',
        callingCountryCode: updated.callingCountryCode || '+91',
        whatsappCountryCode: updated.whatsappCountryCode || '+91',
        whatsappSameAsCalling: updated.whatsappSameAsCalling ?? true,
        email: updated.email || '',
        address: updated.address || '',
        city: updated.city || '',
        state: updated.state || 'Andhra Pradesh',
        pincode: updated.pincode || '',
        serviceAreas: updated.serviceAreas || [],
        workingDays: updated.workingDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        businessSchedule: updated.businessSchedule || [],
        operatingVillageIds: updated.operatingVillageIds || [updated.villageId],
      })}`;
      const cleanExistingGallery = (updated.gallery || []).filter(
        (g) => typeof g === 'string' && !g.startsWith(META_PREFIX)
      );

      // 1. Always persist guaranteed core columns first (including packed extended meta fallback in gallery)
      await db
        .from('providers')
        .update({
          name: updated.name,
          telugu_name: updated.teluguName,
          avatar: updated.avatar,
          village_id: updated.villageId,
          village_name: updated.villageName,
          village_telugu: updated.villageTelugu,
          category: updated.category,
          category_telugu: updated.categoryTelugu,
          phone: updated.phone,
          whatsapp: updated.whatsapp,
          experience_years: updated.experienceYears,
          about: updated.about,
          about_telugu: updated.aboutTelugu,
          working_hours: updated.workingHours,
          working_hours_telugu: updated.workingHoursTelugu,
          gallery: [...cleanExistingGallery, packedMeta],
          updated_at: audit.updatedAt,
        })
        .eq('id', providerId);

      // 2. Best-effort persist extended 011 profile columns if migration 011 is applied
      await db
        .from('providers')
        .update({
          subcategory: updated.subcategory || null,
          calling_country_code: updated.callingCountryCode || '+91',
          whatsapp_country_code: updated.whatsappCountryCode || '+91',
          whatsapp_same_as_calling: updated.whatsappSameAsCalling ?? true,
          email: updated.email || null,
          address: updated.address || null,
          city: updated.city || null,
          state: updated.state || null,
          pincode: updated.pincode || null,
          service_areas: updated.serviceAreas || [],
          working_days: updated.workingDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
          certifications: updated.certifications || [],
        })
        .eq('id', providerId);

      // 3. Best-effort persist 012 structured schedule column independently so missing 012/013 columns never block 011
      if (updated.businessSchedule && updated.businessSchedule.length > 0) {
        await db
          .from('providers')
          .update({ business_schedule: updated.businessSchedule })
          .eq('id', providerId);
      }

      // 4. Best-effort persist 013 operating hubs column independently
      if (updated.operatingVillageIds && updated.operatingVillageIds.length > 0) {
        await db
          .from('providers')
          .update({ operating_village_ids: updated.operatingVillageIds })
          .eq('id', providerId);
      }
    } catch {
      // keep memory store synchronized
    }
  }

  await recordAuditHistory({
    entityType: 'provider',
    entityId: providerId,
    action: 'update',
    actor: auditActor,
    changes: {
      experienceYears: { before: existing.experienceYears, after: updated.experienceYears },
      workingHours: { before: existing.workingHours, after: updated.workingHours },
      whatsapp: { before: existing.whatsapp, after: updated.whatsapp },
    },
    createdAt: audit.updatedAt || undefined,
  });

  return { provider: updated };
}

export async function updateBusinessHubsRecord(
  ownerId: string,
  ownerPhone: string,
  operatingVillageIds: string[]
) {
  const store = getStore();
  const normalized = normalizeOperatingHubIds(operatingVillageIds, undefined, store.villages);
  if (normalized.length === 0) return;
  const primary = store.villages.find((v) => v.id === normalized[0]) || store.villages[0];

  const matchedIds: string[] = [];
  store.businesses = store.businesses.map((b) => {
    if (b.id === ownerId || (ownerPhone && b.phone === ownerPhone)) {
      matchedIds.push(b.id);
      return {
        ...b,
        villageId: primary.id,
        villageName: primary.name,
        villageTelugu: primary.teluguName,
        operatingVillageIds: normalized,
      };
    }
    return b;
  });

  const db = await getDbClient();
  if (db) {
    try {
      const targetIds = matchedIds.length > 0 ? matchedIds : [ownerId];
      for (const bid of targetIds) {
        await db
          .from('businesses')
          .update({
            village_id: primary.id,
            village_name: primary.name,
            village_telugu: primary.teluguName,
          })
          .eq('id', bid);
        await db
          .from('businesses')
          .update({ operating_village_ids: normalized })
          .eq('id', bid);
      }
    } catch {
      // Keep memory store synchronized
    }
  }
}

export async function updatePropertyOwnerHubsRecord(
  ownerId: string,
  ownerPhone: string,
  operatingVillageIds: string[]
) {
  const store = getStore();
  const normalized = normalizeOperatingHubIds(operatingVillageIds, undefined, store.villages);
  if (normalized.length === 0) return;
  const primary = store.villages.find((v) => v.id === normalized[0]) || store.villages[0];

  const matchedIds: string[] = [];
  store.properties = store.properties.map((pr) => {
    if (pr.ownerId === ownerId || (ownerPhone && pr.ownerPhone === ownerPhone)) {
      matchedIds.push(pr.id);
      return {
        ...pr,
        villageId: primary.id,
        villageName: primary.name,
        villageTelugu: primary.teluguName,
        operatingVillageIds: normalized,
      };
    }
    return pr;
  });

  const db = await getDbClient();
  if (db) {
    try {
      for (const pid of matchedIds) {
        await db
          .from('properties')
          .update({
            village_id: primary.id,
            village_name: primary.name,
            village_telugu: primary.teluguName,
          })
          .eq('id', pid);
        await db
          .from('properties')
          .update({ operating_village_ids: normalized })
          .eq('id', pid);
      }
    } catch {
      // Keep memory store synchronized
    }
  }
}

export async function updateProviderServiceRecord(
  providerId: string,
  serviceId: string,
  updates: {
    name?: string;
    teluguName?: string;
    description?: string;
    startingPrice?: number;
    unit?: string;
    toggleFeatured?: boolean;
  },
  actor?: AuditActor
): Promise<{ provider?: ServiceProvider; error?: string }> {
  const store = getStore();
  const target = store.providers.find((p) => p.id === providerId);
  if (!target) {
    return { error: 'Provider profile not found' };
  }

  let updatedFeatured = target.featuredServiceIds
    ? [...target.featuredServiceIds]
    : target.services.slice(0, 3).map((s) => s.id);

  if (updates.toggleFeatured) {
    const exists = updatedFeatured.includes(serviceId);
    if (!exists && updatedFeatured.length >= 3) {
      return { error: 'Maximum 3 featured services can be pinned to your customer card.' };
    }
    updatedFeatured = exists
      ? updatedFeatured.filter((id) => id !== serviceId)
      : [...updatedFeatured, serviceId];
  }

  const nextServices = target.services.map((s) => {
    if (s.id !== serviceId) return s;
    const priceNum = updates.startingPrice ?? s.startingPrice;
    return {
      ...s,
      name: updates.name ?? s.name,
      teluguName: updates.teluguName ?? s.teluguName,
      description: updates.description !== undefined ? updates.description : s.description,
      unit: updates.unit !== undefined ? updates.unit : s.unit,
      startingPrice: priceNum,
      price: typeof priceNum === 'number' ? `₹${priceNum.toLocaleString('en-IN')}` : s.price,
    };
  });

  const updatedProvider: ServiceProvider = {
    ...target,
    services: nextServices,
    featuredServiceIds: updatedFeatured,
  };

  store.providers = store.providers.map((p) => (p.id === providerId ? updatedProvider : p));

  const auditActor = actor || { id: providerId, role: 'provider', name: providerId };
  const audit = stampUpdate(undefined, auditActor);

  const db = await getDbClient();
  if (db) {
    const changedService = nextServices.find((s) => s.id === serviceId);
    if (changedService) {
      await db
        .from('provider_services')
        .update({
          name: changedService.name,
          telugu_name: changedService.teluguName,
          description: changedService.description || null,
          starting_price: changedService.startingPrice || 0,
          price_display: changedService.price,
          unit: changedService.unit || null,
          is_featured: updatedFeatured.includes(serviceId),
          updated_at: audit.updatedAt,
        })
        .eq('id', serviceId)
        .eq('provider_id', providerId);
    }
    if (updates.toggleFeatured) {
      await db
        .from('providers')
        .update({ featured_service_ids: updatedFeatured, updated_by: audit.updatedBy, updated_at: audit.updatedAt })
        .eq('id', providerId);
    }
  }

  await recordAuditHistory({
    entityType: 'provider_service',
    entityId: serviceId,
    action: 'update',
    actor: auditActor,
    changes: {
      ...(updates.name ? { name: { before: null, after: updates.name } } : {}),
      ...(updates.startingPrice !== undefined
        ? { startingPrice: { before: null, after: updates.startingPrice } }
        : {}),
      ...(updates.toggleFeatured ? { featured: { before: null, after: updatedFeatured.includes(serviceId) } } : {}),
    },
    createdAt: audit.updatedAt || undefined,
  });

  return { provider: updatedProvider };
}

export async function removeProviderServiceRecord(
  providerId: string,
  serviceId: string,
  actor?: AuditActor
) {
  const store = getStore();
  const auditActor = actor || { id: providerId, role: 'provider', name: providerId };
  const audit = stampSoftDelete(undefined, auditActor);

  store.providers = store.providers.map((p) =>
    p.id === providerId
      ? {
          ...p,
          services: p.services.filter((s) => s.id !== serviceId),
          featuredServiceIds: p.featuredServiceIds?.filter((id) => id !== serviceId),
        }
      : p
  );

  const db = await getDbClient();
  if (db) {
    await db
      .from('provider_services')
      .delete()
      .eq('id', serviceId)
      .eq('provider_id', providerId);
  }

  await recordAuditHistory({
    entityType: 'provider_service',
    entityId: serviceId,
    action: 'soft_delete',
    actor: auditActor,
    changes: {
      deletedBy: { before: null, after: audit.deletedBy },
      deletedAt: { before: null, after: audit.deletedAt },
    },
    createdAt: audit.deletedAt || undefined,
  });
}

// ---------------------------------------------------------------------------
// Enquiries / Booking Lifecycle + Loyalty Progress Calculation + Notifications
// ---------------------------------------------------------------------------

function formatDbTimestamp(raw: unknown): string {
  if (typeof raw !== 'string' || !raw.trim()) return 'Recently';
  const parsed = Date.parse(raw);
  if (Number.isNaN(parsed)) return raw;
  return new Date(parsed).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

function inferInteractionType(row: any): 'booking' | 'call' | 'whatsapp' {
  if (row.interaction_type === 'call' || row.interaction_type === 'whatsapp' || row.interaction_type === 'booking') {
    return row.interaction_type;
  }
  const msg = String(row.message || '').toLowerCase();
  const svc = String(row.service_requested || '').toLowerCase();
  if (msg.includes('initiated phone call') || msg.includes('call now') || msg.includes('[call]') || svc.includes('call enquiry')) {
    return 'call';
  }
  if (msg.includes('initiated whatsapp') || msg.includes('whatsapp') || msg.includes('[whatsapp]') || svc.includes('whatsapp')) {
    return 'whatsapp';
  }
  return 'booking';
}

function mapDbEnquiryRow(row: any): Enquiry {
  return {
    id: row.id,
    customerId: row.customer_id,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    targetType: row.target_type,
    targetId: row.target_id,
    targetName: row.target_name,
    listingId: row.listing_id || undefined,
    interactionType: inferInteractionType(row),
    villageId: row.village_id,
    villageName: row.village_name,
    serviceRequested: row.service_requested,
    bookingDate: row.booking_date || undefined,
    preferredTime: row.preferred_time || undefined,
    location: row.location || undefined,
    message: row.message || '',
    urgent: Boolean(row.urgent),
    status: row.status || 'new',
    createdAt: formatDbTimestamp(row.created_at),
    vehicleId: row.vehicle_id || undefined,
    vehicleDetails: row.vehicle_details || undefined,
    workDescription: row.work_description || undefined,
    amountCharged: row.amount_charged !== null && row.amount_charged !== undefined ? Number(row.amount_charged) : undefined,
    amount:
      row.amount_display ||
      (row.amount_charged !== null && row.amount_charged !== undefined
        ? `₹${Number(row.amount_charged).toLocaleString('en-IN')}`
        : undefined),
    completionNotes: row.completion_notes || undefined,
    completedAt: row.completed_at || undefined,
  };
}

export async function listScopedEnquiries(
  user: AppUser,
  filterStatus?: string,
  villageIdFilter?: string
): Promise<Enquiry[]> {
  const store = getStore();
  const db = await getDbClient();

  if (db) {
    try {
      let { data: rows, error } = await db
        .from('enquiries')
        .select('*')
        .is('deleted_at', null)
        .order('created_at', { ascending: false });
      if (error) {
        const retry = await db
          .from('enquiries')
          .select('*')
          .order('created_at', { ascending: false });
        rows = retry.data;
      }
      if (Array.isArray(rows)) {
        const dbMapped = rows.filter((r: any) => !r.deleted_at).map(mapDbEnquiryRow);
        const dbIds = new Set(dbMapped.map((e) => e.id));
        store.enquiries = [
          ...dbMapped,
          ...store.enquiries.filter((e) => !dbIds.has(e.id)),
        ];
      }
    } catch {
      // Fallback to in-memory store
    }
  }

  let list = [...store.enquiries];

  if (user.role === 'customer') {
    list = list.filter((e) => e.customerId === user.id);
  } else if (user.role === 'provider') {
    list = list.filter((e) => e.targetType === 'provider' && e.targetId === user.id);
  } else if (user.role === 'business') {
    list = list.filter((e) => e.targetType === 'business' && e.targetId === user.id);
  } else if (user.role === 'property_owner') {
    const ownedPropertyIds = new Set(
      store.properties.filter((pr) => pr.ownerId === user.id).map((pr) => pr.id)
    );
    list = list.filter(
      (e) =>
        e.targetType === 'property' &&
        (e.targetId === user.id ||
          ownedPropertyIds.has(e.targetId) ||
          (e.listingId ? ownedPropertyIds.has(e.listingId) : false))
    );
  } else if (user.role === 'village_admin') {
    const scope = user.villageId || 'v_kaza';
    list = list.filter((e) => e.villageId === scope);
  } else if (user.role === 'super_admin' && villageIdFilter && villageIdFilter !== 'all') {
    list = list.filter((e) => e.villageId === villageIdFilter);
  }

  if (filterStatus && filterStatus !== 'all') {
    list = list.filter((e) => e.status === filterStatus);
  }
  return list;
}

export async function createEnquiryRecord(
  user: AppUser,
  data: Omit<Enquiry, 'id' | 'createdAt' | 'status' | 'customerId'>
): Promise<Enquiry> {
  const store = getStore();
  // Prevent duplicate lead/booking creation from rapid repeated clicks within 15 seconds
  const interaction = data.interactionType || 'booking';
  if (interaction === 'call' || interaction === 'whatsapp') {
    const recentDup = store.enquiries.find(
      (e) =>
        e.customerId === user.id &&
        e.targetId === data.targetId &&
        e.interactionType === interaction &&
        e.status === 'new' &&
        e.createdAt === 'Just now'
    );
    if (recentDup) {
      return recentDup;
    }
  }

  const newId = `BK-${Math.floor(200 + Math.random() * 8000)}`;
  const newEnquiry: Enquiry = {
    ...data,
    id: newId,
    customerId: user.id,
    interactionType: interaction,
    status: 'new',
    createdAt: 'Just now',
  };

  store.enquiries = [newEnquiry, ...store.enquiries];

  const targetRole: UserRole =
    data.targetType === 'business'
      ? 'business'
      : data.targetType === 'property'
      ? 'property_owner'
      : 'provider';
  const contactTag =
    interaction === 'call' ? 'Call Lead' : interaction === 'whatsapp' ? 'WhatsApp Lead' : 'Service Enquiry';
  store.notifications = [
    {
      id: `notif_prov_${Date.now()}`,
      userId: data.targetId || 'p_1',
      userRole: targetRole,
      title: `📩 New ${contactTag} (#${newId})`,
      message: `${data.customerName} (${data.customerPhone}) initiated a ${contactTag.toLowerCase()} for "${data.serviceRequested}" in ${data.villageName}.`,
      type: 'booking',
      timestamp: 'Just now',
      read: false,
      actionUrl:
        targetRole === 'business'
          ? '/dashboard/business?tab=orders'
          : targetRole === 'property_owner'
          ? '/dashboard/property-owner'
          : '/dashboard/provider?tab=requests',
    },
    {
      id: `notif_cust_${Date.now() + 1}`,
      userId: user.id,
      userRole: 'customer',
      title: `📅 Booking Submitted (#${newId})`,
      message: `Your request for "${data.serviceRequested}" has been sent to ${data.targetName}.`,
      type: 'booking',
      timestamp: 'Just now',
      read: false,
      actionUrl: '/dashboard/customer',
    },
    ...store.notifications,
  ];

  const auditActor = actorFromUser(user);
  const audit = stampCreate(auditActor);

  const db = await getDbClient();
  if (db) {
    const corePayload = {
      id: newEnquiry.id,
      customer_id: newEnquiry.customerId,
      customer_name: newEnquiry.customerName,
      customer_phone: newEnquiry.customerPhone,
      target_type: newEnquiry.targetType,
      target_id: newEnquiry.targetId,
      target_name: newEnquiry.targetName,
      village_id: newEnquiry.villageId,
      village_name: newEnquiry.villageName,
      service_requested: newEnquiry.serviceRequested,
      booking_date: newEnquiry.bookingDate || null,
      preferred_time: newEnquiry.preferredTime || null,
      location: newEnquiry.location || null,
      message: newEnquiry.message,
      urgent: newEnquiry.urgent,
      status: newEnquiry.status,
      vehicle_id: newEnquiry.vehicleId || null,
      vehicle_details: newEnquiry.vehicleDetails || null,
      created_at: audit.createdAt,
      updated_at: audit.updatedAt,
    };
    const { error: insertErr } = await db.from('enquiries').insert({
      ...corePayload,
      interaction_type: newEnquiry.interactionType || 'booking',
      listing_id: newEnquiry.listingId || null,
      created_by: audit.createdBy,
      updated_by: audit.updatedBy,
    });
    if (insertErr) {
      await db.from('enquiries').insert(corePayload);
    }
  }

  await recordAuditHistory({
    entityType: 'enquiry',
    entityId: newEnquiry.id,
    action: 'create',
    actor: auditActor,
    changes: {
      targetId: { before: null, after: newEnquiry.targetId },
      serviceRequested: { before: null, after: newEnquiry.serviceRequested },
      status: { before: null, after: newEnquiry.status },
    },
    createdAt: audit.createdAt,
  });

  return newEnquiry;
}

export async function transitionEnquiryStatus(params: {
  id: string;
  actor: AppUser;
  nextStatus: Enquiry['status'];
  workDescription?: string;
  amountCharged?: number;
  completionNotes?: string;
  providerConfirmation?: boolean;
}): Promise<{ enquiry?: Enquiry; error?: string; statusCode?: number }> {
  const store = getStore();
  let idx = store.enquiries.findIndex((e) => e.id === params.id);
  if (idx === -1) {
    const db = await getDbClient();
    if (db) {
      try {
        const { data: row } = await db
          .from('enquiries')
          .select('*')
          .eq('id', params.id)
          .maybeSingle();
        if (row) {
          store.enquiries = [mapDbEnquiryRow(row), ...store.enquiries];
          idx = 0;
        }
      } catch {
        // Fall through
      }
    }
  }
  if (idx === -1) {
    return { error: 'Booking / enquiry record not found', statusCode: 404 };
  }

  const existing = store.enquiries[idx];

  // Authorization check: Providers/businesses only modify their own bookings, customers may only cancel their own active bookings
  if (params.actor.role === 'customer') {
    if (existing.customerId !== params.actor.id) {
      return { error: 'You cannot modify another customer booking', statusCode: 403 };
    }
    if (params.nextStatus !== 'cancelled') {
      return { error: 'Customers can only cancel an active enquiry', statusCode: 403 };
    }
  } else if (params.actor.role === 'provider') {
    if (existing.targetType !== 'provider' || existing.targetId !== params.actor.id) {
      return { error: 'Providers can only manage their own service enquiries', statusCode: 403 };
    }
  } else if (params.actor.role === 'business') {
    if (existing.targetType !== 'business' || existing.targetId !== params.actor.id) {
      return { error: 'Businesses can only manage their own enquiries', statusCode: 403 };
    }
  } else if (params.actor.role === 'property_owner') {
    const ownsListing = store.properties.some(
      (pr) =>
        (pr.id === existing.targetId || (existing.listingId && pr.id === existing.listingId)) &&
        pr.ownerId === params.actor.id
    );
    if (existing.targetType !== 'property' || (existing.targetId !== params.actor.id && !ownsListing)) {
      return { error: 'Property owners can only manage leads for their own properties', statusCode: 403 };
    }
  }

  if (params.nextStatus === 'completed') {
    if (!params.amountCharged || params.amountCharged <= 0 || !params.providerConfirmation) {
      return {
        error: 'Job completion requires actual amount charged (> 0) and explicit provider confirmation.',
        statusCode: 400,
      };
    }
  }

  const completedAtStr =
    params.nextStatus === 'completed'
      ? `${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} at ${new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`
      : existing.completedAt;

  const updated: Enquiry = {
    ...existing,
    status: params.nextStatus,
    ...(params.nextStatus === 'completed'
      ? {
          workDescription: params.workDescription || existing.workDescription,
          amountCharged: params.amountCharged,
          amount: `₹${params.amountCharged!.toLocaleString('en-IN')}`,
          completionConfirmedByProvider: true,
          completionNotes: params.completionNotes || params.workDescription || '',
          completedAt: completedAtStr,
          eligibleForReward: true,
        }
      : {}),
  };

  store.enquiries[idx] = updated;

  // Idempotent server completion record (never duplicates existing booking_id)
  if (params.nextStatus === 'completed' && !store.serviceCompletions.some((c) => c.bookingId === updated.id)) {
    const newCompletion: ServiceCompletionRecord = {
      id: `CMP-${Date.now()}`,
      bookingId: updated.id,
      customerId: updated.customerId,
      customerName: updated.customerName,
      customerPhone: updated.customerPhone,
      providerId: updated.targetId,
      providerName: updated.targetName,
      serviceId: 'srv_verified',
      serviceName: updated.serviceRequested,
      vehicleDetails: updated.vehicleDetails || 'Standard Service',
      actualAmount: params.amountCharged!,
      completionNotes: params.completionNotes || params.workDescription || '',
      providerConfirmation: true,
      completedAt: completedAtStr!,
      month: new Date().getMonth() + 1 === 12 ? 11 : new Date().getMonth() + 1,
      year: new Date().getFullYear(),
      status: 'verified',
    };
    store.serviceCompletions = [newCompletion, ...store.serviceCompletions];
  }

  // Dispatch synchronized Customer Notification
  const titleMap: Record<string, string> = {
    accepted: '✅ Booking Request Accepted!',
    in_progress: '🔧 Service Started (In Progress)',
    completed: '🏁 Service Completed & Billed',
    rejected: '❌ Booking Declined',
    cancelled: '⚠️ Booking Cancelled',
    new: '🕒 Booking Moved to Pending',
  };

  store.notifications = [
    {
      id: `notif_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      userId: updated.customerId,
      userRole: 'customer',
      title: titleMap[params.nextStatus] || 'Booking Status Updated',
      message: `${updated.targetName} updated booking #${updated.id} (${updated.serviceRequested}) to ${params.nextStatus.replace('_', ' ').toUpperCase()}.`,
      type: 'booking',
      timestamp: 'Just now',
      read: false,
      actionUrl: '/dashboard/customer',
    },
    ...store.notifications,
  ];

  const auditActor = actorFromUser(params.actor);
  const audit = stampUpdate(undefined, auditActor);

  const db = await getDbClient();
  if (db) {
    const coreUpdate = {
      status: updated.status,
      work_description: updated.workDescription || null,
      amount_charged: typeof updated.amountCharged === 'number' ? updated.amountCharged : null,
      amount_display: updated.amount || null,
      completion_confirmed_by_provider: Boolean(updated.completionConfirmedByProvider),
      eligible_for_reward: Boolean(updated.eligibleForReward),
      completed_at: updated.status === 'completed' ? new Date().toISOString() : null,
      updated_at: audit.updatedAt,
    };
    const { error: updateErr } = await db
      .from('enquiries')
      .update({
        ...coreUpdate,
        updated_by: audit.updatedBy,
      })
      .eq('id', updated.id);
    if (updateErr) {
      await db.from('enquiries').update(coreUpdate).eq('id', updated.id);
    }
  }

  await recordAuditHistory({
    entityType: 'enquiry',
    entityId: updated.id,
    action: 'status_change',
    actor: auditActor,
    changes: {
      status: { before: existing.status, after: updated.status },
      ...(params.amountCharged ? { amountCharged: { before: existing.amountCharged ?? null, after: params.amountCharged } } : {}),
    },
    createdAt: audit.updatedAt || undefined,
  });

  return { enquiry: updated };
}

// ---------------------------------------------------------------------------
// Verified Reviews (Strictly Requires Completed Booking Owned by Customer)
// ---------------------------------------------------------------------------

export async function submitVerifiedReviewRecord(params: {
  actor: AppUser;
  bookingId: string;
  rating: number;
  comment: string;
}): Promise<{ success: boolean; error?: string; statusCode?: number }> {
  const store = getStore();
  const idx = store.enquiries.findIndex((e) => e.id === params.bookingId);
  if (idx === -1) {
    return { success: false, error: 'Booking record not found', statusCode: 404 };
  }

  const booking = store.enquiries[idx];
  if (
    params.actor.role !== 'super_admin' &&
    booking.customerId !== params.actor.id
  ) {
    return { success: false, error: 'You can only review your own completed bookings', statusCode: 403 };
  }

  if (booking.status !== 'completed') {
    return {
      success: false,
      error: 'Reviews are unlocked strictly after provider service completion.',
      statusCode: 400,
    };
  }

  if (booking.reviewSubmitted) {
    return { success: false, error: 'A review has already been submitted for this booking.', statusCode: 409 };
  }

  store.enquiries[idx] = {
    ...booking,
    reviewSubmitted: true,
    rating: params.rating,
    reviewComment: params.comment,
  };

  if (booking.targetType === 'provider') {
    store.providers = store.providers.map((p) => {
      if (p.id !== booking.targetId) return p;
      const newReview = {
        id: `rev_${Date.now()}`,
        author: booking.customerName,
        rating: params.rating,
        date: 'Just now',
        comment: params.comment,
      };
      const nextCount = p.reviewCount + 1;
      const nextRating = Number(((p.rating * p.reviewCount + params.rating) / nextCount).toFixed(1));
      return {
        ...p,
        reviewCount: nextCount,
        rating: nextRating,
        reviewsList: [newReview, ...p.reviewsList],
      };
    });
  }

  return { success: true };
}

// ---------------------------------------------------------------------------
// Rewards & Claims (Server Source of Truth)
// ---------------------------------------------------------------------------

export interface RedemptionPartnerOption {
  id: string;
  name: string;
  type: 'provider' | 'business';
  category: string;
  location: string;
  phone: string;
}

function getApprovedRedemptionPartners(store: ServerDbStore): RedemptionPartnerOption[] {
  const seen = new Set<string>();
  const partners: RedemptionPartnerOption[] = [];

  for (const p of store.providers) {
    if (p.status !== 'active' || seen.has(p.id)) continue;
    seen.add(p.id);
    partners.push({
      id: p.id,
      name: p.name,
      type: 'provider',
      category: p.category || 'Service Provider',
      location: p.address ? `${p.address}, ${p.villageName}` : p.villageName || 'Local Hub',
      phone: p.phone,
    });
  }

  for (const b of store.businesses) {
    if (b.status !== 'active' || seen.has(b.id)) continue;
    seen.add(b.id);
    partners.push({
      id: b.id,
      name: b.name,
      type: 'business',
      category: b.category || 'Business',
      location: b.address || b.villageName || 'Local Hub',
      phone: b.phone,
    });
  }

  // Include newly registered provider/business accounts from auth store so Admin can assign them too
  for (const u of Array.from(store.registeredUsers.values())) {
    if ((u.role === 'provider' || u.role === 'business') && !seen.has(u.id)) {
      seen.add(u.id);
      partners.push({
        id: u.id,
        name: u.name,
        type: u.role === 'business' ? 'business' : 'provider',
        category: u.role === 'business' ? 'Business' : 'Service Provider',
        location: u.villageName || 'Local Hub',
        phone: u.phone,
      });
    }
  }

  return partners.sort((a, b) => a.name.localeCompare(b.name));
}

function computeCustomerLoyaltyPoints(store: ServerDbStore, customerId: string) {
  const isTargetDemo = customerId === 'cust_101';
  const verifiedCompletions = store.serviceCompletions.filter(
    (c) =>
      (c.customerId === customerId || (isTargetDemo && c.customerId === 'cust_101')) &&
      c.status === 'verified' &&
      c.providerConfirmation === true &&
      c.actualAmount > 0
  );

  // Deduplicate by bookingId so each completed service earns exactly 1 point
  const uniqueEarnedMap = new Map<string, ServiceCompletionRecord>();
  for (const c of verifiedCompletions) {
    if (!uniqueEarnedMap.has(c.bookingId)) {
      uniqueEarnedMap.set(c.bookingId, c);
    }
  }

  const earned = uniqueEarnedMap.size;
  const customerDeductions = store.pointTransactions.filter(
    (t) =>
      (t.customerId === customerId || (isTargetDemo && t.customerId === 'cust_101')) &&
      t.type === 'deducted'
  );

  // Deduplicate deductions by referenceId so points can never be deducted twice
  const uniqueDeductionsMap = new Map<string, LoyaltyPointTransaction>();
  for (const tx of customerDeductions) {
    if (!uniqueDeductionsMap.has(tx.referenceId)) {
      uniqueDeductionsMap.set(tx.referenceId, tx);
    }
  }

  const deducted = Array.from(uniqueDeductionsMap.values()).reduce((sum, tx) => sum + tx.points, 0);
  const available = Math.max(0, earned - deducted);

  const earnedTxs: LoyaltyPointTransaction[] = Array.from(uniqueEarnedMap.values()).map((c) => ({
    id: `pt_earn_${c.bookingId}`,
    customerId: c.customerId,
    type: 'earned',
    points: 1,
    reason: `Completed service: ${c.serviceName}`,
    referenceId: c.bookingId,
    createdAt: c.completedAt,
  }));

  const transactions: LoyaltyPointTransaction[] = [
    ...Array.from(uniqueDeductionsMap.values()),
    ...earnedTxs,
  ];

  return { earned, deducted, available, transactions };
}

export async function getRewardsSnapshot(
  user: AppUser,
  month = 11,
  year = 2026,
  couponFilters?: {
    status?: RewardCouponStatus | 'ALL';
    providerId?: string;
    customerId?: string;
  }
) {
  const store = getStore();
  const targetCustomerId = user.role === 'customer' ? user.id || 'cust_101' : 'cust_101';

  const db = await getDbClient();
  if (db) {
    try {
      const { data: completedRows } = await db
        .from('enquiries')
        .select('*')
        .eq('status', 'completed')
        .order('completed_at', { ascending: false });

      if (Array.isArray(completedRows)) {
        const existingBookingIds = new Set(store.serviceCompletions.map((c) => c.bookingId));
        for (const row of completedRows) {
          const amt = Number(row.amount_charged || 0);
          const confirmed = row.completion_confirmed_by_provider !== false;
          if (!row.id || amt <= 0 || !confirmed || existingBookingIds.has(row.id)) continue;

          const dt = row.completed_at ? new Date(row.completed_at) : row.created_at ? new Date(row.created_at) : new Date();
          const rawMonth = Number.isNaN(dt.getTime()) ? 11 : dt.getMonth() + 1;
          const mappedMonth = rawMonth === 12 ? 11 : rawMonth;
          const mappedYear = Number.isNaN(dt.getTime()) ? 2026 : dt.getFullYear();

          store.serviceCompletions.unshift({
            id: `CMP-${row.id}`,
            bookingId: row.id,
            customerId: row.customer_id || 'cust_101',
            customerName: row.customer_name || 'Customer',
            customerPhone: row.customer_phone || '',
            providerId: row.target_id || '',
            providerName: row.target_name || 'Service Partner',
            serviceId: 'srv_verified',
            serviceName: row.service_requested || 'Service',
            vehicleDetails: row.vehicle_details || 'Standard Service',
            actualAmount: amt,
            completionNotes: row.work_description || '',
            providerConfirmation: true,
            completedAt: formatDbTimestamp(row.completed_at || row.created_at),
            month: mappedMonth,
            year: mappedYear,
            status: 'verified',
          });
          existingBookingIds.add(row.id);
        }
      }
    } catch {
      // Fallback to in-memory serviceCompletions
    }
  }

  const isTargetDemo = targetCustomerId === 'cust_101';
  const isAdmin = user.role === 'village_admin' || user.role === 'super_admin';
  const customerClaims = store.rewardClaims.filter(
    (c) => c.customerId === targetCustomerId || (isTargetDemo && c.customerId === 'cust_101')
  );

  // Exclude bookings already consumed by redeemed rewards so each redemption starts a new 10-service cycle
  const consumedBookingIds = new Set<string>();
  customerClaims
    .filter((c) => c.status === 'redeemed')
    .forEach((c) => {
      (c.contributingBookingIds || []).forEach((bid) => consumedBookingIds.add(bid));
    });

  const completions = store.serviceCompletions.filter(
    (c) =>
      (c.customerId === targetCustomerId || (isTargetDemo && c.customerId === 'cust_101')) &&
      c.month === month &&
      c.year === year &&
      c.status === 'verified' &&
      c.providerConfirmation === true &&
      c.actualAmount > 0 &&
      !consumedBookingIds.has(c.bookingId)
  );

  const uniqueBookingIds = Array.from(new Set(completions.map((c) => c.bookingId)));
  const required = store.rewardConfig.requiredCompletedServices || 10;
  const eligibleCount = uniqueBookingIds.length;
  const cycleNumber = customerClaims.filter((c) => c.status === 'redeemed').length + 1;

  const points = computeCustomerLoyaltyPoints(store, targetCustomerId);

  const coupons = await listRewardCoupons(
    isAdmin
      ? {
          status: couponFilters?.status || 'ALL',
          assignedProviderId: couponFilters?.providerId,
          customerId: couponFilters?.customerId,
        }
      : user.role === 'customer'
      ? { customerId: targetCustomerId }
      : { assignedProviderId: user.id }
  );

  const hydratedClaims = (isAdmin ? store.rewardClaims : customerClaims).map((c) => {
    const baseStatus = c.status === 'redeemed' ? 'REDEEMED' : c.couponStatus || 'ACTIVE';
    const effective = c.expiresAt
      ? resolveEffectiveCouponStatus({ status: baseStatus, expiresAt: c.expiresAt })
      : baseStatus;
    return {
      ...c,
      couponCode: c.couponCode || c.voucherCode || c.redemptionCode,
      couponStatus: effective,
    };
  });

  // Backfill defaults for any legacy reward definition missing new fields
  const definitions = store.rewardDefinitions.map((r) => ({
    ...r,
    requiredPoints: r.requiredPoints || 10,
    validityDays: r.validityDays || 7,
  }));

  return {
    config: store.rewardConfig,
    definitions,
    points,
    progress: {
      month,
      year,
      cycleNumber,
      eligibleServiceCount: eligibleCount,
      requiredCount: required,
      progressPercent: Math.min(100, Math.round((eligibleCount / required) * 100)),
      remainingCount: Math.max(0, required - eligibleCount),
      rewardUnlocked: points.available >= required || eligibleCount >= required,
    },
    claims: hydratedClaims,
    coupons,
    partners: isAdmin ? getApprovedRedemptionPartners(store) : [],
    completions,
    auditLogs: isAdmin ? store.rewardAuditLogs : [],
  };
}

export async function submitCustomerRewardClaim(user: AppUser, rewardId: string, month = 11, year = 2026) {
  const store = getStore();
  if (!store.claimLocks) store.claimLocks = new Set();
  if (!store.pointTransactions) store.pointTransactions = [];

  const lockKey = `${user.id}::${rewardId}`;
  if (store.claimLocks.has(lockKey)) {
    return { success: false, error: 'A reward claim is already being processed. Please wait.', statusCode: 409 };
  }
  store.claimLocks.add(lockKey);

  try {
    await getRewardsSnapshot(user, month, year);
    const rewardDef = store.rewardDefinitions.find((r) => r.id === rewardId);
    if (!rewardDef || !rewardDef.active) {
      return { success: false, error: 'Selected reward is inactive or unavailable.', statusCode: 400 };
    }

    if (typeof rewardDef.inventoryCount === 'number' && rewardDef.inventoryCount <= 0) {
      return { success: false, error: 'This reward is currently out of stock.', statusCode: 400 };
    }

    // Enforce Admin-assigned provider/business requirement before claim!
    if (!rewardDef.assignedProviderId) {
      return {
        success: false,
        error: 'This reward has not yet been assigned to a redemption provider/business by the Admin.',
        statusCode: 400,
      };
    }

    // Prevent repeat claim on one-time rewards
    if (rewardDef.oneTimePerCustomer) {
      const alreadyClaimedThisReward = store.rewardClaims.some(
        (c) =>
          c.customerId === user.id &&
          c.rewardId === rewardDef.id &&
          c.status !== 'rejected'
      );
      if (alreadyClaimedThisReward) {
        return {
          success: false,
          error: 'You have already claimed this one-time reward.',
          statusCode: 409,
        };
      }
    }

    const requiredPoints = rewardDef.requiredPoints || 10;
    const currentPoints = computeCustomerLoyaltyPoints(store, user.id);

    if (currentPoints.available < requiredPoints) {
      const needed = requiredPoints - currentPoints.available;
      return {
        success: false,
        error: `You need ${needed} more loyalty point${needed === 1 ? '' : 's'} to claim "${rewardDef.name}". (Available: ${currentPoints.available}, Required: ${requiredPoints})`,
        statusCode: 400,
      };
    }

    const uniqueClaimId = `CLM-${year}${String(month).padStart(2, '0')}-${Math.floor(100 + Math.random() * 899)}`;
    const claimId = `claim_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const couponCode = await generateUniqueLoyaltyCode();
    const validityDays = rewardDef.validityDays || 7;
    const generatedAtDate = new Date();
    const expiresAtDate = new Date(generatedAtDate.getTime() + validityDays * 24 * 60 * 60 * 1000);
    const generatedAt = generatedAtDate.toISOString();
    const expiresAt = expiresAtDate.toISOString();

    // Snapshot assigned provider/business directly onto claim & coupon so future admin edits NEVER alter issued coupons
    const assignedProviderId = rewardDef.assignedProviderId;
    const assignedProviderName = rewardDef.assignedProviderName || rewardDef.storeName || 'Authorized Partner';
    const assignedProviderType = rewardDef.assignedProviderType || 'provider';
    const storeName = rewardDef.storeName || assignedProviderName;
    const redemptionLocation = rewardDef.redemptionLocation || 'Authorized Partner Center';
    const redemptionInstructions =
      rewardDef.redemptionInstructions ||
      `Present this unique code at ${storeName} within ${validityDays} days to redeem your reward.`;

    // Deduct points atomically (guarded by unique referenceId = claimId)
    const balanceAfter = Math.max(0, currentPoints.available - requiredPoints);
    const deductionTx: LoyaltyPointTransaction = {
      id: `pt_ded_${claimId}`,
      customerId: user.id,
      type: 'deducted',
      points: requiredPoints,
      balanceAfter,
      reason: `Claimed reward: ${rewardDef.name} (${couponCode})`,
      referenceId: claimId,
      createdAt: generatedAt,
    };
    store.pointTransactions = [deductionTx, ...store.pointTransactions];

    // Record Supabase point deduction if migration 019 is applied
    const db = await getDbClient();
    if (db) {
      Promise.resolve(
        db.from('loyalty_point_transactions').insert({
          id: deductionTx.id,
          customer_id: deductionTx.customerId,
          tx_type: 'deducted',
          points: deductionTx.points,
          balance_after: deductionTx.balanceAfter,
          reason: deductionTx.reason,
          reference_id: deductionTx.referenceId,
        })
      ).catch(() => {});
    }

    const newClaim: RewardClaim = {
      id: claimId,
      uniqueClaimId,
      customerId: user.id,
      customerName: user.name,
      customerPhone: user.phone,
      month,
      year,
      rewardId,
      rewardName: rewardDef.name,
      rewardTitle: rewardDef.name,
      rewardDescription: rewardDef.description,
      pointsDeducted: requiredPoints,
      assignedProviderId,
      assignedProviderName,
      assignedProviderType,
      status: 'approved',
      couponStatus: 'ACTIVE',
      couponCode,
      storeName,
      redemptionLocation,
      redemptionInstructions,
      generatedAt,
      expiresAt,
      validUntil: expiresAt,
      requestedAt: generatedAtDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      voucherCode: couponCode,
      redemptionCode: couponCode,
      contributingBookingsCount: requiredPoints,
      totalServiceAmount: 0,
      contributingBookingIds: [],
    };

    const coupon = await registerRewardCoupon({ claim: newClaim, rewardDef });
    store.rewardClaims = [newClaim, ...store.rewardClaims];

    // Decrement available reward inventory
    const rIdx = store.rewardDefinitions.findIndex((r) => r.id === rewardDef.id);
    if (rIdx !== -1 && store.rewardDefinitions[rIdx].inventoryCount > 0) {
      store.rewardDefinitions[rIdx] = {
        ...store.rewardDefinitions[rIdx],
        inventoryCount: store.rewardDefinitions[rIdx].inventoryCount - 1,
      };
    }

    // Audit log + notification to customer & assigned provider
    store.rewardAuditLogs = [
      {
        id: `aud_${Date.now()}`,
        actorId: user.id,
        actorName: user.name,
        actorRole: user.role,
        action: 'COUPON_CLAIMED',
        entityId: uniqueClaimId,
        claimId: uniqueClaimId,
        newStatus: 'ACTIVE',
        actor: user.name,
        details: `Claimed "${rewardDef.name}" (${requiredPoints} pts deducted). Coupon ${couponCode} assigned to ${assignedProviderName}.`,
        notes: `Coupon ${couponCode} assigned to ${assignedProviderName}.`,
        timestamp: generatedAtDate.toLocaleString('en-IN'),
      },
      ...store.rewardAuditLogs,
    ];

    store.notifications = [
      {
        id: `notif_rw_${Date.now()}`,
        userId: assignedProviderId,
        userRole: assignedProviderType === 'business' ? 'business' : 'provider',
        title: 'New Reward Coupon Assigned',
        message: `${user.name} claimed "${rewardDef.name}" (${couponCode}) to redeem at your business within ${validityDays} days.`,
        type: 'reward',
        timestamp: 'Just now',
        read: false,
        actionUrl: assignedProviderType === 'business' ? '/dashboard/business' : '/dashboard/provider',
      },
      ...store.notifications,
    ];

    const updatedPoints = computeCustomerLoyaltyPoints(store, user.id);
    return { success: true, claim: newClaim, coupon, points: updatedPoints };
  } finally {
    store.claimLocks.delete(lockKey);
  }
}

export function markClaimRedeemedByCode(code: string, fulfilledBy: string, redeemedByProviderId?: string) {
  const store = getStore();
  const normalized = code.trim().toUpperCase();
  const nowStr = new Date().toISOString();
  const idx = store.rewardClaims.findIndex(
    (c) =>
      (c.couponCode || '').toUpperCase() === normalized ||
      (c.voucherCode || '').toUpperCase() === normalized ||
      (c.redemptionCode || '').toUpperCase() === normalized
  );
  if (idx !== -1) {
    const existing = store.rewardClaims[idx];
    store.rewardClaims[idx] = {
      ...existing,
      status: 'redeemed',
      couponStatus: 'REDEEMED',
      redeemedAt: nowStr,
      redeemedBy: fulfilledBy,
      fulfilledBy,
      redeemedByProviderId: redeemedByProviderId || existing.assignedProviderId || null,
      redeemedByProviderName: fulfilledBy,
    };

    // Notify customer immediately
    store.notifications = [
      {
        id: `notif_red_${Date.now()}`,
        userId: existing.customerId,
        userRole: 'customer',
        title: 'Reward Coupon Redeemed',
        message: `Your coupon ${normalized} for "${existing.rewardName}" was redeemed at ${fulfilledBy}.`,
        type: 'reward',
        timestamp: 'Just now',
        read: false,
        actionUrl: '/dashboard/customer?tab=rewards',
      },
      ...store.notifications,
    ];

    store.rewardAuditLogs = [
      {
        id: `aud_red_${Date.now()}`,
        actorId: redeemedByProviderId || 'partner',
        actorName: fulfilledBy,
        actorRole: 'provider',
        action: 'REWARD_REDEEMED',
        entityId: existing.uniqueClaimId,
        claimId: existing.uniqueClaimId,
        actor: fulfilledBy,
        details: `Coupon ${normalized} (${existing.rewardName}) redeemed by ${fulfilledBy}.`,
        notes: `Coupon ${normalized} redeemed.`,
        timestamp: new Date().toLocaleString('en-IN'),
      },
      ...store.rewardAuditLogs,
    ];
  }
}

export async function performAdminRewardAction(
  actor: AppUser,
  input: {
    action:
      | 'approve'
      | 'reject'
      | 'redeem'
      | 'update_config'
      | 'toggle_reward'
      | 'update_reward'
      | 'create_reward'
      | 'delete_reward';
    claimId?: string;
    rewardId?: string;
    name?: string;
    teluguName?: string;
    description?: string;
    teluguDescription?: string;
    imageUrl?: string;
    requiredPoints?: number;
    retailValue?: number;
    oneTimePerCustomer?: boolean;
    assignedProviderId?: string | null;
    assignedProviderName?: string | null;
    assignedProviderType?: 'provider' | 'business' | null;
    storeName?: string;
    redemptionLocation?: string;
    redemptionInstructions?: string;
    active?: boolean;
    inventoryCount?: number;
    validityDays?: number;
    reason?: string;
    fulfilledBy?: string;
    requiredCompletedServices?: number;
    resetDayOfMonth?: number;
    enabled?: boolean;
  }
) {
  const store = getStore();
  const db = await getDbClient();

  if (input.action === 'create_reward') {
    if (!input.name || input.name.trim().length < 2) {
      return { success: false, error: 'Reward name is required.', statusCode: 400 };
    }
    if (!input.assignedProviderId) {
      return {
        success: false,
        error: 'Please assign a registered provider or business to redeem this reward.',
        statusCode: 400,
      };
    }

    const partners = getApprovedRedemptionPartners(store);
    const partner = partners.find((p) => p.id === input.assignedProviderId);
    const assignedName = partner?.name || input.assignedProviderName || input.storeName || 'Authorized Partner';
    const assignedType = partner?.type || input.assignedProviderType || 'provider';
    const newId = `rw_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const nowIso = new Date().toISOString();

    const newReward: RewardDefinition = {
      id: newId,
      name: input.name.trim(),
      teluguName: input.teluguName?.trim() || input.name.trim(),
      description: input.description?.trim() || `Redeemable exclusively at ${assignedName}.`,
      teluguDescription: input.teluguDescription?.trim() || input.description?.trim() || `Redeemable at ${assignedName}.`,
      retailValue: typeof input.retailValue === 'number' ? input.retailValue : 0,
      icon: 'Gift',
      badge: 'New Reward',
      active: typeof input.active === 'boolean' ? input.active : true,
      inventoryCount: typeof input.inventoryCount === 'number' ? input.inventoryCount : 50,
      imageUrl: input.imageUrl?.trim() || undefined,
      requiredPoints: typeof input.requiredPoints === 'number' ? input.requiredPoints : 10,
      validityDays: typeof input.validityDays === 'number' ? input.validityDays : 7,
      oneTimePerCustomer: Boolean(input.oneTimePerCustomer),
      assignedProviderId: input.assignedProviderId,
      assignedProviderName: assignedName,
      assignedProviderType: assignedType,
      storeName: input.storeName?.trim() || assignedName,
      redemptionLocation: input.redemptionLocation?.trim() || partner?.location || 'Main Road Center',
      redemptionInstructions:
        input.redemptionInstructions?.trim() ||
        `Present your unique LOYAL coupon code at ${assignedName} within ${input.validityDays || 7} days to redeem.`,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    store.rewardDefinitions = [newReward, ...store.rewardDefinitions];
    if (newReward.active && !store.rewardConfig.allowedRewardIds.includes(newId)) {
      store.rewardConfig.allowedRewardIds = [...store.rewardConfig.allowedRewardIds, newId];
    }

    if (db) {
      Promise.resolve(
        db.from('rewards_catalog').insert({
          id: newReward.id,
          name: newReward.name,
          telugu_name: newReward.teluguName,
          description: newReward.description,
          telugu_description: newReward.teluguDescription,
          image_url: newReward.imageUrl || null,
          required_points: newReward.requiredPoints,
          retail_value: newReward.retailValue,
          validity_days: newReward.validityDays,
          inventory_count: newReward.inventoryCount,
          one_time_per_customer: Boolean(newReward.oneTimePerCustomer),
          active: newReward.active,
          assigned_provider_id: newReward.assignedProviderId,
          assigned_provider_name: newReward.assignedProviderName,
          assigned_provider_type: newReward.assignedProviderType,
          store_name: newReward.storeName,
          redemption_location: newReward.redemptionLocation,
          redemption_instructions: newReward.redemptionInstructions,
        })
      ).catch(() => {});
    }

    return {
      success: true,
      definition: newReward,
      definitions: store.rewardDefinitions,
    };
  }

  if (input.action === 'delete_reward') {
    const rIdx = store.rewardDefinitions.findIndex((r) => r.id === input.rewardId);
    if (rIdx === -1) {
      return { success: false, error: 'Reward not found.', statusCode: 404 };
    }
    const target = store.rewardDefinitions[rIdx];
    const hasExistingCoupons = store.rewardClaims.some((c) => c.rewardId === target.id);
    if (hasExistingCoupons) {
      // Preserve historical claims by deactivating rather than deleting
      store.rewardDefinitions[rIdx] = { ...target, active: false, updatedAt: new Date().toISOString() };
      store.rewardConfig.allowedRewardIds = store.rewardConfig.allowedRewardIds.filter((id) => id !== target.id);
    } else {
      store.rewardDefinitions = store.rewardDefinitions.filter((r) => r.id !== target.id);
      store.rewardConfig.allowedRewardIds = store.rewardConfig.allowedRewardIds.filter((id) => id !== target.id);
    }
    if (db) {
      Promise.resolve(
        hasExistingCoupons
          ? db.from('rewards_catalog').update({ active: false }).eq('id', target.id)
          : db.from('rewards_catalog').delete().eq('id', target.id)
      ).catch(() => {});
    }
    return {
      success: true,
      deactivatedInsteadOfDeleted: hasExistingCoupons,
      definitions: store.rewardDefinitions,
    };
  }

  if (input.action === 'toggle_reward' || input.action === 'update_reward') {
    const rIdx = store.rewardDefinitions.findIndex((r) => r.id === input.rewardId);
    if (rIdx === -1) {
      return { success: false, error: 'Reward option not found', statusCode: 404 };
    }
    const existing = store.rewardDefinitions[rIdx];
    const nextActive =
      typeof input.active === 'boolean'
        ? input.active
        : input.action === 'toggle_reward'
        ? !existing.active
        : existing.active;

    let nextAssignedId = existing.assignedProviderId ?? null;
    let nextAssignedName = existing.assignedProviderName ?? null;
    let nextAssignedType = existing.assignedProviderType ?? null;
    let nextLocation = existing.redemptionLocation;

    if (input.assignedProviderId !== undefined) {
      const partners = getApprovedRedemptionPartners(store);
      const partner = partners.find((p) => p.id === input.assignedProviderId);
      nextAssignedId = input.assignedProviderId || null;
      nextAssignedName = partner?.name || input.assignedProviderName || null;
      nextAssignedType = partner?.type || input.assignedProviderType || null;
      if (partner?.location && !input.redemptionLocation) {
        nextLocation = partner.location;
      }
    }

    const updatedReward: RewardDefinition = {
      ...existing,
      ...(input.name ? { name: input.name } : {}),
      ...(input.teluguName !== undefined ? { teluguName: input.teluguName || existing.name } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.teluguDescription !== undefined ? { teluguDescription: input.teluguDescription } : {}),
      ...(input.imageUrl !== undefined ? { imageUrl: input.imageUrl || undefined } : {}),
      ...(typeof input.requiredPoints === 'number' ? { requiredPoints: input.requiredPoints } : {}),
      ...(typeof input.retailValue === 'number' ? { retailValue: input.retailValue } : {}),
      ...(typeof input.validityDays === 'number' ? { validityDays: input.validityDays } : {}),
      ...(typeof input.oneTimePerCustomer === 'boolean' ? { oneTimePerCustomer: input.oneTimePerCustomer } : {}),
      ...(typeof input.inventoryCount === 'number' ? { inventoryCount: input.inventoryCount } : {}),
      ...(input.storeName !== undefined ? { storeName: input.storeName || nextAssignedName || existing.storeName } : {}),
      ...(input.redemptionLocation !== undefined ? { redemptionLocation: input.redemptionLocation } : { redemptionLocation: nextLocation }),
      ...(input.redemptionInstructions !== undefined ? { redemptionInstructions: input.redemptionInstructions } : {}),
      assignedProviderId: nextAssignedId,
      assignedProviderName: nextAssignedName,
      assignedProviderType: nextAssignedType,
      active: nextActive,
      updatedAt: new Date().toISOString(),
    };

    // NOTE: Already-issued coupons retain their snapshotted assignedProviderId/Name!
    store.rewardDefinitions[rIdx] = updatedReward;

    if (nextActive) {
      if (!store.rewardConfig.allowedRewardIds.includes(existing.id)) {
        store.rewardConfig.allowedRewardIds = [...store.rewardConfig.allowedRewardIds, existing.id];
      }
    } else {
      store.rewardConfig.allowedRewardIds = store.rewardConfig.allowedRewardIds.filter((id) => id !== existing.id);
    }

    if (db) {
      Promise.resolve(
        db
          .from('rewards_catalog')
          .update({
            name: updatedReward.name,
            description: updatedReward.description,
            image_url: updatedReward.imageUrl || null,
            required_points: updatedReward.requiredPoints,
            validity_days: updatedReward.validityDays,
            inventory_count: updatedReward.inventoryCount,
            one_time_per_customer: Boolean(updatedReward.oneTimePerCustomer),
            active: updatedReward.active,
            assigned_provider_id: updatedReward.assignedProviderId,
            assigned_provider_name: updatedReward.assignedProviderName,
            assigned_provider_type: updatedReward.assignedProviderType,
            store_name: updatedReward.storeName,
            redemption_location: updatedReward.redemptionLocation,
            redemption_instructions: updatedReward.redemptionInstructions,
            updated_at: updatedReward.updatedAt,
          })
          .eq('id', updatedReward.id)
      ).catch(() => {});
    }

    return { success: true, definition: updatedReward, definitions: store.rewardDefinitions };
  }

  if (input.action === 'update_config') {
    if (actor.role !== 'super_admin') {
      return { success: false, error: 'Only Super Admin can modify global reward system settings', statusCode: 403 };
    }
    store.rewardConfig = {
      ...store.rewardConfig,
      ...(input.requiredCompletedServices ? { requiredCompletedServices: input.requiredCompletedServices, servicesRequiredCount: input.requiredCompletedServices } : {}),
      ...(input.resetDayOfMonth ? { resetDayOfMonth: input.resetDayOfMonth } : {}),
      ...(typeof input.enabled === 'boolean' ? { enabled: input.enabled } : {}),
    };
    return { success: true, config: store.rewardConfig };
  }

  const claimIdx = store.rewardClaims.findIndex(
    (c) => c.id === input.claimId || c.uniqueClaimId === input.claimId
  );
  if (claimIdx === -1) {
    return { success: false, error: 'Reward claim not found', statusCode: 404 };
  }

  const claim = store.rewardClaims[claimIdx];
  const nowStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  if (input.action === 'approve') {
    const voucher = claim.couponCode || claim.voucherCode || `RW-${Math.floor(10000 + Math.random() * 89999)}`;
    store.rewardClaims[claimIdx] = {
      ...claim,
      status: 'approved',
      approvedBy: actor.name,
      approvedAt: nowStr,
      voucherCode: voucher,
      redemptionCode: voucher,
    };
  } else if (input.action === 'reject') {
    store.rewardClaims[claimIdx] = {
      ...claim,
      status: 'rejected',
      approvedBy: actor.name,
      approvedAt: nowStr,
      rejectedReason: input.reason || 'Verification requirements not met',
      rejectionReason: input.reason || 'Verification requirements not met',
    };
  } else if (input.action === 'redeem') {
    store.rewardClaims[claimIdx] = {
      ...claim,
      status: 'redeemed',
      couponStatus: 'REDEEMED',
      redeemedAt: nowStr,
      redeemedBy: input.fulfilledBy || actor.name,
      fulfilledBy: input.fulfilledBy || actor.name,
    };
  }

  store.rewardAuditLogs = [
    {
      id: `aud_${Date.now()}`,
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      actor: actor.name,
      action: input.action.toUpperCase(),
      entityId: claim.uniqueClaimId,
      claimId: claim.uniqueClaimId,
      previousStatus: claim.status,
      newStatus: store.rewardClaims[claimIdx].status,
      notes: input.reason || `Action performed by ${actor.name}`,
      details: input.reason || `Action performed by ${actor.name}`,
      timestamp: nowStr,
    },
    ...store.rewardAuditLogs,
  ];

  void recordAuditHistory({
    entityType: 'reward_claim',
    entityId: claim.id,
    action: input.action === 'approve' ? 'approve' : input.action === 'reject' ? 'reject' : 'status_change',
    actor: actorFromUser(actor),
    changes: {
      status: { before: claim.status, after: store.rewardClaims[claimIdx].status },
    },
  });

  return { success: true, claim: store.rewardClaims[claimIdx] };
}

// ---------------------------------------------------------------------------
// Notifications, Support Tickets, Promo Ads & Properties
// ---------------------------------------------------------------------------

export function pushOfferBroadcastNotifications(params: {
  title: string;
  message: string;
  targetRoles: UserRole[];
  actionUrl?: string;
}) {
  const store = getStore();
  const roles = params.targetRoles.length > 0
    ? params.targetRoles
    : (['customer', 'provider', 'business', 'property_owner', 'village_admin'] as UserRole[]);

  const nowTs = Date.now();
  const created = roles.map((r, idx) => ({
    id: `notif_offer_${nowTs}_${idx}`,
    userId: 'all',
    userRole: r,
    title: params.title,
    message: params.message,
    type: 'reward' as const,
    timestamp: 'Just now',
    read: false,
    actionUrl: params.actionUrl || '/services',
  }));
  store.notifications = [...created, ...store.notifications];
}

export function listNotificationsForUser(user: AppUser): AppNotification[] {
  const store = getStore();
  if (user.role === 'super_admin') {
    return store.notifications.filter((n) => n.userRole === 'super_admin' || n.userRole === 'village_admin');
  }
  if (user.role === 'provider') {
    return store.notifications.filter((n) => n.userRole === 'provider' && (n.userId === user.id || n.userId === 'all'));
  }
  if (user.role === 'customer') {
    return store.notifications.filter((n) => n.userRole === 'customer' && (n.userId === user.id || n.userId === 'all'));
  }
  return store.notifications.filter((n) => n.userRole === user.role && (n.userId === user.id || n.userId === 'all'));
}

export function markNotificationsRead(user: AppUser, notificationId?: string) {
  const store = getStore();
  store.notifications = store.notifications.map((n) => {
    const isOwner = n.userId === user.id || n.userId === 'all' || n.userRole === user.role;
    if (!isOwner) return n;
    if (notificationId && n.id === notificationId) {
      return { ...n, read: true };
    }
    if (!notificationId) {
      return { ...n, read: true };
    }
    return n;
  });
}

export function clearNotificationsForUser(user: AppUser, notificationId?: string) {
  const store = getStore();
  store.notifications = store.notifications.filter((n) => {
    const isOwner =
      user.role === 'super_admin'
        ? n.userRole === 'super_admin' || n.userRole === 'village_admin'
        : n.userRole === user.role && (n.userId === user.id || n.userId === 'all');
    if (!isOwner) return true;
    if (notificationId) {
      return n.id !== notificationId;
    }
    return false;
  });
}

export interface UserFavoritesRecord {
  providers: string[];
  businesses: string[];
  properties: string[];
}

const gFav = globalThis as unknown as { __a2zUserFavorites?: Map<string, UserFavoritesRecord> };
function getFavMemMap(): Map<string, UserFavoritesRecord> {
  if (!gFav.__a2zUserFavorites) {
    gFav.__a2zUserFavorites = new Map();
  }
  return gFav.__a2zUserFavorites;
}

export async function getUserFavorites(userId: string): Promise<UserFavoritesRecord> {
  const mem = getFavMemMap();
  const db = await getDbClient();
  if (db) {
    try {
      const { data, error } = await db
        .from('user_favorites')
        .select('providers, businesses, properties')
        .eq('user_id', userId)
        .maybeSingle();
      if (!error && data) {
        const rec: UserFavoritesRecord = {
          providers: Array.isArray(data.providers) ? data.providers : [],
          businesses: Array.isArray(data.businesses) ? data.businesses : [],
          properties: Array.isArray(data.properties) ? data.properties : [],
        };
        mem.set(userId, rec);
        return rec;
      }
    } catch {
      // fall back to in-memory map if table is not yet created
    }
  }
  return mem.get(userId) || { providers: [], businesses: [], properties: [] };
}

export async function toggleUserFavorite(
  userId: string,
  type: 'providers' | 'businesses' | 'properties',
  itemId: string
): Promise<UserFavoritesRecord> {
  const current = await getUserFavorites(userId);
  const list = current[type] || [];
  const exists = list.includes(itemId);
  const updated: UserFavoritesRecord = {
    ...current,
    [type]: exists ? list.filter((id) => id !== itemId) : [...list, itemId],
  };
  getFavMemMap().set(userId, updated);

  const db = await getDbClient();
  if (db) {
    try {
      await db.from('user_favorites').upsert(
        {
          user_id: userId,
          providers: updated.providers,
          businesses: updated.businesses,
          properties: updated.properties,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );
    } catch {
      // keep memory store synchronized
    }
  }
  return updated;
}

function mapDbSupportTicketRow(row: any): SupportTicket {
  return {
    id: row.id,
    ticketCode: row.ticket_code,
    customerId: row.customer_id,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    accountType: row.account_type || 'customer',
    villageName: row.village_name || undefined,
    category: row.category,
    categoryLabel: row.category_label || undefined,
    subject: row.subject,
    description: row.description,
    status: row.status || 'submitted',
    priority: row.priority || 'normal',
    relatedBookingId: row.related_booking_id || undefined,
    attachmentName: row.attachment_name || undefined,
    attachmentSize: row.attachment_size || undefined,
    attachmentUrl: row.attachment_url || undefined,
    internalNote: row.internal_note || undefined,
    adminResponse: row.admin_response || undefined,
    respondedAt: row.responded_at ? formatDbTimestamp(row.responded_at) : undefined,
    resolvedBy: row.resolved_by || undefined,
    resolvedAt: row.resolved_at ? formatDbTimestamp(row.resolved_at) : undefined,
    createdAt: row.created_at ? formatDbTimestamp(row.created_at) : 'Just now',
  };
}

export async function listSupportTicketsForUser(user: AppUser): Promise<SupportTicket[]> {
  const store = getStore();
  const db = await getDbClient();
  if (db) {
    try {
      let query = db.from('support_tickets').select('*').order('created_at', { ascending: false });
      if (user.role !== 'village_admin' && user.role !== 'super_admin') {
        query = query.eq('customer_id', user.id);
      }
      const { data, error } = await query;
      if (!error && Array.isArray(data)) {
        const memById = new Map(store.supportTickets.map((t) => [t.id, t]));
        const dbTickets = data.map((row: any) => {
          const mapped = mapDbSupportTicketRow(row);
          const mem = memById.get(mapped.id);
          if (mem) {
            return {
              ...mapped,
              accountType: mapped.accountType || mem.accountType,
              attachmentUrl: mapped.attachmentUrl || mem.attachmentUrl,
              internalNote: mapped.internalNote || mem.internalNote,
              status: mem.status === 'under_review' && mapped.status === 'submitted' ? 'under_review' : mapped.status,
            };
          }
          return mapped;
        });
        const dbIds = new Set(dbTickets.map((t) => t.id));
        const memOnly = store.supportTickets.filter((t) => !dbIds.has(t.id));
        const merged = [...memOnly, ...dbTickets];
        if (user.role === 'village_admin' || user.role === 'super_admin') {
          store.supportTickets = merged;
          return merged;
        }
        return merged.filter((t) => t.customerId === user.id);
      }
    } catch {
      // fall back to in-memory store
    }
  }
  if (user.role === 'village_admin' || user.role === 'super_admin') {
    return store.supportTickets;
  }
  return store.supportTickets.filter((t) => t.customerId === user.id);
}

export async function createSupportTicketRecord(
  user: AppUser,
  data: Omit<SupportTicket, 'id' | 'ticketCode' | 'createdAt' | 'status' | 'customerId' | 'accountType'>
): Promise<SupportTicket> {
  const store = getStore();
  const nowIso = new Date().toISOString();
  const ticket: SupportTicket = {
    ...data,
    customerName: data.customerName || user.name,
    customerPhone: data.customerPhone || user.phone,
    villageName: data.villageName || user.villageName || 'Kaza',
    id: `tkt_${Date.now()}_${Math.floor(100 + Math.random() * 899)}`,
    ticketCode: `TKT-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(100 + Math.random() * 899)}`,
    customerId: user.id,
    accountType: user.role,
    status: 'submitted',
    createdAt: formatDbTimestamp(nowIso),
  };
  store.supportTickets = [ticket, ...store.supportTickets];

  const db = await getDbClient();
  if (db) {
    const corePayload = {
      id: ticket.id,
      ticket_code: ticket.ticketCode,
      customer_id: ticket.customerId,
      customer_name: ticket.customerName,
      customer_phone: ticket.customerPhone,
      village_name: ticket.villageName || null,
      category: ticket.category,
      category_label: ticket.categoryLabel || null,
      subject: ticket.subject,
      description: ticket.description,
      status: 'submitted',
      priority: ticket.priority,
      related_booking_id: ticket.relatedBookingId || null,
      attachment_name: ticket.attachmentName || null,
      attachment_size: ticket.attachmentSize || null,
      created_at: nowIso,
    };
    const { error: insErr } = await db.from('support_tickets').insert({
      ...corePayload,
      account_type: user.role,
      attachment_url: ticket.attachmentUrl || null,
    });
    if (insErr) {
      await db.from('support_tickets').insert(corePayload);
    }
  }

  void recordAuditHistory({
    entityType: 'support_ticket',
    entityId: ticket.id,
    action: 'create',
    actor: actorFromUser(user),
    changes: {
      accountType: { before: null, after: user.role },
      category: { before: null, after: ticket.category },
      subject: { before: null, after: ticket.subject },
      status: { before: null, after: ticket.status },
    },
  });
  return ticket;
}

export async function updateSupportTicketRecord(
  actor: AppUser,
  ticketId: string,
  updates: { status?: SupportTicket['status']; adminResponse?: string; internalNote?: string }
): Promise<SupportTicket | null> {
  const store = getStore();
  let idx = store.supportTickets.findIndex((t) => t.id === ticketId || t.ticketCode === ticketId);
  const db = await getDbClient();

  if (idx === -1 && db) {
    const { data: foundRow } = await db
      .from('support_tickets')
      .select('*')
      .or(`id.eq.${ticketId},ticket_code.eq.${ticketId}`)
      .maybeSingle();
    if (foundRow) {
      store.supportTickets = [mapDbSupportTicketRow(foundRow), ...store.supportTickets];
      idx = 0;
    }
  }
  if (idx === -1) return null;

  const existing = store.supportTickets[idx];
  const nowIso = new Date().toISOString();
  const nextStatus = updates.status || existing.status;
  const isFinal = nextStatus === 'resolved' || nextStatus === 'closed';
  const next: SupportTicket = {
    ...existing,
    ...updates,
    status: nextStatus,
    respondedAt: updates.adminResponse ? formatDbTimestamp(nowIso) : existing.respondedAt,
    resolvedBy: isFinal ? actor.name : existing.resolvedBy,
    resolvedAt: isFinal ? formatDbTimestamp(nowIso) : existing.resolvedAt,
  };
  store.supportTickets[idx] = next;

  if (db) {
    const coreUpdate: Record<string, unknown> = {
      status: nextStatus === 'under_review' ? 'submitted' : nextStatus,
      admin_response: next.adminResponse || null,
      resolved_by: next.resolvedBy || null,
      resolved_at: isFinal ? nowIso : null,
    };
    const { error: updErr } = await db
      .from('support_tickets')
      .update({
        ...coreUpdate,
        status: nextStatus,
        internal_note: next.internalNote || null,
        responded_at: updates.adminResponse ? nowIso : undefined,
      })
      .eq('id', existing.id);
    if (updErr) {
      await db.from('support_tickets').update(coreUpdate).eq('id', existing.id);
    }
  }

  // Notify submitting user when status changes or admin responds
  const targetRole = (existing.accountType as AppUser['role']) || 'customer';
  store.notifications = [
    {
      id: `notif_tkt_${Date.now()}`,
      userId: existing.customerId,
      userRole: targetRole,
      title: `Support Update (#${existing.ticketCode})`,
      message: updates.adminResponse
        ? `Admin responded to "${existing.subject}": ${updates.adminResponse}`
        : `Your ${existing.category === 'suggestion' ? 'suggestion' : 'complaint'} "${existing.subject}" status is now ${nextStatus.replace(/_/g, ' ').toUpperCase()}.`,
      type: 'system',
      timestamp: 'Just now',
      read: false,
      actionUrl: '/support?tab=track',
    },
    ...store.notifications,
  ];

  void recordAuditHistory({
    entityType: 'support_ticket',
    entityId: next.id,
    action: 'update',
    actor: actorFromUser(actor),
    changes: {
      status: { before: existing.status, after: next.status },
      ...(updates.adminResponse ? { adminResponse: { before: existing.adminResponse ?? null, after: updates.adminResponse } } : {}),
      ...(updates.internalNote ? { internalNote: { before: existing.internalNote ?? null, after: updates.internalNote } } : {}),
    },
  });
  return next;
}

export function createPromoAdRecord(ad: Omit<PromoCarouselAd, 'id'>): PromoCarouselAd {
  const store = getStore();
  const created: PromoCarouselAd = { ...ad, id: `ad_${Date.now()}` };
  store.promoAds = [created, ...store.promoAds];
  return created;
}

export function createPropertyRecord(
  prop: Omit<PropertyListing, 'id' | 'status'>,
  actor?: AuditActor
): PropertyListing {
  const store = getStore();
  const created: PropertyListing = { ...prop, id: `prop_${Date.now()}`, status: 'active' };
  store.properties = [created, ...store.properties];
  void recordAuditHistory({
    entityType: 'property',
    entityId: created.id,
    action: 'create',
    actor: actor || SYSTEM_ACTOR,
    changes: {
      title: { before: null, after: created.title },
      price: { before: null, after: created.price },
      status: { before: null, after: created.status },
    },
  });
  return created;
}

export async function registerOnboardedListingInCatalog(params: {
  id: string;
  role: 'provider' | 'business' | 'property_owner';
  fullName: string;
  phone: string;
  villageId: string;
  villageName: string;
  businessName?: string;
  category: string;
}) {
  const store = getStore();
  const villageObj = store.villages.find((v) => v.id === params.villageId) || store.villages[0];
  const villageTelugu = villageObj?.teluguName || params.villageName;
  const displayName = params.businessName?.trim() || params.fullName;

  const db = await getDbClient();

  if (params.role === 'provider') {
    const newProvider: ServiceProvider = {
      id: params.id,
      name: displayName,
      teluguName: displayName,
      villageId: params.villageId,
      villageName: params.villageName,
      villageTelugu,
      category: params.category,
      categoryTelugu: params.category,
      phone: params.phone,
      whatsapp: params.phone,
      experienceYears: 5,
      rating: 4.9,
      reviewCount: 1,
      isVerified: true,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300',
      about: `Verified ${params.category} specialist serving ${params.villageName} & nearby areas.`,
      aboutTelugu: `${params.villageName} లో ధృవీకరించిన ${params.category} నిపుణుడు.`,
      services: [],
      workingHours: '8:00 AM - 8:00 PM',
      workingHoursTelugu: 'ఉదయం 8:00 - రాత్రి 8:00',
      status: 'active',
      gallery: [],
      reviewsList: [],
    };
    store.providers = [newProvider, ...store.providers.filter((p) => p.id !== params.id)];

    if (db) {
      await db.from('providers').upsert({
        id: newProvider.id,
        name: newProvider.name,
        telugu_name: newProvider.teluguName,
        village_id: newProvider.villageId,
        village_name: newProvider.villageName,
        village_telugu: newProvider.villageTelugu,
        category: newProvider.category,
        category_telugu: newProvider.categoryTelugu,
        phone: newProvider.phone,
        whatsapp: newProvider.whatsapp,
        experience_years: newProvider.experienceYears,
        rating: newProvider.rating,
        review_count: newProvider.reviewCount,
        is_verified: true,
        avatar: newProvider.avatar,
        about: newProvider.about,
        about_telugu: newProvider.aboutTelugu,
        working_hours: newProvider.workingHours,
        working_hours_telugu: newProvider.workingHoursTelugu,
        status: 'active',
      });
    }
    return;
  }

  if (params.role === 'business') {
    const newBiz: BusinessListing = {
      id: params.id,
      name: displayName,
      teluguName: displayName,
      ownerName: params.fullName,
      villageId: params.villageId,
      villageName: params.villageName,
      villageTelugu,
      category: params.category,
      categoryTelugu: params.category,
      phone: params.phone,
      whatsapp: params.phone,
      image: 'https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&q=80&w=600',
      rating: 4.8,
      reviewCount: 1,
      isVerified: true,
      address: `Main Road, ${params.villageName}`,
      addressTelugu: `మెయిన్ రోడ్, ${villageTelugu}`,
      openingHours: '8:30 AM - 9:00 PM',
      highlights: ['Admin Verified', params.category],
      status: 'active',
    };
    store.businesses = [newBiz, ...store.businesses.filter((b) => b.id !== params.id)];

    if (db) {
      await db.from('businesses').upsert({
        id: newBiz.id,
        name: newBiz.name,
        telugu_name: newBiz.teluguName,
        owner_name: newBiz.ownerName,
        village_id: newBiz.villageId,
        village_name: newBiz.villageName,
        village_telugu: newBiz.villageTelugu,
        category: newBiz.category,
        category_telugu: newBiz.categoryTelugu,
        phone: newBiz.phone,
        whatsapp: newBiz.whatsapp,
        image: newBiz.image,
        rating: newBiz.rating,
        review_count: newBiz.reviewCount,
        is_verified: true,
        address: newBiz.address,
        address_telugu: newBiz.addressTelugu,
        opening_hours: newBiz.openingHours,
        highlights: newBiz.highlights,
        status: 'active',
      });
    }
    return;
  }

  if (params.role === 'property_owner') {
    const catLower = params.category.toLowerCase();
    const propertyType: PropertyListing['propertyType'] = catLower.includes('pg')
      ? 'pg'
      : catLower.includes('lease')
      ? 'lease'
      : catLower.includes('plot')
      ? 'plot'
      : catLower.includes('agri')
      ? 'agricultural'
      : catLower.includes('comm')
      ? 'commercial'
      : 'residential';

    const newProp: PropertyListing = {
      id: `prop_${params.id}`,
      ownerId: params.id,
      title: `${displayName} — ${params.category}`,
      teluguTitle: `${displayName} — ${params.category}`,
      villageId: params.villageId,
      villageName: params.villageName,
      villageTelugu,
      propertyType,
      listingType: propertyType === 'lease' ? 'lease' : propertyType === 'pg' ? 'rent' : 'sale',
      price: propertyType === 'pg' ? '₹5,500/mo' : 'Contact Owner',
      size: 'Verified Direct Listing',
      image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&q=80&w=600',
      ownerName: params.fullName,
      ownerPhone: params.phone,
      amenities: ['0% Fee', 'Direct Owner'],
      status: 'active',
      description: `Verified ${params.category} listed by ${params.fullName} in ${params.villageName}.`,
    };
    store.properties = [newProp, ...store.properties];

    if (db) {
      await db.from('properties').upsert({
        id: newProp.id,
        title: newProp.title,
        telugu_title: newProp.teluguTitle,
        village_id: newProp.villageId,
        village_name: newProp.villageName,
        village_telugu: newProp.villageTelugu,
        property_type: newProp.propertyType,
        listing_type: newProp.listingType,
        price: newProp.price,
        size: newProp.size,
        image: newProp.image,
        owner_name: newProp.ownerName,
        owner_phone: newProp.ownerPhone,
        amenities: newProp.amenities,
        status: 'active',
        description: newProp.description,
      });
    }
  }
}

export function saveRegisteredUser(user: AppUser, passwordHash?: string) {
  const store = getStore();
  const normPhone = user.phone.replace(/\D/g, '').slice(-10) || user.phone;
  const normEmail = user.email?.trim().toLowerCase() || undefined;
  const existing = store.registeredUsers.get(normPhone);
  store.registeredUsers.set(normPhone, {
    ...user,
    phone: normPhone,
    email: normEmail,
    passwordHash: passwordHash ?? existing?.passwordHash,
  });
}

export function findRegisteredUser(phoneOrEmail: string): (AppUser & { passwordHash?: string }) | undefined {
  const store = getStore();
  const trimmed = phoneOrEmail.trim();
  const normPhone = trimmed.includes('@') ? trimmed : trimmed.replace(/\D/g, '').slice(-10) || trimmed;
  const byPhone = store.registeredUsers.get(normPhone);
  if (byPhone) return byPhone;
  const lower = trimmed.toLowerCase();
  for (const u of Array.from(store.registeredUsers.values())) {
    if (u.email && u.email.toLowerCase() === lower) {
      return u;
    }
  }
  return undefined;
}

export async function checkGlobalEmailAndPhoneUniqueness(
  email: string | undefined,
  phone: string
): Promise<{ conflictField?: 'email' | 'phone'; error?: string }> {
  const normEmail = email?.trim().toLowerCase() || '';
  const normPhone = phone.replace(/\D/g, '').slice(-10);

  const store = getStore();
  if (normEmail) {
    for (const u of Array.from(store.registeredUsers.values())) {
      if (u.email && u.email.trim().toLowerCase() === normEmail) {
        return {
          conflictField: 'email',
          error: 'This email address is already registered. Please log in using your existing account.',
        };
      }
    }
  }
  if (normPhone && store.registeredUsers.has(normPhone)) {
    return {
      conflictField: 'phone',
      error: 'This mobile number is already registered. Please use your existing account.',
    };
  }

  const db = await getDbClient();
  if (db) {
    try {
      if (normEmail) {
        const { data: emailMatch } = await db
          .from('profiles')
          .select('id')
          .ilike('email', normEmail)
          .limit(1);
        if (emailMatch && emailMatch.length > 0) {
          return {
            conflictField: 'email',
            error: 'This email address is already registered. Please log in using your existing account.',
          };
        }
      }
      if (normPhone) {
        const { data: phoneMatch } = await db
          .from('profiles')
          .select('id, phone')
          .or(`phone.eq.${normPhone},phone.eq.+91${normPhone},phone.eq.91${normPhone}`)
          .limit(1);
        if (phoneMatch && phoneMatch.length > 0) {
          return {
            conflictField: 'phone',
            error: 'This mobile number is already registered. Please use your existing account.',
          };
        }
      }
    } catch {
      // fall through to auth/constraint checks
    }
  }

  return {};
}

// ---------------------------------------------------------------------------
// Admin Overview, Approvals & Regional Hubs (Scoped by Role)
// ---------------------------------------------------------------------------

export function getAdminOverview(user: AppUser) {
  const store = getStore();
  const isSuper = user.role === 'super_admin';
  const scopedEnquiries = isSuper
    ? store.enquiries
    : store.enquiries.filter((e) => !user.villageId || e.villageId === user.villageId);
  const scopedProviders = isSuper
    ? store.providers
    : store.providers.filter((p) => !user.villageId || p.villageId === user.villageId);
  const scopedApprovals = isSuper
    ? store.pendingApprovals
    : store.pendingApprovals.filter((a) => !user.villageId || a.villageId === user.villageId);

  const completedRevenue = scopedEnquiries
    .filter((e) => e.status === 'completed')
    .reduce((sum, e) => sum + Number(e.amountCharged || 0), 0);

  return {
    scope: isSuper ? 'state' : 'village',
    villageId: user.villageId,
    villages: isSuper
      ? store.villages
      : store.villages.filter((v) => !user.villageId || v.id === user.villageId),
    pendingApprovals: scopedApprovals,
    metrics: {
      totalProviders: scopedProviders.length,
      totalBusinesses: isSuper
        ? store.businesses.length
        : store.businesses.filter((b) => b.villageId === user.villageId).length,
      totalProperties: isSuper
        ? store.properties.length
        : store.properties.filter((p) => p.villageId === user.villageId).length,
      totalEnquiries: scopedEnquiries.length,
      completedServices: scopedEnquiries.filter((e) => e.status === 'completed').length,
      completedRevenue,
      openSupportTickets: store.supportTickets.filter((t) => t.status !== 'resolved').length,
      pendingRewardClaims: store.rewardClaims.filter((c) => c.status === 'pending_admin_approval').length,
    },
  };
}

export function processPendingApproval(
  actor: AppUser,
  id: string,
  decision: 'approve' | 'reject'
): { success: boolean; error?: string; statusCode?: number } {
  const store = getStore();
  const target = store.pendingApprovals.find((item) => item.id === id);
  if (!target) {
    return { success: false, error: 'Approval request not found', statusCode: 404 };
  }
  if (
    actor.role === 'village_admin' &&
    actor.villageId &&
    target.villageId &&
    target.villageId !== actor.villageId
  ) {
    return { success: false, error: 'Forbidden for another local hub', statusCode: 403 };
  }

  store.pendingApprovals = store.pendingApprovals.filter((item) => item.id !== id);
  void recordAuditHistory({
    entityType: 'approval',
    entityId: id,
    action: decision,
    actor: actorFromUser(actor),
    changes: {
      name: { before: target.name, after: target.name },
      decision: { before: 'pending', after: decision },
    },
  });
  store.notifications = [
    {
      id: `notif_${Date.now()}`,
      userId: 'all',
      userRole: 'super_admin',
      title: decision === 'approve' ? 'Approval Granted' : 'Approval Declined',
      message: `${actor.name} ${decision === 'approve' ? 'approved' : 'declined'} "${target.name}" (${target.villageName}).`,
      type: 'system',
      timestamp: 'Just now',
      read: false,
      actionUrl: '/dashboard/super-admin',
    },
    ...store.notifications,
  ];
  return { success: true };
}

export function createVillageHubRecord(
  actor: AppUser,
  payload: { name: string; mandal: string; district: string; pincode: string; adminName: string; adminPhone: string }
): { success: boolean; village?: Village; error?: string; statusCode?: number } {
  if (actor.role !== 'super_admin') {
    return { success: false, error: 'Only Super Admin can register new hubs', statusCode: 403 };
  }
  const store = getStore();
  const created: Village = {
    id: `vil_${Date.now()}`,
    name: payload.name,
    teluguName: payload.name,
    code: payload.name.slice(0, 3).toUpperCase(),
    mandal: payload.mandal,
    district: payload.district,
    pincode: payload.pincode,
    population: 8500,
    adminName: payload.adminName,
    adminPhone: payload.adminPhone,
    status: 'active',
    registeredCount: {
      customers: 0,
      providers: 0,
      businesses: 0,
      properties: 0,
      enquiries: 0,
    },
  };
  store.villages = [created, ...store.villages];
  void recordAuditHistory({
    entityType: 'village_hub',
    entityId: created.id,
    action: 'create',
    actor: actorFromUser(actor),
    changes: {
      name: { before: null, after: created.name },
      district: { before: null, after: created.district },
    },
  });
  return { success: true, village: created };
}
