import { AdminOrdersClient } from '@/components/admin/AdminOrdersClient';

export default function AdminOrdersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Orders</h2>
        <p className="text-gray-400 mt-2">Update order statuses and monitor payments.</p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
        <div className="flex items-center justify-between text-sm text-gray-400 mb-4">
          <span>Recent orders</span>
          <span>Live API</span>
        </div>
        <AdminOrdersClient />
      </div>
    </div>
  );
}
