import { Link } from 'react-router-dom';
import { CheckCircle2, Info } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../services/pricing';

interface CartSummaryPanelProps {
  showCheckoutButton?: boolean;
}

export function CartSummaryPanel({ showCheckoutButton = true }: CartSummaryPanelProps) {
  const { cart, pricing, settings } = useStore();
  const minProgress = settings.minimumOrderAmount > 0
    ? Math.min(100, (pricing.subtotal / settings.minimumOrderAmount) * 100)
    : 100;
  const discountProgress = settings.discountThreshold > 0
    ? Math.min(100, (pricing.subtotal / (settings.discountThreshold + 1)) * 100)
    : 100;

  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm shadow-[#54352F]/6">
      <h2 className="font-display text-xl font-semibold text-[#54352F]">Order Summary</h2>

      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex items-center justify-between text-[#7C5B54]">
          <dt>Items Subtotal</dt>
          <dd className="tabular-nums font-semibold text-[#54352F]">{formatPKR(pricing.subtotal)}</dd>
        </div>

        <div className="flex items-center justify-between text-[#7C5B54]">
          <dt>
            Discount
            {pricing.isEligibleForDiscount ? ` (${pricing.discountPercentage}%)` : ''}
          </dt>
          <dd
            className={`tabular-nums font-semibold ${
              pricing.discountAmount > 0 ? 'text-[#0F766E]' : 'text-[#7C5B54]'
            }`}
          >
            {pricing.discountAmount > 0 ? `− ${formatPKR(pricing.discountAmount)}` : formatPKR(0)}
          </dd>
        </div>

        <div className="flex items-center justify-between text-[#7C5B54]">
          <dt>Delivery Charges</dt>
          <dd className="tabular-nums font-semibold text-[#54352F]">{formatPKR(pricing.deliveryCharge)}</dd>
        </div>

        <div className="flex items-center justify-between border-t border-[#EBD8C3] pt-4 text-base font-bold text-[#54352F]">
          <dt>Final Amount</dt>
          <dd className="tabular-nums text-lg">{formatPKR(pricing.finalAmount)}</dd>
        </div>
      </dl>

      {/* Minimum Order Indicator */}
      <div className="mt-6 space-y-3 border-t border-[#EBD8C3]/70 pt-5 text-xs">
        <div>
          <div className="flex items-center justify-between font-medium text-[#54352F]">
            <span>Minimum delivery order ({formatPKR(settings.minimumOrderAmount)})</span>
            <span className={pricing.isEligibleForDelivery ? 'text-[#0F766E]' : 'text-[#B45309]'}>
              {pricing.isEligibleForDelivery ? 'Eligible' : `Need ${formatPKR(pricing.amountNeededForMinimum)}`}
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#FFF5E9]">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                pricing.isEligibleForDelivery ? 'bg-[#75DCCB]' : 'bg-[#F68F9C]'
              }`}
              style={{ width: `${minProgress}%` }}
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between font-medium text-[#54352F]">
            <span>{settings.discountPercentage}% off strictly above {formatPKR(settings.discountThreshold)}</span>
            <span className={pricing.isEligibleForDiscount ? 'text-[#0F766E]' : 'text-[#7C5B54]'}>
              {pricing.isEligibleForDiscount ? 'Applied' : `Add ${formatPKR(pricing.amountNeededForDiscount)}`}
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#FFF5E9]">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                pricing.isEligibleForDiscount ? 'bg-[#75DCCB]' : 'bg-[#FFD54F]'
              }`}
              style={{ width: `${discountProgress}%` }}
            />
          </div>
        </div>
      </div>

      {!pricing.isEligibleForDelivery && cart.length > 0 ? (
        <div className="mt-5 flex items-start gap-2 rounded-2xl bg-[#F68F9C]/15 px-3.5 py-2.5 text-xs text-[#54352F]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#BE123C]" />
          <span>
            Orders below {formatPKR(settings.minimumOrderAmount)} are not eligible for delivery checkout.
          </span>
        </div>
      ) : null}

      {pricing.isEligibleForDiscount ? (
        <div className="mt-5 flex items-start gap-2 rounded-2xl bg-[#75DCCB]/25 px-3.5 py-2.5 text-xs text-[#54352F]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
          <span>
            You saved <strong className="tabular-nums">{formatPKR(pricing.discountAmount)}</strong> on this order.
          </span>
        </div>
      ) : null}

      {showCheckoutButton ? (
        <div className="mt-6">
          {cart.length > 0 && pricing.isEligibleForDelivery ? (
            <Link
              to="/checkout"
              className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#54352F] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#3F2622]"
            >
              Proceed to Checkout
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="inline-flex min-h-12 w-full cursor-not-allowed items-center justify-center rounded-full bg-[#54352F]/35 px-6 py-3 text-sm font-semibold text-white"
            >
              {cart.length === 0
                ? 'Add Items to Checkout'
                : `Minimum ${formatPKR(settings.minimumOrderAmount)} Required`}
            </button>
          )}
        </div>
      ) : null}

      <p className="mt-4 text-center text-[11px] text-[#7C5B54]">
        Exact {formatPKR(settings.discountThreshold)} orders receive no discount. Orders above{' '}
        {formatPKR(settings.discountThreshold)} receive {settings.discountPercentage}% off.
      </p>
    </div>
  );
}
