import { NextResponse } from 'next/server';
import { attachSessionCookie } from '@/lib/auth/session';
import { isSupabaseConfigured } from '@/lib/env';
import { createSupabaseServerClient, createSupabaseAdminClient } from '@/lib/supabase/server';
import { checkGlobalEmailAndPhoneUniqueness, registerOnboardedListingInCatalog, saveRegisteredUser, updateProviderProfileRecord } from '@/lib/db/repository';
import { recordSignupCouponApplication, validateSignupCoupon } from '@/lib/db/coupons';
import { hashPassword } from '@/lib/security/crypto';
import { checkRateLimit, extractClientIp, rateLimitErrorResponse } from '@/lib/security/rateLimit';
import { normalizeIndianPhone, publicRegisterSchema, sanitizeText } from '@/lib/security/sanitize';
import { logServerEvent } from '@/lib/services/integrations';
import { MOCK_VILLAGES } from '@/data/mockData';
import type { AppUser } from '@/data/types';

export async function POST(request: Request) {
  const ip = extractClientIp(request);
  const rl = checkRateLimit(`auth:register:${ip}`, 15, 60_000);
  if (!rl.allowed) return rateLimitErrorResponse(rl.resetInSeconds);

  try {
    const raw = await request.json();
    const parsed = publicRegisterSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid registration payload' },
        { status: 400 }
      );
    }

    const cleanName = sanitizeText(parsed.data.fullName, 120);
    const cleanPhone = normalizeIndianPhone(parsed.data.phone);
    if (cleanPhone.length < 10) {
      return NextResponse.json({ error: 'Please provide a valid 10-digit mobile number.' }, { status: 400 });
    }

    const cleanEmail = parsed.data.email.trim().toLowerCase();
    const village = MOCK_VILLAGES.find((v) => v.id === parsed.data.villageId) || MOCK_VILLAGES[0];
    const passwordHash = hashPassword(parsed.data.password);

    const dupCheck = await checkGlobalEmailAndPhoneUniqueness(cleanEmail, cleanPhone);
    if (dupCheck.error) {
      return NextResponse.json({ error: dupCheck.error }, { status: 409 });
    }

    // Validate optional signup coupon code strictly on backend BEFORE creating user
    let appliedCoupon: { code: string; benefitLabel: string } | null = null;
    if (parsed.data.couponCode && parsed.data.couponCode.trim()) {
      const couponCheck = await validateSignupCoupon(parsed.data.couponCode, parsed.data.role);
      if (!couponCheck.valid || !couponCheck.code || !couponCheck.benefitLabel) {
        const exactError = couponCheck.error === 'Coupon Is Expired' ? 'Coupon Is Expired' : 'Coupon Is Invalid';
        return NextResponse.json(
          { error: exactError },
          { status: 400 }
        );
      }
      appliedCoupon = {
        code: couponCheck.code,
        benefitLabel: couponCheck.benefitLabel,
      };
    }

    let userId = `user_${Date.now()}`;

    if (isSupabaseConfigured()) {
      const adminClient = createSupabaseAdminClient();
      if (adminClient) {
        const { data: created, error } = await adminClient.auth.admin.createUser({
          email: cleanEmail,
          password: parsed.data.password,
          email_confirm: true,
          user_metadata: {
            full_name: cleanName,
            phone: cleanPhone,
            role: parsed.data.role,
            village_id: village.id,
            business_name: parsed.data.businessName ? sanitizeText(parsed.data.businessName, 120) : undefined,
            trade_category: parsed.data.category ? sanitizeText(parsed.data.category, 80) : undefined,
          },
        });
        if (error) {
          logServerEvent('warn', 'auth/register', 'Supabase admin createUser error', { code: error.code });
          const msg = (error.message || '').toLowerCase();
          const isDuplicate = msg.includes('already') || error.status === 422;
          if (isDuplicate) {
            return NextResponse.json(
              {
                error: msg.includes('phone')
                  ? 'This mobile number is already registered. Please use your existing account.'
                  : 'This email address is already registered. Please log in using your existing account.',
              },
              { status: 409 }
            );
          }
          return NextResponse.json({ error: 'Unable to register account.' }, { status: 400 });
        }
        if (created.user) userId = created.user.id;

        const { error: profErr } = await adminClient.from('profiles').upsert(
          {
            id: userId,
            auth_user_id: userId,
            full_name: cleanName,
            email: cleanEmail,
            phone: cleanPhone,
            role: parsed.data.role,
            village_id: village.id,
            village_name: village.name,
            business_name: parsed.data.businessName ? sanitizeText(parsed.data.businessName, 120) : null,
            trade_category: parsed.data.category ? sanitizeText(parsed.data.category, 80) : null,
            is_verified: parsed.data.role === 'customer',
            applied_coupon_code: appliedCoupon?.code || null,
            applied_coupon_benefit: appliedCoupon?.benefitLabel || null,
          },
          { onConflict: 'id' }
        );
        if (profErr) {
          if (profErr.code === '23505') {
            await adminClient.auth.admin.deleteUser(userId).catch(() => {});
            const errText = (profErr.message || profErr.details || '').toLowerCase();
            return NextResponse.json(
              {
                error: errText.includes('email')
                  ? 'This email address is already registered. Please log in using your existing account.'
                  : 'This mobile number is already registered. Please use your existing account.',
              },
              { status: 409 }
            );
          }
        }
      } else {
        const supabase = await createSupabaseServerClient();
        if (supabase) {
          const { data: signUpData, error } = await supabase.auth.signUp({
            email: cleanEmail,
            password: parsed.data.password,
            options: {
              data: {
                full_name: cleanName,
                phone: cleanPhone,
                role: parsed.data.role,
                village_id: village.id,
              },
            },
          });
          if (error) {
            return NextResponse.json({ error: error.message }, { status: 400 });
          }
          if (signUpData.user) userId = signUpData.user.id;
        }
      }
    }

    const appUser: AppUser = {
      id: userId,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      role: parsed.data.role,
      villageId: village.id,
      villageName: village.name,
      languagePreference: 'en',
      isVerified: parsed.data.role === 'customer',
      ...(appliedCoupon
        ? {
            appliedCouponCode: appliedCoupon.code,
            appliedCouponBenefit: appliedCoupon.benefitLabel,
          }
        : {}),
    };

    if (appliedCoupon) {
      await recordSignupCouponApplication({
        code: appliedCoupon.code,
        userId,
        email: cleanEmail,
        phone: cleanPhone,
        role: parsed.data.role,
        benefitLabel: appliedCoupon.benefitLabel,
      });
    }

    saveRegisteredUser(appUser, passwordHash);

    // Create catalog profile/listing in inactive/unpurchased state (hidden until membership is activated)
    if (parsed.data.role === 'provider') {
      await registerOnboardedListingInCatalog({
        id: userId,
        role: 'provider',
        fullName: cleanName,
        phone: cleanPhone,
        villageId: village.id,
        villageName: village.name,
        businessName: parsed.data.businessName ? sanitizeText(parsed.data.businessName, 120) : cleanName,
        category: parsed.data.category ? sanitizeText(parsed.data.category, 80) : 'General Services',
      });
      if (parsed.data.role === 'provider') {
        const waDigits =
          typeof raw?.whatsapp === 'string' && raw.whatsapp.replace(/\D/g, '').length >= 7
            ? raw.whatsapp.replace(/\D/g, '').slice(-15)
            : cleanPhone;
        await updateProviderProfileRecord(userId, {
          callingCountryCode: typeof raw?.callingCountryCode === 'string' ? sanitizeText(raw.callingCountryCode, 8) : '+91',
          phone: cleanPhone,
          whatsappCountryCode:
            typeof raw?.whatsappCountryCode === 'string' ? sanitizeText(raw.whatsappCountryCode, 8) : '+91',
          whatsapp: waDigits,
          whatsappSameAsCalling: typeof raw?.whatsappSameAsCalling === 'boolean' ? raw.whatsappSameAsCalling : true,
          email: cleanEmail,
        });
      }
    }

    logServerEvent('info', 'auth/register', 'User registered', { userId, role: appUser.role });

    const response = NextResponse.json({ success: true, user: appUser }, { status: 201 });
    return attachSessionCookie(response, appUser);
  } catch (err) {
    logServerEvent('error', 'auth/register', 'Unexpected registration error', { error: String(err) });
    return NextResponse.json({ error: 'Unable to complete registration.' }, { status: 500 });
  }
}
