import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatPKR, resolveUnitPrice } from '../services/pricing';
import { SafeImage } from '../components/SafeImage';

export function FlavoursPage() {
  useDocumentTitle('Our Flavours');
  const { products, categories, settings, addToCart } = useStore();
  const activeProducts = products.filter((p) => p.isActive);

  return (
    <div className="bg-[#FFF5E9] py-12 lg:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h1 className="font-display text-4xl font-semibold tracking-tight text-[#54352F] sm:text-5xl [text-wrap:balance]">
            Our Flavours
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#7C5B54] sm:text-lg">
            Classic Pakistani nostalgia reimagined in smooth, vibrant, small-batch ice cream. Each recipe is
            balanced for richness, natural sweetness, and unforgettable aroma.
          </p>
        </div>

        <div className="mt-12 space-y-10">
          {activeProducts.map((product, index) => {
            const defaultCat = categories.find((c) => c.id === product.categoryId) || categories[0];
            const slug = defaultCat?.slug || 'scoops';
            const price = resolveUnitPrice(product, slug, settings, categories);
            const reverse = index % 2 === 1;

            return (
              <article
                key={product.id}
                className="grid overflow-hidden rounded-[2rem] bg-white shadow-sm shadow-[#54352F]/6 lg:grid-cols-12"
              >
                <div className={`lg:col-span-5 ${reverse ? 'lg:order-2' : ''}`}>
                  <div className="aspect-[4/3] h-full w-full overflow-hidden bg-[#FFF5E9] lg:aspect-auto lg:min-h-[300px]">
                    <SafeImage
                      src={product.imageUrl}
                      alt={product.name}
                      fallbackColor={product.accentColor}
                      label={product.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>

                <div className={`flex flex-col justify-center p-7 sm:p-10 lg:col-span-7 ${reverse ? 'lg:order-1' : ''}`}>
                  <p className="text-xs font-medium text-[#7C5B54]">
                    {String(index + 1).padStart(2, '0')}
                    <span className="mx-2" aria-hidden="true">·</span>
                    {defaultCat?.name || 'Signature'}
                  </p>
                  <div className="mt-2 flex flex-wrap items-baseline justify-between gap-3">
                    <h2 className="font-display text-3xl font-semibold text-[#54352F]">{product.name}</h2>
                    <span className="text-xl font-semibold tabular-nums text-[#54352F]">
                      {formatPKR(price)}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#7C5B54] sm:text-base">
                    {product.description}
                  </p>

                  {product.flavourNotes ? (
                    <p className="mt-4 border-t border-[#EBD8C3]/80 pt-4 text-xs font-medium text-[#54352F]">
                      Tasting notes: <span className="font-normal text-[#7C5B54]">{product.flavourNotes}</span>
                    </p>
                  ) : null}

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={product.stockQuantity <= 0}
                      onClick={() => addToCart(product, slug, 1)}
                      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#54352F] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3F2622] disabled:opacity-45"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add to Cart</span>
                    </button>
                    <Link
                      to={`/shop?q=${encodeURIComponent(product.name)}`}
                      className="inline-flex min-h-11 items-center rounded-full border border-[#EBD8C3] px-5 py-2.5 text-sm font-medium text-[#54352F] transition-colors hover:bg-[#FFF5E9]"
                    >
                      Choose Format
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
