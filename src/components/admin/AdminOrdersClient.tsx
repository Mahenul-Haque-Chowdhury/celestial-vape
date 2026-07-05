'use client';

import { useEffect, useState } from 'react';
import { apiJson } from '@/lib/api';
import { Order } from '@/lib/types';
import { useAuthStore } from '@/store/useAuthStore';
import { getValidAccessToken } from '@/lib/session';

const statuses: Order['status'][] = [
  'PENDING',
  'PAID',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
];

export function AdminOrdersClient() {
  const token = useAuthStore((state) => state.accessToken);
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getValidAccessToken().then((validToken) => {
      if (!validToken) {
        return;
      }

      apiJson<Order[]>('/v1/orders/admin', {
        headers: { Authorization: `Bearer ${validToken}` },
      })
        .then(setOrders)
        .catch((err) => setError(err instanceof Error ? err.message : 'Failed'));
    });
  }, [token]);

  async function updateStatus(order: Order, status: Order['status']) {
    const validToken = await getValidAccessToken();
    if (!validToken) {
      return;
    }

    const updated = await apiJson<Order>(`/v1/orders/admin/${order.id}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${validToken}` },
      body: JSON.stringify({ status }),
    });
    setOrders((items) =>
      items.map((item) => (item.id === updated.id ? { ...item, ...updated } : item)),
    );
  }

  if (error) {
    return <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">{error}</p>;
  }

  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <div key={order.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-black/40 px-4 py-3">
          <div>
            <p className="text-sm font-semibold">Order {order.id.slice(0, 8)}</p>
            <p className="text-xs text-gray-500">${order.total.toFixed(2)} · {order.user?.email}</p>
          </div>
          <select
            className="rounded-lg border border-white/10 bg-black px-3 py-2 text-sm"
            value={order.status}
            onChange={(event) => updateStatus(order, event.target.value as Order['status'])}
          >
            {statuses.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
}
