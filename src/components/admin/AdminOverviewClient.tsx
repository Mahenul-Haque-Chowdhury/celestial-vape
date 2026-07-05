'use client';

import { useEffect, useState } from 'react';
import { apiJson } from '@/lib/api';
import { getValidAccessToken } from '@/lib/session';

interface Activity {
  id: string;
  action: string;
  entity: string;
  entityId?: string | null;
  createdAt: string;
}

interface Overview {
  stats: {
    products: number;
    orders: number;
    lowStock: number;
    pendingOrders: number;
  };
  activity: Activity[];
}

export function AdminOverviewClient() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getValidAccessToken().then((token) => {
      if (!token) {
        setError('Admin session expired');
        return;
      }

      apiJson<Overview>('/v1/admin/overview', {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then(setOverview)
        .catch((err) => setError(err instanceof Error ? err.message : 'Failed'));
    });
  }, []);

  if (error) {
    return <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">{error}</p>;
  }

  if (!overview) {
    return <p className="rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-gray-400">Loading overview...</p>;
  }

  const cards = [
    { label: 'Products', value: overview.stats.products, note: 'Catalog items' },
    { label: 'Orders', value: overview.stats.orders, note: `${overview.stats.pendingOrders} pending` },
    { label: 'Low stock', value: overview.stats.lowStock, note: 'At or below 10 units' },
  ];

  return (
    <>
      <div className="grid gap-6 md:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className="rounded-xl border border-white/10 p-6 bg-white/5">
            <p className="text-sm text-gray-400">{card.label}</p>
            <p className="text-3xl font-bold mt-2">{card.value}</p>
            <p className="text-xs text-gray-500 mt-2">{card.note}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
        <h3 className="text-lg font-semibold">Latest activity</h3>
        <div className="mt-4 space-y-3 text-sm text-gray-400">
          {overview.activity.length ? (
            overview.activity.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-4">
                <span>{item.action} {item.entity}</span>
                <span className="text-xs text-gray-500">
                  {new Date(item.createdAt).toLocaleString()}
                </span>
              </div>
            ))
          ) : (
            <p>No admin activity yet.</p>
          )}
        </div>
      </div>
    </>
  );
}
