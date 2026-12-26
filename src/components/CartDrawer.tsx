import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../services/pricing';
import { SafeImage } from './SafeImage';

export function CartDrawer() {
  const {
    cart,
    cartCount,
    pricing,
    settings,
    isCartDrawerOpen,
    setCartDrawerOpen,
    updateCartQuantity,
    removeFromCart,
  } = useStore();

  useEffect(() => {
    if (!isCartDrawerOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCartDrawerOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isCartDrawerOpen, setCartDrawerOpen]);

  if (!isCartDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <button
        type="button"
        className="fixed inset-0 bg-[#54352F]/40 backdrop-blur-[2px] transition-opacity"
        onClick={() => setCartDrawerOpen(false)}
        aria-label="Close cart drawer"
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#EBD8C3] px-6 py-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#54352F]">Your Scoop Bag</h2>
            <p className="text-xs text-[#7C5B54] tabular-nums">{cartCount} {cartCount === 1 ? 'item' : 'items'}</p>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#7C5B54] transition-colors hover:bg-[#FFF5E9] hover:text-[#54352F]"
            aria-label="Close shopping cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF5E9] text-[#7C5B54]">
                <ShoppingBag className="h-7 w-7" strokeWidth={1.6} />
              </div>
              <h3 className="mt-5 font-display text-lg font-semibold text-[#54352F]">Your bag is empty</h3>
              <p className="mt-2 max-w-xs text-sm text-[#7C5B54]">
                Explore our signature desi-inspired scoops, tubs, and waffle cones.
              </p>
              <Link
                to="/shop"
                onClick={() => setCartDrawerOpen(false)}
                className="mt-6 inline-flex min-h-11 items-center rounded-full bg-[#54352F] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3F2622]"
              >
                Browse Shop
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[#EBD8C3]/70">
              {cart.map((item) => (
                <li key={item.key} className="flex gap-4 py-4 first:pt-0">
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.productName}
                    fallbackColor={item.accentColor}
                    className="h-20 w-20 shrink-0 rounded-2xl object-cover bg-[#FFF5E9]"
                  />
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate font-sans text-sm font-semibold text-[#54352F]">
                          {item.productName}
                        </h3>
                        <p className="text-xs text-[#7C5B54]">
                          {item.categoryName} · <span className="tabular-nums">{formatPKR(item.unitPrice)}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        className="rounded-lg p-1.5 text-[#7C5B54] transition-colors hover:bg-[#FFF5E9] hover:text-[#DC2626]"
                        aria-label={`Remove ${item.productName}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[#EBD8C3] bg-[#FFF5E9]/60">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.key, item.quantity - 1)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#54352F] hover:bg-white"
                          aria-label={`Decrease quantity of ${item.productName}`}
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-7 text-center text-xs font-semibold tabular-nums text-[#54352F]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.key, item.quantity + 1)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#54352F] hover:bg-white"
                          aria-label={`Increase quantity of ${item.productName}`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="text-sm font-semibold tabular-nums text-[#54352F]">
                        {formatPKR(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.length > 0 ? (
          <div className="border-t border-[#EBD8C3] bg-[#FFF5E9]/60 px-6 py-5">
            {!pricing.isEligibleForDelivery ? (
              <p className="mb-3 rounded-xl border border-[#F68F9C]/50 bg-[#F68F9C]/15 px-3 py-2 text-xs font-medium text-[#54352F]">
                Add <span className="tabular-nums font-semibold">{formatPKR(pricing.amountNeededForMinimum)}</span> more
                to reach the minimum delivery order of {formatPKR(settings.minimumOrderAmount)}.
              </p>
            ) : pricing.isEligibleForDiscount ? (
              <p className="mb-3 rounded-xl border border-[#75DCCB]/70 bg-[#75DCCB]/20 px-3 py-2 text-xs font-medium text-[#54352F]">
                {settings.discountPercentage}% discount unlocked on orders strictly above {formatPKR(settings.discountThreshold)}.
              </p>
            ) : (
              <p className="mb-3 text-xs text-[#7C5B54]">
                Add <span className="tabular-nums font-semibold text-[#54352F]">{formatPKR(pricing.amountNeededForDiscount)}</span> more
                to unlock {settings.discountPercentage}% off (applies strictly above {formatPKR(settings.discountThreshold)}).
              </p>
            )}

            <dl className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#7C5B54]">
                <dt>Subtotal</dt>
                <dd className="tabular-nums font-medium text-[#54352F]">{formatPKR(pricing.subtotal)}</dd>
              </div>
              {pricing.discountAmount > 0 ? (
                <div className="flex justify-between text-[#0F766E]">
                  <dt>Discount ({pricing.discountPercentage}%)</dt>
                  <dd className="tabular-nums font-medium">− {formatPKR(pricing.discountAmount)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between text-[#7C5B54]">
                <dt>Delivery Charges</dt>
                <dd className="tabular-nums font-medium text-[#54352F]">{formatPKR(pricing.deliveryCharge)}</dd>
              </div>
              <div className="flex justify-between border-t border-[#EBD8C3] pt-2.5 text-base font-semibold text-[#54352F]">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatPKR(pricing.finalAmount)}</dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-col gap-2">
              {pricing.isEligibleForDelivery ? (
                <Link
                  to="/checkout"
                  onClick={() => setCartDrawerOpen(false)}
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[#54352F] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3F2622]"
                >
                  Proceed to Checkout
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  className="inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center rounded-full bg-[#54352F]/35 px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Minimum Order {formatPKR(settings.minimumOrderAmount)} Required
                </button>
              )}
              <Link
                to="/cart"
                onClick={() => setCartDrawerOpen(false)}
                className="inline-flex min-h-10 w-full items-center justify-center rounded-full border border-[#EBD8C3] bg-white px-5 py-2 text-sm font-medium text-[#54352F] transition-colors hover:bg-[#FFF5E9]"
              >
                View Full Cart
              </Link>
            </div>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
