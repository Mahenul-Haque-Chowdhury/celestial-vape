import { AdminProductsClient } from '@/components/admin/AdminProductsClient';
import { AdminCategoriesClient } from '@/components/admin/AdminCategoriesClient';

export default function AdminProductsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Products</h2>
        <p className="text-gray-400 mt-2">Create, edit, and organize your catalog.</p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Catalog</h3>
          <span className="rounded-full border border-white/20 px-4 py-2 text-xs text-gray-300">Live API</span>
        </div>
        <AdminProductsClient />
      </div>
      <AdminCategoriesClient />
    </div>
  );
}
