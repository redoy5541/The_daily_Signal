import { createSupabaseBrowserClient } from '@/lib/supabase/client';

export async function signUpWithEmail(email: string, password: string) {
  const supabase = createSupabaseBrowserClient();
  return supabase.auth.signUp({ email, password });
}

export async function signInWithEmail(email: string, password: string) {
  const supabase = createSupabaseBrowserClient();
  return supabase.auth.signInWithPassword({ email, password });
}

export async function signInWithProvider(provider: 'google' | 'github') {
  const supabase = createSupabaseBrowserClient();
  return supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
    },
  });
}

export async function signOutSupabase() {
  const supabase = createSupabaseBrowserClient();
  return supabase.auth.signOut();
}

export async function sendPasswordReset(email: string) {
  const supabase = createSupabaseBrowserClient();
  return supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/auth/callback?next=/auth/onboarding`,
  });
}

export async function updateSupabasePassword(password: string) {
  const supabase = createSupabaseBrowserClient();
  return supabase.auth.updateUser({ password });
}
