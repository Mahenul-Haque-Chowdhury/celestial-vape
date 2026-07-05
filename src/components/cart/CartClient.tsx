'use client';

import { useCartStore, selectTotalPrice } from '@/store/useCartStore';
import Link from 'next/link';

export function CartClient() {
  const items = useCartStore((state) => state.items);
  const totalPrice = useCartStore(selectTotalPrice);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);

  if (!items.length) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
        <p className="text-gray-400">Your cart is empty.</p>
        <Link className="inline-block mt-4 text-sm text-purple-300 hover:text-white" href="/shop">
          Browse the catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-4">
            <div>
              <p className="font-semibold">{item.name}</p>
              <p className="text-sm text-gray-400">${item.price.toFixed(2)}</p>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min={1}
                className="w-16 rounded-md bg-black/40 border border-white/10 px-2 py-1 text-sm"
                value={item.quantity}
                onChange={(event) => updateQuantity(item.id, Number(event.target.value))}
              />
              <button
                className="text-xs text-gray-400 hover:text-white"
                onClick={() => removeItem(item.id)}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-4">
        <span className="text-sm text-gray-400">Total</span>
        <span className="text-xl font-bold">${totalPrice.toFixed(2)}</span>
      </div>
      <Link
        href="/checkout"
        className="inline-flex items-center justify-center rounded-full bg-purple-600 px-6 py-3 text-sm font-bold text-white hover:bg-purple-500"
      >
        Proceed to checkout
      </Link>
    </div>
  );
}
