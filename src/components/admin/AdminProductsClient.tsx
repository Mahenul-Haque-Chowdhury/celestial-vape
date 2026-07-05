'use client';

import { FormEvent, useEffect, useState } from 'react';
import { apiJson } from '@/lib/api';
import { Category, Product } from '@/lib/types';
import { getValidAccessToken } from '@/lib/session';

type ProductForm = {
  slug: string;
  name: string;
  description: string;
  price: string;
  nicStrength: string;
  stock: string;
  images: string;
  categoryId: string;
};

const emptyForm: ProductForm = {
  slug: '',
  name: '',
  description: '',
  price: '',
  nicStrength: '',
  stock: '0',
  images: '',
  categoryId: '',
};

function toForm(product: Product): ProductForm {
  return {
    slug: product.slug,
    name: product.name,
    description: product.description,
    price: String(product.price),
    nicStrength: product.nicStrength || '',
    stock: String(product.stock),
    images: product.images.join(', '),
    categoryId: product.categoryId,
  };
}

function toPayload(form: ProductForm) {
  return {
    slug: form.slug,
    name: form.name,
    description: form.description,
    price: Number(form.price),
    nicStrength: form.nicStrength || undefined,
    stock: Number(form.stock),
    images: form.images.split(',').map((image) => image.trim()).filter(Boolean),
    categoryId: form.categoryId,
  };
}

export function AdminProductsClient() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function load() {
    const [nextProducts, nextCategories] = await Promise.all([
      apiJson<Product[]>('/v1/products'),
      apiJson<Category[]>('/v1/categories'),
    ]);
    setProducts(nextProducts);
    setCategories(nextCategories);
    if (!form.categoryId && nextCategories[0]) {
      setForm((current) => ({ ...current, categoryId: nextCategories[0].id }));
    }
  }

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void load().catch((err) =>
        setError(err instanceof Error ? err.message : 'Failed'),
      );
    }, 0);
    return () => window.clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function updateField<K extends keyof ProductForm>(key: K, value: ProductForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const token = await getValidAccessToken();
    if (!token) {
      setError('Admin session expired');
      return;
    }

    setError(null);
    setIsSaving(true);
    try {
      const payload = toPayload(form);
      const saved = await apiJson<Product>(
        editingId ? `/v1/products/admin/${editingId}` : '/v1/products/admin',
        {
          method: editingId ? 'PATCH' : 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify(payload),
        },
      );
      setProducts((items) =>
        editingId
          ? items.map((item) => (item.id === saved.id ? saved : item))
          : [saved, ...items],
      );
      setEditingId(null);
      setForm({ ...emptyForm, categoryId: categories[0]?.id || '' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save product');
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteProduct(product: Product) {
    const token = await getValidAccessToken();
    if (!token) {
      setError('Admin session expired');
      return;
    }

    await apiJson<Product>(`/v1/products/admin/${product.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    setProducts((items) => items.filter((item) => item.id !== product.id));
  }

  if (error) {
    return <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">{error}</p>;
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <form onSubmit={saveProduct} className="space-y-3 rounded-xl border border-white/10 bg-black/30 p-4">
        <h4 className="text-sm font-semibold">{editingId ? 'Edit product' : 'Add product'}</h4>
        {(['name', 'slug', 'description', 'price', 'nicStrength', 'stock', 'images'] as const).map((key) => (
          <input
            key={key}
            className="w-full rounded-lg border border-white/10 bg-black px-3 py-2 text-sm"
            placeholder={key === 'images' ? 'image URLs, comma separated' : key}
            type={key === 'price' || key === 'stock' ? 'number' : 'text'}
            min={key === 'price' || key === 'stock' ? 0 : undefined}
            step={key === 'price' ? '0.01' : undefined}
            value={form[key]}
            onChange={(event) => updateField(key, event.target.value)}
            required={key !== 'nicStrength'}
          />
        ))}
        <select
          className="w-full rounded-lg border border-white/10 bg-black px-3 py-2 text-sm"
          value={form.categoryId}
          onChange={(event) => updateField('categoryId', event.target.value)}
          required
        >
          {categories.map((category) => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
        </select>
        <div className="flex gap-2">
          <button disabled={isSaving} className="rounded-full bg-purple-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-60">
            {isSaving ? 'Saving...' : editingId ? 'Save changes' : 'Create product'}
          </button>
          {editingId ? (
            <button
              type="button"
              className="rounded-full border border-white/20 px-4 py-2 text-xs text-gray-300"
              onClick={() => {
                setEditingId(null);
                setForm({ ...emptyForm, categoryId: categories[0]?.id || '' });
              }}
            >
              Cancel
            </button>
          ) : null}
        </div>
      </form>

      <div className="space-y-3">
        {products.map((product) => (
          <div key={product.id} className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-black/40 px-4 py-3">
            <div>
              <p className="text-sm font-semibold">{product.name}</p>
              <p className="text-xs text-gray-500">${product.price.toFixed(2)} · Stock {product.stock}</p>
            </div>
            <div className="flex gap-2">
              <button className="text-xs text-gray-400 hover:text-white" onClick={() => { setEditingId(product.id); setForm(toForm(product)); }}>Edit</button>
              <button className="text-xs text-red-300 hover:text-red-100" onClick={() => deleteProduct(product)}>Delete</button>
            </div>
          </div>
        ))}
        {!products.length ? (
          <p className="rounded-xl border border-white/10 bg-black/40 p-4 text-sm text-gray-400">No products yet.</p>
        ) : null}
      </div>
    </div>
  );
}
