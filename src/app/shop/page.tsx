import { Metadata } from 'next';
import Link from 'next/link';
import { fetchJson } from '@/lib/api';
import { Product } from '@/lib/types';
import { ProductCard } from '@/components/shop/ProductCard';

export const metadata: Metadata = {
  title: 'Shop | Celestial Vape',
  description: 'Browse premium vapes, pods, and e-liquids.',
};

export const dynamic = 'force-dynamic';

export default async function ShopPage({
  searchParams,
}: {
  searchParams: { category?: string; nicStrength?: string; sort?: string };
}) {
  const query = new URLSearchParams();
  if (searchParams.category) query.set('category', searchParams.category);
  if (searchParams.nicStrength) query.set('nicStrength', searchParams.nicStrength);
  if (searchParams.sort) query.set('sort', searchParams.sort);

  const products = await fetchJson<Product[]>(`/v1/products?${query.toString()}`);
  const categories = [
    { label: 'Pods', value: 'pods' },
    { label: 'Disposables', value: 'disposables' },
    { label: 'E-liquids', value: 'eliquids' },
  ];
  const strengths = ['0mg', '3mg', '5mg', '20mg', '50mg'];

  return (
    <section className="relative z-10">
      <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-gray-500">Catalog</p>
          <h1 className="text-4xl md:text-6xl font-[family-name:var(--font-display)]">Shop the Drop</h1>
          <p className="text-gray-400 mt-2 max-w-xl">
            curated pods, disposables, and flavors built for high-performance clouds.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 text-xs text-gray-400">
          <Link className="rounded-full border border-white/10 px-4 py-2 hover:border-white/30" href="/shop?sort=latest">Latest</Link>
          <Link className="rounded-full border border-white/10 px-4 py-2 hover:border-white/30" href="/shop?sort=price_asc">Price Low</Link>
          <Link className="rounded-full border border-white/10 px-4 py-2 hover:border-white/30" href="/shop?sort=price_desc">Price High</Link>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[0.8fr_2.2fr]">
        <aside className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-6">
          <div>
            <p className="text-sm font-semibold">Categories</p>
            <div className="mt-3 space-y-2 text-sm text-gray-400">
              {categories.map((cat) => (
                <Link
                  key={cat.value}
                  className="block rounded-lg border border-white/10 px-3 py-2 hover:border-white/30"
                  href={`/shop?category=${cat.value}`}
                >
                  {cat.label}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold">Nicotine</p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs text-gray-400">
              {strengths.map((strength) => (
                <Link
                  key={strength}
                  className="rounded-full border border-white/10 px-3 py-1 hover:border-white/30"
                  href={`/shop?nicStrength=${strength}`}
                >
                  {strength}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold">Clear filters</p>
            <Link className="mt-2 inline-flex rounded-full border border-white/20 px-4 py-2 text-xs hover:border-white/40" href="/shop">
              Reset
            </Link>
          </div>
        </aside>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {products.length ? (
            products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))
          ) : (
            <div className="rounded-xl border border-white/10 bg-white/5 p-6 text-gray-400">
              No products yet. Add items from the admin console.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
