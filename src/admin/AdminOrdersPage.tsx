import { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatPKR } from '../services/pricing';
import { ORDER_STATUSES, type Order, type OrderStatus } from '../types';

export function AdminOrdersPage() {
  useDocumentTitle('Admin Orders');
  const { orders, updateOrderStatus } = useStore();
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'All' && order.status !== statusFilter) return false;
      if (!q) return true;
      return (
        order.orderNumber.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.customerEmail.toLowerCase().includes(q) ||
        order.customerPhone.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, search]);

  async function handleStatusChange(orderId: string, nextStatus: OrderStatus) {
    await updateOrderStatus(orderId, nextStatus);
    if (selectedOrder?.id === orderId) {
      setSelectedOrder({ ...selectedOrder, status: nextStatus });
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#54352F]">Orders</h1>
        <p className="mt-1 text-sm text-[#7C5B54]">
          Inspect customer orders, purchased items, and advance fulfilment statuses.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-[#EBD8C3]/80 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search order #, customer, phone..."
          className="w-full max-w-xs rounded-xl border border-[#EBD8C3] bg-[#FAF7F2] px-3.5 py-2 text-sm text-[#54352F] focus:border-[#54352F] focus:bg-white focus:outline-none"
        />

        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-[#FAF7F2] p-1">
          {(['All', ...ORDER_STATUSES] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                statusFilter === status
                  ? 'bg-white text-[#54352F] shadow-sm shadow-[#54352F]/8'
                  : 'text-[#7C5B54] hover:text-[#54352F]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[#EBD8C3]/80 bg-white">
        {filteredOrders.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-sm font-medium text-[#54352F]">No orders match this view</p>
            <p className="mt-1 text-xs text-[#7C5B54]">
              New orders placed through Checkout will show up here immediately.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#EBD8C3]/70 bg-[#FAF7F2] text-xs font-medium text-[#7C5B54]">
                <tr>
                  <th className="px-5 py-3">Order #</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Items</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBD8C3]/60">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FFF5E9]/40">
                    <td className="px-5 py-3">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="font-mono text-xs font-semibold text-[#54352F] underline decoration-[#F68F9C] underline-offset-4 hover:text-[#7C5B54]"
                      >
                        {order.orderNumber}
                      </button>
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-[#54352F]">{order.customerName}</p>
                      <p className="text-xs text-[#7C5B54]">{order.customerPhone}</p>
                    </td>
                    <td className="px-5 py-3 tabular-nums text-xs text-[#7C5B54]">
                      {order.items.reduce((sum, i) => sum + i.quantity, 0)} items
                    </td>
                    <td className="px-5 py-3 tabular-nums text-xs text-[#7C5B54]">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3">
                      <select
                        value={order.status}
                        onChange={(e) => void handleStatusChange(order.id, e.target.value as OrderStatus)}
                        aria-label={`Update status for order ${order.orderNumber}`}
                        className="rounded-lg border border-[#EBD8C3] bg-white px-2.5 py-1.5 text-xs font-medium text-[#54352F] focus:border-[#54352F] focus:outline-none"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs font-semibold tabular-nums text-[#54352F]">
                      {formatPKR(order.finalAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order detail drawer */}
      {selectedOrder ? (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
          <button
            type="button"
            className="fixed inset-0 bg-[#54352F]/40"
            onClick={() => setSelectedOrder(null)}
            aria-label="Close order details"
          />
          <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EBD8C3] px-6 py-4">
              <div>
                <h2 className="font-mono text-sm font-semibold text-[#54352F]">
                  {selectedOrder.orderNumber}
                </h2>
                <p className="text-xs text-[#7C5B54]">
                  {new Date(selectedOrder.createdAt).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-1.5 text-[#7C5B54] hover:bg-[#FFF5E9]"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto p-6 text-sm">
              <div>
                <label className="block text-xs font-medium text-[#7C5B54]">Order Status</label>
                <select
                  value={selectedOrder.status}
                  onChange={(e) => void handleStatusChange(selectedOrder.id, e.target.value as OrderStatus)}
                  className="mt-1.5 w-full rounded-xl border border-[#EBD8C3] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-medium text-[#54352F]"
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-[#7C5B54]">Customer Details</h3>
                <p className="mt-1.5 font-semibold text-[#54352F]">{selectedOrder.customerName}</p>
                <p className="text-[#7C5B54]">{selectedOrder.customerEmail}</p>
                <p className="text-[#7C5B54]">{selectedOrder.customerPhone}</p>
                <p className="mt-2 text-[#54352F]">
                  {selectedOrder.deliveryAddress}, {selectedOrder.city}
                  {selectedOrder.postalCode ? ` ${selectedOrder.postalCode}` : ''}
                </p>
                {selectedOrder.deliveryNotes ? (
                  <p className="mt-1 text-xs text-[#7C5B54]">Note: {selectedOrder.deliveryNotes}</p>
                ) : null}
              </div>

              <div>
                <h3 className="text-xs font-semibold text-[#7C5B54]">Purchased Items</h3>
                <ul className="mt-2 divide-y divide-[#EBD8C3]/70">
                  {selectedOrder.items.map((item, idx) => (
                    <li key={`${item.productId}-${idx}`} className="flex justify-between py-2.5">
                      <div>
                        <p className="font-medium text-[#54352F]">{item.productName}</p>
                        <p className="text-xs text-[#7C5B54]">
                          {item.categoryName} &times; {item.quantity} ({formatPKR(item.unitPrice)})
                        </p>
                      </div>
                      <span className="font-mono text-xs font-semibold tabular-nums text-[#54352F]">
                        {formatPKR(item.lineTotal)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <dl className="space-y-2 border-t border-[#EBD8C3] pt-4 text-sm">
                <div className="flex justify-between text-[#7C5B54]">
                  <dt>Subtotal</dt>
                  <dd className="font-mono tabular-nums text-[#54352F]">{formatPKR(selectedOrder.subtotal)}</dd>
                </div>
                <div className="flex justify-between text-[#7C5B54]">
                  <dt>Discount ({selectedOrder.discountPercentage}%)</dt>
                  <dd className="font-mono tabular-nums text-[#0F766E]">
                    {selectedOrder.discountAmount > 0 ? `− ${formatPKR(selectedOrder.discountAmount)}` : formatPKR(0)}
                  </dd>
                </div>
                <div className="flex justify-between text-[#7C5B54]">
                  <dt>Delivery</dt>
                  <dd className="font-mono tabular-nums text-[#54352F]">{formatPKR(selectedOrder.deliveryCharge)}</dd>
                </div>
                <div className="flex justify-between border-t border-[#EBD8C3] pt-2.5 font-semibold text-[#54352F]">
                  <dt>Final Amount</dt>
                  <dd className="font-mono tabular-nums">{formatPKR(selectedOrder.finalAmount)}</dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
