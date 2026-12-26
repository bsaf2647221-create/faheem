import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { HERO_IMAGE_URL } from '../services/seedData';
import { formatPKR } from '../services/pricing';
import { SafeImage } from '../components/SafeImage';
import { ProductCard } from '../products/ProductCard';

export function HomePage() {
  useDocumentTitle('A Little Scoop of Happiness!');
  const { products, categories, settings, isLoading } = useStore();

  const activeProducts = products.filter((p) => p.isActive);
  const featuredProducts = activeProducts.filter((p) => p.isFeatured).slice(0, 6);
  const activeCategories = categories.filter((c) => c.isActive);

  return (
    <div className="bg-[#FFF5E9]">
      {/* Section 1: Campaign Hero Split */}
      <section className="mx-auto max-w-6xl px-4 pt-10 pb-14 sm:px-6 lg:px-8 lg:pt-14 lg:pb-20">
        <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="flex flex-col justify-center lg:col-span-5">
            <h1 className="font-display text-[clamp(2.5rem,4.4vw,3.85rem)] font-semibold leading-[1.06] tracking-tight text-[#54352F] [text-wrap:balance]">
              A Little Scoop of Happiness!
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-[#7C5B54] sm:text-lg">
              Discover delicious desi-inspired ice cream flavours made to brighten your day.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/shop"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#54352F] px-7 py-3 text-sm font-semibold text-white transition-all duration-150 hover:bg-[#3F2622] active:scale-[0.98]"
              >
                <span>Order Now</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/flavours"
                className="inline-flex min-h-12 items-center rounded-full border border-[#54352F]/25 bg-white px-6 py-3 text-sm font-semibold text-[#54352F] transition-colors hover:bg-[#FFD54F]/30"
              >
                Explore Flavours
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative h-full min-h-[280px] overflow-hidden rounded-[2rem] bg-white shadow-xl shadow-[#54352F]/10 sm:min-h-[380px] lg:min-h-[430px]">
              <SafeImage
                src={HERO_IMAGE_URL}
                alt="Creamy Studio spread of Mango Masti, Choco Dhamaka, Pista Nawab, Strawberry Swirl, and Rabri Rani ice cream"
                fallbackColor="#F68F9C"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Clean full-width highlights row below hero split */}
        <div className="mt-10 grid grid-cols-2 gap-6 border-t border-[#EBD8C3] pt-7 md:grid-cols-4">
          <div>
            <p className="font-display text-2xl font-semibold tabular-nums text-[#54352F]">
              {activeProducts.length}
            </p>
            <p className="mt-1 text-xs font-medium text-[#7C5B54]">Signature flavours</p>
          </div>
          <div>
            <p className="font-display text-2xl font-semibold tabular-nums text-[#54352F]">
              {activeCategories.length}
            </p>
            <p className="mt-1 text-xs font-medium text-[#7C5B54]">Scoops, tubs &amp; cones</p>
          </div>
          <div>
            <p className="font-display text-2xl font-semibold tabular-nums text-[#54352F]">
              {formatPKR(settings.minimumOrderAmount)}
            </p>
            <p className="mt-1 text-xs font-medium text-[#7C5B54]">Minimum delivery order</p>
          </div>
          <div>
            <p className="font-display text-2xl font-semibold tabular-nums text-[#54352F]">
              {settings.discountPercentage}% Off
            </p>
            <p className="mt-1 text-xs font-medium text-[#7C5B54]">
              Orders above {formatPKR(settings.discountThreshold)}
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Featured Flavours Grid */}
      <section className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-3xl font-semibold tracking-tight text-[#54352F] sm:text-4xl">
                Our Signature Flavours
              </h2>
              <p className="mt-2 max-w-xl text-sm text-[#7C5B54] sm:text-base">
                Churned fresh with ripe mangoes, dark cocoa, roasted pistachios, fresh strawberries, and slow-reduced saffron rabri.
              </p>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#54352F] underline decoration-[#F68F9C] decoration-2 underline-offset-4 transition-colors hover:text-[#7C5B54]"
            >
              <span>View full menu</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {isLoading ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((idx) => (
                <div key={idx} className="h-[420px] animate-pulse rounded-3xl bg-[#FFF5E9]" />
              ))}
            </div>
          ) : (
            <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section 3: Craftsmanship & Serving Formats */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid items-stretch gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="h-full overflow-hidden rounded-[2rem] bg-white shadow-md shadow-[#54352F]/8">
              <SafeImage
                src="/src/assets/images/flavour_rabri_rani_1798280987306.jpg"
                alt="Rabri Rani saffron cardamom ice cream garnished with almonds and rose petals"
                fallbackColor="#FFD54F"
                className="h-full min-h-[300px] w-full object-cover"
              />
            </div>
          </div>

          <div className="flex flex-col justify-center lg:col-span-7">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#54352F] sm:text-4xl [text-wrap:balance]">
              Small-batch craft, served the way you crave it.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#7C5B54]">
              Every flavour at Creamy Studio starts with rich local milk, slow-toasted spices, and honest fruit —
              never artificial shortcuts. Pick a single scoop for an afternoon treat, a crisp waffle cone, or a
              chilled family tub for dinner guests.
            </p>

            <div className="mt-8 grid gap-6 border-t border-[#EBD8C3] pt-7 sm:grid-cols-3">
              {activeCategories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/shop?category=${encodeURIComponent(cat.slug)}`}
                  className="group block transition-transform duration-150 hover:-translate-y-0.5"
                >
                  <h3 className="font-display text-xl font-semibold text-[#54352F] group-hover:underline group-hover:decoration-[#75DCCB] group-hover:decoration-2 group-hover:underline-offset-4">
                    {cat.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#7C5B54]">
                    {cat.description}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
