'use client';

import Link from 'next/link';
import { ShoppingCart, Menu, Search, User } from 'lucide-react';
import { useCartStore } from '@/store/useCartStore';
import { useAuthStore } from '@/store/useAuthStore';

export function Navbar() {
  const items = useCartStore((state) => state.items);
  const accessToken = useAuthStore((state) => state.accessToken);
  const logout = useAuthStore((state) => state.logout);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/10 bg-black/80 backdrop-blur-xl">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center">
            <Link href="/" className="text-2xl font-[family-name:var(--font-display)] tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-[color:var(--color-accent)] to-[color:var(--color-accent-2)] drop-shadow-[0_0_12px_rgba(192,132,252,0.7)]">
              CELESTIAL
            </Link>
          </div>
          
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-8 text-sm">
              <Link href="/shop" className="text-gray-300 hover:text-white transition">Shop</Link>
              <Link href="/brands" className="text-gray-300 hover:text-white transition">Brands</Link>
              <Link href="/about" className="text-gray-300 hover:text-white transition">About</Link>
            </div>
          </div>
          
          <div className="flex items-center space-x-6">
            <button className="text-gray-300 hover:text-white transition">
              <Search className="h-5 w-5" />
            </button>
            {accessToken ? (
              <button
                className="hidden text-xs text-gray-300 transition hover:text-white md:block"
                onClick={logout}
              >
                Logout
              </button>
            ) : (
              <Link href="/auth/login" className="text-gray-300 hover:text-white transition hidden md:block">
                <User className="h-5 w-5" />
              </Link>
            )}
            <Link href="/cart" className="relative text-gray-300 hover:text-white transition group">
              <ShoppingCart className="h-5 w-5 group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-white bg-pink-600 rounded-full">
                  {totalItems}
                </span>
              )}
            </Link>
            <div className="-mr-2 flex md:hidden">
              <button className="text-gray-300 hover:text-white transition p-2">
                <Menu className="h-6 w-6" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
