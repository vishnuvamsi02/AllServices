import { NextResponse } from 'next/server';
import { z } from 'zod';
import { attachSessionCookie, requireApiAuth } from '@/lib/auth/session';
import { hasServiceRoleKey, isSupabaseConfigured } from '@/lib/env';
import { createSupabaseAdminClient, createSupabaseServerClient } from '@/lib/supabase/server';
import { saveRegisteredUser } from '@/lib/db/repository';
import { verifyAndConsumeEmailOtp } from '@/lib/db/emailOtp';
import { hashPassword } from '@/lib/security/crypto';
import { checkRateLimit, extractClientIp, rateLimitErrorResponse } from '@/lib/security/rateLimit';
import { logServerEvent } from '@/lib/services/integrations';

const verifyPasswordOtpSchema = z.object({
  otp: z.string().trim().regex(/^\d{6}$/, 'Please enter the 6-digit verification code.'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters.').max(128),
  confirmPassword: z.string().min(1, 'Please confirm your new password.').max(128),
});

export async function POST(request: Request) {
  const ip = extractClientIp(request);
  const rl = checkRateLimit(`auth:pw-verify-otp:${ip}`, 15, 60_000);
  if (!rl.allowed) return rateLimitErrorResponse(rl.resetInSeconds);

  const auth = await requireApiAuth();
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = await request.json();
    const parsed = verifyPasswordOtpSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid password change request.' },
        { status: 400 }
      );
    }

    const { otp, newPassword, confirmPassword } = parsed.data;
    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        { error: 'New password and confirm password do not match.' },
        { status: 400 }
      );
    }

    const user = auth.user;
    let targetEmail = user.email?.trim().toLowerCase() || '';
    let supabaseAuthUserId: string | null = null;

    if (isSupabaseConfigured()) {
      const db = hasServiceRoleKey() ? createSupabaseAdminClient() : await createSupabaseServerClient();
      if (db) {
        const { data: prof } = await db
          .from('profiles')
          .select('email, auth_user_id')
          .eq('id', user.id)
          .maybeSingle();
        if (!targetEmail && prof?.email) targetEmail = prof.email.trim().toLowerCase();
        if (prof?.auth_user_id) supabaseAuthUserId = prof.auth_user_id;
      }
    }

    if (!targetEmail) {
      return NextResponse.json(
        { error: 'No verified email address found for this account.' },
        { status: 400 }
      );
    }

    const otpKey = `pwchange::${user.id}::${targetEmail}`;
    const otpCheck = await verifyAndConsumeEmailOtp(otpKey, otp);
    if (!otpCheck.success) {
      return NextResponse.json(
        { error: otpCheck.error || 'Invalid or expired verification code.' },
        { status: otpCheck.statusCode || 400 }
      );
    }

    // Update password in Supabase Auth
    if (isSupabaseConfigured()) {
      const adminClient = hasServiceRoleKey() ? createSupabaseAdminClient() : null;
      if (adminClient) {
        const targetUid = supabaseAuthUserId || user.id;
        const { error: updErr } = await adminClient.auth.admin.updateUserById(targetUid, {
          password: newPassword,
        });
        if (updErr && supabaseAuthUserId) {
          logServerEvent('error', 'auth/change-password/verify-otp', 'Supabase password update failed', {
            userId: user.id,
            code: updErr.code,
          });
          return NextResponse.json(
            { error: 'Unable to update password right now. Please try again.' },
            { status: 500 }
          );
        }
      }
    }

    // Update hashed password in server store
    const newHash = hashPassword(newPassword);
    saveRegisteredUser(
      {
        ...user,
        phone: user.phone,
        email: targetEmail,
      },
      newHash
    );

    logServerEvent('info', 'auth/change-password/verify-otp', 'Password changed via Email OTP', {
      userId: user.id,
      role: user.role,
    });

    const response = NextResponse.json({
      success: true,
      message: 'Your password has been changed successfully.',
    });
    return attachSessionCookie(response, user);
  } catch (err) {
    logServerEvent('error', 'auth/change-password/verify-otp', 'Unexpected error', { error: String(err) });
    return NextResponse.json({ error: 'Unable to change password.' }, { status: 500 });
  }
}
