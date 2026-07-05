import Link from 'next/link';
import { AdminGuard } from '@/components/admin/AdminGuard';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminGuard>
      <div className="min-h-screen bg-black text-white">
        <header className="border-b border-white/10">
          <div className="container mx-auto px-6 py-4 flex items-center justify-between">
            <h1 className="text-xl font-bold tracking-tight">Admin Console</h1>
            <nav className="flex items-center gap-6 text-sm text-gray-300">
              <Link className="hover:text-white" href="/admin">Overview</Link>
              <Link className="hover:text-white" href="/admin/products">Products</Link>
              <Link className="hover:text-white" href="/admin/orders">Orders</Link>
              <Link className="hover:text-white" href="/admin/inventory">Inventory</Link>
            </nav>
          </div>
        </header>
        <main className="container mx-auto px-6 py-10">{children}</main>
      </div>
    </AdminGuard>
  );
}
