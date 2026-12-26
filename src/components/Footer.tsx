import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatPKR } from '../services/pricing';

export function Footer() {
  const { settings } = useStore();

  return (
    <footer className="border-t border-[#EBD8C3] bg-white text-[#54352F]">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link to="/" className="font-display text-2xl font-semibold tracking-tight text-[#54352F]">
              {settings.businessName}
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#7C5B54]">
              Handcrafted desi-inspired ice cream made in small batches with roasted nuts, sun-ripened fruit,
              dark cocoa, and slow-simmered milk rabri.
            </p>
            <p className="mt-4 text-xs text-[#7C5B54]">
              Minimum delivery order <span className="tabular-nums font-medium text-[#54352F]">{formatPKR(settings.minimumOrderAmount)}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              {settings.discountPercentage}% off orders strictly above{' '}
              <span className="tabular-nums font-medium text-[#54352F]">{formatPKR(settings.discountThreshold)}</span>
            </p>
          </div>

          <div className="md:col-span-2">
            <h3 className="font-sans text-sm font-semibold text-[#54352F]">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#7C5B54]">
              <li><Link to="/" className="hover:text-[#54352F]">Home</Link></li>
              <li><Link to="/flavours" className="hover:text-[#54352F]">Our Flavours</Link></li>
              <li><Link to="/shop" className="hover:text-[#54352F]">Shop</Link></li>
              <li><Link to="/cart" className="hover:text-[#54352F]">Shopping Cart</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="font-sans text-sm font-semibold text-[#54352F]">Studio</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#7C5B54]">
              <li><Link to="/about" className="hover:text-[#54352F]">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-[#54352F]">Contact</Link></li>
              <li><Link to="/admin" className="hover:text-[#54352F]">Admin Dashboard</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-sans text-sm font-semibold text-[#54352F]">Visit Us</h3>
            <ul className="mt-4 space-y-2 text-sm text-[#7C5B54]">
              <li>{settings.address}</li>
              <li>{settings.hours}</li>
              <li>{settings.phone}</li>
              <li>{settings.email}</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-[#EBD8C3]/80 pt-6 text-xs text-[#7C5B54] sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} {settings.businessName}. All rights reserved.</p>
          <p>Freshly churned daily · Cash on Delivery available</p>
        </div>
      </div>
    </footer>
  );
}
