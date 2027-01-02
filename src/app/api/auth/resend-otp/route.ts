import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  createOrReplaceEmailOtp,
  getPendingOtpRecord,
  maskEmailAddress,
  OTP_EXPIRY_MINUTES,
  OTP_RESEND_COOLDOWN_SECONDS,
} from '@/lib/db/emailOtp';
import { buildOtpVerificationEmail } from '@/lib/email/otpTemplate';
import { checkRateLimit, extractClientIp, rateLimitErrorResponse } from '@/lib/security/rateLimit';
import { logServerEvent, sendTransactionalEmail } from '@/lib/services/integrations';

const resendSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address.'),
});

export async function POST(request: Request) {
  const ip = extractClientIp(request);
  const rl = checkRateLimit(`auth:resend-otp:${ip}`, 10, 60_000);
  if (!rl.allowed) return rateLimitErrorResponse(rl.resetInSeconds);

  try {
    const raw = await request.json();
    const parsed = resendSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Please provide a valid email address.' }, { status: 400 });
    }

    const cleanEmail = parsed.data.email.trim().toLowerCase();
    const existing = await getPendingOtpRecord(cleanEmail);
    if (!existing || existing.verifiedAt) {
      return NextResponse.json(
        { error: 'No pending registration found for this email. Please start registration again.' },
        { status: 404 }
      );
    }

    const otpResult = await createOrReplaceEmailOtp({
      email: cleanEmail,
      payload: existing.payload,
      isResend: true,
    });

    if (!otpResult.success || !otpResult.otp || !otpResult.expiresAt) {
      return NextResponse.json(
        {
          error: otpResult.error || 'Please wait before requesting another code.',
          ...(otpResult.retryAfterSeconds ? { retryAfterSeconds: otpResult.retryAfterSeconds } : {}),
        },
        { status: otpResult.statusCode || 429 }
      );
    }

    const emailContent = buildOtpVerificationEmail({
      recipientName: existing.payload.fullName,
      otpCode: otpResult.otp,
      expiryMinutes: OTP_EXPIRY_MINUTES,
      role: existing.payload.role,
    });

    const dispatch = await sendTransactionalEmail({
      to: cleanEmail,
      subject: emailContent.subject,
      html: emailContent.html,
      text: emailContent.text,
    });

    if (!dispatch.configured) {
      if (process.env.NODE_ENV === 'production') {
        return NextResponse.json(
          { error: 'Email verification service is temporarily unavailable.' },
          { status: 503 }
        );
      }
      logServerEvent('warn', 'auth/resend-otp', 'RESEND_API_KEY missing in dev; logged OTP to server console only', {
        email: maskEmailAddress(cleanEmail),
        devOtpCode: otpResult.otp,
      });
    } else if (!dispatch.dispatched) {
      return NextResponse.json(
        { error: 'Failed to resend verification email. Please try again shortly.' },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      maskedEmail: maskEmailAddress(cleanEmail),
      expiresAt: otpResult.expiresAt,
      expiresInSeconds: OTP_EXPIRY_MINUTES * 60,
      cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
      emailSent: dispatch.dispatched,
      deliveryMode: dispatch.configured ? 'resend' : 'dev_console',
      message: dispatch.configured
        ? `A new 6-digit verification code has been sent to ${maskEmailAddress(cleanEmail)}.`
        : 'New development OTP logged to your server console.',
    });
  } catch (err) {
    logServerEvent('error', 'auth/resend-otp', 'Unexpected resend-otp error', { error: String(err) });
    return NextResponse.json({ error: 'Unable to resend verification code.' }, { status: 500 });
  }
}
