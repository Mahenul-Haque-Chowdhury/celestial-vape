'use client';

import { useState } from 'react';
import { useCartStore, selectTotalPrice } from '@/store/useCartStore';
import { useAuthStore } from '@/store/useAuthStore';
import { apiJson } from '@/lib/api';
import Link from 'next/link';
import { getValidAccessToken } from '@/lib/session';

export function CheckoutSummary() {
  const items = useCartStore((state) => state.items);
  const totalPrice = useCartStore(selectTotalPrice);
  const clearCart = useCartStore((state) => state.clearCart);
  const accessToken = useAuthStore((state) => state.accessToken);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function placeOrder() {
    const token = await getValidAccessToken();
    if (!token) {
      setError('Sign in before placing your order.');
      return;
    }

    setError(null);
    setMessage(null);
    setIsSubmitting(true);

    try {
      const order = await apiJson<{ orderId: string; status: string; total: number }>(
        '/v1/orders/checkout',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            items: items.map((item) => ({
              productId: item.id,
              quantity: item.quantity,
            })),
          }),
        },
      );
      clearCart();
      setMessage(`Order ${order.orderId} placed. Status: ${order.status}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not place order');
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!items.length) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-gray-400">
        {message || 'Your cart is empty.'}
        <Link className="block mt-3 text-sm text-purple-300 hover:text-white" href="/shop">
          Go back to shop
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
      <h3 className="text-lg font-semibold">Order summary</h3>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between text-sm">
            <div>
              <p className="font-medium">{item.name}</p>
              <p className="text-xs text-gray-500">Qty {item.quantity}</p>
            </div>
            <span>${(item.price * item.quantity).toFixed(2)}</span>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between border-t border-white/10 pt-4 text-sm">
        <span className="text-gray-400">Total</span>
        <span className="text-lg font-bold">${totalPrice.toFixed(2)}</span>
      </div>
      {error ? (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      ) : null}
      {!accessToken ? (
        <Link
          className="block rounded-full border border-white/20 px-6 py-3 text-center text-sm font-bold text-white hover:border-white/40"
          href="/auth/login"
        >
          Sign in to order
        </Link>
      ) : null}
      <button
        disabled={isSubmitting || !accessToken}
        onClick={placeOrder}
        className="w-full rounded-full bg-purple-600 px-6 py-3 text-sm font-bold text-white hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? 'Placing order...' : 'Place order'}
      </button>
    </div>
  );
}
