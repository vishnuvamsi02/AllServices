import { NextResponse } from 'next/server';
import { requireApiAuth } from '@/lib/auth/session';
import { hasServiceRoleKey, isSupabaseConfigured } from '@/lib/env';
import { createSupabaseAdminClient } from '@/lib/supabase/server';
import { updateProviderProfileRecord } from '@/lib/db/repository';
import { actorFromUser } from '@/lib/db/audit';

export const dynamic = 'force-dynamic';

const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5 MB

const EXT_TO_MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  bmp: 'image/bmp',
  svg: 'image/svg+xml',
  avif: 'image/avif',
  heic: 'image/heic',
  heif: 'image/heif',
  ico: 'image/x-icon',
  tif: 'image/tiff',
  tiff: 'image/tiff',
};

function resolveImageMime(rawType: string, fileName?: string): string | null {
  const lower = rawType.toLowerCase().trim();
  if (lower.startsWith('image/')) {
    return lower === 'image/jpg' ? 'image/jpeg' : lower;
  }
  if (fileName) {
    const ext = fileName.split('.').pop()?.toLowerCase() || '';
    if (EXT_TO_MIME[ext]) return EXT_TO_MIME[ext];
  }
  return null;
}

function extFromMime(mimeType: string): string {
  if (mimeType === 'image/jpeg') return 'jpg';
  if (mimeType === 'image/svg+xml') return 'svg';
  if (mimeType === 'image/x-icon') return 'ico';
  const sub = mimeType.split('/')[1] || 'png';
  return sub.replace(/[^a-z0-9]/gi, '').slice(0, 8) || 'png';
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(['provider', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const contentType = request.headers.get('content-type') || '';
    let mimeType = '';
    let buffer: Buffer;
    let targetProviderId = auth.user.id;

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const file = formData.get('file');
      const pid = formData.get('providerId');
      if (auth.user.role === 'super_admin' && typeof pid === 'string' && pid.trim()) {
        targetProviderId = pid.trim();
      }
      if (!(file instanceof File)) {
        return NextResponse.json({ error: 'Please select a valid image file.' }, { status: 400 });
      }
      const resolved = resolveImageMime(file.type || '', file.name);
      if (!resolved) {
        return NextResponse.json({ error: 'Please select a valid image file.' }, { status: 400 });
      }
      mimeType = resolved;
      if (file.size > MAX_AVATAR_BYTES) {
        return NextResponse.json({ error: 'Image size must be 5 MB or smaller.' }, { status: 400 });
      }
      buffer = Buffer.from(await file.arrayBuffer());
    } else {
      const body = await request.json();
      if (auth.user.role === 'super_admin' && typeof body?.providerId === 'string' && body.providerId.trim()) {
        targetProviderId = body.providerId.trim();
      }
      const dataUrl = typeof body?.dataUrl === 'string' ? body.dataUrl.trim() : '';
      const match = /^data:(image\/[a-z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/i.exec(dataUrl);
      if (!match) {
        return NextResponse.json({ error: 'Please provide a valid image file.' }, { status: 400 });
      }
      mimeType = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
      buffer = Buffer.from(match[2], 'base64');
      if (buffer.byteLength > MAX_AVATAR_BYTES) {
        return NextResponse.json({ error: 'Image size must be 5 MB or smaller.' }, { status: 400 });
      }
    }

    let avatarUrl = `data:${mimeType};base64,${buffer.toString('base64')}`;

    // Best-effort upload to Supabase Storage bucket if configured
    if (isSupabaseConfigured() && hasServiceRoleKey()) {
      try {
        const sb = createSupabaseAdminClient();
        if (sb) {
          const ext = extFromMime(mimeType);
          const objectPath = `${targetProviderId}/${Date.now()}.${ext}`;
          const { error: uploadErr } = await sb.storage
            .from('provider-avatars')
            .upload(objectPath, buffer, { contentType: mimeType, upsert: true });
          if (!uploadErr) {
            const { data: pub } = sb.storage.from('provider-avatars').getPublicUrl(objectPath);
            if (pub?.publicUrl) {
              avatarUrl = pub.publicUrl;
            }
          }
        }
      } catch {
        // Fallback to validated data URL stored directly in provider record
      }
    }

    const res = await updateProviderProfileRecord(
      targetProviderId,
      { avatar: avatarUrl },
      actorFromUser(auth.user)
    );
    if (res.error) {
      return NextResponse.json({ error: res.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, avatarUrl });
  } catch {
    return NextResponse.json({ error: 'Unable to upload profile picture.' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth(['provider', 'super_admin']);
  if ('errorResponse' in auth) return auth.errorResponse;

  const { searchParams } = new URL(request.url);
  const pid = searchParams.get('providerId')?.trim();
  const targetProviderId = auth.user.role === 'super_admin' && pid ? pid : auth.user.id;

  const res = await updateProviderProfileRecord(
    targetProviderId,
    { avatar: '' },
    actorFromUser(auth.user)
  );
  if (res.error) {
    return NextResponse.json({ error: res.error }, { status: 400 });
  }
  return NextResponse.json({ success: true, avatarUrl: '' });
}
