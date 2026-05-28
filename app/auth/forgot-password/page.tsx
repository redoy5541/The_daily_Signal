'use client';

import { useState } from 'react';
import Link from 'next/link';

import { sendPasswordReset } from '@/lib/supabase/auth.client';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setStatus('');
    setSubmitting(true);

    const { error } = await sendPasswordReset(email);

    if (error) {
      setError(error.message || 'Unable to send reset email.');
    } else {
      setStatus('Check your inbox for the EVRY reset link.');
    }

    setSubmitting(false);
  };

  return (
    <main className="min-h-screen bg-[#0b0716] px-6 py-12 text-white">
      <div className="mx-auto max-w-xl rounded-[32px] border border-white/10 bg-white/5 p-10 shadow-[0_0_80px_rgba(96,165,250,0.15)] backdrop-blur-3xl">
        <div className="mb-8 space-y-3 text-center">
          <p className="text-sm font-black uppercase tracking-[0.45em] text-fuchsia-400">EVRY AUTH</p>
          <h1 className="text-5xl font-black tracking-[-0.08em]">Reset password</h1>
          <p className="text-sm text-slate-300">Send a Supabase password reset link to your email.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-200">Email</label>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="your@email.com"
              className="w-full rounded-3xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
              required
            />
          </div>

          {error && <p className="text-sm text-red-300">{error}</p>}
          {status && <p className="text-sm text-emerald-300">{status}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-gradient-to-r from-fuchsia-500 to-cyan-400 px-6 py-3 text-sm font-black text-white transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting ? 'Sending…' : 'Send reset link'}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-slate-400">
          <Link href="/auth/login" className="font-black text-white underline">
            Back to login
          </Link>
        </p>
      </div>
    </main>
  );
}
