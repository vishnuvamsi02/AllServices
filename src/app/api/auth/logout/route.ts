import { NextResponse } from 'next/server';
import { clearSessionCookie } from '@/lib/auth/session';
import { isSupabaseConfigured } from '@/lib/env';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function POST() {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        await supabase.auth.signOut();
      }
    } catch {
      // Ensure HttpOnly cookie is cleared even if Supabase session already expired
    }
  }

  const response = NextResponse.json({ success: true, message: 'Logged out securely.' });
  return clearSessionCookie(response);
}
