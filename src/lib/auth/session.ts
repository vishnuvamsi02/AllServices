import crypto from 'crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import type { AppUser, UserRole } from '@/data/types';
import { getSessionSecret, isSupabaseConfigured } from '../env';
import { createSupabaseServerClient } from '../supabase/server';

export const SESSION_COOKIE_NAME = 'a2z_session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  user: AppUser;
  exp: number;
}

export function signSessionToken(user: AppUser): string {
  const payload: SessionPayload = {
    user,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');

  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (providedBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed?.user || !parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function attachSessionCookie(response: NextResponse, user: AppUser): NextResponse {
  const token = signSessionToken(user);
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  return response;
}

export function clearSessionCookie(response: NextResponse): NextResponse {
  response.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return response;
}

export async function getServerSessionUser(): Promise<AppUser | null> {
  // 1. Check Supabase Auth cookie session if Supabase is configured
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('id, full_name, email, phone, role, village_id, village_name, language_preference, is_verified')
            .eq('auth_user_id', user.id)
            .maybeSingle();

          if (profile) {
            return {
              id: profile.id,
              name: profile.full_name,
              email: profile.email || user.email,
              phone: profile.phone,
              role: profile.role as UserRole,
              villageId: profile.village_id || undefined,
              villageName: profile.village_name || undefined,
              languagePreference: (profile.language_preference as 'en' | 'te') || 'en',
              isVerified: Boolean(profile.is_verified),
            };
          }
        }
      }
    } catch {
      // Fall back to verified signed session cookie
    }
  }

  // 2. Verify signed HttpOnly session cookie
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const verified = verifySessionToken(token);
    return verified?.user || null;
  } catch {
    return null;
  }
}

export async function requireApiAuth(
  allowedRoles?: UserRole[]
): Promise<{ user: AppUser } | { errorResponse: NextResponse }> {
  const user = await getServerSessionUser();
  if (!user || user.role === 'guest') {
    return {
      errorResponse: NextResponse.json(
        { error: 'Authentication required. Please log in to continue.' },
        { status: 401 }
      ),
    };
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return {
      errorResponse: NextResponse.json(
        { error: `Access denied for role "${user.role}". Required role: ${allowedRoles.join(' or ')}.` },
        { status: 403 }
      ),
    };
  }

  return { user };
}

export function isAuthorizedForVillage(user: AppUser, targetVillageId?: string): boolean {
  if (user.role === 'super_admin') return true;
  if (user.role === 'village_admin') {
    if (!targetVillageId) return true;
    return !user.villageId || user.villageId === targetVillageId;
  }
  return false;
}
