'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { signUpWithEmail, signInWithProvider } from '@/lib/supabase/auth.client';
import { useSupabaseAuth } from '@/lib/supabase/useAuth';

export default function SignupPage() {
  const router = useRouter();
  const next = useMemo(() => {
    if (typeof window === 'undefined') return '/home';
    const params = new URLSearchParams(window.location.search);
    return params.get('next') || '/home';
  }, []);
  const { isLoading, isSignedIn } = useSupabaseAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && isSignedIn) {
      router.push(next);
    }
  }, [isLoading, isSignedIn, next, router]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setStatus('');
    setSubmitting(true);

    const { data, error } = await signUpWithEmail(email, password);

    if (error) {
      setError(error.message || 'Unable to create account.');
      setSubmitting(false);
      return;
    }

    if (data?.session) {
      router.push(next);
      return;
    }

    setStatus('Check your inbox to confirm your new account.');
    setSubmitting(false);
  };

  const handleProvider = async (provider: 'google' | 'github') => {
    setError('');
    const { error } = await signInWithProvider(provider);
    if (error) {
      setError(error.message || `Unable to sign up with ${provider}.`);
    }
  };

  return (
    <main className="min-h-screen bg-[#0b0716] px-6 py-12 text-white">
      <div className="mx-auto max-w-xl rounded-[32px] border border-white/10 bg-white/5 p-10 shadow-[0_0_80px_rgba(96,165,250,0.15)] backdrop-blur-3xl">
        <div className="mb-8 space-y-3 text-center">
          <p className="text-sm font-black uppercase tracking-[0.45em] text-fuchsia-400">EVRY AUTH</p>
          <h1 className="text-5xl font-black tracking-[-0.08em]">Create your account</h1>
          <p className="text-sm text-slate-300">Sign up using email or continue with a social provider. EVRY will keep your session persistent and ready for home feed access.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-200">Email</label>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-3xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-200">Password</label>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Create a password"
              className="w-full rounded-3xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
              required
              minLength={6}
            />
          </div>

          {error && <p className="text-sm text-red-300">{error}</p>}
          {status && <p className="text-sm text-emerald-300">{status}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-gradient-to-r from-fuchsia-500 to-cyan-400 px-6 py-3 text-sm font-black text-white transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-slate-500">
          <span className="h-px flex-1 bg-white/10" />
          <span>or continue with</span>
          <span className="h-px flex-1 bg-white/10" />
        </div>

        <div className="grid gap-3">
          <button
            type="button"
            onClick={() => handleProvider('google')}
            className="w-full rounded-full border border-white/10 bg-slate-950/80 px-5 py-3 text-sm font-black text-white transition hover:bg-slate-900"
          >
            Continue with Google
          </button>
          <button
            type="button"
            onClick={() => handleProvider('github')}
            className="w-full rounded-full border border-white/10 bg-slate-950/80 px-5 py-3 text-sm font-black text-white transition hover:bg-slate-900"
          >
            Continue with GitHub
          </button>
        </div>

        <div className="mt-8 text-center text-sm text-slate-400">
          <p>
            Already have an account?{' '}
            <Link href={`/auth/login?next=${encodeURIComponent(next)}`} className="font-black text-white underline">
              Sign in
            </Link>
          </p>
          <p className="mt-3">
            <Link href="/" className="font-black text-white underline">
              Back to landing
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
