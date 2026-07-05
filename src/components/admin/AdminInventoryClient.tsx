'use client';

import { useEffect, useState } from 'react';
import { apiJson } from '@/lib/api';
import { Product } from '@/lib/types';
import { useAuthStore } from '@/store/useAuthStore';
import { getValidAccessToken } from '@/lib/session';

export function AdminInventoryClient() {
  const token = useAuthStore((state) => state.accessToken);
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      return;
    }

    getValidAccessToken().then((validToken) => {
      if (!validToken) {
        return;
      }

      apiJson<Product[]>('/v1/products/admin/low-stock/list?threshold=10', {
        headers: { Authorization: `Bearer ${validToken}` },
      })
        .then(setProducts)
        .catch((err) => setError(err instanceof Error ? err.message : 'Failed'));
    });
  }, [token]);

  if (error) {
    return <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">{error}</p>;
  }

  return (
    <div className="space-y-3">
      {products.map((product) => (
        <div key={product.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-black/40 px-4 py-3">
          <p className="text-sm font-semibold">{product.name}</p>
          <span className="text-xs text-gray-400">Stock {product.stock}</span>
        </div>
      ))}
      {!products.length ? (
        <p className="rounded-xl border border-white/10 bg-black/40 p-4 text-sm text-gray-400">
          No low-stock products.
        </p>
      ) : null}
    </div>
  );
}
