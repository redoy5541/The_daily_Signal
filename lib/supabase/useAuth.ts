'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

import { env, isSupabaseConfigured } from '@/lib/env';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import type { User } from '@supabase/supabase-js';

export type SupabaseAuthUser = {
  id: string;
  email?: string | null;
  username: string;
  displayName: string;
  avatarUrl?: string | null;
};

function normalizeUser(user: User | null): SupabaseAuthUser | null {
  if (!user) return null;

  const metadata = (user.user_metadata ?? {}) as Record<string, unknown>;
  const email = user.email || null;
  const fallbackUsername = email ? email.split('@')[0] : user.id.slice(-8);
  const username = String(
    metadata.username || metadata.user_name || metadata.handle || fallbackUsername
  ).trim().replace(/^@/, '').toLowerCase();

  const displayNameCandidate =
    metadata.full_name ||
    metadata.name ||
    metadata.display_name ||
    metadata.firstName ||
    metadata.lastName ||
    metadata.first_name ||
    metadata.last_name ||
    username ||
    email ||
    user.id.slice(-8);

  const displayName = String(displayNameCandidate).trim() || 'EVRY User';
  const avatarUrl = String(metadata.avatar_url || metadata.avatarUrl || user.user_metadata?.avatar_url || user.user_metadata?.avatarUrl || '') || null;

  return {
    id: user.id,
    email,
    username,
    displayName,
    avatarUrl: avatarUrl === '' ? null : avatarUrl,
  };
}

export function useSupabaseAuth() {
  const isClient = typeof window !== 'undefined';
  const supabaseConfigured = isClient && isSupabaseConfigured(env);
  const [user, setUser] = useState<SupabaseAuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(supabaseConfigured);
  const supabase = useMemo(
    () => (supabaseConfigured ? createSupabaseBrowserClient() : null),
    [supabaseConfigured]
  );

  useEffect(() => {
    const client = supabase;

    if (!client) {
      return;
    }

    let isMounted = true;

    async function loadUser() {
      const nonNullClient = client;
      const {
        data: { session },
      } = await nonNullClient!.auth.getSession();

      if (!isMounted) return;
      setUser(normalizeUser(session?.user ?? null));
      setIsLoading(false);
    }

    loadUser();

    const nonNullClient = client!;
    const { data } = nonNullClient.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      setUser(normalizeUser(session?.user ?? null));
      setIsLoading(false);
    });

    return () => {
      isMounted = false;
      data?.subscription?.unsubscribe();
    };
  }, [supabase]);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
  }, [supabase]);

  return {
    user,
    isLoading,
    isSignedIn: Boolean(user),
    signOut,
  };
}
