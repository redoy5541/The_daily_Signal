import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';

import {
  assertSupabaseEnv,
  getPublicEnv,
  getServerEnv,
  isSupabaseConfigured,
  warnMissingSupabaseEnv,
} from '@/lib/env';
import type { Database } from '@/lib/supabase/database.types';

export async function createSupabaseServerClient() {
  const env = getPublicEnv();
  const configured = isSupabaseConfigured(env);

  if (!configured) {
    warnMissingSupabaseEnv();
  }

  const cookieStore = await cookies();

  return createServerClient<Database>(
    configured ? env.NEXT_PUBLIC_SUPABASE_URL : 'https://placeholder.supabase.co',
    configured ? env.NEXT_PUBLIC_SUPABASE_ANON_KEY : 'placeholder-anon-key',
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        },
      },
    }
  );
}

export function createSupabaseAdminClient() {
  let env;

  try {
    env = assertSupabaseEnv();
  } catch {
    warnMissingSupabaseEnv();
    env = {
      NEXT_PUBLIC_SUPABASE_URL: 'https://placeholder.supabase.co',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: 'placeholder-anon-key',
      SUPABASE_SERVICE_ROLE_KEY: 'placeholder-service-role-key',
      SUPABASE_STORAGE_BUCKET: 'evry-media',
    };
  }

  return createClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}

export function getSupabaseStorageBucket() {
  return getServerEnv().SUPABASE_STORAGE_BUCKET || 'evry-media';
}
