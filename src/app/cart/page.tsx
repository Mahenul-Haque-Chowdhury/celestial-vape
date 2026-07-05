import { Metadata } from 'next';
import { CartClient } from '@/components/cart/CartClient';

export const metadata: Metadata = {
  title: 'Cart | Celestial Vape',
  description: 'Review your cart before checkout.',
};

export default function CartPage() {
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-4xl md:text-6xl font-[family-name:var(--font-display)]">Your Cart</h1>
        <p className="text-gray-400 mt-2">Review selections and proceed to checkout.</p>
      </div>
      <CartClient />
    </section>
  );
}
