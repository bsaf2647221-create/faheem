import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatPKR } from '../services/pricing';
import type { Order } from '../types';

export function OrderConfirmationPage() {
  useDocumentTitle('Order Confirmation');
  const { orderNumber } = useParams();
  const location = useLocation();
  const { lastOrder, orders } = useStore();

  const stateOrder = (location.state as { order?: Order } | null)?.order;
  const order =
    stateOrder ||
    (lastOrder?.orderNumber === orderNumber ? lastOrder : null) ||
    orders.find((o) => o.orderNumber === orderNumber) ||
    null;

  return (
    <div className="bg-[#FFF5E9] py-14 lg:py-20">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <div className="rounded-[2rem] bg-white p-7 shadow-sm shadow-[#54352F]/8 sm:p-10">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#75DCCB]/30 text-[#0F766E]">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h1 className="mt-5 font-display text-3xl font-semibold text-[#54352F] sm:text-4xl">
              Thank you for your order!
            </h1>
            <p className="mt-2 text-sm text-[#7C5B54]">
              Your Creamy Studio treats are confirmed and queued for preparation.
            </p>
            <p className="mt-4 font-mono text-sm font-semibold text-[#54352F]">
              Order #{order?.orderNumber || orderNumber}
            </p>
          </div>

          {order ? (
            <div className="mt-8 border-t border-[#EBD8C3] pt-7">
              <div className="grid gap-4 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium text-[#7C5B54]">Delivering to</p>
                  <p className="mt-1 font-semibold text-[#54352F]">{order.customerName}</p>
                  <p className="text-[#7C5B54]">{order.deliveryAddress}</p>
                  <p className="text-[#7C5B54]">{order.city}{order.postalCode ? `, ${order.postalCode}` : ''}</p>
                  <p className="text-[#7C5B54]">{order.customerPhone}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-[#7C5B54]">Order status &amp; payment</p>
                  <p className="mt-1 font-semibold text-[#54352F]">{order.status}</p>
                  <p className="text-[#7C5B54]">
                    {order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Card on Delivery'}
                  </p>
                  <p className="mt-1 text-xs text-[#7C5B54]">{order.customerEmail}</p>
                </div>
              </div>

              <h2 className="mt-7 font-display text-lg font-semibold text-[#54352F]">Receipt Summary</h2>
              <ul className="mt-3 divide-y divide-[#EBD8C3]/70 text-sm">
                {order.items.map((item, idx) => (
                  <li key={`${item.productId}-${idx}`} className="flex items-center justify-between py-2.5">
                    <div>
                      <p className="font-medium text-[#54352F]">{item.productName}</p>
                      <p className="text-xs text-[#7C5B54]">
                        {item.categoryName} &times; {item.quantity} ({formatPKR(item.unitPrice)})
                      </p>
                    </div>
                    <span className="tabular-nums font-medium text-[#54352F]">
                      {formatPKR(item.lineTotal)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="mt-4 space-y-2 border-t border-[#EBD8C3] pt-4 text-sm">
                <div className="flex justify-between text-[#7C5B54]">
                  <dt>Subtotal</dt>
                  <dd className="tabular-nums font-medium text-[#54352F]">{formatPKR(order.subtotal)}</dd>
                </div>
                {order.discountAmount > 0 ? (
                  <div className="flex justify-between text-[#0F766E]">
                    <dt>Discount ({order.discountPercentage}%)</dt>
                    <dd className="tabular-nums font-medium">− {formatPKR(order.discountAmount)}</dd>
                  </div>
                ) : null}
                <div className="flex justify-between text-[#7C5B54]">
                  <dt>Delivery Charges</dt>
                  <dd className="tabular-nums font-medium text-[#54352F]">{formatPKR(order.deliveryCharge)}</dd>
                </div>
                <div className="flex justify-between border-t border-[#EBD8C3] pt-3 text-base font-bold text-[#54352F]">
                  <dt>Final Amount</dt>
                  <dd className="tabular-nums">{formatPKR(order.finalAmount)}</dd>
                </div>
              </dl>
            </div>
          ) : (
            <p className="mt-8 text-center text-sm text-[#7C5B54]">
              Save your order number above for reference when speaking with our delivery team.
            </p>
          )}

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/shop"
              className="inline-flex min-h-11 items-center rounded-full bg-[#54352F] px-7 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3F2622]"
            >
              Order More Ice Cream
            </Link>
            <Link
              to="/"
              className="inline-flex min-h-11 items-center rounded-full border border-[#EBD8C3] px-6 py-2.5 text-sm font-semibold text-[#54352F] hover:bg-[#FFF5E9]"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
