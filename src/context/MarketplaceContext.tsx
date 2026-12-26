'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import {
  Enquiry,
  ServiceProvider,
  BusinessListing,
  PropertyListing,
  CustomerVehicle,
  ServiceCompletionRecord,
  RewardDefinition,
  RewardClaim,
  RewardAuditLog,
  RewardSystemConfig,
  AppNotification,
  SupportTicket,
  PromoCarouselAd,
  ServiceItem,
  UserRole,
} from '@/data/types';
import {
  MOCK_ENQUIRIES,
  MOCK_PROVIDERS,
  MOCK_BUSINESSES,
  MOCK_PROPERTIES,
  MOCK_PENDING_APPROVALS,
  MOCK_CUSTOMER_VEHICLES,
  MOCK_REWARD_DEFINITIONS,
  MOCK_REWARD_CONFIG,
  MOCK_SERVICE_COMPLETIONS,
  MOCK_REWARD_CLAIMS,
  MOCK_REWARD_AUDIT_LOGS,
  MOCK_NOTIFICATIONS,
  MOCK_SUPPORT_TICKETS,
} from '@/data/mockData';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
}

export interface MonthlyProgressResult {
  month: number;
  year: number;
  monthName: string;
  eligibleServiceCount: number;
  requiredCount: number;
  progressPercent: number;
  remainingCount: number;
  rewardUnlocked: boolean;
  claimed: boolean;
  activeClaim?: RewardClaim;
  completions: ServiceCompletionRecord[];
}

interface MarketplaceContextType {
  enquiries: Enquiry[];
  providers: ServiceProvider[];
  businesses: BusinessListing[];
  properties: PropertyListing[];
  pendingApprovals: typeof MOCK_PENDING_APPROVALS;
  favorites: {
    providers: string[];
    businesses: string[];
    properties: string[];
  };
  toasts: ToastMessage[];

  // Vehicles
  vehicles: CustomerVehicle[];
  activeVehicle: CustomerVehicle | null;
  setActiveVehicleId: (id: string) => void;
  addVehicle: (vehicle: Omit<CustomerVehicle, 'id'>) => void;
  removeVehicle: (id: string) => void;

  // Monthly Rewards & Completions
  rewardDefinitions: RewardDefinition[];
  rewardConfig: RewardSystemConfig;
  rewardClaims: RewardClaim[];
  serviceCompletions: ServiceCompletionRecord[];
  rewardAuditLogs: RewardAuditLog[];
  notifications: AppNotification[];

  getMonthlyRewardProgress: (customerId: string, month?: number, year?: number) => MonthlyProgressResult;
  claimMonthlyReward: (customerId: string, rewardId: string, allowDemoClaim?: boolean) => { success: boolean; claimId?: string; voucherCode?: string; error?: string };
  lastCompletionEvent: { bookingId: string; customerId: string; newCount: number; requiredCount: number; timestamp: number } | null;
  adminApproveRewardClaim: (claimId: string, adminId?: string, adminName?: string) => void;
  adminRejectRewardClaim: (claimId: string, reason: string, adminId?: string, adminName?: string) => void;
  markRewardRedeemed: (claimId: string, fulfilledBy?: string) => void;
  updateRewardConfig: (newConfig: Partial<RewardSystemConfig>, actorId?: string, actorName?: string) => void;
  updateRewardDefinition: (rewardId: string, updates: Partial<RewardDefinition>) => void;
  updateProviderProfile: (
    providerId: string,
    updates: Partial<ServiceProvider>
  ) => Promise<boolean>;
  syncProviderAvatar: (providerId: string, avatarUrl: string) => void;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (userId: string) => void;
  getNotificationsForRole: (role: UserRole, userId?: string) => AppNotification[];
  getUnreadCountForRole: (role: UserRole, userId?: string) => number;
  markAllNotificationsReadForRole: (role: UserRole, userId?: string) => void;
  clearNotification: (id: string) => void;
  clearAllNotificationsForRole: (role: UserRole, userId?: string) => void;

  // Provider Services Management (with Starting Prices & Top-3 Featured Selection)
  addProviderService: (providerId: string, service: Omit<ServiceItem, 'id'>) => string;
  updateProviderService: (providerId: string, serviceId: string, updates: Partial<ServiceItem>) => void;
  removeProviderService: (providerId: string, serviceId: string) => void;
  toggleProviderFeaturedService: (providerId: string, serviceId: string) => void;

  // Support & Feedback
  supportTickets: SupportTicket[];
  createSupportTicket: (ticketData: Omit<SupportTicket, 'id' | 'ticketCode' | 'createdAt' | 'status'>) => Promise<SupportTicket | null>;
  updateSupportTicket: (ticketId: string, updates: Partial<SupportTicket>, adminName?: string) => Promise<boolean>;

  // Bookings & Lifecycle
  addEnquiry: (data: Omit<Enquiry, 'id' | 'createdAt' | 'status'>) => string;
  initiateContactLead: (params: {
    interactionType: 'call' | 'whatsapp';
    targetType: 'provider' | 'business' | 'property';
    targetId: string;
    targetName: string;
    listingId?: string;
    villageId: string;
    villageName: string;
    serviceRequested: string;
    phone: string;
    whatsappMessage?: string;
  }) => Promise<boolean>;
  updateEnquiryStatus: (id: string, status: Enquiry['status']) => void;
  acceptBooking: (id: string) => void;
  rejectBooking: (id: string) => void;
  startBooking: (id: string) => void;
  completeBooking: (
    id: string,
    workDescription: string,
    amountCharged: number,
    completionNotes?: string,
    providerConfirmation?: boolean
  ) => void;
  submitBookingReview: (bookingId: string, rating: number, comment: string) => boolean;
  addProperty: (property: Omit<PropertyListing, 'id' | 'status'>) => string;
  promoAds: PromoCarouselAd[];
  bookingCounts: Record<string, number>;
  addPromoAd: (ad: Omit<PromoCarouselAd, 'id'>) => string;
  toggleFavorite: (type: 'providers' | 'businesses' | 'properties', id: string) => void;
  approvePendingItem: (id: string) => void;
  rejectPendingItem: (id: string) => void;
  showToast: (type: 'success' | 'error' | 'info', title: string, message: string) => void;
  removeToast: (id: string) => void;
}

const MarketplaceContext = createContext<MarketplaceContextType | undefined>(undefined);

const INITIAL_PROMO_ADS: PromoCarouselAd[] = [
  {
    id: 'ad_seeds',
    adType: 'offer',
    tagEn: '🌾 20% KRISHI SUBSIDY OFFER',
    tagTe: '🌾 20% వ్యవసాయ సబ్సిడీ ఆఫర్',
    titleEn: 'Sri Vijaya Agro Seeds & Bio-Fertilizers',
    titleTe: 'శ్రీ విజయ ఆగ్రో సీడ్స్ & బయో-ఎరువుల కేంద్రం',
    subtitleEn: 'Certified BPT & RNR Paddy Seeds with Free Agronomist Soil Advice',
    subtitleTe: 'రైతులకు నమ్మకమైన వరి విత్తనాలు, యూరియా & నిపుణుల ఉచిత సలహాలు',
    locationEn: 'Chinchinaada Center',
    locationTe: 'చించినాడ మెయిన్ సెంటర్',
    rating: '4.9 ★',
    phone: '9848556677',
    altPhone: '9848011223',
    gradient: 'from-emerald-700 via-teal-800 to-slate-900',
    badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
    borderAccent: 'border-emerald-400/50',
  },
  {
    id: 'ad_poster_auto',
    adType: 'poster',
    tagEn: '🛠️ PROMO POSTER • GARAGE FEST',
    tagTe: '🛠️ ప్రమోషనల్ పోస్టర్ • బైక్ & కార్ కేర్',
    titleEn: 'Babu Rao Express Bike & Car Checkup Camp',
    titleTe: 'బాబు రావు ఎక్స్‌ప్రెస్ బైక్ & కార్ మెగా సర్వీస్ క్యాంప్',
    subtitleEn: 'Free 20-Point Safety Checkup + Genuine Oil Top-up & Foam Wash at doorstep.',
    subtitleTe: 'ఉచిత 20-పాయింట్ల వాహన తనిఖీ, జెన్యూన్ ఆయిల్ & ఫోమ్ వాష్ సేవలు.',
    locationEn: 'Kaza Main Road',
    locationTe: 'కాజా మెయిన్ రోడ్',
    rating: '4.9 ★',
    phone: '9849123456',
    posterImageUrl: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&q=85&w=1000',
    gradient: 'from-slate-900 via-indigo-950 to-slate-950',
    badgeBg: 'bg-rose-500 text-white border-rose-400',
    borderAccent: 'border-rose-400/50',
  },
  {
    id: 'ad_tractor',
    adType: 'offer',
    tagEn: '🚜 HARVEST SPECIAL OFFER',
    tagTe: '🚜 పంట కోత పండుగ ఆఫర్',
    titleEn: 'Sri Kanaka Durga Modern Tractor & Harvester Fleet',
    titleTe: 'శ్రీ కనకదుర్గ ఆధునిక ట్రాక్టర్లు & వరి కోత మిషన్లు',
    subtitleEn: 'John Deere Tractors, Rotavator & Paddy Harvesters @ ₹850/hr',
    subtitleTe: 'రైతులకు వేగవంతమైన వరి కోత & దుక్కి సేవలు • అనుభవజ్ఞులైన డ్రైవర్లు',
    locationEn: 'Palakollu & Chinchinaada',
    locationTe: 'పాలకొల్లు & చించినాడ పరిసరాలు',
    rating: '4.8 ★',
    phone: '9440128956',
    gradient: 'from-amber-600 via-orange-700 to-slate-950',
    badgeBg: 'bg-amber-500/20 text-amber-200 border-amber-400/40',
    borderAccent: 'border-amber-400/50',
  },
  {
    id: 'ad_poster_paint',
    adType: 'poster',
    tagEn: '🎨 PROMO POSTER • HOME MAKEOVER',
    tagTe: '🎨 ప్రమోషనల్ పోస్టర్ • హోమ్ పెయింటింగ్',
    titleEn: 'Godavari Waterproofing & Interior Colour Experts',
    titleTe: 'గోదావరి వాటర్‌ప్రూఫింగ్ & ఇంటీరియర్ పెయింటింగ్ సేవలు',
    subtitleEn: 'Book free wall moisture inspection & colour consultation for homes & villas.',
    subtitleTe: 'ఇళ్ల గోడల తనిఖీ మరియు మోడ్రన్ పెయింటింగ్ డిజైన్ సలహా ఉచితం.',
    locationEn: 'Bhimavaram & Godavari',
    locationTe: 'భీమవరం & గోదావరి ప్రాంతాలు',
    rating: '4.9 ★',
    phone: '7671000878',
    posterImageUrl: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&q=85&w=1000',
    gradient: 'from-fuchsia-800 via-purple-900 to-slate-950',
    badgeBg: 'bg-fuchsia-500 text-white border-fuchsia-300',
    borderAccent: 'border-fuchsia-400/50',
  },
  {
    id: 'ad_solar',
    adType: 'offer',
    tagEn: '☀️ 60% PM-KUSUM SUBSIDY',
    tagTe: '☀️ 60% ప్రభుత్వ సబ్సిడీ సోలార్',
    titleEn: 'Surya Teja Solar Water Pumps & Submersibles',
    titleTe: 'సూర్యతేజ వ్యవసాయ సోలార్ వాటర్ పంపులు',
    subtitleEn: 'Zero Electricity Bills with 5-HP/7.5-HP Solar Motors • 5-Yr Warranty',
    subtitleTe: 'కరెంటు బిల్లు లేకుండా వ్యవసాయ బోర్ల కోసం సోలార్ పంపులు • 5 ఏళ్ళ వారంటీ',
    locationEn: 'Kaza & Guntur Rural',
    locationTe: 'కాజా & గుంటూరు రూరల్',
    rating: '5.0 ★',
    phone: '9848234567',
    gradient: 'from-blue-700 via-indigo-800 to-slate-950',
    badgeBg: 'bg-blue-500/20 text-blue-200 border-blue-400/40',
    borderAccent: 'border-blue-400/50',
  },
];

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const MarketplaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [enquiries, setEnquiries] = useState<Enquiry[]>(MOCK_ENQUIRIES);
  const [providers, setProviders] = useState<ServiceProvider[]>(MOCK_PROVIDERS);
  const [businesses, setBusinesses] = useState<BusinessListing[]>(MOCK_BUSINESSES);
  const [properties, setProperties] = useState<PropertyListing[]>(MOCK_PROPERTIES);
  const [promoAds, setPromoAds] = useState<PromoCarouselAd[]>(INITIAL_PROMO_ADS);
  const [bookingCounts, setBookingCounts] = useState<Record<string, number>>({});
  const [pendingApprovals, setPendingApprovals] = useState(MOCK_PENDING_APPROVALS);

  // Vehicles
  const [vehicles, setVehicles] = useState<CustomerVehicle[]>(MOCK_CUSTOMER_VEHICLES);
  const [activeVehicleId, setActiveVehicleIdState] = useState<string>(MOCK_CUSTOMER_VEHICLES[0]?.id || 'veh_splendor');

  // Rewards System
  const [rewardDefinitions, setRewardDefinitions] = useState<RewardDefinition[]>(MOCK_REWARD_DEFINITIONS);
  const [rewardConfig, setRewardConfig] = useState<RewardSystemConfig>(MOCK_REWARD_CONFIG);
  const [serviceCompletions, setServiceCompletions] = useState<ServiceCompletionRecord[]>(MOCK_SERVICE_COMPLETIONS);
  const [rewardClaims, setRewardClaims] = useState<RewardClaim[]>(MOCK_REWARD_CLAIMS);
  const [rewardAuditLogs, setRewardAuditLogs] = useState<RewardAuditLog[]>(MOCK_REWARD_AUDIT_LOGS);
  const [notifications, setNotifications] = useState<AppNotification[]>(MOCK_NOTIFICATIONS);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>(MOCK_SUPPORT_TICKETS);
  const [lastCompletionEvent, setLastCompletionEvent] = useState<{
    bookingId: string;
    customerId: string;
    newCount: number;
    requiredCount: number;
    timestamp: number;
  } | null>(null);

  const [favorites, setFavorites] = useState<{
    providers: string[];
    businesses: string[];
    properties: string[];
  }>({
    providers: [],
    businesses: [],
    properties: [],
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const { isLoggedIn, role, currentUser } = useAuth();

  // Hydrate catalog from /api/marketplace on mount and whenever authenticated session changes
  useEffect(() => {
    fetch('/api/marketplace', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        if (Array.isArray(data.providers)) {
          setProviders(data.providers);
          const validIds = new Set(data.providers.map((p: ServiceProvider) => p.id));
          setFavorites((prev) => ({
            ...prev,
            providers: prev.providers.filter((id) => validIds.has(id)),
          }));
        }
        if (Array.isArray(data.businesses)) {
          setBusinesses(data.businesses);
          const validIds = new Set(data.businesses.map((b: BusinessListing) => b.id));
          setFavorites((prev) => ({
            ...prev,
            businesses: prev.businesses.filter((id) => validIds.has(id)),
          }));
        }
        if (Array.isArray(data.properties)) {
          setProperties(data.properties);
          const validIds = new Set(data.properties.map((p: PropertyListing) => p.id));
          setFavorites((prev) => ({
            ...prev,
            properties: prev.properties.filter((id) => validIds.has(id)),
          }));
        }
        if (Array.isArray(data.promoAds) && data.promoAds.length > 0) setPromoAds(data.promoAds);
        if (data.bookingCounts && typeof data.bookingCounts === 'object') {
          setBookingCounts(data.bookingCounts);
        }
      })
      .catch(() => {});
  }, [currentUser?.id, role]);

  // Hydrate saved favourites from localStorage on user change
  useEffect(() => {
    const key = `a2z_favorites_${currentUser?.id || 'guest'}`;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        setFavorites({
          providers: Array.isArray(parsed?.providers) ? parsed.providers : [],
          businesses: Array.isArray(parsed?.businesses) ? parsed.businesses : [],
          properties: Array.isArray(parsed?.properties) ? parsed.properties : [],
        });
      } else {
        setFavorites({ providers: [], businesses: [], properties: [] });
      }
    } catch {
      setFavorites({ providers: [], businesses: [], properties: [] });
    }
  }, [currentUser?.id]);

  // Re-sync protected role-scoped resources whenever authenticated session changes
  useEffect(() => {
    if (!isLoggedIn || role === 'guest') return;

    Promise.allSettled([
      fetch('/api/enquiries', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)),
      fetch('/api/notifications', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)),
      fetch('/api/rewards', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)),
      fetch('/api/support', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)),
      fetch('/api/favorites', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)),
    ]).then(([enqRes, notifRes, rewRes, supRes, favRes]) => {
      if (enqRes.status === 'fulfilled' && Array.isArray(enqRes.value?.items)) {
        setEnquiries(enqRes.value.items);
      }
      if (notifRes.status === 'fulfilled' && Array.isArray(notifRes.value?.items) && notifRes.value.items.length > 0) {
        setNotifications((prev) => {
          const existingIds = new Set(notifRes.value.items.map((n: AppNotification) => n.id));
          return [...notifRes.value.items, ...prev.filter((p) => !existingIds.has(p.id))];
        });
      }
      if (rewRes.status === 'fulfilled' && rewRes.value?.config) {
        setRewardConfig(rewRes.value.config);
        if (Array.isArray(rewRes.value.completions)) {
          setServiceCompletions(rewRes.value.completions);
        }
        if (Array.isArray(rewRes.value.definitions) && rewRes.value.definitions.length > 0) {
          setRewardDefinitions(rewRes.value.definitions);
        }
        if (Array.isArray(rewRes.value.claims) && rewRes.value.claims.length > 0) {
          setRewardClaims(rewRes.value.claims);
        }
      }
      if (favRes.status === 'fulfilled' && favRes.value?.favorites) {
        const srvFav = favRes.value.favorites;
        const merged = {
          providers: Array.isArray(srvFav.providers) ? srvFav.providers : [],
          businesses: Array.isArray(srvFav.businesses) ? srvFav.businesses : [],
          properties: Array.isArray(srvFav.properties) ? srvFav.properties : [],
        };
        setFavorites(merged);
        try {
          window.localStorage.setItem(`a2z_favorites_${currentUser?.id || 'guest'}`, JSON.stringify(merged));
        } catch {}
      }
      if (supRes.status === 'fulfilled' && Array.isArray(supRes.value?.items)) {
        setSupportTickets(supRes.value.items);
      }
    });
  }, [isLoggedIn, role, currentUser?.id]);

  const showToast = (type: 'success' | 'error' | 'info', title: string, message: string) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Vehicles Management
  const activeVehicle = vehicles.find((v) => v.id === activeVehicleId) || vehicles[0] || null;

  const setActiveVehicleId = (id: string) => {
    setActiveVehicleIdState(id);
    setVehicles((prev) => prev.map((v) => ({ ...v, isDefault: v.id === id })));
  };

  const addVehicle = (vehicleData: Omit<CustomerVehicle, 'id'>) => {
    const newId = `veh_${Date.now()}`;
    const newVehicle: CustomerVehicle = { ...vehicleData, id: newId };
    setVehicles((prev) => [newVehicle, ...prev]);
    setActiveVehicleIdState(newId);
    showToast('success', 'Vehicle Added / వాహనం జోడించబడింది', `${newVehicle.make} ${newVehicle.model} (${newVehicle.regNumber}) added.`);
  };

  const removeVehicle = (id: string) => {
    setVehicles((prev) => prev.filter((v) => v.id !== id));
    showToast('info', 'Vehicle Removed', 'Vehicle profile deleted.');
  };

  // Notifications
  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notificationId: id }),
    }).catch(() => {});
  };

  const markAllNotificationsRead = (userId: string) => {
    setNotifications((prev) => prev.map((n) => (n.userId === userId ? { ...n, read: true } : n)));
    fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    }).catch(() => {});
  };

  const matchesNotificationRole = (n: AppNotification, userRole: UserRole, userId?: string) => {
    if (userRole === 'guest') return false;
    if (userRole === 'super_admin') return n.userRole === 'super_admin' || n.userRole === 'village_admin';
    if (userRole === 'provider') {
      return n.userRole === 'provider' && (!userId || n.userId === 'p_1' || n.userId === userId);
    }
    if (userRole === 'customer') {
      return n.userRole === 'customer' && (!userId || n.userId === 'cust_101' || n.userId === userId);
    }
    return n.userRole === userRole;
  };

  const getNotificationsForRole = (userRole: UserRole, userId?: string): AppNotification[] => {
    return notifications.filter((n) => matchesNotificationRole(n, userRole, userId));
  };

  const getUnreadCountForRole = (userRole: UserRole, userId?: string): number => {
    return notifications.filter((n) => !n.read && matchesNotificationRole(n, userRole, userId)).length;
  };

  const markAllNotificationsReadForRole = (userRole: UserRole, userId?: string) => {
    setNotifications((prev) =>
      prev.map((n) => (matchesNotificationRole(n, userRole, userId) ? { ...n, read: true } : n))
    );
    fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    }).catch(() => {});
  };

  const clearNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    fetch(`/api/notifications?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }).catch(() => {});
  };

  const clearAllNotificationsForRole = (userRole: UserRole, userId?: string) => {
    setNotifications((prev) => prev.filter((n) => !matchesNotificationRole(n, userRole, userId)));
    fetch('/api/notifications', {
      method: 'DELETE',
    }).catch(() => {});
  };

  // Provider Services CRUD (with starting prices & descriptions)
  const addProviderService = (providerId: string, service: Omit<ServiceItem, 'id'>): string => {
    const newId = `srv_${Date.now()}`;
    const numericPrice =
      typeof service.startingPrice === 'number' && !isNaN(service.startingPrice)
        ? service.startingPrice
        : parseFloat(String(service.price || '0').replace(/[^0-9.]/g, '')) || 0;
    const formattedPrice = numericPrice > 0 ? `₹${numericPrice.toLocaleString('en-IN')}` : service.price || '₹199';

    const newService: ServiceItem = {
      ...service,
      id: newId,
      price: formattedPrice,
      startingPrice: numericPrice > 0 ? numericPrice : undefined,
    };

    setProviders((prev) =>
      prev.map((p) => (p.id === providerId ? { ...p, services: [newService, ...p.services] } : p))
    );
    void (async () => {
      try {
        const res = await fetch('/api/provider/services', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            providerId,
            name: service.name,
            teluguName: service.teluguName,
            description: service.description,
            startingPrice: numericPrice > 0 ? numericPrice : 199,
            unit: service.unit,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setProviders((prev) =>
            prev.map((p) => (p.id === providerId ? { ...p, services: p.services.filter((s) => s.id !== newId) } : p))
          );
          showToast('error', 'Save Failed', data.error || 'Could not save new service to server.');
          return;
        }
        if (data.service?.id) {
          setProviders((prev) =>
            prev.map((p) =>
              p.id === providerId
                ? { ...p, services: p.services.map((s) => (s.id === newId ? data.service : s)) }
                : p
            )
          );
        }
        showToast('success', 'Service Added / సేవ జోడించబడింది', `"${service.name}" starting at ${formattedPrice} is now live for customers.`);
      } catch {
        showToast('error', 'Save Failed', 'Network error while adding service.');
      }
    })();
    return newId;
  };

  const updateProviderService = (
    providerId: string,
    serviceId: string,
    updates: Partial<ServiceItem>
  ) => {
    setProviders((prev) =>
      prev.map((p) => {
        if (p.id !== providerId) return p;
        return {
          ...p,
          services: p.services.map((s) => {
            if (s.id !== serviceId) return s;
            const merged = { ...s, ...updates };
            if (typeof updates.startingPrice === 'number' && !isNaN(updates.startingPrice)) {
              merged.price = `₹${updates.startingPrice.toLocaleString('en-IN')}`;
            } else if (updates.price) {
              const parsed = parseFloat(String(updates.price).replace(/[^0-9.]/g, ''));
              if (!isNaN(parsed) && parsed > 0) {
                merged.startingPrice = parsed;
                merged.price = `₹${parsed.toLocaleString('en-IN')}`;
              }
            }
            return merged;
          }),
        };
      })
    );
    void (async () => {
      try {
        const res = await fetch('/api/provider/services', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            providerId,
            serviceId,
            name: updates.name,
            teluguName: updates.teluguName,
            description: updates.description,
            startingPrice: updates.startingPrice,
            unit: updates.unit,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          showToast('error', 'Update Failed', data.error || 'Could not update service.');
          return;
        }
        showToast('success', 'Service Updated / సేవ నవీకరించబడింది', 'Service details and starting price saved.');
      } catch {
        showToast('error', 'Update Failed', 'Network error while updating service.');
      }
    })();
  };

  const removeProviderService = (providerId: string, serviceId: string) => {
    setProviders((prev) =>
      prev.map((p) =>
        p.id === providerId
          ? {
              ...p,
              services: p.services.filter((s) => s.id !== serviceId),
              featuredServiceIds: p.featuredServiceIds?.filter((id) => id !== serviceId),
            }
          : p
      )
    );
    void (async () => {
      try {
        const res = await fetch(
          `/api/provider/services?providerId=${encodeURIComponent(providerId)}&serviceId=${encodeURIComponent(serviceId)}`,
          { method: 'DELETE' }
        );
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          showToast('error', 'Delete Failed', data.error || 'Could not remove service.');
          return;
        }
        showToast('info', 'Service Removed', 'Service has been removed from your active offerings.');
      } catch {
        showToast('error', 'Delete Failed', 'Network error while removing service.');
      }
    })();
  };

  const toggleProviderFeaturedService = (providerId: string, serviceId: string) => {
    const targetProvider = providers.find((p) => p.id === providerId);
    if (!targetProvider) return;

    const currentFeatured =
      targetProvider.featuredServiceIds !== undefined
        ? targetProvider.featuredServiceIds
        : targetProvider.services.slice(0, 3).map((s) => s.id);

    const isAlreadyFeatured = currentFeatured.includes(serviceId);

    if (!isAlreadyFeatured && currentFeatured.length >= 3) {
      showToast(
        'error',
        'Top 3 Limit Reached / గరిష్టంగా 3 సేవలు మాత్రమే',
        'You can pin up to 3 favourite services on your customer card. Unstar one first to replace it.'
      );
      return;
    }

    const nextFeatured = isAlreadyFeatured
      ? currentFeatured.filter((id) => id !== serviceId)
      : [...currentFeatured, serviceId];

    setProviders((prev) =>
      prev.map((p) =>
        p.id === providerId ? { ...p, featuredServiceIds: nextFeatured } : p
      )
    );

    fetch('/api/provider/services', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ providerId, serviceId, toggleFeatured: true }),
    }).catch(() => {});

    showToast(
      'success',
      isAlreadyFeatured ? 'Removed from Card Showcase' : 'Added to Top 3 Showcase ★',
      isAlreadyFeatured
        ? 'Service unpinned from customer preview card.'
        : `Now showcasing ${nextFeatured.length}/3 favourite services on customer cards.`
    );
  };

  // Server-side source of truth for Monthly Reward Progress
  const getMonthlyRewardProgress = (
    customerId: string,
    customMonth?: number,
    customYear?: number
  ): MonthlyProgressResult => {
    const targetMonth = customMonth || 11; // Default to Nov 2026 for benchmark
    const targetYear = customYear || 2026;

    // Strict filter: only unique completed services where provider confirmed & actual amount > 0
    const matchingCompletions = serviceCompletions.filter(
      (c) =>
        c.customerId === customerId &&
        c.month === targetMonth &&
        c.year === targetYear &&
        c.providerConfirmation === true &&
        c.actualAmount > 0 &&
        c.status === 'verified'
    );

    // Deduplicate by bookingId strictly
    const uniqueBookingsMap = new Map<string, ServiceCompletionRecord>();
    matchingCompletions.forEach((c) => {
      if (!uniqueBookingsMap.has(c.bookingId)) {
        uniqueBookingsMap.set(c.bookingId, c);
      }
    });

    const eligibleCount = uniqueBookingsMap.size;
    const required = rewardConfig.requiredCompletedServices || 10;
    const progressPercent = Math.min(100, Math.round((eligibleCount / required) * 100));
    const remainingCount = Math.max(0, required - eligibleCount);
    const rewardUnlocked = eligibleCount >= required;

    // Check if already claimed for this month
    const activeClaim = rewardClaims.find(
      (c) => c.customerId === customerId && c.month === targetMonth && c.year === targetYear
    );
    const claimed = Boolean(activeClaim && activeClaim.status !== 'rejected');

    return {
      month: targetMonth,
      year: targetYear,
      monthName: MONTH_NAMES[targetMonth - 1] || 'Month',
      eligibleServiceCount: eligibleCount,
      requiredCount: required,
      progressPercent,
      remainingCount,
      rewardUnlocked,
      claimed,
      activeClaim,
      completions: Array.from(uniqueBookingsMap.values()),
    };
  };

  // Customer Claims 1 of 3 Rewards
  const claimMonthlyReward = (
    customerId: string,
    rewardId: string,
    allowDemoClaim = false
  ): { success: boolean; claimId?: string; voucherCode?: string; error?: string } => {
    const progress = getMonthlyRewardProgress(customerId);

    if (!progress.rewardUnlocked && !allowDemoClaim) {
      showToast('error', 'Eligibility Not Met', `You need 10 completed services this month to unlock a reward. Current: ${progress.eligibleServiceCount}/10.`);
      return { success: false, error: 'Ineligible' };
    }

    if (progress.claimed && !allowDemoClaim) {
      showToast('info', 'Reward Already Claimed', `You have already claimed your reward for ${progress.monthName} ${progress.year} (Claim ID: ${progress.activeClaim?.uniqueClaimId}).`);
      return { success: false, error: 'Already claimed' };
    }

    const rewardDef = rewardDefinitions.find((r) => r.id === rewardId) || rewardDefinitions[0];
    if (!rewardDef || !rewardDef.active) {
      showToast('error', 'Reward Unavailable', 'Selected reward is currently out of stock or inactive.');
      return { success: false, error: 'Invalid reward' };
    }

    const claimCounter = rewardClaims.length + 1;
    const uniqueClaimId = `CLM-${progress.year}${String(progress.month).padStart(2, '0')}-${String(claimCounter).padStart(3, '0')}`;
    const voucherCode = `SEVA-${Math.floor(10000 + Math.random() * 89999)}`;
    const totalAmount = progress.completions.reduce((acc, c) => acc + c.actualAmount, 0);
    const contributingIds = progress.completions.map((c) => c.bookingId);

    const newClaim: RewardClaim = {
      id: `claim_${Date.now()}`,
      uniqueClaimId,
      customerId,
      customerName: 'K. Srinivasa Rao (Ravi Teja)',
      customerPhone: '9848111222',
      month: progress.month,
      year: progress.year,
      rewardId: rewardDef.id,
      rewardName: rewardDef.name,
      rewardTitle: rewardDef.name,
      voucherCode,
      redemptionCode: voucherCode,
      status: rewardConfig.approvalRequired ? 'pending_admin_approval' : 'approved',
      requestedAt: `${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} at ${new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`,
      contributingBookingsCount: allowDemoClaim ? 10 : progress.eligibleServiceCount,
      totalServiceAmount: totalAmount,
      contributingBookingIds: contributingIds,
    };

    setRewardClaims((prev) => [newClaim, ...prev]);

    fetch('/api/rewards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rewardId, month: 11, year: 2026 }),
    }).catch(() => {});

    // Audit Log
    const audit: RewardAuditLog = {
      id: `aud_${Date.now()}`,
      actorId: customerId,
      actorName: 'Ravi Teja (Customer)',
      actorRole: 'customer',
      action: 'CLAIM_SUBMITTED',
      entityId: uniqueClaimId,
      newStatus: newClaim.status,
      notes: `Claim submitted for ${rewardDef.name}. Services verified. Total services value: ₹${totalAmount.toLocaleString('en-IN')}`,
      timestamp: newClaim.requestedAt,
    };
    setRewardAuditLogs((prev) => [audit, ...prev]);

    // Admin Notification
    const notif: AppNotification = {
      id: `notif_${Date.now()}`,
      userId: 'v_admin_kaza',
      userRole: 'village_admin',
      title: '🎁 New Reward Claim Requires Approval',
      message: `Ravi Teja submitted claim ${uniqueClaimId} for ${rewardDef.name} with 10 completed bookings (₹${totalAmount.toLocaleString('en-IN')}).`,
      type: 'reward',
      timestamp: 'Just now',
      read: false,
      actionUrl: '/dashboard/village-admin?tab=rewards',
    };
    setNotifications((prev) => [notif, ...prev]);

    showToast(
      'success',
      '🎉 Free Reward Claimed! / రివార్డ్ క్లెయిమ్ విజయవంతం!',
      `Voucher ${voucherCode} issued for "${rewardDef.name}" (Claim #${uniqueClaimId}).`
    );

    return { success: true, claimId: uniqueClaimId, voucherCode };
  };

  // Admin Approves Claim
  const adminApproveRewardClaim = (claimId: string, adminId = 'v_admin_kaza', adminName = 'Local Admin') => {
    const code = `RW-${Math.floor(10000 + Math.random() * 90000)}`;
    const nowStr = `${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} at ${new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;

    let targetClaim: RewardClaim | undefined;
    setRewardClaims((prev) =>
      prev.map((c) => {
        if (c.id === claimId || c.uniqueClaimId === claimId) {
          targetClaim = {
            ...c,
            status: 'approved',
            approvedBy: adminName,
            approvedAt: nowStr,
            redemptionCode: code,
          };
          return targetClaim;
        }
        return c;
      })
    );

    if (targetClaim) {
      // Audit log
      const audit: RewardAuditLog = {
        id: `aud_${Date.now()}`,
        actorId: adminId,
        actorName: adminName,
        actorRole: 'admin',
        action: 'APPROVE_CLAIM',
        entityId: targetClaim.uniqueClaimId,
        previousStatus: 'pending_admin_approval',
        newStatus: 'approved',
        notes: `Approved by ${adminName}. Generated voucher code ${code}.`,
        timestamp: nowStr,
      };
      setRewardAuditLogs((prev) => [audit, ...prev]);

      // Notify customer
      const notif: AppNotification = {
        id: `notif_${Date.now()}`,
        userId: targetClaim.customerId,
        userRole: 'customer',
        title: '✅ Monthly Reward Approved!',
        message: `Your reward "${targetClaim.rewardName}" is approved! Use Voucher Code: ${code} at any partner workshop.`,
        type: 'reward',
        timestamp: 'Just now',
        read: false,
        actionUrl: '/rewards',
      };
      setNotifications((prev) => [notif, ...prev]);

      showToast('success', 'Claim Approved / రివార్డ్ ఆమోదించబడింది', `Claim ${targetClaim.uniqueClaimId} approved. Voucher code: ${code}`);
    }

    void fetch('/api/rewards', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'approve', claimId }),
    }).catch(() => {});
  };

  // Admin Rejects Claim
  const adminRejectRewardClaim = (claimId: string, reason: string, adminId = 'v_admin_kaza', adminName = 'Local Admin') => {
    const nowStr = `${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;

    let targetClaim: RewardClaim | undefined;
    setRewardClaims((prev) =>
      prev.map((c) => {
        if (c.id === claimId || c.uniqueClaimId === claimId) {
          targetClaim = {
            ...c,
            status: 'rejected',
            approvedBy: adminName,
            approvedAt: nowStr,
            rejectedReason: reason,
          };
          return targetClaim;
        }
        return c;
      })
    );

    if (targetClaim) {
      const audit: RewardAuditLog = {
        id: `aud_${Date.now()}`,
        actorId: adminId,
        actorName: adminName,
        actorRole: 'admin',
        action: 'REJECT_CLAIM',
        entityId: targetClaim.uniqueClaimId,
        previousStatus: 'pending_admin_approval',
        newStatus: 'rejected',
        notes: `Rejected with reason: "${reason}" by ${adminName}`,
        timestamp: nowStr,
      };
      setRewardAuditLogs((prev) => [audit, ...prev]);

      const notif: AppNotification = {
        id: `notif_${Date.now()}`,
        userId: targetClaim.customerId,
        userRole: 'customer',
        title: '❌ Reward Claim Rejected',
        message: `Your claim ${targetClaim.uniqueClaimId} was rejected. Reason: ${reason}`,
        type: 'reward',
        timestamp: 'Just now',
        read: false,
        actionUrl: '/rewards',
      };
      setNotifications((prev) => [notif, ...prev]);

      showToast('error', 'Claim Rejected', `Claim ${targetClaim.uniqueClaimId} has been rejected.`);
    }

    void fetch('/api/rewards', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reject', claimId, reason }),
    }).catch(() => {});
  };

  // Fulfilment: Mark Reward as Redeemed
  const markRewardRedeemed = (claimId: string, fulfilledBy = 'Partner Auto Workshop') => {
    const nowStr = `${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} at ${new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;

    setRewardClaims((prev) =>
      prev.map((c) =>
        c.id === claimId || c.uniqueClaimId === claimId
          ? {
              ...c,
              status: 'redeemed',
              redeemedAt: nowStr,
              redeemedBy: fulfilledBy,
            }
          : c
      )
    );

    const audit: RewardAuditLog = {
      id: `aud_${Date.now()}`,
      actorId: 'system',
      actorName: fulfilledBy,
      actorRole: 'provider',
      action: 'FULFILL_REWARD',
      entityId: claimId,
      previousStatus: 'approved',
      newStatus: 'redeemed',
      notes: `Voucher redeemed and service fulfilled by ${fulfilledBy}.`,
      timestamp: nowStr,
    };
    setRewardAuditLogs((prev) => [audit, ...prev]);

    fetch('/api/rewards', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'redeem', claimId, fulfilledBy }),
    }).catch(() => {});

    showToast('success', 'Reward Redeemed / రివార్డ్ పూర్తయింది', `Claim marked as successfully redeemed by ${fulfilledBy}.`);
  };

  // Super Admin updates config
  const updateRewardConfig = (newConfig: Partial<RewardSystemConfig>, actorId = 'super_admin_ap', actorName = 'Super Admin') => {
    setRewardConfig((prev) => ({ ...prev, ...newConfig }));
    fetch('/api/rewards', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'update_config',
        requiredCompletedServices: newConfig.servicesRequiredCount || newConfig.requiredCompletedServices,
        resetDayOfMonth: newConfig.resetDayOfMonth,
        enabled: newConfig.enabled,
      }),
    }).catch(() => {});
    const audit: RewardAuditLog = {
      id: `aud_${Date.now()}`,
      actorId,
      actorName,
      actorRole: 'super_admin',
      action: 'UPDATE_CONFIG',
      entityId: 'SYSTEM_CONFIG',
      notes: `Updated required service threshold to ${newConfig.requiredCompletedServices ?? rewardConfig.requiredCompletedServices}`,
      timestamp: new Date().toLocaleTimeString(),
    };
    setRewardAuditLogs((prev) => [audit, ...prev]);
    showToast('success', 'Configuration Updated', 'Monthly reward program parameters updated.');
  };

  const updateRewardDefinition = (rewardId: string, updates: Partial<RewardDefinition>) => {
    setRewardDefinitions((prev) =>
      prev.map((r) => (r.id === rewardId ? { ...r, ...updates } : r))
    );
  };

  // Support & Feedback Management
  const createSupportTicket = async (
    data: Omit<SupportTicket, 'id' | 'ticketCode' | 'createdAt' | 'status'>
  ): Promise<SupportTicket | null> => {
    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok || !payload.ticket) {
        showToast('error', 'Submission Failed', payload.error || 'Could not submit your suggestion or complaint.');
        return null;
      }
      const created: SupportTicket = payload.ticket;
      setSupportTickets((prev) => [created, ...prev]);

      const notif: AppNotification = {
        id: `notif_${Date.now()}`,
        userId: created.customerId,
        userRole: (created.accountType as UserRole) || role,
        title: `Submitted (#${created.ticketCode})`,
        message: `Your ${created.category === 'suggestion' ? 'suggestion' : 'complaint'} has been sent to the administration team.`,
        type: 'system',
        timestamp: 'Just now',
        read: false,
        actionUrl: '/support?tab=track',
      };
      setNotifications((prev) => [notif, ...prev]);
      showToast('success', 'Submitted Successfully', `Reference ID #${created.ticketCode} generated.`);
      return created;
    } catch {
      showToast('error', 'Network Error', 'Unable to reach support server. Please try again.');
      return null;
    }
  };

  const updateSupportTicket = async (
    ticketId: string,
    updates: Partial<SupportTicket>,
    adminName = 'Admin'
  ): Promise<boolean> => {
    try {
      const res = await fetch('/api/support', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId,
          status: updates.status === 'open' ? 'submitted' : updates.status,
          adminResponse: updates.adminResponse,
          internalNote: updates.internalNote,
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok || !payload.ticket) {
        showToast('error', 'Update Failed', payload.error || 'Could not update support submission.');
        return false;
      }
      const updatedTicket: SupportTicket = payload.ticket;
      setSupportTickets((prev) =>
        prev.map((t) => (t.id === ticketId || t.ticketCode === ticketId ? updatedTicket : t))
      );
      showToast('success', 'Submission Updated', `Ticket #${updatedTicket.ticketCode} updated by ${adminName}.`);
      return true;
    } catch {
      showToast('error', 'Network Error', 'Could not update support submission.');
      return false;
    }
  };

  // Helper for enquiry status customer notification
  const pushBookingStatusNotification = (
    booking: Enquiry | undefined,
    status: Enquiry['status'],
    extraMessage?: string
  ) => {
    if (!booking) return;
    const cid = booking.customerId || 'cust_101';
    let title = 'Booking Status Updated';
    let message = `Booking #${booking.id} (${booking.serviceRequested}) is now ${status.replace('_', ' ')}.`;

    if (status === 'accepted') {
      title = '✅ Booking Request Accepted!';
      message = `${booking.targetName} accepted your request #${booking.id} for "${booking.serviceRequested}".`;
    } else if (status === 'in_progress') {
      title = '🔧 Work Started (In Progress)';
      message = `${booking.targetName} has started work on booking #${booking.id} ("${booking.serviceRequested}").`;
    } else if (status === 'completed') {
      title = '🏁 Service Completed & Billed';
      message = extraMessage || `${booking.targetName} completed booking #${booking.id} ("${booking.serviceRequested}"). Tap to review & verify.`;
    } else if (status === 'rejected' || status === 'cancelled') {
      title = status === 'rejected' ? '❌ Request Declined' : '⚠️ Booking Cancelled';
      message = `Your booking #${booking.id} ("${booking.serviceRequested}") with ${booking.targetName} was ${status}.`;
    } else if (status === 'new') {
      title = '🕒 Request Moved to Pending';
      message = `Booking #${booking.id} ("${booking.serviceRequested}") is queued under New / Pending.`;
    }

    const custNotif: AppNotification = {
      id: `notif_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      userId: cid,
      userRole: 'customer',
      title,
      message,
      type: 'booking',
      timestamp: 'Just now',
      read: false,
      actionUrl: '/dashboard/customer',
      link: '/orders',
    };
    setNotifications((prev) => [custNotif, ...prev]);
  };

  // Bookings Management
  const addEnquiry = (data: Omit<Enquiry, 'id' | 'createdAt' | 'status'>): string => {
    const newId = `BK-${Math.floor(200 + Math.random() * 800)}`;
    const newEnquiry: Enquiry = {
      ...data,
      id: newId,
      status: 'new',
      createdAt: 'Just now',
      vehicleDetails: data.vehicleDetails || undefined,
    };

    setEnquiries((prev) => [newEnquiry, ...prev]);
    if (data.targetId) {
      setBookingCounts((prev) => ({
        ...prev,
        [data.targetId]: (prev[data.targetId] || 0) + 1,
      }));
    }

    fetch('/api/enquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newEnquiry),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (payload?.enquiry) {
          setEnquiries((prev) =>
            prev.map((e) => (e.id === newId ? payload.enquiry : e))
          );
        }
      })
      .catch(() => {});

    // Notify target Provider / Business
    const targetRole: UserRole = data.targetType === 'business' ? 'business' : 'provider';
    const providerNotif: AppNotification = {
      id: `notif_prov_${Date.now()}`,
      userId: data.targetId || 'p_1',
      userRole: targetRole,
      title: `📩 New Service Enquiry (#${newId})`,
      message: `${data.customerName} requested "${data.serviceRequested}" in ${data.villageName || 'Local Area'}. Tap to accept or manage.`,
      type: 'booking',
      timestamp: 'Just now',
      read: false,
      actionUrl: targetRole === 'business' ? '/dashboard/business?tab=orders' : '/dashboard/provider?tab=requests',
    };

    // Confirm to Customer
    const customerNotif: AppNotification = {
      id: `notif_cust_${Date.now() + 1}`,
      userId: data.customerId || 'cust_101',
      userRole: 'customer',
      title: `📅 Booking Submitted (#${newId})`,
      message: `Your enquiry for "${data.serviceRequested}" was sent to ${data.targetName}. Track status updates live.`,
      type: 'booking',
      timestamp: 'Just now',
      read: false,
      actionUrl: '/dashboard/customer',
    };

    setNotifications((prev) => [providerNotif, customerNotif, ...prev]);

    showToast(
      'success',
      'Booking Scheduled / బుకింగ్ నిర్ధారించబడింది!',
      `Booking #${newId} for "${data.serviceRequested}" has been sent to ${data.targetName}.`
    );
    return newId;
  };

  const initiateContactLead = async (params: {
    interactionType: 'call' | 'whatsapp';
    targetType: 'provider' | 'business' | 'property';
    targetId: string;
    targetName: string;
    listingId?: string;
    villageId: string;
    villageName: string;
    serviceRequested: string;
    phone: string;
    whatsappMessage?: string;
  }): Promise<boolean> => {
    if (!isLoggedIn || !currentUser || role === 'guest') {
      showToast('info', 'Sign In Required', 'Please sign in to contact this partner.');
      if (typeof window !== 'undefined') {
        window.location.href = '/auth/login';
      }
      return false;
    }

    const cleanCustomerPhone = (currentUser.phone || '').replace(/\D/g, '');
    if (!currentUser.name || currentUser.name.trim().length < 2 || cleanCustomerPhone.length < 7) {
      showToast(
        'error',
        'Complete Profile Required',
        'Please add your name and mobile number in Edit Profile before contacting.'
      );
      if (typeof window !== 'undefined') {
        window.location.href = '/settings/edit-profile';
      }
      return false;
    }

    const openTargetContact = () => {
      if (typeof window === 'undefined') return;
      const digits = (params.phone || '').replace(/\D/g, '');
      if (params.interactionType === 'call') {
        window.location.href = `tel:${digits.length >= 10 ? `+91${digits.slice(-10)}` : params.phone}`;
      } else {
        const waDigits = digits.length === 10 ? `91${digits}` : digits;
        const msg =
          params.whatsappMessage ||
          `Hello ${params.targetName}, I found your listing on A to Z Services and would like to enquire about ${params.serviceRequested}.`;
        window.open(`https://wa.me/${waDigits}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
      }
    };

    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          customerName: currentUser.name.trim(),
          customerPhone: cleanCustomerPhone,
          targetType: params.targetType,
          targetId: params.targetId,
          targetName: params.targetName,
          listingId: params.listingId,
          interactionType: params.interactionType,
          villageId: params.villageId || currentUser.villageId || 'v_kaza',
          villageName: params.villageName || currentUser.villageName || 'Kaza',
          serviceRequested: params.serviceRequested,
          location: currentUser.villageName || params.villageName || 'Kaza',
          message:
            params.interactionType === 'call'
              ? `Initiated phone call enquiry via Call Now button`
              : `Initiated WhatsApp enquiry via WhatsApp button`,
          urgent: false,
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast('error', 'Contact Failed', payload.error || 'Unable to record contact lead.');
        return false;
      }
      if (payload?.enquiry) {
        setEnquiries((prev) =>
          prev.some((e) => e.id === payload.enquiry.id) ? prev : [payload.enquiry, ...prev]
        );
      }
      setBookingCounts((prev) => ({
        ...prev,
        [params.targetId]: (prev[params.targetId] || 0) + 1,
      }));
      openTargetContact();
      return true;
    } catch {
      openTargetContact();
      return false;
    }
  };

  const updateEnquiryStatus = (id: string, status: Enquiry['status']) => {
    const target = enquiries.find((item) => item.id === id);
    setEnquiries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item))
    );
    pushBookingStatusNotification(target, status);
    fetch('/api/enquiries', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    }).catch(() => {});
    showToast('info', 'Status Updated / స్థితి నవీకరించబడింది', `Booking #${id} status changed to ${status.replace('_', ' ').toUpperCase()}`);
  };

  const acceptBooking = (id: string) => {
    const target = enquiries.find((item) => item.id === id);
    setEnquiries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: 'accepted' } : item))
    );
    pushBookingStatusNotification(target, 'accepted');
    fetch('/api/enquiries', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: 'accepted' }),
    }).catch(() => {});
    showToast('success', 'Booking Accepted / బుకింగ్ ఆమోదించబడింది!', `Booking #${id} has been accepted by provider.`);
  };

  const rejectBooking = (id: string) => {
    const target = enquiries.find((item) => item.id === id);
    setEnquiries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: 'rejected' } : item))
    );
    pushBookingStatusNotification(target, 'rejected');
    fetch('/api/enquiries', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: 'rejected' }),
    }).catch(() => {});
    showToast('error', 'Booking Declined / తిరస్కరించబడింది', `Booking #${id} has been declined.`);
  };

  const startBooking = (id: string) => {
    const target = enquiries.find((item) => item.id === id);
    setEnquiries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: 'in_progress' } : item))
    );
    pushBookingStatusNotification(target, 'in_progress');
    fetch('/api/enquiries', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: 'in_progress' }),
    }).catch(() => {});
    showToast('info', 'Service In Progress / సేవ ప్రారంభమైంది', `Technician has started work on #${id}.`);
  };

  // Provider explicitly completes job with notes & actual amount
  const completeBooking = (
    id: string,
    workDescription: string,
    amountCharged: number,
    completionNotes = '',
    providerConfirmation = true
  ) => {
    const formattedAmount = `₹${amountCharged.toLocaleString('en-IN')}`;
    const completedAt = `${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} at ${new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;

    const existingBooking = enquiries.find((item) => item.id === id);
    const completedBooking: Enquiry | undefined = existingBooking
      ? {
          ...existingBooking,
          status: 'completed',
          workDescription,
          amountCharged,
          amount: formattedAmount,
          completedAt,
          completionConfirmedByProvider: providerConfirmation,
          completionNotes,
          eligibleForReward: true,
          reviewSubmitted: false,
        }
      : undefined;

    setEnquiries((prev) =>
      prev.map((item) => (item.id === id && completedBooking ? completedBooking : item))
    );

    if (completedBooking && providerConfirmation) {
      fetch('/api/enquiries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          status: 'completed',
          workDescription,
          amountCharged,
          completionNotes,
          providerConfirmation,
        }),
      }).catch(() => {});
      // Create new ServiceCompletionRecord
      const newCompletion: ServiceCompletionRecord = {
        id: `CMP-${Date.now()}`,
        bookingId: completedBooking.id,
        customerId: completedBooking.customerId || 'cust_101',
        customerName: completedBooking.customerName || 'K. Srinivasa Rao (Ravi Teja)',
        customerPhone: completedBooking.customerPhone || '9848111222',
        providerId: completedBooking.targetId || 'p_1',
        providerName: completedBooking.targetName || 'Automotive Provider',
        serviceId: 'srv_completed',
        serviceName: completedBooking.serviceRequested,
        vehicleDetails: completedBooking.vehicleDetails || 'Registered Vehicle',
        actualAmount: amountCharged,
        completionNotes: completionNotes || workDescription,
        providerConfirmation: true,
        completedAt,
        month: 11, // November 2026
        year: 2026,
        status: 'verified',
      };

      setServiceCompletions((prev) => [newCompletion, ...prev]);

      // Calculate new monthly progress to check if reward milestone (10) was just reached!
      const cid = completedBooking.customerId || 'cust_101';
      const currentProgress = getMonthlyRewardProgress(cid);
      const newCount = currentProgress.eligibleServiceCount + 1;

      setLastCompletionEvent({
        bookingId: completedBooking.id,
        customerId: cid,
        newCount,
        requiredCount: rewardConfig.requiredCompletedServices,
        timestamp: Date.now(),
      });

      if (newCount >= rewardConfig.requiredCompletedServices) {
        // Dispatch reward milestone notification
        const milestoneNotif: AppNotification = {
          id: `notif_${Date.now()}`,
          userId: completedBooking.customerId || 'cust_101',
          userRole: 'customer',
          title: '🎉 10 Services Completed! Free Reward Unlocked!',
          message: 'Congratulations! You have completed 10 eligible services this month. Tap to choose your FREE reward!',
          type: 'reward',
          timestamp: 'Just now',
          read: false,
          actionUrl: '/rewards',
        };
        setNotifications((prev) => [milestoneNotif, ...prev]);

        showToast(
          'success',
          '🏆 Monthly 10-Service Milestone Unlocked!',
          `Customer ${completedBooking.customerName} reached 10 completed services! Free Reward unlocked.`
        );
      } else {
        pushBookingStatusNotification(
          completedBooking,
          'completed',
          `${completedBooking.targetName} completed #${completedBooking.id} (${completedBooking.serviceRequested}) for ${formattedAmount}. Rate your experience!`
        );
        showToast(
          'success',
          'Service Completed / సేవ పూర్తయింది!',
          `Booking #${id} marked as completed for ${formattedAmount}. ${rewardConfig.requiredCompletedServices - newCount} more services to unlock free reward!`
        );
      }
    }
  };

  const submitBookingReview = (bookingId: string, rating: number, comment: string): boolean => {
    const booking = enquiries.find((e) => e.id === bookingId);
    if (!booking) {
      showToast('error', 'Booking Not Found', 'Could not locate booking details.');
      return false;
    }

    if (booking.status !== 'completed') {
      showToast('error', 'Service Not Completed', 'Reviews can only be submitted after the service provider confirms job completion.');
      return false;
    }

    if (booking.reviewSubmitted) {
      showToast('info', 'Review Already Submitted', 'You have already submitted a review for this booking.');
      return false;
    }

    setEnquiries((prev) =>
      prev.map((item) =>
        item.id === bookingId
          ? {
              ...item,
              reviewSubmitted: true,
              rating,
              reviewComment: comment,
            }
          : item
      )
    );

    if (booking.targetType === 'provider') {
      setProviders((prev) =>
        prev.map((p) => {
          if (p.id === booking.targetId) {
            const newReview = {
              id: `rev_${Date.now()}`,
              author: booking.customerName || 'Verified A to Z Services Customer',
              rating,
              date: 'Just now',
              comment,
            };
            const updatedReviews = [newReview, ...p.reviewsList];
            const newCount = p.reviewCount + 1;
            const newRating = Number(((p.rating * p.reviewCount + rating) / newCount).toFixed(1));
            return {
              ...p,
              reviewsList: updatedReviews,
              reviewCount: newCount,
              rating: newRating,
            };
          }
          return p;
        })
      );
    }

    fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookingId, rating, comment }),
    }).catch(() => {});

    showToast('success', 'Verified Review Published / రేటింగ్ నమోదయింది!', 'Thank you for rating your service experience.');
    return true;
  };

  const addProperty = (property: Omit<PropertyListing, 'id' | 'status'>): string => {
    const newId = `prop_${Date.now()}`;
    const newListing: PropertyListing = {
      ...property,
      id: newId,
      status: 'active',
    };
    setProperties((prev) => [newListing, ...prev]);
    fetch('/api/properties', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(property),
    }).catch(() => {});
    showToast('success', 'Property Published! / ప్రాపర్టీ పోస్ట్ చేయబడింది', 'Your local property listing is now live with 0% fee.');
    return newId;
  };

  const addPromoAd = (ad: Omit<PromoCarouselAd, 'id'>): string => {
    const newId = `ad_${Date.now()}`;
    const newAd: PromoCarouselAd = { ...ad, id: newId };
    setPromoAds((prev) => [newAd, ...prev]);
    fetch('/api/promo-ads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(ad),
    }).catch(() => {});
    return newId;
  };

  const updateProviderProfile = async (
    providerId: string,
    updates: Partial<ServiceProvider>
  ): Promise<boolean> => {
    setProviders((prev) =>
      prev.map((p) => {
        if (p.id !== providerId) return p;
        return {
          ...p,
          ...updates,
          ...(updates.name ? { teluguName: updates.name } : {}),
          ...(updates.category ? { categoryTelugu: updates.category } : {}),
          ...(updates.workingHours ? { workingHoursTelugu: updates.workingHours } : {}),
          ...(updates.about ? { aboutTelugu: updates.about } : {}),
        };
      })
    );
    try {
      const res = await fetch('/api/provider/services', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update_profile', providerId, ...updates }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast('error', 'Save Failed', data.error || 'Unable to save business profile.');
        return false;
      }
      if (data.provider) {
        setProviders((prev) =>
          prev.some((p) => p.id === providerId)
            ? prev.map((p) => (p.id === providerId ? data.provider : p))
            : [data.provider, ...prev]
        );
      }
      showToast('success', 'Business Profile Saved', 'Your profile details and contact preferences are now updated.');
      return true;
    } catch {
      showToast('error', 'Save Failed', 'Network error while saving business profile.');
      return false;
    }
  };

  const syncProviderAvatar = (providerId: string, avatarUrl: string) => {
    setProviders((prev) =>
      prev.map((p) => (p.id === providerId ? { ...p, avatar: avatarUrl } : p))
    );
  };

  const toggleFavorite = (type: 'providers' | 'businesses' | 'properties', id: string) => {
    setFavorites((prev) => {
      const list = prev[type];
      const exists = list.includes(id);
      const updatedList = exists ? list.filter((item) => item !== id) : [...list, id];
      const next = { ...prev, [type]: updatedList };
      try {
        window.localStorage.setItem(`a2z_favorites_${currentUser?.id || 'guest'}`, JSON.stringify(next));
      } catch {}
      return next;
    });
    if (isLoggedIn && role !== 'guest') {
      fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, id }),
      }).catch(() => {});
    }
  };

  const approvePendingItem = (id: string) => {
    setPendingApprovals((prev) => prev.filter((item) => item.id !== id));
    showToast('success', 'Item Approved', 'The pending listing or provider verification has been approved.');
    void fetch('/api/admin', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, decision: 'approve' }),
    }).catch(() => {});
  };

  const rejectPendingItem = (id: string) => {
    setPendingApprovals((prev) => prev.filter((item) => item.id !== id));
    showToast('info', 'Item Rejected', 'The pending item has been declined.');
    void fetch('/api/admin', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, decision: 'reject' }),
    }).catch(() => {});
  };

  return (
    <MarketplaceContext.Provider
      value={{
        enquiries,
        providers,
        businesses,
        properties,
        pendingApprovals,
        favorites,
        toasts,
        vehicles,
        activeVehicle,
        setActiveVehicleId,
        addVehicle,
        removeVehicle,
        rewardDefinitions,
        rewardConfig,
        rewardClaims,
        serviceCompletions,
        rewardAuditLogs,
        notifications,
        supportTickets,
        createSupportTicket,
        updateSupportTicket,
        getMonthlyRewardProgress,
        claimMonthlyReward,
        lastCompletionEvent,
        adminApproveRewardClaim,
        adminRejectRewardClaim,
        markRewardRedeemed,
        updateRewardConfig,
        updateRewardDefinition,
        markNotificationRead,
        markAllNotificationsRead,
        getNotificationsForRole,
        getUnreadCountForRole,
        markAllNotificationsReadForRole,
        clearNotification,
        clearAllNotificationsForRole,
        addProviderService,
        updateProviderService,
        removeProviderService,
        toggleProviderFeaturedService,
        updateProviderProfile,
        syncProviderAvatar,
        addEnquiry,
        initiateContactLead,
        updateEnquiryStatus,
        acceptBooking,
        rejectBooking,
        startBooking,
        completeBooking,
        submitBookingReview,
        addProperty,
        promoAds,
        bookingCounts,
        addPromoAd,
        toggleFavorite,
        approvePendingItem,
        rejectPendingItem,
        showToast,
        removeToast,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
};

export const useMarketplace = () => {
  const context = useContext(MarketplaceContext);
  if (!context) {
    throw new Error('useMarketplace must be used within a MarketplaceProvider');
  }
  return context;
};
