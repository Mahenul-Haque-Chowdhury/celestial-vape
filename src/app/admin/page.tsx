import { AdminOverviewClient } from '@/components/admin/AdminOverviewClient';

export default function AdminPage() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold">Overview</h2>
        <p className="text-gray-400 mt-2">Manage catalog, inventory, and orders from one place.</p>
      </div>

      <AdminOverviewClient />
    </div>
  );
}
