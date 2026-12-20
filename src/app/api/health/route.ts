import { NextResponse } from 'next/server';
import { getServerSessionUser } from '@/lib/auth/session';
import {
  getThirdPartyStatus,
  isSupabaseConfigured,
} from '@/lib/env';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getStorageMode } from '@/lib/db/repository';

export const dynamic = 'force-dynamic';

export async function GET() {
  const sessionUser = await getServerSessionUser();
  const isSuperAdmin = sessionUser?.role === 'super_admin';

  // Public unauthenticated callers receive only minimal uptime status (no internal config or infra exposure)
  if (!isSuperAdmin) {
    return NextResponse.json({
      ok: true,
      service: 'A to Z Services API',
      status: 'healthy',
      timestamp: new Date().toISOString(),
    });
  }

  let supabaseReachable = false;
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const { error } = await supabase.from('villages').select('id').limit(1);
        supabaseReachable = !error;
      }
    } catch {
      supabaseReachable = false;
    }
  }

  return NextResponse.json({
    ok: true,
    service: 'A to Z Services API',
    status: 'healthy',
    storageMode: getStorageMode(),
    supabaseReachable,
    integrations: getThirdPartyStatus(),
    timestamp: new Date().toISOString(),
  });
}
