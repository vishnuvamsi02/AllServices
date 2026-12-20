import { NextResponse } from 'next/server';

interface BucketRecord {
  count: number;
  resetAt: number;
}

const globalRateStore = globalThis as unknown as {
  __a2zRateBuckets?: Map<string, BucketRecord>;
};

const buckets: Map<string, BucketRecord> =
  globalRateStore.__a2zRateBuckets || (globalRateStore.__a2zRateBuckets = new Map());

export function extractClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return request.headers.get('x-real-ip') || '127.0.0.1';
}

export function checkRateLimit(
  key: string,
  limit = 60,
  windowMs = 60_000
): { allowed: boolean; remaining: number; resetInSeconds: number } {
  const now = Date.now();
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, resetInSeconds: Math.ceil(windowMs / 1000) };
  }

  existing.count += 1;
  const resetInSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));

  if (existing.count > limit) {
    return { allowed: false, remaining: 0, resetInSeconds };
  }

  return { allowed: true, remaining: limit - existing.count, resetInSeconds };
}

export function rateLimitErrorResponse(resetInSeconds: number) {
  return NextResponse.json(
    {
      error: 'Too many requests. Please wait before trying again.',
      retryAfterSeconds: resetInSeconds,
    },
    {
      status: 429,
      headers: { 'Retry-After': String(resetInSeconds) },
    }
  );
}
