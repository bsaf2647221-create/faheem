import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Flavours', to: '/flavours' },
  { label: 'Shop', to: '/shop' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export function Header() {
  const { cartCount, setCartDrawerOpen } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#EBD8C3]/80 bg-[#FFF5E9]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand wordmark */}
        <Link
          to="/"
          className="font-display text-2xl font-semibold tracking-tight text-[#54352F] whitespace-nowrap shrink-0"
        >
          Creamy Studio
        </Link>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  isActive
                    ? 'text-[#54352F] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-[#F68F9C]'
                    : 'text-[#7C5B54] hover:text-[#54352F]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setCartDrawerOpen(true)}
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#54352F] px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-all duration-150 hover:bg-[#3F2622] active:scale-[0.98]"
            aria-label={`Open shopping cart with ${cartCount} items`}
          >
            <ShoppingBag className="h-4 w-4" strokeWidth={2} />
            <span>Cart</span>
            <span className="tabular-nums font-mono text-xs text-[#FFD54F]">{cartCount}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-[#EBD8C3] text-[#54352F] transition-colors hover:bg-white md:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen ? (
        <nav
          className="border-t border-[#EBD8C3] bg-[#FFF5E9] px-4 py-4 md:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-3 text-base font-medium transition-colors ${
                    isActive ? 'bg-white text-[#54352F]' : 'text-[#7C5B54] hover:bg-white/60 hover:text-[#54352F]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/cart"
              onClick={() => setMobileOpen(false)}
              className="mt-1 rounded-xl px-4 py-3 text-base font-medium text-[#7C5B54] transition-colors hover:bg-white/60 hover:text-[#54352F]"
            >
              View Cart ({cartCount})
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
