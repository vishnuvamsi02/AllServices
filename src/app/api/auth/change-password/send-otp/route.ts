import { NextResponse } from 'next/server';
import { requireApiAuth } from '@/lib/auth/session';
import { hasServiceRoleKey, isSupabaseConfigured } from '@/lib/env';
import { createSupabaseAdminClient, createSupabaseServerClient } from '@/lib/supabase/server';
import {
  clearEmailOtp,
  createOrReplaceEmailOtp,
  getPendingOtpRecord,
  maskEmailAddress,
  OTP_EXPIRY_MINUTES,
  OTP_RESEND_COOLDOWN_SECONDS,
} from '@/lib/db/emailOtp';
import { buildOtpVerificationEmail } from '@/lib/email/otpTemplate';
import { checkRateLimit, extractClientIp, rateLimitErrorResponse } from '@/lib/security/rateLimit';
import { logServerEvent, sendTransactionalEmail } from '@/lib/services/integrations';

export async function POST(request: Request) {
  const ip = extractClientIp(request);
  const rl = checkRateLimit(`auth:pw-otp:${ip}`, 10, 60_000);
  if (!rl.allowed) return rateLimitErrorResponse(rl.resetInSeconds);

  const auth = await requireApiAuth();
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const user = auth.user;
    let targetEmail = user.email?.trim().toLowerCase() || '';

    // Resolve authoritative email from profiles if missing from session
    if (!targetEmail && isSupabaseConfigured()) {
      const db = hasServiceRoleKey() ? createSupabaseAdminClient() : await createSupabaseServerClient();
      if (db) {
        const { data: prof } = await db
          .from('profiles')
          .select('email')
          .eq('id', user.id)
          .maybeSingle();
        if (prof?.email) targetEmail = prof.email.trim().toLowerCase();
      }
    }

    if (!targetEmail || !targetEmail.includes('@') || targetEmail.endsWith('@atozservices.local')) {
      return NextResponse.json(
        { error: 'No verified email address is linked to this account. Please use your old password instead.' },
        { status: 400 }
      );
    }

    const otpKey = `pwchange::${user.id}::${targetEmail}`;
    const existing = await getPendingOtpRecord(otpKey);
    const isResend = Boolean(existing && !existing.verifiedAt);

    const otpResult = await createOrReplaceEmailOtp({
      email: otpKey,
      isResend,
      payload: {
        fullName: user.name,
        email: targetEmail,
        phone: user.phone,
        passwordHash: '',
        role: user.role === 'provider' ? 'provider' : 'customer',
        villageId: user.villageId || 'v_kaza',
      },
    });

    if (!otpResult.success || !otpResult.otp || !otpResult.expiresAt) {
      return NextResponse.json(
        {
          error: otpResult.error || 'Please wait before requesting another verification code.',
          ...(otpResult.retryAfterSeconds ? { retryAfterSeconds: otpResult.retryAfterSeconds } : {}),
        },
        { status: otpResult.statusCode || 429 }
      );
    }

    const emailContent = buildOtpVerificationEmail({
      recipientName: user.name,
      otpCode: otpResult.otp,
      expiryMinutes: OTP_EXPIRY_MINUTES,
      purpose: 'password_change',
    });

    const dispatch = await sendTransactionalEmail({
      to: targetEmail,
      subject: emailContent.subject,
      html: emailContent.html,
      text: emailContent.text,
    });

    if (!dispatch.configured) {
      if (process.env.NODE_ENV === 'production') {
        await clearEmailOtp(otpKey);
        return NextResponse.json(
          { error: 'Email verification service is temporarily unavailable. Please use your old password.' },
          { status: 503 }
        );
      }
      logServerEvent('warn', 'auth/change-password/send-otp', 'RESEND_API_KEY missing in dev; logged OTP to server console only', {
        userId: user.id,
        email: maskEmailAddress(targetEmail),
        devOtpCode: otpResult.otp,
      });
    } else if (!dispatch.dispatched) {
      await clearEmailOtp(otpKey);
      return NextResponse.json(
        { error: 'We could not send the verification email. Please try again shortly.' },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      maskedEmail: maskEmailAddress(targetEmail),
      expiresInSeconds: OTP_EXPIRY_MINUTES * 60,
      cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
      deliveryMode: dispatch.configured ? 'resend' : 'dev_console',
      message: dispatch.configured
        ? `A 6-digit verification code has been sent to ${maskEmailAddress(targetEmail)}.`
        : 'RESEND_API_KEY is not set locally. Check your server console for the development OTP.',
    });
  } catch (err) {
    logServerEvent('error', 'auth/change-password/send-otp', 'Unexpected error', { error: String(err) });
    return NextResponse.json({ error: 'Unable to send verification code.' }, { status: 500 });
  }
}
