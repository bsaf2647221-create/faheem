import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { formatPKR, resolveUnitPrice } from '../services/pricing';
import { SafeImage } from '../components/SafeImage';

interface ProductCardProps {
  product: Product;
  defaultCategorySlug?: string;
}

export function ProductCard({ product, defaultCategorySlug }: ProductCardProps) {
  const { categories, settings, addToCart } = useStore();
  const activeCategories = categories.filter((c) => c.isActive);
  const productDefaultCat = activeCategories.find((c) => c.id === product.categoryId);
  const initialSlug = defaultCategorySlug || productDefaultCat?.slug || activeCategories[0]?.slug || 'scoops';

  const [selectedSlug, setSelectedSlug] = useState(initialSlug);
  const displayPrice = resolveUnitPrice(product, selectedSlug, settings, categories);
  const selectedCategory = activeCategories.find((c) => c.slug === selectedSlug) || productDefaultCat;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-sm shadow-[#54352F]/6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#54352F]/10">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#FFF5E9]">
        <SafeImage
          src={product.imageUrl}
          alt={product.name}
          fallbackColor={product.accentColor}
          label={product.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-medium text-[#7C5B54]">
          {selectedCategory?.name || 'Ice Cream'}
          <span className="mx-1.5" aria-hidden="true">·</span>
          {product.stockQuantity > 0 ? 'Available' : 'Out of stock'}
        </p>

        <div className="mt-1.5 flex items-baseline justify-between gap-3">
          <h3 className="font-display text-xl font-semibold text-[#54352F]">{product.name}</h3>
          <span className="shrink-0 text-base font-semibold tabular-nums text-[#54352F]">
            {formatPKR(displayPrice)}
          </span>
        </div>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#7C5B54]">
          {product.description}
        </p>

        <div className="mt-auto pt-5">
          {activeCategories.length > 1 ? (
            <div className="mb-3 flex items-center gap-1 rounded-xl bg-[#FFF5E9] p-1" role="group" aria-label={`Serving format for ${product.name}`}>
              {activeCategories.map((cat) => {
                const isSelected = cat.slug === selectedSlug;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedSlug(cat.slug)}
                    className={`flex-1 rounded-lg px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      isSelected
                        ? 'bg-white text-[#54352F] shadow-sm shadow-[#54352F]/8'
                        : 'text-[#7C5B54] hover:text-[#54352F]'
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          ) : null}

          <button
            type="button"
            disabled={product.stockQuantity <= 0}
            onClick={() => addToCart(product, selectedSlug, 1)}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#54352F] px-5 py-2.5 text-sm font-semibold text-white transition-all duration-150 hover:bg-[#3F2622] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Plus className="h-4 w-4" strokeWidth={2.2} />
            <span>{product.stockQuantity > 0 ? 'Add to Cart' : 'Out of Stock'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
