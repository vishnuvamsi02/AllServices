'use client';

import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getPublicEnv, isSupabaseConfigured } from '../env';

let cachedBrowserClient: SupabaseClient | null = null;

export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) {
    return null;
  }

  if (!cachedBrowserClient) {
    const { supabaseUrl, supabaseAnonKey } = getPublicEnv();
    cachedBrowserClient = createBrowserClient(supabaseUrl, supabaseAnonKey);
  }

  return cachedBrowserClient;
}
