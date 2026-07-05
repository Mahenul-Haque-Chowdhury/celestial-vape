import { AdminInventoryClient } from '@/components/admin/AdminInventoryClient';

export default function AdminInventoryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Inventory</h2>
        <p className="text-gray-400 mt-2">Update stock levels and monitor low inventory.</p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Low stock alerts</h3>
          <span className="rounded-full border border-white/20 px-4 py-2 text-xs text-gray-300">Threshold 10</span>
        </div>
        <AdminInventoryClient />
      </div>
    </div>
  );
}
