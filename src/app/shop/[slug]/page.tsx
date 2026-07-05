import { Metadata } from 'next';
import Image from 'next/image';
import { fetchJson } from '@/lib/api';
import { Product } from '@/lib/types';
import { AddToCartButton } from '@/components/cart/AddToCartButton';

export const metadata: Metadata = {
  title: 'Product | Celestial Vape',
  description: 'Premium vape product details.',
};

export const dynamic = 'force-dynamic';

const fallbackImage =
  "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400'%3E%3Crect width='100%25' height='100%25' fill='%23111117'/%3E%3Ccircle cx='420' cy='120' r='80' fill='%23c084fc' fill-opacity='0.25'/%3E%3Ctext x='50%25' y='55%25' fill='%23f4f4f5' font-size='28' font-family='sans-serif' text-anchor='middle'%3EProduct%3C/text%3E%3C/svg%3E";

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await fetchJson<Product>(`/v1/products/${params.slug}`);
  const image = product.images?.[0] || fallbackImage;

  return (
    <section className="grid gap-10 lg:grid-cols-2">
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5">
        <div className="relative aspect-[4/3]">
          <Image src={image} alt={product.name} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" />
        </div>
      </div>
      <div className="space-y-6">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-gray-500">{product.category?.name || 'Vape'}</p>
          <h1 className="text-4xl md:text-6xl font-[family-name:var(--font-display)]">{product.name}</h1>
          <p className="text-gray-400 mt-3 max-w-xl">{product.description}</p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-3xl font-bold">${product.price.toFixed(2)}</span>
          <span className="text-sm text-gray-400">Stock {product.stock}</span>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-gray-400">
          Nicotine: {product.nicStrength || '0mg'}
        </div>
        <AddToCartButton id={product.id} name={product.name} price={product.price} image={image} />
        <div className="grid gap-4 md:grid-cols-2 text-sm text-gray-400">
          <div className="rounded-xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Flavor notes</p>
            <p className="mt-2">Cool mint, soft citrus, and clean finish.</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Delivery</p>
            <p className="mt-2">Same-day dispatch for city orders.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
