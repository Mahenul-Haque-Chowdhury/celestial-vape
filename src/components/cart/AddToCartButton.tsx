'use client';

import { useCartStore } from '@/store/useCartStore';

interface AddToCartButtonProps {
  id: string;
  name: string;
  price: number;
  image: string;
}

export function AddToCartButton({ id, name, price, image }: AddToCartButtonProps) {
  const addItem = useCartStore((state) => state.addItem);

  return (
    <button
      className="rounded-full bg-purple-600 px-6 py-3 text-sm font-bold text-white hover:bg-purple-500"
      onClick={() => addItem({ id, name, price, quantity: 1, image })}
    >
      Add to cart
    </button>
  );
}
