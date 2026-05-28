import { redirect } from 'next/navigation';

async function createServerClient() {
  const { createSupabaseServerClient } = await import('@/lib/supabase/server');
  return createSupabaseServerClient();
}

export async function getSupabaseUser() {
  const supabase = await createServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) return null;
  return user;
}

export async function auth() {
  const user = await getSupabaseUser();
  return { userId: user?.id ?? null, user };
}

export async function currentUser() {
  return await getSupabaseUser();
}

export async function requireSupabaseUser() {
  const user = await getSupabaseUser();

  if (!user) {
    redirect('/auth/login?next=/home');
  }

  return user;
}
