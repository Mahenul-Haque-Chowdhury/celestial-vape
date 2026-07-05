'use client';

import { FormEvent, useEffect, useState } from 'react';
import { apiJson } from '@/lib/api';
import { Category } from '@/lib/types';
import { getValidAccessToken } from '@/lib/session';

export function AdminCategoriesClient() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiJson<Category[]>('/v1/categories')
      .then(setCategories)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed'));
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const token = await getValidAccessToken();
    if (!token) {
      setError('Admin session expired');
      return;
    }

    const saved = await apiJson<Category>(
      editingId ? `/v1/categories/admin/${editingId}` : '/v1/categories/admin',
      {
        method: editingId ? 'PATCH' : 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name, slug }),
      },
    );
    setCategories((items) =>
      editingId
        ? items.map((item) => (item.id === saved.id ? saved : item))
        : [...items, saved],
    );
    setEditingId(null);
    setName('');
    setSlug('');
  }

  async function remove(category: Category) {
    const token = await getValidAccessToken();
    if (!token) {
      setError('Admin session expired');
      return;
    }

    await apiJson<Category>(`/v1/categories/admin/${category.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    setCategories((items) => items.filter((item) => item.id !== category.id));
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
      <div>
        <h3 className="text-lg font-semibold">Categories</h3>
        <p className="text-sm text-gray-400">Create and maintain catalog groups.</p>
      </div>
      {error ? <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">{error}</p> : null}
      <form onSubmit={save} className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
        <input className="rounded-lg border border-white/10 bg-black px-3 py-2 text-sm" placeholder="Name" value={name} onChange={(event) => setName(event.target.value)} required />
        <input className="rounded-lg border border-white/10 bg-black px-3 py-2 text-sm" placeholder="slug" value={slug} onChange={(event) => setSlug(event.target.value)} required />
        <button className="rounded-full bg-purple-600 px-4 py-2 text-xs font-bold text-white">{editingId ? 'Save' : 'Add'}</button>
      </form>
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <span key={category.id} className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-black/40 px-3 py-2 text-xs">
            {category.name}
            <button onClick={() => { setEditingId(category.id); setName(category.name); setSlug(category.slug); }} className="text-gray-400 hover:text-white">Edit</button>
            <button onClick={() => remove(category)} className="text-red-300 hover:text-red-100">Delete</button>
          </span>
        ))}
      </div>
    </div>
  );
}
