import { NextResponse } from 'next/server';
import { z } from 'zod';
import { attachSessionCookie, requireApiAuth } from '@/lib/auth/session';
import { hasServiceRoleKey, isSupabaseConfigured } from '@/lib/env';
import { createSupabaseAdminClient, createSupabaseServerClient } from '@/lib/supabase/server';
import { findRegisteredUser, saveRegisteredUser } from '@/lib/db/repository';
import { hashPassword, verifyPassword } from '@/lib/security/crypto';
import { checkRateLimit, extractClientIp, rateLimitErrorResponse } from '@/lib/security/rateLimit';
import { logServerEvent } from '@/lib/services/integrations';

const changePasswordSchema = z.object({
  oldPassword: z.string().min(1, 'Current password is required').max(128),
  newPassword: z.string().min(6, 'New password must be at least 6 characters').max(128),
  confirmPassword: z.string().min(1, 'Please confirm your new password').max(128),
});

export async function POST(request: Request) {
  const ip = extractClientIp(request);
  const rl = checkRateLimit(`auth:change-password:${ip}`, 10, 60_000);
  if (!rl.allowed) return rateLimitErrorResponse(rl.resetInSeconds);

  const auth = await requireApiAuth();
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const raw = await request.json();
    const parsed = changePasswordSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid password change request.' },
        { status: 400 }
      );
    }

    const { oldPassword, newPassword, confirmPassword } = parsed.data;
    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        { error: 'New password and confirm password do not match.' },
        { status: 400 }
      );
    }

    if (oldPassword === newPassword) {
      return NextResponse.json(
        { error: 'New password must be different from your current password.' },
        { status: 400 }
      );
    }

    const user = auth.user;
    let verified = false;
    let supabaseAuthUserId: string | null = null;

    // 1. Verify against in-memory registered user store (scrypt + timingSafeEqual)
    const lookupKey = user.email?.trim().toLowerCase() || user.phone;
    const storedUser = findRegisteredUser(lookupKey) || findRegisteredUser(user.phone);
    if (storedUser?.passwordHash) {
      verified = verifyPassword(oldPassword, storedUser.passwordHash);
    }

    // 2. Verify against Supabase Auth if configured and not yet verified
    if (!verified && isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const lookupClient = hasServiceRoleKey() ? createSupabaseAdminClient() : supabase;

      let authEmail = user.email?.trim().toLowerCase() || '';
      if (!authEmail && lookupClient) {
        const { data: prof } = await lookupClient
          .from('profiles')
          .select('email, auth_user_id')
          .eq('id', user.id)
          .maybeSingle();
        if (prof?.email) authEmail = prof.email.trim().toLowerCase();
        if (prof?.auth_user_id) supabaseAuthUserId = prof.auth_user_id;
      }
      if (!authEmail) {
        authEmail = `${user.phone}@atozservices.local`;
      }

      if (supabase) {
        const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({
          email: authEmail,
          password: oldPassword,
        });
        if (!signInErr && signInData.user) {
          verified = true;
          supabaseAuthUserId = signInData.user.id;
        }
      }
    }

    if (!verified) {
      logServerEvent('warn', 'auth/change-password', 'Incorrect old password attempt', {
        userId: user.id,
        role: user.role,
      });
      return NextResponse.json({ error: 'Your current password is incorrect.' }, { status: 401 });
    }

    // 3. Update password in Supabase Auth (if configured)
    if (isSupabaseConfigured()) {
      const adminClient = hasServiceRoleKey() ? createSupabaseAdminClient() : null;
      if (adminClient) {
        const targetUid = supabaseAuthUserId || user.id;
        const { error: updErr } = await adminClient.auth.admin.updateUserById(targetUid, {
          password: newPassword,
        });
        if (updErr && supabaseAuthUserId) {
          logServerEvent('error', 'auth/change-password', 'Supabase password update failed', {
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

    // 4. Update hashed password in server store
    const newHash = hashPassword(newPassword);
    saveRegisteredUser(
      {
        ...user,
        phone: user.phone,
        email: user.email?.trim().toLowerCase(),
      },
      newHash
    );

    logServerEvent('info', 'auth/change-password', 'Password changed successfully', {
      userId: user.id,
      role: user.role,
    });

    const response = NextResponse.json({
      success: true,
      message: 'Your password has been changed successfully.',
    });
    // Rotate session cookie after password change
    return attachSessionCookie(response, user);
  } catch (err) {
    logServerEvent('error', 'auth/change-password', 'Unexpected error', { error: String(err) });
    return NextResponse.json({ error: 'Unable to change password.' }, { status: 500 });
  }
}
