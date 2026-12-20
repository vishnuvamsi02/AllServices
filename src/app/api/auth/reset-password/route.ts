import { NextResponse } from 'next/server';
import { getPublicEnv, isSupabaseConfigured } from '@/lib/env';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { checkRateLimit, extractClientIp, rateLimitErrorResponse } from '@/lib/security/rateLimit';
import { passwordRecoverySchema } from '@/lib/security/sanitize';
import { logServerEvent, sendTransactionalEmail } from '@/lib/services/integrations';

export async function POST(request: Request) {
  const ip = extractClientIp(request);
  const rl = checkRateLimit(`auth:reset:${ip}`, 5, 60_000);
  if (!rl.allowed) return rateLimitErrorResponse(rl.resetInSeconds);

  try {
    const raw = await request.json();
    const parsed = passwordRecoverySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Enter your registered email or mobile number.' },
        { status: 400 }
      );
    }

    const { emailOrPhone, redirectTo } = parsed.data;
    const { siteUrl } = getPublicEnv();
    const safeDefaultRedirect = `${siteUrl.replace(/\/$/, '')}/auth/login`;

    // Strictly prevent open-redirect / phishing link injection in recovery emails
    if (redirectTo) {
      try {
        const parsedRedirect = new URL(redirectTo);
        const parsedSite = new URL(siteUrl);
        if (parsedRedirect.origin !== parsedSite.origin) {
          logServerEvent('warn', 'auth/reset-password', 'Blocked cross-origin redirectTo', { ip });
          return NextResponse.json(
            { error: 'Invalid recovery redirect destination.' },
            { status: 400 }
          );
        }
      } catch {
        return NextResponse.json({ error: 'Invalid recovery redirect URL.' }, { status: 400 });
      }
    }

    const safeRedirect = redirectTo || safeDefaultRedirect;

    if (isSupabaseConfigured() && emailOrPhone.includes('@')) {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const { error } = await supabase.auth.resetPasswordForEmail(emailOrPhone, {
          redirectTo: safeRedirect,
        });
        if (error) {
          logServerEvent('warn', 'auth/reset-password', 'Supabase recovery notice', { code: error.code });
        }
        // Always return uniform message to prevent account enumeration
        return NextResponse.json({
          success: true,
          message: 'If an account exists for that email, password recovery instructions have been sent.',
        });
      }
    }

    if (emailOrPhone.includes('@')) {
      await sendTransactionalEmail({
        to: emailOrPhone,
        subject: 'A to Z Services — Account Recovery',
        html: `<p>Use your registered credentials or contact your Local Admin if locked out.</p>`,
      });
      return NextResponse.json({
        success: true,
        message: 'If an account exists for that email, recovery instructions have been processed.',
      });
    }

    return NextResponse.json({
      success: true,
      message: 'If an account is registered with this mobile number, recovery steps will be sent.',
    });
  } catch {
    return NextResponse.json({ error: 'Unable to process recovery request.' }, { status: 500 });
  }
}
