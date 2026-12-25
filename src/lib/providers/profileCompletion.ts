import type { ServiceProvider } from '@/data/types';
import { validateBusinessSchedule } from './schedule';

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
 * Portfolio & Certifications are removed; profile picture, separate WhatsApp,
 * structured business hours, and multi-select service areas all contribute.
 */
export function calculateProviderProfileCompletion(
  provider: Partial<ServiceProvider> | undefined | null
): ProfileCompletionResult {
  if (!provider) {
    return {
      percentage: 0,
      isComplete: false,
      completedCount: 0,
      totalChecks: 14,
      missingMandatory: [{ key: 'profile', label: 'Business Profile', hint: 'Create your business profile to get started.' }],
      missingOptional: [],
      reminderMessage: 'Complete your business information to improve your chances of getting more enquiries.',
    };
  }

  const hasValidSchedule =
    Array.isArray(provider.businessSchedule) && provider.businessSchedule.length > 0
      ? validateBusinessSchedule(provider.businessSchedule).valid
      : Boolean(
          Array.isArray(provider.workingDays) &&
            provider.workingDays.length > 0 &&
            provider.workingHours &&
            provider.workingHours.trim().length >= 4
        );

  const hasProfilePicture = Boolean(
    provider.avatar &&
      (provider.avatar.trim().startsWith('http') || provider.avatar.trim().startsWith('data:image/'))
  );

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
      label: 'Service Areas Covered',
      hint: 'Select at least one service area where you accept jobs.',
      ok: Array.isArray(provider.serviceAreas) && provider.serviceAreas.length > 0,
    },
    {
      key: 'workingSchedule',
      label: 'Business Hours & Working Days',
      hint: 'Configure opening and closing times for your working days.',
      ok: hasValidSchedule,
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
      hint: 'Upload or capture a clear photo to build customer trust.',
      ok: hasProfilePicture,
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

  const mandatoryScore = (completedMandatory / mandatoryChecks.length) * 80;
  const optionalScore = (completedOptional / optionalChecks.length) * 20;
  let percentage = Math.round(mandatoryScore + optionalScore);
  if (missingMandatory.length > 0) {
    percentage = Math.min(95, percentage);
  }

  let reminderMessage = 'Your profile is 100% complete and ready for customer discovery!';
  if (missingMandatory.some((m) => m.key === 'whatsapp')) {
    reminderMessage = 'Add your WhatsApp number so customers can contact you easily.';
  } else if (missingMandatory.length > 0) {
    reminderMessage = `Your profile is ${percentage}% complete. Complete the remaining details to build customer trust.`;
  } else if (missingOptional.some((o) => o.key === 'avatar')) {
    reminderMessage = 'Upload a profile picture to build customer trust and complete your profile.';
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
