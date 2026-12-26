import { useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import {
  BarChart3,
  ExternalLink,
  IceCreamCone,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ADMIN_NAV = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Products', to: '/admin/products', icon: IceCreamCone, end: false },
  { label: 'Orders', to: '/admin/orders', icon: ShoppingBag, end: false },
  { label: 'Analytics', to: '/admin/analytics', icon: BarChart3, end: false },
  { label: 'Settings', to: '/admin/settings', icon: Settings, end: false },
];

const ROUTE_TITLES: Record<string, string> = {
  '/admin': 'Overview',
  '/admin/products': 'Products & Categories',
  '/admin/orders': 'Orders',
  '/admin/analytics': 'Sales Analytics',
  '/admin/settings': 'Business Settings',
};

export function AdminLayout() {
  const { adminUser, isLoading, signOut } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FFF5E9]">
        <p className="text-sm text-[#7C5B54]">Loading dashboard…</p>
      </div>
    );
  }

  if (!adminUser) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  const pageTitle = ROUTE_TITLES[location.pathname] || 'Dashboard';

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-[#EBD8C3]">
      <div className="flex h-16 items-center justify-between border-b border-[#EBD8C3] px-5">
        <Link to="/admin" className="font-display text-xl font-semibold text-[#54352F]">
          Creamy Studio
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-[#7C5B54] hover:bg-[#FFF5E9] lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 p-3" aria-label="Admin navigation">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#FFF5E9] text-[#54352F]'
                    : 'text-[#7C5B54] hover:bg-[#FFF5E9]/60 hover:text-[#54352F]'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={1.9} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-[#EBD8C3] p-4">
        <div className="mb-3 px-1">
          <p className="truncate text-sm font-semibold text-[#54352F]">{adminUser.fullName}</p>
          <p className="truncate text-xs text-[#7C5B54]">{adminUser.email}</p>
        </div>
        <button
          type="button"
          onClick={() => void signOut()}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-[#7C5B54] transition-colors hover:bg-[#FFF5E9] hover:text-[#DC2626]"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FAF7F2]">
      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile sidebar drawer */}
      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            className="fixed inset-0 bg-[#54352F]/40"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar overlay"
          />
          <aside className="relative z-10 w-64 max-w-[80vw]">{sidebarContent}</aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#EBD8C3] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EBD8C3] text-[#54352F] lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-4 w-4" />
            </button>
            <p className="text-sm text-[#7C5B54]">
              Admin <span className="mx-1.5" aria-hidden="true">/</span>
              <span className="font-semibold text-[#54352F]">{pageTitle}</span>
            </p>
          </div>

          <Link
            to="/"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#EBD8C3] bg-white px-4 py-1.5 text-xs font-semibold text-[#54352F] whitespace-nowrap shrink-0 transition-colors hover:bg-[#FFF5E9]"
          >
            <span>View Store</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
