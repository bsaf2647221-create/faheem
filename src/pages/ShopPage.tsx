import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { ProductCard } from '../products/ProductCard';
import { formatPKR } from '../services/pricing';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

export function ShopPage() {
  useDocumentTitle('Shop');
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, categories, settings, isLoading, error } = useStore();

  const initialCategory = searchParams.get('category') || 'all';
  const initialQuery = searchParams.get('q') || '';

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const activeCategories = useMemo(
    () => categories.filter((c) => c.isActive),
    [categories]
  );

  function handleCategoryChange(slug: string) {
    setSelectedCategory(slug);
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setSearchParams(next, { replace: true });
  }

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const matchedCat =
      selectedCategory === 'all'
        ? null
        : activeCategories.find((c) => c.slug === selectedCategory);

    let list = products.filter((p) => p.isActive);

    if (matchedCat) {
      // Show products assigned to this category, or allow all active flavours when browsing a serving format
      const exactMatches = list.filter((p) => p.categoryId === matchedCat.id);
      list = exactMatches.length > 0 ? exactMatches : list;
    }

    if (query) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          p.flavourNotes.toLowerCase().includes(query)
      );
    }

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.basePrice - b.basePrice);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.basePrice - a.basePrice);
    else if (sortBy === 'name-asc') sorted.sort((a, b) => a.name.localeCompare(b.name));
    else sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));

    return sorted;
  }, [products, activeCategories, selectedCategory, searchQuery, sortBy]);

  return (
    <div className="bg-[#FFF5E9] py-12 lg:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="font-display text-4xl font-semibold tracking-tight text-[#54352F] sm:text-5xl">
              Shop Ice Cream
            </h1>
            <p className="mt-2 text-sm text-[#7C5B54] sm:text-base">
              Minimum delivery order {formatPKR(settings.minimumOrderAmount)}
              <span className="mx-2" aria-hidden="true">·</span>
              {settings.discountPercentage}% off orders strictly above {formatPKR(settings.discountThreshold)}
            </p>
          </div>
          <p className="text-sm font-medium tabular-nums text-[#7C5B54]">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'flavour' : 'flavours'}
          </p>
        </div>

        {/* Search, category filter bar & sort */}
        <div className="mt-8 flex flex-col gap-4 rounded-3xl bg-white p-4 shadow-sm shadow-[#54352F]/6 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 lg:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7C5B54]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search flavours or notes..."
              aria-label="Search ice cream products"
              className="min-h-11 w-full rounded-xl border border-[#EBD8C3] bg-[#FFF5E9]/40 py-2.5 pr-9 pl-10 text-sm text-[#54352F] placeholder:text-[#7C5B54]/70 focus:border-[#54352F] focus:bg-white focus:outline-none"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1 text-[#7C5B54] hover:bg-[#FFF5E9]"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-xl bg-[#FFF5E9] p-1" role="tablist" aria-label="Filter by category">
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === 'all'}
                onClick={() => handleCategoryChange('all')}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedCategory === 'all'
                    ? 'bg-white text-[#54352F] shadow-sm shadow-[#54352F]/8'
                    : 'text-[#7C5B54] hover:text-[#54352F]'
                }`}
              >
                All
              </button>
              {activeCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat.slug}
                  onClick={() => handleCategoryChange(cat.slug)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                    selectedCategory === cat.slug
                      ? 'bg-white text-[#54352F] shadow-sm shadow-[#54352F]/8'
                      : 'text-[#7C5B54] hover:text-[#54352F]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort products"
              className="min-h-10 rounded-xl border border-[#EBD8C3] bg-white px-3.5 py-2 text-xs font-semibold text-[#54352F] focus:border-[#54352F] focus:outline-none"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A to Z</option>
            </select>
          </div>
        </div>

        {error ? (
          <div className="mt-8 rounded-2xl border border-[#DC2626]/25 bg-white p-6 text-sm text-[#DC2626]">
            {error}
          </div>
        ) : null}

        {isLoading ? (
          <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-[420px] animate-pulse rounded-3xl bg-white/80" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="mt-10 rounded-3xl bg-white px-6 py-16 text-center shadow-sm shadow-[#54352F]/6">
            <h2 className="font-display text-2xl font-semibold text-[#54352F]">No flavours matched</h2>
            <p className="mt-2 text-sm text-[#7C5B54]">
              Try clearing your search or switching back to all categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                handleCategoryChange('all');
              }}
              className="mt-6 inline-flex min-h-11 items-center rounded-full bg-[#54352F] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#3F2622]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                defaultCategorySlug={selectedCategory !== 'all' ? selectedCategory : undefined}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
