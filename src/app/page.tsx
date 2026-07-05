import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { fetchJson } from "@/lib/api";
import { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function Home() {
  const trending = await fetchJson<Product[]>(
    "/v1/products?sort=latest&take=3",
  );

  return (
    <div className="relative overflow-hidden">
      <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-purple-500/20 blur-[120px]" />
      <div className="absolute top-40 -left-32 h-72 w-72 rounded-full bg-pink-500/20 blur-[120px]" />

      <section className="container mx-auto px-6 pt-16 pb-20 grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-8">
          <p className="text-xs uppercase tracking-[0.4em] text-gray-500">Gen-Z Vape Lab</p>
          <h1 className="text-5xl md:text-7xl font-[family-name:var(--font-display)] tracking-tight">
            VAPE THE <span className="text-transparent bg-clip-text bg-gradient-to-r from-[color:var(--color-accent)] to-[color:var(--color-accent-2)]">NEBULA</span>
          </h1>
          <p className="text-gray-400 text-lg max-w-xl">
            Premium pods, disposables, and e-liquids designed for flavor clarity, smooth hits, and aesthetic glow.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-full bg-purple-600 px-6 py-3 text-sm font-bold text-white hover:bg-purple-500"
            >
              Shop Now <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-bold text-white hover:border-white/40"
            >
              Explore Flavors
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-4 text-sm text-gray-400">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">Fast delivery</div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">Verified flavors</div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">Secure checkout</div>
          </div>
        </div>

        <div className="relative">
          <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-white/10 via-white/5 to-transparent p-8 backdrop-blur">
            <p className="text-sm text-gray-400">Trending drops</p>
            <div className="mt-6 space-y-4">
              {trending.length ? (
                trending.map((product) => (
                  <Link
                    key={product.id}
                    href={`/shop/${product.slug}`}
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/40 px-4 py-3 hover:border-white/30"
                  >
                    <div>
                      <p className="text-sm font-semibold">{product.name}</p>
                      <p className="text-xs text-gray-500">
                        {product.category?.name ?? "Vape"}
                        {product.nicStrength ? ` · ${product.nicStrength}` : ""}
                      </p>
                    </div>
                    <span className="text-sm font-semibold">
                      ${product.price.toFixed(2)}
                    </span>
                  </Link>
                ))
              ) : (
                <p className="text-sm text-gray-500">
                  No drops yet. Check back soon.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-6 pb-20">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { title: "Curated Pods", desc: "Pods built for consistent draw and flavor clarity." },
            { title: "Zero Burn", desc: "Quality control for smooth hits, every single session." },
            { title: "Bold Flavor", desc: "Stronger notes without the harsh finish." },
          ].map((card) => (
            <div key={card.title} className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-lg font-semibold">{card.title}</h3>
              <p className="mt-2 text-sm text-gray-400">{card.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}