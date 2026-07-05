import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-white/10 mt-16">
      <div className="container mx-auto px-6 py-12 grid gap-8 md:grid-cols-[1.2fr_1fr_1fr]">
        <div className="space-y-4">
          <p className="text-2xl font-[family-name:var(--font-display)] tracking-wide">CELESTIAL</p>
          <p className="text-sm text-gray-400 max-w-sm">
            Premium vapes and pods engineered for flavor, design, and smooth delivery.
          </p>
        </div>
        <div className="space-y-2 text-sm text-gray-400">
          <p className="text-white font-semibold">Shop</p>
          <Link href="/shop" className="block hover:text-white">Catalog</Link>
          <Link href="/brands" className="block hover:text-white">Brands</Link>
          <Link href="/cart" className="block hover:text-white">Cart</Link>
        </div>
        <div className="space-y-2 text-sm text-gray-400">
          <p className="text-white font-semibold">Support</p>
          <Link href="/about" className="block hover:text-white">About</Link>
          <Link href="/auth/login" className="block hover:text-white">Account</Link>
          <Link href="/admin" className="block hover:text-white">Admin</Link>
        </div>
      </div>
    </footer>
  );
}
