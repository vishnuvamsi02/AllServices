import { NextResponse, type NextRequest } from 'next/server';

const MAX_JSON_PAYLOAD_BYTES = 512 * 1024; // 512 KB
const MAX_AVATAR_UPLOAD_BYTES = 5 * 1024 * 1024 + 64 * 1024; // 5 MB + multipart boundary overhead

/**
 * Validate same-origin / trusted-origin for state-changing API requests (CSRF protection)
 * and enforce request payload size limits + Content-Type checks.
 */
export function validateApiMutationRequest(request: NextRequest): NextResponse | null {
  const method = request.method.toUpperCase();
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    return null;
  }

  // 1. Origin / Referer CSRF protection when browser Origin header is present
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (origin && host) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      const expectedHost = host.toLowerCase();
      const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
      let configuredHost = '';
      if (configuredSiteUrl) {
        try {
          configuredHost = new URL(configuredSiteUrl).host.toLowerCase();
        } catch {
          configuredHost = '';
        }
      }

      const isTrustedOrigin =
        originHost === expectedHost ||
        (configuredHost && originHost === configuredHost);

      if (!isTrustedOrigin) {
        return NextResponse.json(
          { error: 'Cross-origin mutation request blocked by security policy.' },
          { status: 403 }
        );
      }
    } catch {
      return NextResponse.json({ error: 'Invalid request origin header.' }, { status: 403 });
    }
  }

  const isAvatarUploadRoute = request.nextUrl.pathname === '/api/provider/avatar';
  const maxBytes = isAvatarUploadRoute ? MAX_AVATAR_UPLOAD_BYTES : MAX_JSON_PAYLOAD_BYTES;

  // 2. Content-Length DoS protection
  const contentLength = Number(request.headers.get('content-length') || 0);
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    return NextResponse.json(
      { error: 'Request payload exceeds maximum allowed size.' },
      { status: 413 }
    );
  }

  // 3. Enforce JSON content-type on body-bearing mutations (allow multipart/form-data for avatar upload)
  if (['POST', 'PUT', 'PATCH'].includes(method) && contentLength > 0) {
    const contentType = (request.headers.get('content-type') || '').toLowerCase();
    const allowedContentType =
      contentType.includes('application/json') ||
      (isAvatarUploadRoute && contentType.includes('multipart/form-data'));
    if (!allowedContentType) {
      return NextResponse.json(
        { error: 'Unsupported Content-Type. Expected application/json.' },
        { status: 415 }
      );
    }
  }

  return null;
}
