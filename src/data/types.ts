export type Language = 'en' | 'te';

export type UserRole = 
  | 'guest' 
  | 'customer' 
  | 'provider' 
  | 'business' 
  | 'property_owner' 
  | 'village_admin' 
  | 'super_admin';

export type HomeMode = 'services' | 'properties';

export interface Village {
  id: string;
  name: string;
  teluguName: string;
  code: string;
  mandal: string;
  district: string;
  pincode: string;
  population: number;
  adminName: string;
  adminPhone: string;
  status: 'active' | 'inactive';
  registeredCount: {
    customers: number;
    providers: number;
    businesses: number;
    properties: number;
    enquiries: number;
  };
}

export interface ServiceCategory {
  id: string;
  slug: string;
  name: string;
  teluguName: string;
  icon: string;
  description: string;
  teluguDescription: string;
  providerCount: number;
  popularServices: string[];
  bgTint?: string;
  group?: 'home_service' | 'home_repairs' | 'events' | 'builders' | 'vehicles' | 'personal';
}

export interface BusinessDaySchedule {
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
  closed: boolean;
  openTime: string;  // e.g. "09:00 AM"
  closeTime: string; // e.g. "06:00 PM"
}

export interface ServiceItem {
  id: string;
  name: string;
  teluguName: string;
  description?: string;
  teluguDescription?: string;
  price: string;
  startingPrice?: number;
  unit?: string;
}

export interface ServiceProvider {
  id: string;
  name: string;
  teluguName: string;
  villageId: string;
  operatingVillageIds?: string[];
  villageName: string;
  villageTelugu: string;
  category: string;
  categoryTelugu: string;
  phone: string;
  callingCountryCode?: string;
  whatsapp: string;
  whatsappCountryCode?: string;
  whatsappSameAsCalling?: boolean;
  email?: string;
  subcategory?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  serviceAreas?: string[];
  workingDays?: string[];
  businessSchedule?: BusinessDaySchedule[];
  certifications?: string[];
  experienceYears: number;
  rating: number;
  reviewCount: number;
  isVerified: boolean;
  avatar: string;
  about: string;
  aboutTelugu: string;
  services: ServiceItem[];
  featuredServiceIds?: string[];
  workingHours: string;
  workingHoursTelugu: string;
  status: 'active' | 'pending' | 'rejected';
  gallery: string[];
  reviewsList: {
    id: string;
    author: string;
    rating: number;
    date: string;
    comment: string;
  }[];
}

export interface BusinessListing {
  id: string;
  name: string;
  teluguName: string;
  ownerName: string;
  villageId: string;
  operatingVillageIds?: string[];
  villageName: string;
  villageTelugu: string;
  category: string;
  categoryTelugu: string;
  phone: string;
  whatsapp: string;
  image: string;
  rating: number;
  reviewCount: number;
  isVerified: boolean;
  address: string;
  addressTelugu: string;
  openingHours: string;
  highlights: string[];
  status: 'active' | 'pending' | 'rejected';
}

export interface PropertyCategory {
  id: string;
  slug: string;
  titleEn: string;
  titleTe: string;
  subEn: string;
  subTe: string;
  icon: string;
  bgTint: string;
  count: number;
}

export interface PropertyListing {
  id: string;
  title: string;
  teluguTitle: string;
  villageId: string;
  operatingVillageIds?: string[];
  villageName: string;
  villageTelugu: string;
  propertyType: 'agricultural' | 'residential' | 'commercial' | 'plot' | 'pg' | 'lease';
  listingType: 'sale' | 'rent' | 'lease';
  price: string;
  size: string;
  image: string;
  ownerId?: string;
  ownerName: string;
  ownerPhone: string;
  amenities: string[];
  status: 'active' | 'pending' | 'sold';
  description: string;
  isFeatured?: boolean;
}

export interface LocalAdBanner {
  id: string;
  titleEn: string;
  titleTe: string;
  subtitleEn: string;
  subtitleTe: string;
  phone: string;
  altPhone?: string;
  locationEn: string;
  locationTe: string;
  imageUrl: string;
  badge?: string;
  isSponsored: boolean;
}

export interface PromoCarouselAd {
  id: string;
  adType: 'offer' | 'poster';
  tagEn: string;
  tagTe: string;
  titleEn: string;
  titleTe: string;
  subtitleEn: string;
  subtitleTe: string;
  locationEn: string;
  locationTe: string;
  rating: string;
  phone: string;
  altPhone?: string;
  posterImageUrl?: string;
  gradient: string;
  badgeBg: string;
  borderAccent: string;
}

export interface Enquiry {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  targetType: 'provider' | 'business' | 'property';
  targetId: string;
  targetName: string;
  listingId?: string;
  interactionType?: 'booking' | 'call' | 'whatsapp';
  villageId: string;
  villageName: string;
  serviceRequested: string;
  bookingDate?: string;
  preferredTime?: string;
  location?: string;
  message: string;
  urgent: boolean;
  status: 'new' | 'accepted' | 'in_progress' | 'completed' | 'cancelled' | 'rejected' | 'viewed' | 'contacted';
  createdAt: string;
  amount?: string;
  workDescription?: string;
  amountCharged?: number | string;
  completedAt?: string;
  reviewSubmitted?: boolean;
  rating?: number;
  reviewComment?: string;
  vehicleId?: string;
  vehicleDetails?: string;
  completionConfirmedByProvider?: boolean;
  completionNotes?: string;
  eligibleForReward?: boolean;
}

export interface CustomerVehicle {
  id: string;
  customerId: string;
  make: string;
  model: string;
  type: 'bike' | 'car' | 'commercial';
  year: number;
  regNumber: string;
  fuelType: 'petrol' | 'diesel' | 'ev' | 'cng';
  isDefault?: boolean;
  image?: string;
}

export interface ServiceCompletionRecord {
  id: string;
  bookingId: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  providerId: string;
  providerName: string;
  serviceId: string;
  serviceName: string;
  vehicleDetails: string;
  actualAmount: number;
  completionNotes: string;
  providerConfirmation: boolean;
  completedAt: string;
  month: number;
  year: number;
  status: 'verified' | 'disputed' | 'refunded';
}

export interface RewardDefinition {
  id: string;
  name: string;
  teluguName: string;
  description: string;
  teluguDescription: string;
  retailValue: number;
  icon: string;
  badge: string;
  active: boolean;
  inventoryCount: number;
  imageUrl?: string;
  requiredPoints: number;
  validityDays: number;
  oneTimePerCustomer?: boolean;
  assignedProviderId?: string | null;
  assignedProviderName?: string | null;
  assignedProviderType?: 'provider' | 'business' | null;
  storeName?: string;
  redemptionLocation?: string;
  redemptionInstructions?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface LoyaltyPointTransaction {
  id: string;
  customerId: string;
  type: 'earned' | 'deducted';
  points: number;
  balanceAfter?: number;
  reason: string;
  referenceId: string;
  createdAt: string;
}

export type RewardCouponStatus = 'ACTIVE' | 'REDEEMED' | 'EXPIRED';

export interface RewardClaim {
  id: string;
  uniqueClaimId: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  month: number;
  year: number;
  rewardId: string;
  rewardName: string;
  rewardTitle?: string;
  rewardDescription?: string;
  status: 'pending_admin_approval' | 'approved' | 'rejected' | 'redeemed';
  couponStatus?: RewardCouponStatus;
  couponCode?: string;
  pointsDeducted?: number;
  assignedProviderId?: string | null;
  assignedProviderName?: string | null;
  assignedProviderType?: 'provider' | 'business' | null;
  redeemedByProviderId?: string | null;
  redeemedByProviderName?: string | null;
  storeName?: string;
  redemptionLocation?: string;
  redemptionInstructions?: string;
  generatedAt?: string;
  expiresAt?: string;
  requestedAt: string;
  claimedAt?: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectedReason?: string;
  rejectionReason?: string;
  redemptionCode?: string;
  voucherCode?: string;
  validUntil?: string;
  redeemedAt?: string;
  redeemedBy?: string;
  fulfilledBy?: string;
  contributingBookingsCount: number;
  totalServiceAmount: number;
  contributingBookingIds: string[];
  eligibleBookingIds?: string[];
}

export interface RewardAuditLog {
  id: string;
  actorId?: string;
  actorName?: string;
  actorRole?: string;
  actor?: string;
  action: string;
  entityId?: string;
  claimId?: string;
  previousStatus?: string;
  newStatus?: string;
  notes?: string;
  details?: string;
  timestamp: string;
}

export interface RewardSystemConfig {
  requiredCompletedServices: number;
  servicesRequiredCount?: number;
  resetDayOfMonth?: number;
  enabled?: boolean;
  eligibilityPeriod: 'calendar_month';
  allowedRewardIds: string[];
  approvalRequired: boolean;
  autoNotifyUsers: boolean;
}

export interface AppNotification {
  id: string;
  userId: string;
  userRole: UserRole;
  title: string;
  message: string;
  type: 'booking' | 'reward' | 'system';
  timestamp: string;
  read: boolean;
  actionUrl?: string;
  link?: string;
}

export type SupportCategory =
  | 'complaint'
  | 'query'
  | 'service_issue'
  | 'suggestion'
  | 'rewards_offers'
  | 'other';

export type TicketPriority = 'normal' | 'high' | 'urgent';
export type TicketStatus = 'submitted' | 'under_review' | 'in_progress' | 'resolved' | 'closed';

export interface SupportTicket {
  id: string;
  ticketCode: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  accountType?: UserRole | string;
  villageName?: string;
  category: SupportCategory | string;
  categoryLabel?: string;
  subject: string;
  description: string;
  status: TicketStatus | 'open';
  priority: TicketPriority;
  relatedBookingId?: string;
  attachmentName?: string;
  attachmentSize?: string;
  attachmentUrl?: string;
  internalNote?: string;
  adminResponse?: string;
  respondedAt?: string;
  resolvedBy?: string;
  resolvedAt?: string;
  createdAt: string;
}

export interface AppUser {
  id: string;
  name: string;
  email?: string;
  phone: string;
  role: UserRole;
  villageId?: string;
  operatingVillageIds?: string[];
  villageName?: string;
  languagePreference: Language;
  isVerified?: boolean;
  appliedCouponCode?: string;
  appliedCouponBenefit?: string;
}

export type SpecialOfferDiscountType = 'percentage' | 'flat' | 'custom';
export type SpecialOfferAudience = 'all' | 'roles' | 'areas' | 'roles_and_areas';
export type SpecialOfferStatus = 'active' | 'paused' | 'expired';

export interface SpecialOffer {
  id: string;
  title: string;
  description: string;
  discountType: SpecialOfferDiscountType;
  discountLabel: string;
  promoCode?: string | null;
  targetAudience: SpecialOfferAudience;
  targetRoles: UserRole[];
  targetAreaIds: string[];
  startsAt: string;
  expiresAt: string;
  ctaLabel?: string | null;
  ctaUrl?: string | null;
  status: SpecialOfferStatus;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}
