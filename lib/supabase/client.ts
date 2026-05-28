'use client';

import { createBrowserClient } from '@supabase/ssr';

import { env, isSupabaseConfigured, warnMissingSupabaseEnv } from '@/lib/env';
import type { Database } from '@/lib/supabase/database.types';

export function createSupabaseBrowserClient() {
  if (!isSupabaseConfigured(env)) {
    warnMissingSupabaseEnv();
  }

  return createBrowserClient<Database>(
    isSupabaseConfigured(env)
      ? env.NEXT_PUBLIC_SUPABASE_URL
      : 'https://placeholder.supabase.co',
    isSupabaseConfigured(env)
      ? env.NEXT_PUBLIC_SUPABASE_ANON_KEY
      : 'placeholder-anon-key'
  );
}
