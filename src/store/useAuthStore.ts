'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiJson } from '@/lib/api';

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  setTokens: (tokens: { accessToken: string; refreshToken: string }) => void;
  refreshSession: () => Promise<string | null>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      setTokens: (tokens) => set(tokens),
      refreshSession: async () => {
        const refreshToken = get().refreshToken;
        if (!refreshToken) {
          set({ accessToken: null, refreshToken: null });
          return null;
        }

        try {
          const tokens = await apiJson<{
            accessToken: string;
            refreshToken: string;
          }>('/v1/auth/refresh', {
            method: 'POST',
            body: JSON.stringify({ refreshToken }),
          });
          set(tokens);
          return tokens.accessToken;
        } catch {
          set({ accessToken: null, refreshToken: null });
          return null;
        }
      },
      logout: () => set({ accessToken: null, refreshToken: null }),
    }),
    {
      name: 'celestial-vape-auth',
    },
  ),
);
