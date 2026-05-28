'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { updateSupabasePassword } from '@/lib/supabase/auth.client';
import { useSupabaseAuth } from '@/lib/supabase/useAuth';

export default function OnboardingPage() {
  const router = useRouter();
  const { user, isLoading } = useSupabaseAuth();
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/auth/login?next=/auth/onboarding');
    }
  }, [isLoading, router, user]);

  useEffect(() => {
    if (!user) return;
    const timer = window.setTimeout(() => {
      setUsername((current) => current || user.username);
      setDisplayName((current) => current || user.displayName);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [user]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) return;

    setError('');
    setStatus('');
    setSubmitting(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const normalizedUsername = username.trim().replace(/^@/, '').toLowerCase();
      const { data: evryUser, error: userError } = await supabase
        .from('users')
        .update({
          username: normalizedUsername,
          display_name: displayName.trim() || normalizedUsername,
        })
        .eq('auth_user_id', user.id)
        .select('id')
        .single();

      if (userError) throw userError;

      const { error: profileError } = await supabase
        .from('profiles')
        .upsert({
          user_id: evryUser.id,
          username: normalizedUsername,
          display_name: displayName.trim() || normalizedUsername,
          avatar_url: user.avatarUrl || null,
          bio: bio.trim() || null,
        }, { onConflict: 'user_id' });

      if (profileError) throw profileError;

      if (password) {
        const { error: passwordError } = await updateSupabasePassword(password);
        if (passwordError) throw passwordError;
      }

      setStatus('Profile saved. Redirecting…');
      router.push('/home');
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Could not complete onboarding.');
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#0b0716] px-6 py-12 text-white">
      <div className="mx-auto max-w-xl rounded-[32px] border border-white/10 bg-white/5 p-10 shadow-[0_0_80px_rgba(96,165,250,0.15)] backdrop-blur-3xl">
        <div className="mb-8 space-y-3 text-center">
          <p className="text-sm font-black uppercase tracking-[0.45em] text-fuchsia-400">EVRY ONBOARDING</p>
          <h1 className="text-5xl font-black tracking-[-0.08em]">Finish profile</h1>
          <p className="text-sm text-slate-300">Set your username, display name, and bio for Supabase profiles.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="username"
            className="w-full rounded-3xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
            required
            minLength={3}
          />
          <input
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            placeholder="Display name"
            className="w-full rounded-3xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
            required
          />
          <textarea
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            placeholder="Bio"
            className="h-28 w-full resize-none rounded-3xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
            maxLength={240}
          />
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="New password, optional"
            className="w-full rounded-3xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
            minLength={6}
          />

          {error && <p className="text-sm text-red-300">{error}</p>}
          {status && <p className="text-sm text-emerald-300">{status}</p>}

          <button
            type="submit"
            disabled={submitting || isLoading}
            className="w-full rounded-full bg-gradient-to-r from-fuchsia-500 to-cyan-400 px-6 py-3 text-sm font-black text-white transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting ? 'Saving…' : 'Enter EVRY'}
          </button>
        </form>
      </div>
    </main>
  );
}
