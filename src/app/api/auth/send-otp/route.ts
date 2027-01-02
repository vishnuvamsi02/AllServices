import { NextResponse } from 'next/server';
import { checkGlobalEmailAndPhoneUniqueness } from '@/lib/db/repository';
import { validateSignupCoupon } from '@/lib/db/coupons';
import {
  clearEmailOtp,
  createOrReplaceEmailOtp,
  maskEmailAddress,
  OTP_EXPIRY_MINUTES,
  OTP_RESEND_COOLDOWN_SECONDS,
} from '@/lib/db/emailOtp';
import { buildOtpVerificationEmail } from '@/lib/email/otpTemplate';
import { hashPassword } from '@/lib/security/crypto';
import { checkRateLimit, extractClientIp, rateLimitErrorResponse } from '@/lib/security/rateLimit';
import { normalizeIndianPhone, publicRegisterSchema, sanitizeText } from '@/lib/security/sanitize';
import { logServerEvent, sendTransactionalEmail } from '@/lib/services/integrations';
import { MOCK_VILLAGES } from '@/data/mockData';

export async function POST(request: Request) {
  const ip = extractClientIp(request);
  const rl = checkRateLimit(`auth:send-otp:${ip}`, 15, 60_000);
  if (!rl.allowed) return rateLimitErrorResponse(rl.resetInSeconds);

  try {
    const raw = await request.json();
    const parsed = publicRegisterSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Please check your registration details.' },
        { status: 400 }
      );
    }

    const cleanName = sanitizeText(parsed.data.fullName, 120);
    const cleanPhone = normalizeIndianPhone(parsed.data.phone);
    if (cleanPhone.length < 10) {
      return NextResponse.json(
        { error: 'Please provide a valid 10-digit mobile number.' },
        { status: 400 }
      );
    }

    const cleanEmail = parsed.data.email.trim().toLowerCase();
    const village = MOCK_VILLAGES.find((v) => v.id === parsed.data.villageId) || MOCK_VILLAGES[0];

    const dupCheck = await checkGlobalEmailAndPhoneUniqueness(cleanEmail, cleanPhone);
    if (dupCheck.error) {
      return NextResponse.json({ error: dupCheck.error }, { status: 409 });
    }

    // Validate optional WELCOME100 coupon BEFORE sending OTP
    let couponCode: string | undefined;
    let couponBenefit: string | undefined;
    if (parsed.data.couponCode && parsed.data.couponCode.trim()) {
      const couponCheck = await validateSignupCoupon(parsed.data.couponCode, parsed.data.role);
      if (!couponCheck.valid || !couponCheck.code) {
        const exactError = couponCheck.error === 'Coupon Is Expired' ? 'Coupon Is Expired' : 'Coupon Is Invalid';
        return NextResponse.json({ error: exactError }, { status: 400 });
      }
      couponCode = couponCheck.code;
      couponBenefit = couponCheck.benefitLabel || 'Coupon Applied Successfully';
    }

    const emailRl = checkRateLimit(`auth:send-otp-email:${cleanEmail}`, 5, 10 * 60_000);
    if (!emailRl.allowed) return rateLimitErrorResponse(emailRl.resetInSeconds);

    const passwordHash = hashPassword(parsed.data.password);
    const otpResult = await createOrReplaceEmailOtp({
      email: cleanEmail,
      isResend: false,
      payload: {
        fullName: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        rawPassword: parsed.data.password,
        passwordHash,
        role: parsed.data.role,
        villageId: village.id,
        businessName: parsed.data.businessName ? sanitizeText(parsed.data.businessName, 120) : undefined,
        category: parsed.data.category ? sanitizeText(parsed.data.category, 80) : undefined,
        couponCode,
        couponBenefit,
        callingCountryCode:
          typeof raw?.callingCountryCode === 'string' ? sanitizeText(raw.callingCountryCode, 8) : '+91',
        whatsapp:
          typeof raw?.whatsapp === 'string' && raw.whatsapp.replace(/\D/g, '').length >= 7
            ? raw.whatsapp.replace(/\D/g, '').slice(-15)
            : cleanPhone,
        whatsappCountryCode:
          typeof raw?.whatsappCountryCode === 'string' ? sanitizeText(raw.whatsappCountryCode, 8) : '+91',
        whatsappSameAsCalling:
          typeof raw?.whatsappSameAsCalling === 'boolean' ? raw.whatsappSameAsCalling : true,
      },
    });

    if (!otpResult.success || !otpResult.otp || !otpResult.expiresAt) {
      return NextResponse.json(
        {
          error: otpResult.error || 'Could not generate verification code.',
          ...(otpResult.retryAfterSeconds ? { retryAfterSeconds: otpResult.retryAfterSeconds } : {}),
        },
        { status: otpResult.statusCode || 400 }
      );
    }

    const emailContent = buildOtpVerificationEmail({
      recipientName: cleanName,
      otpCode: otpResult.otp,
      expiryMinutes: OTP_EXPIRY_MINUTES,
      role: parsed.data.role,
    });

    const dispatch = await sendTransactionalEmail({
      to: cleanEmail,
      subject: emailContent.subject,
      html: emailContent.html,
      text: emailContent.text,
    });

    if (!dispatch.configured) {
      if (process.env.NODE_ENV === 'production') {
        await clearEmailOtp(cleanEmail);
        return NextResponse.json(
          { error: 'Email verification service is temporarily unavailable. Please contact support.' },
          { status: 503 }
        );
      }
      // Local development only: log OTP to server console, NEVER return it in API JSON
      logServerEvent('warn', 'auth/send-otp', 'RESEND_API_KEY missing in dev; logged OTP to server console only', {
        email: maskEmailAddress(cleanEmail),
        devOtpCode: otpResult.otp,
      });
    } else if (!dispatch.dispatched) {
      await clearEmailOtp(cleanEmail);
      return NextResponse.json(
        { error: 'We could not send the verification email. Please verify your email address and try again.' },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      email: cleanEmail,
      maskedEmail: maskEmailAddress(cleanEmail),
      expiresAt: otpResult.expiresAt,
      expiresInSeconds: OTP_EXPIRY_MINUTES * 60,
      cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
      emailSent: dispatch.dispatched,
      deliveryMode: dispatch.configured ? 'resend' : 'dev_console',
      message: dispatch.configured
        ? `A 6-digit verification code has been sent to ${maskEmailAddress(cleanEmail)}.`
        : 'RESEND_API_KEY is not set locally. Check your server console for the development OTP.',
    });
  } catch (err) {
    logServerEvent('error', 'auth/send-otp', 'Unexpected send-otp error', { error: String(err) });
    return NextResponse.json({ error: 'Unable to send verification code.' }, { status: 500 });
  }
}
