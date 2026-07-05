import Image from 'next/image';
import Link from 'next/link';
import { Product } from '@/lib/types';

const fallbackImage =
  "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400'%3E%3Crect width='100%25' height='100%25' fill='%23111117'/%3E%3Ccircle cx='420' cy='120' r='80' fill='%23c084fc' fill-opacity='0.25'/%3E%3Ctext x='50%25' y='55%25' fill='%23f4f4f5' font-size='28' font-family='sans-serif' text-anchor='middle'%3EProduct%3C/text%3E%3C/svg%3E";

export function ProductCard({ product }: { product: Product }) {
  const image = product.images?.[0] || fallbackImage;

  return (
    <Link
      href={`/shop/${product.slug}`}
      className="group rounded-2xl border border-white/10 bg-white/5 overflow-hidden transition hover:border-white/30 hover:shadow-[0_0_40px_rgba(192,132,252,0.12)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src={image}
          alt={product.name}
          fill
          className="object-cover transition duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
      </div>
      <div className="p-4 space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold tracking-tight">{product.name}</h3>
          <span className="text-sm text-gray-400">{product.nicStrength || '0mg'}</span>
        </div>
        <p className="text-sm text-gray-400 line-clamp-2">{product.description}</p>
        <div className="flex items-center justify-between pt-2">
          <span className="text-xl font-bold">${product.price.toFixed(2)}</span>
          <span className="text-xs text-gray-500">Stock {product.stock}</span>
        </div>
      </div>
    </Link>
  );
}
