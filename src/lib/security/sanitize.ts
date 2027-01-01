import { z } from 'zod';

/** Strip dangerous HTML / script tags while preserving normal multilingual punctuation */
export function sanitizeText(value: string, maxLen = 1000): string {
  return value
    .replace(/<[^>]*>?/gm, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function normalizeIndianPhone(input: string): string {
  const digits = input.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  return digits.slice(-10);
}

/**
 * Strictly allow only safe HTTPS image URLs or raster image base64 data URIs (no SVG/JS/HTML).
 */
export function sanitizeSafeImageUrl(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;

  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || (process.env.NODE_ENV !== 'production' && parsed.protocol === 'http:')) {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }

  return undefined;
}

export const publicRegisterSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name is required').max(120),
    phone: z.string().trim().min(10, 'Valid 10-digit phone number required').max(15),
    email: z.string().trim().min(1, 'Email address is required').email('Please enter a valid email address.'),
    password: z.string().min(6, 'Password must be at least 6 characters').max(128),
    confirmPassword: z.string().max(128).optional(),
    role: z.enum(['customer', 'provider'], {
      message: 'Public registration only allows Customer or Provider accounts.',
    }).default('customer'),
    villageId: z.string().trim().min(2).max(64).default('v_kaza'),
    businessName: z.string().trim().max(120).optional(),
    category: z.string().trim().max(80).optional(),
    couponCode: z.string().trim().max(40).optional(),
  })
  .refine((data) => !data.confirmPassword || data.confirmPassword === data.password, {
    message: 'Password and confirm password do not match.',
    path: ['confirmPassword'],
  });

export const publicLoginSchema = z.object({
  phoneOrEmail: z.string().trim().min(3, 'Phone or email is required').max(120),
  passwordOrPin: z.string().trim().min(4).max(128).optional(),
  role: z.enum(['customer', 'provider', 'business', 'property_owner', 'village_admin', 'super_admin']).optional(),
  villageId: z.string().trim().max(64).optional(),
  mode: z.enum(['otp', 'password', 'demo_switch']).default('password'),
  otpCode: z.string().trim().max(8).optional(),
});

export const adminLoginSchema = z.object({
  adminRole: z.enum(['village_admin', 'super_admin']),
  villageId: z.string().trim().max(64).optional(),
  phoneOrEmail: z.string().trim().max(120).optional().default(''),
  passkeyOrPin: z.string().max(128).optional().default(''),
  totpToken: z.string().trim().max(10).optional(),
  mode: z.enum(['credentials', 'demo_switch']).optional(),
});

export const passwordRecoverySchema = z.object({
  emailOrPhone: z.string().trim().min(3, 'Email or 10-digit phone required').max(120),
  redirectTo: z.string().url().optional(),
});

export const providerServiceCreateSchema = z.object({
  providerId: z.string().trim().min(1).max(64).default('p_1'),
  name: z.string().trim().min(2, 'Service name is required').max(120),
  teluguName: z.string().trim().max(120).optional(),
  description: z.string().trim().max(500).optional(),
  teluguDescription: z.string().trim().max(500).optional(),
  startingPrice: z.coerce.number().positive('Starting price must be positive').max(500000),
  unit: z.string().trim().max(40).optional(),
  isFeatured: z.boolean().optional(),
});

export const providerServiceUpdateSchema = z.object({
  providerId: z.string().trim().min(1).max(64).default('p_1'),
  serviceId: z.string().trim().min(1).max(80),
  name: z.string().trim().min(2).max(120).optional(),
  teluguName: z.string().trim().max(120).optional(),
  description: z.string().trim().max(500).optional(),
  startingPrice: z.coerce.number().positive().max(500000).optional(),
  unit: z.string().trim().max(40).optional(),
  toggleFeatured: z.boolean().optional(),
});

export const createEnquirySchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  customerPhone: z.string().trim().min(10).max(15),
  targetType: z.enum(['provider', 'business', 'property']).default('provider'),
  targetId: z.string().trim().min(1).max(80),
  targetName: z.string().trim().min(1).max(160),
  listingId: z.string().trim().max(80).optional(),
  interactionType: z.enum(['booking', 'call', 'whatsapp']).optional().default('booking'),
  villageId: z.string().trim().min(1).max(64),
  villageName: z.string().trim().min(1).max(80),
  serviceRequested: z.string().trim().min(2).max(160),
  bookingDate: z.string().trim().max(60).optional(),
  preferredTime: z.string().trim().max(80).optional(),
  location: z.string().trim().max(250).optional(),
  message: z.string().trim().max(1000).default('Service enquiry'),
  urgent: z.boolean().default(false),
  vehicleId: z.string().trim().max(80).optional(),
  vehicleDetails: z.string().trim().max(140).optional(),
});

export const updateEnquiryStatusSchema = z.object({
  id: z.string().trim().min(1).max(80),
  status: z.enum(['new', 'accepted', 'in_progress', 'completed', 'cancelled', 'rejected']),
  workDescription: z.string().trim().max(1000).optional(),
  amountCharged: z.coerce.number().positive().max(500000).optional(),
  completionNotes: z.string().trim().max(1000).optional(),
  providerConfirmation: z.boolean().optional(),
});

export const createReviewSchema = z.object({
  bookingId: z.string().trim().min(1).max(80),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(3, 'Please write a brief review comment').max(1000),
});

export const claimRewardSchema = z.object({
  rewardId: z.string().trim().min(1).max(64),
  month: z.coerce.number().int().min(1).max(12).optional(),
  year: z.coerce.number().int().min(2024).max(2040).optional(),
});

export const adminRewardActionSchema = z.object({
  action: z.enum([
    'approve',
    'reject',
    'redeem',
    'update_config',
    'toggle_reward',
    'update_reward',
    'create_reward',
    'delete_reward',
  ]),
  claimId: z.string().trim().max(80).optional(),
  rewardId: z.string().trim().max(64).optional(),
  name: z.string().trim().min(2).max(120).optional(),
  teluguName: z.string().trim().max(120).optional(),
  description: z.string().trim().max(600).optional(),
  teluguDescription: z.string().trim().max(600).optional(),
  imageUrl: z.string().trim().max(500000).optional(),
  requiredPoints: z.coerce.number().int().min(1).max(10000).optional(),
  retailValue: z.coerce.number().min(0).max(500000).optional(),
  oneTimePerCustomer: z.boolean().optional(),
  assignedProviderId: z.string().trim().max(120).nullable().optional(),
  assignedProviderName: z.string().trim().max(160).nullable().optional(),
  assignedProviderType: z.enum(['provider', 'business']).nullable().optional(),
  storeName: z.string().trim().max(160).optional(),
  redemptionLocation: z.string().trim().max(260).optional(),
  redemptionInstructions: z.string().trim().max(600).optional(),
  active: z.boolean().optional(),
  inventoryCount: z.coerce.number().int().min(0).max(10000).optional(),
  validityDays: z.coerce.number().int().min(1).max(365).optional(),
  reason: z.string().trim().max(500).optional(),
  fulfilledBy: z.string().trim().max(120).optional(),
  requiredCompletedServices: z.coerce.number().int().min(1).max(50).optional(),
  resetDayOfMonth: z.coerce.number().int().min(1).max(28).optional(),
  enabled: z.boolean().optional(),
});

export const supportTicketCreateSchema = z.object({
  customerName: z.string().trim().max(120).optional(),
  customerPhone: z.string().trim().max(15).optional(),
  villageName: z.string().trim().max(80).optional(),
  category: z.string().trim().min(1).max(60),
  categoryLabel: z.string().trim().max(80).optional(),
  subject: z.string().trim().min(3, 'Subject must be at least 3 characters').max(180),
  description: z.string().trim().min(5, 'Description must be at least 5 characters').max(2000),
  priority: z.enum(['normal', 'high', 'urgent']).default('normal'),
  relatedBookingId: z.string().trim().max(80).optional(),
  attachmentName: z.string().trim().max(180).optional(),
  attachmentSize: z.string().trim().max(40).optional(),
  attachmentUrl: z.string().trim().max(600000).optional(),
});

export const supportTicketUpdateSchema = z.object({
  ticketId: z.string().trim().min(1).max(80),
  status: z.enum(['submitted', 'under_review', 'in_progress', 'resolved', 'closed']).optional(),
  adminResponse: z.string().trim().max(2000).optional(),
  internalNote: z.string().trim().max(2000).optional(),
});

export const createPromoAdSchema = z.object({
  adType: z.enum(['offer', 'poster']).default('offer'),
  tagEn: z.string().trim().min(2).max(80),
  tagTe: z.string().trim().max(80).optional(),
  titleEn: z.string().trim().min(2).max(140),
  titleTe: z.string().trim().max(140).optional(),
  subtitleEn: z.string().trim().min(2).max(260),
  subtitleTe: z.string().trim().max(260).optional(),
  locationEn: z.string().trim().min(2).max(120),
  locationTe: z.string().trim().max(120).optional(),
  phone: z.string().trim().min(10).max(15),
  posterImageUrl: z.string().trim().max(250000).optional(),
  gradient: z.string().trim().max(120).optional(),
});

export const createPropertySchema = z.object({
  title: z.string().trim().min(3).max(160),
  teluguTitle: z.string().trim().max(160).optional(),
  villageId: z.string().trim().min(1).max(64),
  villageName: z.string().trim().min(1).max(80),
  villageTelugu: z.string().trim().max(80).optional(),
  propertyType: z.enum(['agricultural', 'residential', 'commercial', 'plot', 'pg', 'lease']),
  listingType: z.enum(['sale', 'rent', 'lease']),
  price: z.string().trim().min(1).max(60),
  size: z.string().trim().min(1).max(60),
  ownerName: z.string().trim().min(2).max(120),
  ownerPhone: z.string().trim().min(10).max(15),
  description: z.string().trim().min(5).max(1500),
  amenities: z.array(z.string().trim().max(60)).max(12).default([]),
  image: z.string().trim().max(1000).optional(),
});
