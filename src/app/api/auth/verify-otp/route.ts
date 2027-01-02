import { NextResponse } from 'next/server';
import { z } from 'zod';
import { attachSessionCookie } from '@/lib/auth/session';
import { isSupabaseConfigured } from '@/lib/env';
import { createSupabaseAdminClient, createSupabaseServerClient } from '@/lib/supabase/server';
import {
  checkGlobalEmailAndPhoneUniqueness,
  registerOnboardedListingInCatalog,
  saveRegisteredUser,
  updateProviderProfileRecord,
} from '@/lib/db/repository';
import { recordSignupCouponApplication } from '@/lib/db/coupons';
import { verifyAndConsumeEmailOtp } from '@/lib/db/emailOtp';
import { checkRateLimit, extractClientIp, rateLimitErrorResponse } from '@/lib/security/rateLimit';
import { logServerEvent } from '@/lib/services/integrations';
import { MOCK_VILLAGES } from '@/data/mockData';
import type { AppUser } from '@/data/types';

const verifySchema = z.object({
  email: z.string().trim().email('Please provide a valid email address.'),
  otp: z.string().trim().regex(/^\d{6}$/, 'Please enter the 6-digit verification code.'),
});

export async function POST(request: Request) {
  const ip = extractClientIp(request);
  const rl = checkRateLimit(`auth:verify-otp:${ip}`, 20, 60_000);
  if (!rl.allowed) return rateLimitErrorResponse(rl.resetInSeconds);

  try {
    const raw = await request.json();
    const parsed = verifySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid verification code.' },
        { status: 400 }
      );
    }

    const otpCheck = await verifyAndConsumeEmailOtp(parsed.data.email, parsed.data.otp);
    if (!otpCheck.success || !otpCheck.payload) {
      return NextResponse.json(
        { error: otpCheck.error || 'Invalid or expired verification code.' },
        { status: otpCheck.statusCode || 400 }
      );
    }

    const pending = otpCheck.payload;
    const cleanEmail = pending.email.trim().toLowerCase();
    const village = MOCK_VILLAGES.find((v) => v.id === pending.villageId) || MOCK_VILLAGES[0];

    // Re-check global uniqueness right before activating account (race safety)
    const dupCheck = await checkGlobalEmailAndPhoneUniqueness(cleanEmail, pending.phone);
    if (dupCheck.error) {
      return NextResponse.json({ error: dupCheck.error }, { status: 409 });
    }

    let userId = `user_${Date.now()}`;

    if (isSupabaseConfigured()) {
      const adminClient = createSupabaseAdminClient();
      if (adminClient && pending.rawPassword) {
        const { data: created, error } = await adminClient.auth.admin.createUser({
          email: cleanEmail,
          password: pending.rawPassword,
          email_confirm: true,
          user_metadata: {
            full_name: pending.fullName,
            phone: pending.phone,
            role: pending.role,
            village_id: village.id,
            business_name: pending.businessName,
            trade_category: pending.category,
            email_verified: true,
          },
        });
        if (error) {
          logServerEvent('warn', 'auth/verify-otp', 'Supabase createUser error', { code: error.code });
          const msg = (error.message || '').toLowerCase();
          if (msg.includes('already') || error.status === 422) {
            return NextResponse.json(
              { error: 'This email address is already registered. Please log in using your existing account.' },
              { status: 409 }
            );
          }
          return NextResponse.json({ error: 'Unable to activate account.' }, { status: 400 });
        }
        if (created.user) userId = created.user.id;

        const { error: profErr } = await adminClient.from('profiles').upsert(
          {
            id: userId,
            auth_user_id: userId,
            full_name: pending.fullName,
            email: cleanEmail,
            phone: pending.phone,
            role: pending.role,
            village_id: village.id,
            village_name: village.name,
            business_name: pending.businessName || null,
            trade_category: pending.category || null,
            is_verified: pending.role === 'customer',
            email_verified: true,
            applied_coupon_code: pending.couponCode || null,
            applied_coupon_benefit: pending.couponBenefit || null,
          },
          { onConflict: 'id' }
        );
        if (profErr && profErr.code === '23505') {
          await adminClient.auth.admin.deleteUser(userId).catch(() => {});
          return NextResponse.json(
            { error: 'This email or mobile number is already registered.' },
            { status: 409 }
          );
        }
      } else if (!adminClient && pending.rawPassword) {
        const supabase = await createSupabaseServerClient();
        if (supabase) {
          const { data: signUpData, error } = await supabase.auth.signUp({
            email: cleanEmail,
            password: pending.rawPassword,
            options: {
              data: {
                full_name: pending.fullName,
                phone: pending.phone,
                role: pending.role,
                village_id: village.id,
                email_verified: true,
              },
            },
          });
          if (error) return NextResponse.json({ error: error.message }, { status: 400 });
          if (signUpData.user) userId = signUpData.user.id;
        }
      }
    }

    const appUser: AppUser = {
      id: userId,
      name: pending.fullName,
      email: cleanEmail,
      phone: pending.phone,
      role: pending.role,
      villageId: village.id,
      villageName: village.name,
      languagePreference: 'en',
      isVerified: pending.role === 'customer',
      ...(pending.couponCode
        ? {
            appliedCouponCode: pending.couponCode,
            appliedCouponBenefit: pending.couponBenefit || 'Coupon Applied Successfully',
          }
        : {}),
    };

    if (pending.couponCode) {
      await recordSignupCouponApplication({
        code: pending.couponCode,
        userId,
        email: cleanEmail,
        phone: pending.phone,
        role: pending.role,
        benefitLabel: pending.couponBenefit || 'Coupon Applied Successfully',
      });
    }

    saveRegisteredUser(appUser, pending.passwordHash);

    if (pending.role === 'provider') {
      await registerOnboardedListingInCatalog({
        id: userId,
        role: 'provider',
        fullName: pending.fullName,
        phone: pending.phone,
        villageId: village.id,
        villageName: village.name,
        businessName: pending.businessName || pending.fullName,
        category: pending.category || 'General Services',
      });
      await updateProviderProfileRecord(userId, {
        callingCountryCode: pending.callingCountryCode || '+91',
        phone: pending.phone,
        whatsappCountryCode: pending.whatsappCountryCode || '+91',
        whatsapp: pending.whatsapp || pending.phone,
        whatsappSameAsCalling: pending.whatsappSameAsCalling ?? true,
        email: cleanEmail,
      });
    }

    logServerEvent('info', 'auth/verify-otp', 'Email verified & account activated', {
      userId,
      role: appUser.role,
    });

    const response = NextResponse.json(
      {
        success: true,
        message: 'Email verified successfully! Your account is now active.',
        user: appUser,
      },
      { status: 201 }
    );
    return attachSessionCookie(response, appUser);
  } catch (err) {
    logServerEvent('error', 'auth/verify-otp', 'Unexpected verify-otp error', { error: String(err) });
    return NextResponse.json({ error: 'Unable to verify email code right now.' }, { status: 500 });
  }
}
