'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiJson } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';

type Mode = 'login' | 'register';

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const setTokens = useAuthStore((state) => state.setTokens);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const tokens = await apiJson<{ accessToken: string; refreshToken: string }>(
        `/v1/auth/${mode}`,
        {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        },
      );
      setTokens(tokens);
      router.push('/checkout');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setIsSubmitting(false);
    }
  }

  const alternate =
    mode === 'login'
      ? { href: '/auth/register', label: 'Create account' }
      : { href: '/auth/login', label: 'Sign in instead' };

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto flex w-full max-w-md flex-col gap-5 rounded-2xl border border-white/10 bg-white/5 p-6"
    >
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-gray-500">
          Account
        </p>
        <h1 className="mt-2 text-4xl font-[family-name:var(--font-display)]">
          {mode === 'login' ? 'Sign In' : 'Create Account'}
        </h1>
      </div>

      <label className="grid gap-2 text-sm">
        Email
        <input
          className="rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-white outline-none focus:border-white/40"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </label>

      <label className="grid gap-2 text-sm">
        Password
        <input
          className="rounded-xl border border-white/10 bg-black/50 px-4 py-3 text-white outline-none focus:border-white/40"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          minLength={8}
          required
        />
      </label>

      {error ? (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      ) : null}

      <button
        disabled={isSubmitting}
        className="rounded-full bg-purple-600 px-6 py-3 text-sm font-bold text-white hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? 'Working...' : mode === 'login' ? 'Sign in' : 'Create account'}
      </button>

      <Link className="text-sm text-gray-400 hover:text-white" href={alternate.href}>
        {alternate.label}
      </Link>
    </form>
  );
}
