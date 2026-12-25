import { NextResponse } from 'next/server';
import { requireApiAuth } from '@/lib/auth/session';
import { hasServiceRoleKey, isSupabaseConfigured } from '@/lib/env';
import { createSupabaseAdminClient } from '@/lib/supabase/server';
import { updateProviderProfileRecord } from '@/lib/db/repository';
import { actorFromUser } from '@/lib/db/audit';

export const dynamic = 'force-dynamic';

const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_MIME = new Set(['image/jpeg', 'image/jpg', 'image/png']);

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
        return NextResponse.json({ error: 'Please select a valid JPG or PNG image file.' }, { status: 400 });
      }
      mimeType = file.type.toLowerCase();
      if (!ALLOWED_MIME.has(mimeType)) {
        return NextResponse.json({ error: 'Only JPG, JPEG, and PNG images are supported.' }, { status: 400 });
      }
      if (file.size > MAX_AVATAR_BYTES) {
        return NextResponse.json({ error: 'Image size must be 2 MB or smaller.' }, { status: 400 });
      }
      buffer = Buffer.from(await file.arrayBuffer());
    } else {
      const body = await request.json();
      if (auth.user.role === 'super_admin' && typeof body?.providerId === 'string' && body.providerId.trim()) {
        targetProviderId = body.providerId.trim();
      }
      const dataUrl = typeof body?.dataUrl === 'string' ? body.dataUrl.trim() : '';
      const match = /^data:(image\/(?:jpeg|jpg|png));base64,([A-Za-z0-9+/=]+)$/i.exec(dataUrl);
      if (!match) {
        return NextResponse.json({ error: 'Only valid JPG, JPEG, or PNG images are supported.' }, { status: 400 });
      }
      mimeType = match[1].toLowerCase();
      buffer = Buffer.from(match[2], 'base64');
      if (buffer.byteLength > MAX_AVATAR_BYTES) {
        return NextResponse.json({ error: 'Image size must be 2 MB or smaller.' }, { status: 400 });
      }
    }

    let avatarUrl = `data:${mimeType};base64,${buffer.toString('base64')}`;

    // Best-effort upload to Supabase Storage bucket if configured
    if (isSupabaseConfigured() && hasServiceRoleKey()) {
      try {
        const sb = createSupabaseAdminClient();
        if (sb) {
          const ext = mimeType === 'image/png' ? 'png' : 'jpg';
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

    await updateProviderProfileRecord(
      targetProviderId,
      { avatar: avatarUrl },
      actorFromUser(auth.user)
    );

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
