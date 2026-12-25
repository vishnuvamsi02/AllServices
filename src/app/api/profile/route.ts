import { NextResponse } from 'next/server';
import { z } from 'zod';
import { attachSessionCookie, requireApiAuth } from '@/lib/auth/session';
import { hasServiceRoleKey, isSupabaseConfigured } from '@/lib/env';
import { createSupabaseAdminClient, createSupabaseServerClient } from '@/lib/supabase/server';
import {
  saveRegisteredUser,
  updateBusinessHubsRecord,
  updatePropertyOwnerHubsRecord,
} from '@/lib/db/repository';
import { normalizeOperatingHubIds } from '@/lib/locations/hubs';
import { MOCK_VILLAGES } from '@/data/mockData';
import { normalizeIndianPhone, sanitizeText } from '@/lib/security/sanitize';
import type { AppUser } from '@/data/types';

export const dynamic = 'force-dynamic';

const profilePatchSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120),
  email: z.string().trim().email('Valid email is required').max(120).optional().or(z.literal('')),
  phone: z.string().trim().min(7, 'Valid phone number is required').max(20),
  villageId: z.string().trim().min(2).max(64).optional(),
  operatingVillageIds: z.array(z.string().trim().min(2).max(64)).min(1).max(20).optional(),
  address: z.string().trim().max(300).optional().default(''),
});

export async function GET() {
  const auth = await requireApiAuth([
    'customer',
    'provider',
    'business',
    'property_owner',
    'village_admin',
    'super_admin',
  ]);
  if ('errorResponse' in auth) return auth.errorResponse;

  let address = '';
  if (isSupabaseConfigured()) {
    try {
      const db = hasServiceRoleKey() ? createSupabaseAdminClient() : await createSupabaseServerClient();
      if (db) {
        const { data } = await db
          .from('profiles')
          .select('full_name, email, phone, village_id, village_name')
          .eq('id', auth.user.id)
          .maybeSingle();
        if (data) {
          return NextResponse.json({
            user: {
              ...auth.user,
              name: data.full_name || auth.user.name,
              email: data.email || auth.user.email,
              phone: data.phone || auth.user.phone,
              villageId: data.village_id || auth.user.villageId,
              villageName: data.village_name || auth.user.villageName,
            },
            address,
          });
        }
      }
    } catch {
      // Fallback to session user
    }
  }

  return NextResponse.json({ user: auth.user, address });
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth([
    'customer',
    'provider',
    'business',
    'property_owner',
    'village_admin',
    'super_admin',
  ]);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const body = await request.json();
    const parsed = profilePatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid profile update details.' },
        { status: 400 }
      );
    }

    const cleanName = sanitizeText(parsed.data.name, 120);
    const cleanPhone = normalizeIndianPhone(parsed.data.phone);
    const cleanEmail = parsed.data.email ? sanitizeText(parsed.data.email, 120) : auth.user.email;
    const normalizedHubIds = parsed.data.operatingVillageIds
      ? normalizeOperatingHubIds(
          parsed.data.operatingVillageIds,
          parsed.data.villageId || auth.user.villageId,
          MOCK_VILLAGES
        )
      : undefined;
    const primaryVillageId = normalizedHubIds
      ? normalizedHubIds[0]
      : parsed.data.villageId || auth.user.villageId;
    const village = MOCK_VILLAGES.find((v) => v.id === primaryVillageId);

    const updatedUser: AppUser = {
      ...auth.user,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone || auth.user.phone,
      villageId: village?.id || primaryVillageId,
      ...(normalizedHubIds ? { operatingVillageIds: normalizedHubIds } : {}),
      villageName: village?.name || auth.user.villageName,
    };

    saveRegisteredUser(updatedUser);

    if (normalizedHubIds && auth.user.role === 'business') {
      await updateBusinessHubsRecord(auth.user.id, updatedUser.phone, normalizedHubIds);
    } else if (normalizedHubIds && auth.user.role === 'property_owner') {
      await updatePropertyOwnerHubsRecord(auth.user.id, updatedUser.phone, normalizedHubIds);
    }

    if (isSupabaseConfigured()) {
      try {
        const db = hasServiceRoleKey() ? createSupabaseAdminClient() : await createSupabaseServerClient();
        if (db) {
          await db
            .from('profiles')
            .update({
              full_name: updatedUser.name,
              email: updatedUser.email || null,
              phone: updatedUser.phone,
              village_id: updatedUser.villageId || null,
              village_name: updatedUser.villageName || null,
              updated_at: new Date().toISOString(),
            })
            .eq('id', auth.user.id);
        }
      } catch {
        // Keep session cookie synchronized
      }
    }

    const response = NextResponse.json({ success: true, user: updatedUser });
    return attachSessionCookie(response, updatedUser);
  } catch {
    return NextResponse.json({ error: 'Unable to save profile updates.' }, { status: 500 });
  }
}
