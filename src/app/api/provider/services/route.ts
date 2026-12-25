import { NextResponse } from 'next/server';
import { requireApiAuth } from '@/lib/auth/session';
import {
  addProviderServiceRecord,
  removeProviderServiceRecord,
  updateProviderProfileRecord,
  updateProviderServiceRecord,
} from '@/lib/db/repository';
import { summarizeSchedule, validateBusinessSchedule } from '@/lib/providers/schedule';
import type { BusinessDaySchedule } from '@/data/types';
import {
  providerServiceCreateSchema,
  providerServiceUpdateSchema,
  sanitizeText,
} from '@/lib/security/sanitize';
import { actorFromUser, stripClientAuditFields } from '@/lib/db/audit';

export async function POST(request: Request) {
  const auth = await requireApiAuth(['provider', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = stripClientAuditFields(await request.json());
    const parsed = providerServiceCreateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid service details' },
        { status: 400 }
      );
    }

    const targetProviderId =
      auth.user.role === 'super_admin' ? parsed.data.providerId : auth.user.id;
    if (
      auth.user.role !== 'super_admin' &&
      parsed.data.providerId &&
      parsed.data.providerId !== auth.user.id
    ) {
      return NextResponse.json(
        { error: 'Forbidden: you can only manage your own provider services.' },
        { status: 403 }
      );
    }

    const created = await addProviderServiceRecord(targetProviderId, {
      name: sanitizeText(parsed.data.name, 120),
      teluguName: parsed.data.teluguName ? sanitizeText(parsed.data.teluguName, 120) : undefined,
      description: parsed.data.description ? sanitizeText(parsed.data.description, 500) : undefined,
      teluguDescription: parsed.data.teluguDescription
        ? sanitizeText(parsed.data.teluguDescription, 500)
        : undefined,
      startingPrice: parsed.data.startingPrice,
      unit: parsed.data.unit ? sanitizeText(parsed.data.unit, 40) : undefined,
      isFeatured: parsed.data.isFeatured,
    }, actorFromUser(auth.user));

    return NextResponse.json({ success: true, service: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create provider service' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth(['provider', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = stripClientAuditFields(await request.json());

    if (raw?.action === 'update_profile') {
      const targetProviderId =
        auth.user.role === 'super_admin' && typeof raw.providerId === 'string' && raw.providerId.trim()
          ? raw.providerId.trim()
          : auth.user.id;
      const exp = Number(raw.experienceYears);
      const cleanStr = (v: unknown, max = 120) =>
        typeof v === 'string' && v.trim() ? sanitizeText(v, max) : undefined;
      const cleanArr = (v: unknown, max = 80) =>
        Array.isArray(v)
          ? v
              .filter((x) => typeof x === 'string' && x.trim())
              .map((x) => sanitizeText(String(x), max))
              .slice(0, 20)
          : undefined;

      const phoneDigits = typeof raw.phone === 'string' ? raw.phone.replace(/\D/g, '').slice(-15) : undefined;
      const whatsappDigits =
        typeof raw.whatsapp === 'string' ? raw.whatsapp.replace(/\D/g, '').slice(-15) : undefined;

      let validatedSchedule: BusinessDaySchedule[] | undefined;
      let scheduleSummary: { workingDays: string[]; workingHours: string } | undefined;
      if (Array.isArray(raw.businessSchedule) && raw.businessSchedule.length > 0) {
        const sanitizedSchedule: BusinessDaySchedule[] = raw.businessSchedule.map((d: any) => ({
          day: d.day,
          closed: Boolean(d.closed),
          openTime: sanitizeText(String(d.openTime || '09:00 AM'), 15),
          closeTime: sanitizeText(String(d.closeTime || '06:00 PM'), 15),
        }));
        const check = validateBusinessSchedule(sanitizedSchedule);
        if (!check.valid) {
          return NextResponse.json({ error: check.error || 'Invalid business schedule.' }, { status: 400 });
        }
        validatedSchedule = sanitizedSchedule;
        scheduleSummary = summarizeSchedule(sanitizedSchedule);
      }

      const avatarVal =
        typeof raw.avatar === 'string'
          ? raw.avatar.trim() === ''
            ? ''
            : raw.avatar.trim().startsWith('http') || raw.avatar.trim().startsWith('data:image/')
            ? raw.avatar.trim()
            : undefined
          : undefined;

      const operatingVillageIds = Array.isArray(raw.operatingVillageIds)
        ? raw.operatingVillageIds
            .filter((x: unknown) => typeof x === 'string' && x.trim())
            .map((x: unknown) => sanitizeText(String(x), 64))
            .slice(0, 20)
        : undefined;

      const res = await updateProviderProfileRecord(
        targetProviderId,
        {
          ...(cleanStr(raw.name, 120) ? { name: cleanStr(raw.name, 120) } : {}),
          ...(cleanStr(raw.villageId, 64) ? { villageId: cleanStr(raw.villageId, 64) } : {}),
          ...(operatingVillageIds && operatingVillageIds.length > 0 ? { operatingVillageIds } : {}),
          ...(avatarVal !== undefined ? { avatar: avatarVal } : {}),
          ...(cleanStr(raw.category, 80) ? { category: cleanStr(raw.category, 80) } : {}),
          ...(typeof raw.subcategory === 'string' ? { subcategory: sanitizeText(raw.subcategory, 80) } : {}),
          ...(cleanStr(raw.callingCountryCode, 8) ? { callingCountryCode: cleanStr(raw.callingCountryCode, 8) } : {}),
          ...(phoneDigits && phoneDigits.length >= 7 ? { phone: phoneDigits } : {}),
          ...(cleanStr(raw.whatsappCountryCode, 8) ? { whatsappCountryCode: cleanStr(raw.whatsappCountryCode, 8) } : {}),
          ...(whatsappDigits && whatsappDigits.length >= 7 ? { whatsapp: whatsappDigits } : {}),
          ...(typeof raw.whatsappSameAsCalling === 'boolean'
            ? { whatsappSameAsCalling: raw.whatsappSameAsCalling }
            : {}),
          ...(typeof raw.email === 'string' ? { email: sanitizeText(raw.email, 120) } : {}),
          ...(typeof raw.address === 'string' ? { address: sanitizeText(raw.address, 250) } : {}),
          ...(typeof raw.city === 'string' ? { city: sanitizeText(raw.city, 80) } : {}),
          ...(typeof raw.state === 'string' ? { state: sanitizeText(raw.state, 80) } : {}),
          ...(typeof raw.pincode === 'string' ? { pincode: sanitizeText(raw.pincode, 12) } : {}),
          ...(cleanArr(raw.serviceAreas, 60) ? { serviceAreas: cleanArr(raw.serviceAreas, 60) } : {}),
          ...(validatedSchedule ? { businessSchedule: validatedSchedule } : {}),
          ...(scheduleSummary
            ? { workingDays: scheduleSummary.workingDays, workingHours: scheduleSummary.workingHours }
            : {
                ...(cleanArr(raw.workingDays, 12) ? { workingDays: cleanArr(raw.workingDays, 12) } : {}),
                ...(cleanStr(raw.workingHours, 100) ? { workingHours: cleanStr(raw.workingHours, 100) } : {}),
              }),
          ...(Number.isFinite(exp) && exp >= 0 && exp <= 60 ? { experienceYears: Math.round(exp) } : {}),
          ...(cleanStr(raw.about, 600) ? { about: cleanStr(raw.about, 600) } : {}),
        },
        actorFromUser(auth.user)
      );
      if (res.error) {
        return NextResponse.json({ error: res.error }, { status: 400 });
      }
      return NextResponse.json({ success: true, provider: res.provider });
    }

    const parsed = providerServiceUpdateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid update payload' },
        { status: 400 }
      );
    }

    const targetProviderId =
      auth.user.role === 'super_admin' ? parsed.data.providerId : auth.user.id;
    if (
      auth.user.role !== 'super_admin' &&
      parsed.data.providerId &&
      parsed.data.providerId !== auth.user.id
    ) {
      return NextResponse.json(
        { error: 'Forbidden: you can only update your own provider services.' },
        { status: 403 }
      );
    }

    const result = await updateProviderServiceRecord(
      targetProviderId,
      parsed.data.serviceId,
      {
        name: parsed.data.name ? sanitizeText(parsed.data.name, 120) : undefined,
        teluguName: parsed.data.teluguName ? sanitizeText(parsed.data.teluguName, 120) : undefined,
        description: parsed.data.description !== undefined ? sanitizeText(parsed.data.description, 500) : undefined,
        startingPrice: parsed.data.startingPrice,
        unit: parsed.data.unit !== undefined ? sanitizeText(parsed.data.unit, 40) : undefined,
        toggleFeatured: parsed.data.toggleFeatured,
      },
      actorFromUser(auth.user)
    );

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, provider: result.provider });
  } catch {
    return NextResponse.json({ error: 'Failed to update provider service' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth(['provider', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const requestedProviderId = searchParams.get('providerId');
  const providerId =
    auth.user.role === 'super_admin' ? requestedProviderId || 'p_1' : auth.user.id;
  if (
    auth.user.role !== 'super_admin' &&
    requestedProviderId &&
    requestedProviderId !== auth.user.id
  ) {
    return NextResponse.json(
      { error: 'Forbidden: you can only delete your own provider services.' },
      { status: 403 }
    );
  }
  const serviceId = searchParams.get('serviceId');

  if (!serviceId) {
    return NextResponse.json({ error: 'serviceId query parameter is required' }, { status: 400 });
  }

  await removeProviderServiceRecord(providerId, serviceId, actorFromUser(auth.user));
  return NextResponse.json({ success: true });
}
