import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatPKR } from '../services/pricing';
import { CheckoutForm, type CheckoutFormValues } from '../checkout/CheckoutForm';
import { CartSummaryPanel } from '../cart/CartSummaryPanel';

export function CheckoutPage() {
  useDocumentTitle('Checkout');
  const navigate = useNavigate();
  const { cart, pricing, settings, placeOrder } = useStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  async function handleCheckout(values: CheckoutFormValues) {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const order = await placeOrder(values);
      navigate(`/order-confirmation/${encodeURIComponent(order.orderNumber)}`, {
        state: { order },
      });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to place your order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="bg-[#FFF5E9] py-12 lg:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/cart"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#7C5B54] hover:text-[#54352F]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to cart</span>
        </Link>

        <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-[#54352F]">
          Checkout
        </h1>

        {cart.length === 0 ? (
          <div className="mt-8 rounded-3xl bg-white p-10 text-center shadow-sm shadow-[#54352F]/6">
            <p className="text-base text-[#7C5B54]">Your cart is empty. Add your favourite ice cream before checking out.</p>
            <Link
              to="/shop"
              className="mt-5 inline-flex min-h-11 items-center rounded-full bg-[#54352F] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#3F2622]"
            >
              Go to Shop
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              {!pricing.isEligibleForDelivery ? (
                <div className="flex items-start gap-3 rounded-2xl border border-[#F68F9C] bg-white p-4 text-sm text-[#54352F]">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#BE123C]" />
                  <div>
                    <p className="font-semibold">Not eligible for delivery yet</p>
                    <p className="mt-0.5 text-[#7C5B54]">
                      Minimum delivery order is {formatPKR(settings.minimumOrderAmount)}. Please add{' '}
                      <span className="tabular-nums font-medium text-[#54352F]">
                        {formatPKR(pricing.amountNeededForMinimum)}
                      </span>{' '}
                      more to complete checkout.
                    </p>
                  </div>
                </div>
              ) : null}

              {submitError ? (
                <div className="flex items-start gap-3 rounded-2xl border border-[#DC2626]/30 bg-white p-4 text-sm text-[#DC2626]">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                  <span>{submitError}</span>
                </div>
              ) : null}

              <CheckoutForm
                disabled={!pricing.isEligibleForDelivery}
                isSubmitting={isSubmitting}
                onSubmit={handleCheckout}
              />
            </div>

            <div className="space-y-5 lg:col-span-4 lg:sticky lg:top-24">
              <div className="rounded-3xl bg-white p-6 shadow-sm shadow-[#54352F]/6">
                <h2 className="font-display text-lg font-semibold text-[#54352F]">Items in Order</h2>
                <ul className="mt-4 divide-y divide-[#EBD8C3]/70 text-sm">
                  {cart.map((item) => (
                    <li key={item.key} className="flex items-center justify-between gap-3 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[#54352F]">{item.productName}</p>
                        <p className="text-xs text-[#7C5B54]">
                          {item.categoryName} &times; {item.quantity}
                        </p>
                      </div>
                      <span className="shrink-0 tabular-nums font-medium text-[#54352F]">
                        {formatPKR(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <CartSummaryPanel showCheckoutButton={false} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
