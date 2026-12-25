import { NextResponse } from 'next/server';
import { requireApiAuth } from '@/lib/auth/session';
import {
  addProviderServiceRecord,
  removeProviderServiceRecord,
  updateProviderServiceRecord,
} from '@/lib/db/repository';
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
