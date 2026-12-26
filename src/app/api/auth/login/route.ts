import { NextResponse } from 'next/server';
import { attachSessionCookie } from '@/lib/auth/session';
import { isSupabaseConfigured, hasServiceRoleKey } from '@/lib/env';
import { createSupabaseAdminClient, createSupabaseServerClient } from '@/lib/supabase/server';
import { findRegisteredUser } from '@/lib/db/repository';
import { verifyPassword } from '@/lib/security/crypto';
import { checkRateLimit, extractClientIp, rateLimitErrorResponse } from '@/lib/security/rateLimit';
import { normalizeIndianPhone, publicLoginSchema } from '@/lib/security/sanitize';
import { logServerEvent } from '@/lib/services/integrations';
import { MOCK_VILLAGES } from '@/data/mockData';
import type { AppUser, UserRole } from '@/data/types';

const DEMO_USERS: Partial<Record<UserRole, AppUser>> = {
  customer: {
    id: 'cust_101',
    name: 'K. Srinivasa Rao',
    phone: '9848111222',
    role: 'customer',
    villageId: 'v_kaza',
    villageName: 'Kaza',
    languagePreference: 'en',
    isVerified: true,
  },
  provider: {
    id: 'p_1',
    name: 'Babu Rao Multi-Service Hub',
    phone: '9849123456',
    role: 'provider',
    villageId: 'v_kaza',
    villageName: 'Kaza',
    languagePreference: 'en',
    isVerified: true,
  },
  business: {
    id: 'b_1',
    name: 'Venkateswarlu (Sri Lakshmi Agro Seeds)',
    phone: '9849567890',
    role: 'business',
    villageId: 'v_kaza',
    villageName: 'Kaza',
    languagePreference: 'en',
    isVerified: true,
  },
  property_owner: {
    id: 'prop_owner_1',
    name: 'M. Sambasiva Rao',
    phone: '9849890123',
    role: 'property_owner',
    villageId: 'v_kaza',
    villageName: 'Kaza',
    languagePreference: 'en',
    isVerified: true,
  },
};

export async function POST(request: Request) {
  const ip = extractClientIp(request);
  const rl = checkRateLimit(`auth:login:${ip}`, 20, 60_000);
  if (!rl.allowed) return rateLimitErrorResponse(rl.resetInSeconds);

  try {
    const raw = await request.json();
    const parsed = publicLoginSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid login request' },
        { status: 400 }
      );
    }

    const demoSwitcherAllowed =
      process.env.NODE_ENV !== 'production' || process.env.ENABLE_DEMO_ROLE_SWITCHER === 'true';

    // Explicit demo switcher — strictly restricted to non-admin roles and non-production environments
    if (parsed.data.mode === 'demo_switch') {
      if (!demoSwitcherAllowed) {
        return NextResponse.json(
          { error: 'Demo role switching is disabled in production.' },
          { status: 403 }
        );
      }
      if (!parsed.data.role || parsed.data.role === 'village_admin' || parsed.data.role === 'super_admin') {
        logServerEvent('warn', 'auth/login', 'Blocked privileged demo_switch attempt', { ip, role: parsed.data.role });
        return NextResponse.json(
          { error: 'Administrative roles cannot be accessed via role switching.' },
          { status: 403 }
        );
      }
      const targetUser = DEMO_USERS[parsed.data.role];
      if (!targetUser) {
        return NextResponse.json({ error: 'Invalid demo role requested.' }, { status: 400 });
      }
      const response = NextResponse.json({ success: true, user: targetUser });
      return attachSessionCookie(response, targetUser);
    }

    const inputId = parsed.data.phoneOrEmail.trim();
    const normalizedPhone = inputId.includes('@') ? inputId : normalizeIndianPhone(inputId);

    // 1. Password authentication against registered server store (scrypt + timingSafeEqual)
    const storedUser = findRegisteredUser(normalizedPhone);
    if (storedUser && parsed.data.passwordOrPin && storedUser.passwordHash) {
      if (!verifyPassword(parsed.data.passwordOrPin, storedUser.passwordHash)) {
        logServerEvent('warn', 'auth/login', 'Failed password verification', { ip });
        return NextResponse.json({ error: 'Incorrect phone/email or password.' }, { status: 401 });
      }
      const { passwordHash: _omit, ...safeUser } = storedUser;
      const response = NextResponse.json({ success: true, user: safeUser });
      return attachSessionCookie(response, safeUser);
    }

    // 2. Supabase Auth password verification (supports email or phone lookup -> email)
    if (isSupabaseConfigured() && parsed.data.passwordOrPin) {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        let authEmail = inputId.includes('@') ? inputId : `${normalizedPhone}@atozservices.local`;
        if (!inputId.includes('@')) {
          const lookupClient = hasServiceRoleKey() ? createSupabaseAdminClient() : supabase;
          if (lookupClient) {
            let { data: phoneProfile, error: lookupErr } = await lookupClient
              .from('profiles')
              .select('email')
              .eq('phone', normalizedPhone)
              .is('deleted_at', null)
              .maybeSingle();
            if (lookupErr) {
              const retry = await lookupClient
                .from('profiles')
                .select('email')
                .eq('phone', normalizedPhone)
                .maybeSingle();
              phoneProfile = retry.data;
            }
            if (phoneProfile?.email) {
              authEmail = phoneProfile.email;
            }
          }
        }
        const { data, error } = await supabase.auth.signInWithPassword({
          email: authEmail,
          password: parsed.data.passwordOrPin,
        });
        if (!error && data.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('id, full_name, email, phone, role, village_id, village_name, language_preference, is_verified')
            .eq('auth_user_id', data.user.id)
            .maybeSingle();

          const user: AppUser = {
            id: profile?.id || data.user.id,
            name: profile?.full_name || 'A to Z User',
            email: profile?.email || (inputId.includes('@') ? data.user.email : undefined),
            phone: profile?.phone || normalizedPhone,
            role: (profile?.role as UserRole) || 'customer',
            villageId: profile?.village_id || undefined,
            villageName: profile?.village_name || undefined,
            languagePreference: (profile?.language_preference as 'en' | 'te') || 'en',
            isVerified: Boolean(profile?.is_verified),
          };
          const response = NextResponse.json({ success: true, user });
          return attachSessionCookie(response, user);
        }
      }
    }

    // 3. Dev/Demo preset PINs (only when demoSwitcherAllowed is true)
    if (demoSwitcherAllowed && parsed.data.mode === 'password' && parsed.data.passwordOrPin) {
      const DEMO_PINS: Record<string, { pin: string; role: Exclude<UserRole, 'guest' | 'village_admin' | 'super_admin'> }> = {
        '9848111222': { pin: '4321', role: 'customer' },
        '9848012345': { pin: '1234', role: 'customer' },
        '9849123456': { pin: '4321', role: 'provider' },
        '9849567890': { pin: '5678', role: 'business' },
        '9849890123': { pin: '6789', role: 'property_owner' },
      };
      const match = DEMO_PINS[normalizedPhone];
      if (match && match.pin === parsed.data.passwordOrPin) {
        const targetUser = DEMO_USERS[match.role]!;
        const response = NextResponse.json({ success: true, user: targetUser });
        return attachSessionCookie(response, targetUser);
      }
    }

    // 4. Password mode MUST fail closed if credentials did not verify above
    if (parsed.data.mode === 'password') {
      logServerEvent('warn', 'auth/login', 'Invalid password login attempt', { ip });
      return NextResponse.json({ error: 'Invalid credentials. Please check your phone/email and password.' }, { status: 401 });
    }

    // 4. OTP mode — strictly gated in production unless SMS OTP verification succeeds or dev demo is enabled
    if (!demoSwitcherAllowed) {
      return NextResponse.json(
        { error: 'Passwordless OTP login requires live SMS verification configuration.' },
        { status: 401 }
      );
    }

    const otpValue = parsed.data.otpCode || parsed.data.passwordOrPin || '';
    if (otpValue.length < 4) {
      return NextResponse.json({ error: 'Valid OTP code is required.' }, { status: 400 });
    }

    const requestedRole: UserRole =
      parsed.data.role && parsed.data.role !== 'village_admin' && parsed.data.role !== 'super_admin'
        ? parsed.data.role
        : 'customer';
    const village = MOCK_VILLAGES.find((v) => v.id === parsed.data.villageId) || MOCK_VILLAGES[0];
    const matchedPreset = Object.values(DEMO_USERS).find((u) => u && u.phone === normalizedPhone);

    const user: AppUser = matchedPreset || {
      id: requestedRole === 'provider' ? 'p_1' : requestedRole === 'business' ? 'b_1' : 'cust_101',
      name:
        requestedRole === 'customer'
          ? 'K. Srinivasa Rao'
          : requestedRole === 'provider'
          ? 'Babu Rao Multi-Service Hub'
          : 'Verified Partner',
      phone: normalizedPhone,
      role: requestedRole,
      villageId: village.id,
      villageName: village.name,
      languagePreference: 'en',
      isVerified: true,
    };

    logServerEvent('info', 'auth/login', 'Dev OTP session issued', { role: user.role, userId: user.id });
    const response = NextResponse.json({ success: true, user });
    return attachSessionCookie(response, user);
  } catch (err) {
    logServerEvent('error', 'auth/login', 'Login error', { error: String(err) });
    return NextResponse.json({ error: 'Authentication failed.' }, { status: 500 });
  }
}
