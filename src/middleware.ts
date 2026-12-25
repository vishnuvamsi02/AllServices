import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { getPublicEnv, isSupabaseConfigured } from './lib/env';
import { validateApiMutationRequest } from './lib/security/httpGuard';

const SESSION_COOKIE_NAME = 'a2z_session';

const PUBLIC_EXACT_ROUTES = new Set([
  '/auth/login',
  '/auth/register',
  '/admin/login',
  '/terms',
  '/privacy',
]);

function isPublicPageRoute(pathname: string): boolean {
  if (PUBLIC_EXACT_ROUTES.has(pathname)) return true;
  if (pathname.startsWith('/auth/') || pathname.startsWith('/api/')) return true;
  return false;
}

function base64UrlToUint8Array(b64url: string): Uint8Array {
  const pad = '='.repeat((4 - (b64url.length % 4)) % 4);
  const base64 = (b64url + pad).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  const arr = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
  return arr;
}

async function verifyEdgeSessionCookie(token: string | undefined): Promise<boolean> {
  if (!token || !token.includes('.')) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, providedSig] = parts;

  try {
    const payloadJson = new TextDecoder().decode(base64UrlToUint8Array(encoded));
    const parsed = JSON.parse(payloadJson) as { user?: { id?: string; role?: string }; exp?: number };
    if (!parsed?.user?.id || !parsed.user.role || parsed.user.role === 'guest') return false;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return false;

    const secret = process.env.SESSION_HMAC_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (secret && !secret.includes('replace_with_32_char') && secret.length >= 32) {
      const key = await crypto.subtle.importKey(
        'raw',
        new TextEncoder().encode(secret),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['verify']
      );
      const sigBytes = base64UrlToUint8Array(providedSig);
      const valid = await crypto.subtle.verify(
        'HMAC',
        key,
        sigBytes.buffer as ArrayBuffer,
        new TextEncoder().encode(encoded)
      );
      if (!valid) return false;
    }

    return true;
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname.startsWith('/api/')) {
    const blocked = validateApiMutationRequest(request);
    if (blocked) return blocked;
    return NextResponse.next({ request: { headers: request.headers } });
  }

  let response = NextResponse.next({
    request: { headers: request.headers },
  });

  // Security headers reinforced at middleware edge
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('X-Permitted-Cross-Domain-Policies', 'none');

  let hasSupabaseUser = false;

  // Refresh Supabase SSR auth session cookies seamlessly when Supabase is configured
  if (isSupabaseConfigured()) {
    try {
      const { supabaseUrl, supabaseAnonKey } = getPublicEnv();
      const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
            response = NextResponse.next({ request });
            cookiesToSet.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, options)
            );
          },
        },
      });
      const {
        data: { user },
      } = await supabase.auth.getUser();
      hasSupabaseUser = Boolean(user);
    } catch {
      // Never block on transient auth check error
    }
  }

  // Enforce authentication for all protected pages (including '/')
  if (!isPublicPageRoute(pathname)) {
    const sessionToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const hasAppSession = await verifyEdgeSessionCookie(sessionToken);

    if (!hasAppSession && !hasSupabaseUser) {
      const loginUrl = new URL('/auth/login', request.url);
      const requested = `${pathname}${search || ''}`;
      if (requested && requested !== '/') {
        loginUrl.searchParams.set('redirect', requested);
      }
      const redirectResponse = NextResponse.redirect(loginUrl);
      redirectResponse.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
      return redirectResponse;
    }

    // Prevent browser back-button from serving cached protected pages after logout
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    response.headers.set('Pragma', 'no-cache');
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
