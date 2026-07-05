'use client';

import Link from 'next/link';
import { ReactNode, useEffect } from 'react';
import { decodeJwt, isExpired, shouldRefresh } from '@/lib/auth';
import { useAuthStore } from '@/store/useAuthStore';

export function AdminGuard({ children }: { children: ReactNode }) {
  const accessToken = useAuthStore((state) => state.accessToken);
  const refreshSession = useAuthStore((state) => state.refreshSession);
  const payload = accessToken ? decodeJwt(accessToken) : null;
  const isAdmin = payload?.role === 'ADMIN' && !isExpired(payload);

  useEffect(() => {
    if (shouldRefresh(payload)) {
      refreshSession();
    }
  }, [payload, refreshSession]);

  if (!isAdmin) {
    return (
      <main className="container mx-auto px-6 py-16">
        <div className="max-w-lg rounded-2xl border border-white/10 bg-white/5 p-6">
          <p className="text-xs uppercase tracking-[0.3em] text-gray-500">
            Admin
          </p>
          <h1 className="mt-2 text-4xl font-[family-name:var(--font-display)]">
            Access Required
          </h1>
          <p className="mt-3 text-sm text-gray-400">
            Sign in with an admin account to manage catalog, inventory, and
            orders.
          </p>
          <Link
            className="mt-6 inline-flex rounded-full bg-purple-600 px-6 py-3 text-sm font-bold text-white hover:bg-purple-500"
            href="/auth/login"
          >
            Sign in
          </Link>
        </div>
      </main>
    );
  }

  return children;
}
