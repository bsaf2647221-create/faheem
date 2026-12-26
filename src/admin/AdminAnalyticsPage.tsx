import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useStore } from '../context/StoreContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatPKR } from '../services/pricing';

type Granularity = 'daily' | 'weekly' | 'monthly';

const CHART_COLORS = ['#F68F9C', '#FFD54F', '#75DCCB', '#54352F', '#B07D62'];

function getPeriodKey(dateStr: string, granularity: Granularity): string {
  const date = new Date(dateStr);
  if (granularity === 'daily') {
    return date.toLocaleDateString('en-PK', { month: 'short', day: 'numeric' });
  }
  if (granularity === 'weekly') {
    const start = new Date(date);
    start.setDate(date.getDate() - date.getDay());
    return `Wk ${start.toLocaleDateString('en-PK', { month: 'short', day: 'numeric' })}`;
  }
  return date.toLocaleDateString('en-PK', { month: 'short', year: 'numeric' });
}

export function AdminAnalyticsPage() {
  useDocumentTitle('Sales Analytics');
  const { orders } = useStore();
  const [granularity, setGranularity] = useState<Granularity>('daily');

  const validOrders = useMemo(
    () => orders.filter((o) => o.status !== 'Cancelled'),
    [orders]
  );

  const salesSeries = useMemo(() => {
    const map = new Map<string, number>();
    validOrders
      .slice()
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
      .forEach((order) => {
        const key = getPeriodKey(order.createdAt, granularity);
        map.set(key, (map.get(key) || 0) + order.finalAmount);
      });
    return Array.from(map.entries()).map(([label, sales]) => ({ label, sales }));
  }, [validOrders, granularity]);

  const bestSellingFlavours = useMemo(() => {
    const map = new Map<string, { name: string; quantity: number; revenue: number }>();
    validOrders.forEach((order) => {
      order.items.forEach((item) => {
        const existing = map.get(item.productName) || { name: item.productName, quantity: 0, revenue: 0 };
        existing.quantity += item.quantity;
        existing.revenue += item.lineTotal;
        map.set(item.productName, existing);
      });
    });
    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
  }, [validOrders]);

  const categoryPerformance = useMemo(() => {
    const map = new Map<string, { category: string; revenue: number; units: number }>();
    validOrders.forEach((order) => {
      order.items.forEach((item) => {
        const existing = map.get(item.categoryName) || { category: item.categoryName, revenue: 0, units: 0 };
        existing.revenue += item.lineTotal;
        existing.units += item.quantity;
        map.set(item.categoryName, existing);
      });
    });
    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
  }, [validOrders]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#54352F]">Sales Analytics</h1>
          <p className="mt-1 text-sm text-[#7C5B54]">
            Actual sales performance computed from non-cancelled orders in your database.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-xl border border-[#EBD8C3]/80 bg-white p-1">
          {(['daily', 'weekly', 'monthly'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setGranularity(mode)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
                granularity === mode
                  ? 'bg-[#FFF5E9] text-[#54352F]'
                  : 'text-[#7C5B54] hover:text-[#54352F]'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {validOrders.length === 0 ? (
        <div className="rounded-2xl border border-[#EBD8C3]/80 bg-white px-6 py-16 text-center">
          <h2 className="font-display text-xl font-semibold text-[#54352F]">No sales data yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#7C5B54]">
            Place an order through the storefront checkout to see live daily, weekly, and monthly revenue,
            best-selling flavours, and category performance charts.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Revenue Over Time */}
          <section className="rounded-2xl border border-[#EBD8C3]/80 bg-white p-5 lg:col-span-2">
            <h2 className="font-display text-xl font-semibold text-[#54352F] capitalize">
              {granularity} Sales (PKR)
            </h2>
            <div className="mt-4 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EBD8C3" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#7C5B54' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#7C5B54' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(value) => [formatPKR(Number(Array.isArray(value) ? value[0] : value ?? 0)), 'Sales']}
                    contentStyle={{ borderRadius: '12px', border: '1px solid #EBD8C3' }}
                  />
                  <Bar dataKey="sales" fill="#54352F" radius={[8, 8, 0, 0]} maxBarSize={48} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Best-selling flavours */}
          <section className="rounded-2xl border border-[#EBD8C3]/80 bg-white p-5">
            <h2 className="font-display text-xl font-semibold text-[#54352F]">Best-Selling Flavours</h2>
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bestSellingFlavours} layout="vertical" margin={{ left: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EBD8C3" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#7C5B54' }} axisLine={false} tickLine={false} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={110}
                    tick={{ fontSize: 12, fill: '#54352F' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value) => [formatPKR(Number(Array.isArray(value) ? value[0] : value ?? 0)), 'Revenue']}
                    contentStyle={{ borderRadius: '12px', border: '1px solid #EBD8C3' }}
                  />
                  <Bar dataKey="revenue" radius={[0, 8, 8, 0]} maxBarSize={28}>
                    {bestSellingFlavours.map((entry, idx) => (
                      <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Category Performance */}
          <section className="rounded-2xl border border-[#EBD8C3]/80 bg-white p-5">
            <h2 className="font-display text-xl font-semibold text-[#54352F]">Category Performance</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#EBD8C3]/70 text-xs font-medium text-[#7C5B54]">
                  <tr>
                    <th className="py-2.5">Category</th>
                    <th className="py-2.5 text-right">Units Sold</th>
                    <th className="py-2.5 text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBD8C3]/60">
                  {categoryPerformance.map((row) => (
                    <tr key={row.category}>
                      <td className="py-3 font-medium text-[#54352F]">{row.category}</td>
                      <td className="py-3 text-right font-mono text-xs tabular-nums text-[#7C5B54]">
                        {row.units}
                      </td>
                      <td className="py-3 text-right font-mono text-xs font-semibold tabular-nums text-[#54352F]">
                        {formatPKR(row.revenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
