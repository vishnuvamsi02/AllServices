import { NextResponse } from 'next/server';
import { attachSessionCookie } from '@/lib/auth/session';
import { timingSafeEqualStr } from '@/lib/security/crypto';
import { checkRateLimit, extractClientIp, rateLimitErrorResponse } from '@/lib/security/rateLimit';
import { adminLoginSchema } from '@/lib/security/sanitize';
import { logServerEvent } from '@/lib/services/integrations';
import { MOCK_VILLAGES } from '@/data/mockData';
import type { AppUser } from '@/data/types';

export async function POST(request: Request) {
  const ip = extractClientIp(request);
  const rl = checkRateLimit(`auth:admin:${ip}`, 10, 60_000);
  if (!rl.allowed) return rateLimitErrorResponse(rl.resetInSeconds);

  try {
    const raw = await request.json();
    const parsed = adminLoginSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid admin credentials' },
        { status: 400 }
      );
    }

    const { adminRole, villageId, phoneOrEmail, passkeyOrPin, totpToken, mode } = parsed.data;
    const isProd = process.env.NODE_ENV === 'production';

    if (mode === 'demo_switch') {
      if (isProd) {
        return NextResponse.json(
          { error: 'Demo admin role switching is disabled in production.' },
          { status: 403 }
        );
      }
      if (adminRole === 'village_admin') {
        const targetVillage = MOCK_VILLAGES.find((v) => v.id === (villageId || 'v_kaza')) || MOCK_VILLAGES[0];
        const adminUser: AppUser = {
          id: `v_admin_${targetVillage.id}`,
          name: `${targetVillage.adminName} (${targetVillage.name} Admin)`,
          phone: '9848011223',
          role: 'village_admin',
          villageId: targetVillage.id,
          villageName: targetVillage.name,
          languagePreference: 'en',
          isVerified: true,
        };
        const response = NextResponse.json({ success: true, user: adminUser });
        return attachSessionCookie(response, adminUser);
      }
      const superUser: AppUser = {
        id: 'super_admin_ap',
        name: 'State Nodal Officer (Super Admin)',
        phone: '9000000001',
        role: 'super_admin',
        villageId: 'v_kaza',
        villageName: 'Andhra Pradesh State Hub',
        languagePreference: 'en',
        isVerified: true,
      };
      const response = NextResponse.json({ success: true, user: superUser });
      return attachSessionCookie(response, superUser);
    }

    if (!phoneOrEmail || phoneOrEmail.length < 3 || !passkeyOrPin || passkeyOrPin.length < 4) {
      return NextResponse.json({ error: 'Credentials and security passcode are required.' }, { status: 400 });
    }

    if (adminRole === 'village_admin') {
      const expectedPasscode = process.env.ADMIN_LOCAL_PASSCODE || (isProd ? '' : 'panchayat#2026');
      if (!expectedPasscode) {
        logServerEvent('error', 'auth/admin-login', 'ADMIN_LOCAL_PASSCODE is not configured');
        return NextResponse.json({ error: 'Admin authentication is not configured.' }, { status: 503 });
      }
      if (!timingSafeEqualStr(passkeyOrPin, expectedPasscode)) {
        logServerEvent('warn', 'auth/admin-login', 'Failed local admin login attempt', { ip, villageId });
        return NextResponse.json({ error: 'Invalid Local Administrator security passcode.' }, { status: 401 });
      }

      const targetVillage = MOCK_VILLAGES.find((v) => v.id === (villageId || 'v_kaza')) || MOCK_VILLAGES[0];
      const adminUser: AppUser = {
        id: `v_admin_${targetVillage.id}`,
        name: `${targetVillage.adminName} (${targetVillage.name} Admin)`,
        phone: phoneOrEmail,
        role: 'village_admin',
        villageId: targetVillage.id,
        villageName: targetVillage.name,
        languagePreference: 'en',
        isVerified: true,
      };

      logServerEvent('info', 'auth/admin-login', 'Local Admin signed in', { villageId: targetVillage.id });
      const response = NextResponse.json({ success: true, user: adminUser });
      return attachSessionCookie(response, adminUser);
    }

    // Super Admin Verification (Strict Email + Passkey + 6-digit 2FA)
    const expectedSuperEmail = process.env.ADMIN_SUPER_EMAIL || (isProd ? '' : 'admin@atozservices.in');
    const expectedSuperPass = process.env.ADMIN_SUPER_PASSWORD || (isProd ? '' : 'A2ZMaster#AP2026');
    const expectedTotp = process.env.ADMIN_SUPER_TOTP_STATIC || (isProd ? '' : '849201');

    if (!expectedSuperEmail || !expectedSuperPass || !expectedTotp) {
      logServerEvent('error', 'auth/admin-login', 'Super Admin environment secrets are not configured');
      return NextResponse.json({ error: 'Super Admin authentication is not configured.' }, { status: 503 });
    }

    const emailMatches = timingSafeEqualStr(phoneOrEmail.toLowerCase(), expectedSuperEmail.toLowerCase());
    const passMatches = timingSafeEqualStr(passkeyOrPin, expectedSuperPass);
    const totpMatches = timingSafeEqualStr(totpToken || '', expectedTotp);

    if (!emailMatches || !passMatches || !totpMatches) {
      logServerEvent('warn', 'auth/admin-login', 'Failed Super Admin login attempt', { ip });
      return NextResponse.json(
        { error: 'Invalid Super Admin email, master password, or 2FA token.' },
        { status: 401 }
      );
    }

    const superUser: AppUser = {
      id: 'super_admin_ap',
      name: 'Andhra Pradesh State Admin Director',
      phone: '9900112233',
      email: expectedSuperEmail,
      role: 'super_admin',
      languagePreference: 'en',
      isVerified: true,
    };

    logServerEvent('info', 'auth/admin-login', 'Super Admin signed in');
    const response = NextResponse.json({ success: true, user: superUser });
    return attachSessionCookie(response, superUser);
  } catch (err) {
    logServerEvent('error', 'auth/admin-login', 'Admin login error', { error: String(err) });
    return NextResponse.json({ error: 'Admin authentication failed.' }, { status: 500 });
  }
}
