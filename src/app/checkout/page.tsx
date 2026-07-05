import { Metadata } from 'next';
import Link from 'next/link';
import { CheckoutSummary } from '@/components/cart/CheckoutSummary';

export const metadata: Metadata = {
  title: 'Checkout | Celestial Vape',
  description: 'Secure checkout experience.',
};

export default function CheckoutPage() {
  return (
    <section className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
        <h1 className="text-3xl font-bold">Checkout</h1>
        <p className="text-gray-400">
          Sign in and place your order. Payment is handled outside the storefront for now.
        </p>
        <div className="rounded-xl border border-white/10 bg-black/40 p-4 text-sm text-gray-400">
          Orders are submitted to the admin queue with live stock validation.
        </div>
      </div>
      <div className="space-y-4">
        <CheckoutSummary />
        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
          <h2 className="text-xl font-semibold">Need to keep shopping?</h2>
          <p className="text-gray-400">Add more flavor drops before checkout.</p>
          <Link className="inline-flex rounded-full border border-white/20 px-6 py-3 text-sm hover:border-white/40" href="/shop">
            Return to shop
          </Link>
        </div>
      </div>
    </section>
  );
}
