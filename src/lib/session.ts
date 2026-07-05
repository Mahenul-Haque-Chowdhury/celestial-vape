'use client';

import { decodeJwt, shouldRefresh } from '@/lib/auth';
import { useAuthStore } from '@/store/useAuthStore';

export async function getValidAccessToken() {
  const { accessToken, refreshSession } = useAuthStore.getState();
  const payload = accessToken ? decodeJwt(accessToken) : null;

  if (!accessToken || shouldRefresh(payload)) {
    return refreshSession();
  }

  return accessToken;
}
