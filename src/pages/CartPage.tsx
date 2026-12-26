import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatPKR } from '../services/pricing';
import { SafeImage } from '../components/SafeImage';
import { CartSummaryPanel } from '../cart/CartSummaryPanel';

export function CartPage() {
  useDocumentTitle('Shopping Cart');
  const { cart, updateCartQuantity, removeFromCart, clearCart } = useStore();

  return (
    <div className="bg-[#FFF5E9] py-12 lg:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl font-semibold tracking-tight text-[#54352F]">
              Shopping Cart
            </h1>
            <p className="mt-2 text-sm text-[#7C5B54]">
              Review your scoops, tubs, and cones before checkout.
            </p>
          </div>
          {cart.length > 0 ? (
            <button
              type="button"
              onClick={clearCart}
              className="text-sm font-medium text-[#7C5B54] underline underline-offset-4 hover:text-[#DC2626]"
            >
              Clear cart
            </button>
          ) : null}
        </div>

        {cart.length === 0 ? (
          <div className="mt-10 rounded-3xl bg-white px-6 py-20 text-center shadow-sm shadow-[#54352F]/6">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF5E9] text-[#7C5B54]">
              <ShoppingBag className="h-7 w-7" strokeWidth={1.6} />
            </div>
            <h2 className="mt-5 font-display text-2xl font-semibold text-[#54352F]">Your cart is empty</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm text-[#7C5B54]">
              Add a scoop of Mango Masti, Choco Dhamaka, or Rabri Rani to get started.
            </p>
            <Link
              to="/shop"
              className="mt-6 inline-flex min-h-11 items-center rounded-full bg-[#54352F] px-7 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3F2622]"
            >
              Browse Shop
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
            <div className="rounded-3xl bg-white p-5 shadow-sm shadow-[#54352F]/6 sm:p-6 lg:col-span-8">
              <ul className="divide-y divide-[#EBD8C3]/80">
                {cart.map((item) => (
                  <li key={item.key} className="flex flex-col gap-4 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-center">
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.productName}
                      fallbackColor={item.accentColor}
                      className="h-24 w-28 shrink-0 rounded-2xl bg-[#FFF5E9] object-cover"
                    />

                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-xl font-semibold text-[#54352F]">
                        {item.productName}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#7C5B54]">
                        {item.categoryName}
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span className="tabular-nums">{formatPKR(item.unitPrice)}</span> each
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="inline-flex items-center rounded-full border border-[#EBD8C3] bg-[#FFF5E9]/60">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.key, item.quantity - 1)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#54352F] hover:bg-white"
                          aria-label={`Decrease quantity of ${item.productName}`}
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="min-w-8 text-center text-sm font-semibold tabular-nums text-[#54352F]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.key, item.quantity + 1)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#54352F] hover:bg-white"
                          aria-label={`Increase quantity of ${item.productName}`}
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>

                      <p className="min-w-24 text-right text-sm font-semibold tabular-nums text-[#54352F]">
                        {formatPKR(item.unitPrice * item.quantity)}
                      </p>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        className="rounded-lg p-2 text-[#7C5B54] transition-colors hover:bg-[#FFF5E9] hover:text-[#DC2626]"
                        aria-label={`Remove ${item.productName}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-4 lg:sticky lg:top-24">
              <CartSummaryPanel showCheckoutButton />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
