import type { ServiceProvider } from '@/data/types';

export interface ProfileCompletionResult {
  percentage: number;
  isComplete: boolean;
  completedCount: number;
  totalChecks: number;
  missingMandatory: { key: string; label: string; hint: string }[];
  missingOptional: { key: string; label: string; hint: string }[];
  reminderMessage: string;
}

function isValidPhoneDigits(val?: string): boolean {
  if (!val) return false;
  const digits = val.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

function isValidEmail(val?: string): boolean {
  if (!val) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
}

/**
 * Authoritative dynamic profile completion calculator (0–100%).
 * Guarantees 100% cannot be reached when any mandatory field is missing or invalid.
 */
export function calculateProviderProfileCompletion(
  provider: Partial<ServiceProvider> | undefined | null
): ProfileCompletionResult {
  if (!provider) {
    return {
      percentage: 0,
      isComplete: false,
      completedCount: 0,
      totalChecks: 15,
      missingMandatory: [{ key: 'profile', label: 'Business Profile', hint: 'Create your business profile to get started.' }],
      missingOptional: [],
      reminderMessage: 'Complete your business information to improve your chances of getting more enquiries.',
    };
  }

  const mandatoryChecks: { key: string; label: string; hint: string; ok: boolean }[] = [
    {
      key: 'name',
      label: 'Provider / Business Name',
      hint: 'Add your official business or technician name.',
      ok: Boolean(provider.name && provider.name.trim().length >= 2),
    },
    {
      key: 'category',
      label: 'Business Category',
      hint: 'Select your primary service category.',
      ok: Boolean(provider.category && provider.category.trim().length >= 2),
    },
    {
      key: 'phone',
      label: 'Primary Calling Number',
      hint: 'Add a valid calling number for direct customer calls.',
      ok: isValidPhoneDigits(provider.phone),
    },
    {
      key: 'whatsapp',
      label: 'WhatsApp Number',
      hint: 'Add your WhatsApp number so customers can contact you easily.',
      ok: isValidPhoneDigits(provider.whatsapp),
    },
    {
      key: 'about',
      label: 'Business Description',
      hint: 'Write a short description of your services and expertise.',
      ok: Boolean(provider.about && provider.about.trim().length >= 12),
    },
    {
      key: 'address',
      label: 'Complete Business Address',
      hint: 'Enter your shop, street, or workshop address.',
      ok: Boolean(provider.address && provider.address.trim().length >= 5),
    },
    {
      key: 'city_state_pin',
      label: 'City, State & PIN Code',
      hint: 'Provide your city/town, state, and 6-digit PIN code.',
      ok: Boolean(
        provider.city &&
          provider.city.trim().length >= 2 &&
          provider.state &&
          provider.state.trim().length >= 2 &&
          provider.pincode &&
          /^\d{5,6}$/.test(provider.pincode.trim())
      ),
    },
    {
      key: 'serviceAreas',
      label: 'Service Areas / Locations Covered',
      hint: 'List the local towns or areas where you accept jobs.',
      ok: Array.isArray(provider.serviceAreas) && provider.serviceAreas.length > 0,
    },
    {
      key: 'workingSchedule',
      label: 'Working Days & Business Hours',
      hint: 'Specify your working days and daily service timings.',
      ok: Boolean(
        Array.isArray(provider.workingDays) &&
          provider.workingDays.length > 0 &&
          provider.workingHours &&
          provider.workingHours.trim().length >= 4
      ),
    },
    {
      key: 'experienceYears',
      label: 'Years of Experience',
      hint: 'Enter your years of hands-on experience.',
      ok: typeof provider.experienceYears === 'number' && provider.experienceYears >= 0,
    },
    {
      key: 'services',
      label: 'Services Offered & Starting Price',
      hint: 'Add at least 1 service with a starting price.',
      ok: Array.isArray(provider.services) && provider.services.length > 0,
    },
  ];

  const optionalChecks: { key: string; label: string; hint: string; ok: boolean }[] = [
    {
      key: 'avatar',
      label: 'Profile Picture / Business Logo',
      hint: 'Upload a clear logo or photo to build customer trust.',
      ok: Boolean(provider.avatar && provider.avatar.trim().startsWith('http')),
    },
    {
      key: 'email',
      label: 'Business Email Address',
      hint: 'Add an email address for receipts and enquiries.',
      ok: isValidEmail(provider.email),
    },
    {
      key: 'subcategory',
      label: 'Service Subcategory',
      hint: 'Specify your specialization (e.g., House Wiring, Inverter Setup).',
      ok: Boolean(provider.subcategory && provider.subcategory.trim().length >= 2),
    },
    {
      key: 'gallery',
      label: 'Portfolio Images / Work Samples',
      hint: 'Upload portfolio images to showcase your work.',
      ok: Array.isArray(provider.gallery) && provider.gallery.length > 0,
    },
    {
      key: 'certifications',
      label: 'Certifications & Licenses',
      hint: 'Add relevant trade licenses or technical certifications.',
      ok: Array.isArray(provider.certifications) && provider.certifications.length > 0,
    },
  ];

  const missingMandatory = mandatoryChecks
    .filter((c) => !c.ok)
    .map(({ key, label, hint }) => ({ key, label, hint }));
  const missingOptional = optionalChecks
    .filter((c) => !c.ok)
    .map(({ key, label, hint }) => ({ key, label, hint }));

  const completedMandatory = mandatoryChecks.length - missingMandatory.length;
  const completedOptional = optionalChecks.length - missingOptional.length;
  const totalChecks = mandatoryChecks.length + optionalChecks.length;
  const completedCount = completedMandatory + completedOptional;

  // Weight mandatory fields at 75% and optional fields at 25%.
  // Cap at 95% if any mandatory field is still missing.
  const mandatoryScore = (completedMandatory / mandatoryChecks.length) * 75;
  const optionalScore = (completedOptional / optionalChecks.length) * 25;
  let percentage = Math.round(mandatoryScore + optionalScore);
  if (missingMandatory.length > 0) {
    percentage = Math.min(95, percentage);
  }

  let reminderMessage = 'Your profile is 100% complete and ready for customer discovery!';
  if (missingMandatory.some((m) => m.key === 'whatsapp')) {
    reminderMessage = 'Add your WhatsApp number so customers can contact you easily.';
  } else if (missingMandatory.length > 0) {
    reminderMessage = `Your profile is ${percentage}% complete. Complete the remaining details to build customer trust.`;
  } else if (missingOptional.some((o) => o.key === 'gallery')) {
    reminderMessage = 'Upload portfolio images to showcase your work.';
  } else if (missingOptional.length > 0) {
    reminderMessage = 'Complete your business information to improve your chances of getting more enquiries.';
  }

  return {
    percentage,
    isComplete: missingMandatory.length === 0 && percentage === 100,
    completedCount,
    totalChecks,
    missingMandatory,
    missingOptional,
    reminderMessage,
  };
}
