import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatPKR } from '../services/pricing';

export function AdminOverviewPage() {
  useDocumentTitle('Admin Overview');
  const { orders, products, customers } = useStore();

  const nonCancelled = orders.filter((o) => o.status !== 'Cancelled');
  const totalSales = nonCancelled.reduce((sum, o) => sum + o.finalAmount, 0);
  const totalOrders = orders.length;
  const totalProducts = products.length;
  const pendingOrders = orders.filter(
    (o) => o.status === 'Pending' || o.status === 'Confirmed' || o.status === 'Preparing' || o.status === 'Out for Delivery'
  ).length;
  const completedOrders = orders.filter((o) => o.status === 'Delivered').length;
  const totalCustomers = customers.length;

  const stats = [
    { label: 'Total Sales', value: formatPKR(totalSales), hint: 'Excludes cancelled orders' },
    { label: 'Total Orders', value: String(totalOrders), hint: 'All-time recorded orders' },
    { label: 'Total Products', value: String(totalProducts), hint: `${products.filter((p) => p.isActive).length} active in shop` },
    { label: 'Pending Orders', value: String(pendingOrders), hint: 'In progress or awaiting dispatch' },
    { label: 'Completed Orders', value: String(completedOrders), hint: 'Marked as Delivered' },
    { label: 'Total Customers', value: String(totalCustomers), hint: 'Unique customer profiles' },
  ];

  const recentOrders = orders.slice(0, 6);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#54352F]">Overview</h1>
        <p className="mt-1 text-sm text-[#7C5B54]">
          Live store metrics calculated directly from recorded orders, products, and customers.
        </p>
      </div>

      {/* 6 KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-[#EBD8C3]/80 bg-white p-5">
            <p className="text-xs font-medium text-[#7C5B54]">{stat.label}</p>
            <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#54352F]">
              {stat.value}
            </p>
            <p className="mt-1 text-xs text-[#7C5B54]/85">{stat.hint}</p>
          </div>
        ))}
      </div>

      {/* Recent Orders */}
      <section className="rounded-2xl border border-[#EBD8C3]/80 bg-white">
        <div className="flex items-center justify-between border-b border-[#EBD8C3]/70 px-5 py-4">
          <h2 className="font-display text-xl font-semibold text-[#54352F]">Recent Orders</h2>
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#54352F] hover:text-[#7C5B54]"
          >
            <span>Manage orders</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-[#54352F]">No orders recorded yet</p>
            <p className="mt-1 text-xs text-[#7C5B54]">
              Orders placed from the customer storefront will appear here automatically.
            </p>
            <Link
              to="/shop"
              className="mt-4 inline-flex min-h-9 items-center rounded-full bg-[#54352F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#3F2622]"
            >
              Visit Storefront
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#EBD8C3]/70 bg-[#FAF7F2] text-xs font-medium text-[#7C5B54]">
                <tr>
                  <th className="px-5 py-3">Order</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Final Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBD8C3]/60">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FFF5E9]/40">
                    <td className="px-5 py-3 font-mono text-xs font-semibold text-[#54352F]">
                      {order.orderNumber}
                    </td>
                    <td className="px-5 py-3 text-[#54352F]">{order.customerName}</td>
                    <td className="px-5 py-3 tabular-nums text-xs text-[#7C5B54]">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3 text-xs font-medium text-[#54352F]">{order.status}</td>
                    <td className="px-5 py-3 text-right font-mono text-xs font-semibold tabular-nums text-[#54352F]">
                      {formatPKR(order.finalAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
