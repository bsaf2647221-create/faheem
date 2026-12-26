import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { dataService } from '../services/dataService';
import { formatPKR, slugify } from '../services/pricing';
import { SafeImage } from '../components/SafeImage';
import type { Category, Product } from '../types';

interface ProductFormState {
  id?: string;
  name: string;
  slug: string;
  description: string;
  flavourNotes: string;
  basePrice: string;
  categoryId: string;
  categoryPrices: Record<string, string>;
  imageUrl: string;
  accentColor: string;
  stockQuantity: string;
  isFeatured: boolean;
  isActive: boolean;
}

const ACCENT_PRESETS = ['#F68F9C', '#FFD54F', '#75DCCB', '#54352F'];

export function AdminProductsPage() {
  useDocumentTitle('Admin Products');
  const { products, categories, saveProduct, deleteProduct, saveCategory, deleteCategory, showToast } = useStore();

  const [tab, setTab] = useState<'products' | 'categories'>('products');
  const [search, setSearch] = useState('');
  const [editingProduct, setEditingProduct] = useState<ProductFormState | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catPriceOverride, setCatPriceOverride] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);

  function openNewProduct() {
    const initialCatPrices: Record<string, string> = {};
    categories.forEach((c) => {
      initialCatPrices[c.slug] = '';
    });
    setEditingProduct({
      name: '',
      slug: '',
      description: '',
      flavourNotes: '',
      basePrice: '',
      categoryId: categories[0]?.id || '',
      categoryPrices: initialCatPrices,
      imageUrl: '',
      accentColor: '#F68F9C',
      stockQuantity: '50',
      isFeatured: true,
      isActive: true,
    });
  }

  function openEditProduct(product: Product) {
    const prices: Record<string, string> = {};
    categories.forEach((c) => {
      const val = product.categoryPrices?.[c.slug];
      prices[c.slug] = typeof val === 'number' && val > 0 ? String(val) : '';
    });
    setEditingProduct({
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      flavourNotes: product.flavourNotes,
      basePrice: String(product.basePrice),
      categoryId: product.categoryId,
      categoryPrices: prices,
      imageUrl: product.imageUrl,
      accentColor: product.accentColor,
      stockQuantity: String(product.stockQuantity),
      isFeatured: product.isFeatured,
      isActive: product.isActive,
    });
  }

  async function handleImageUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !editingProduct) return;
    setUploading(true);
    try {
      const url = await dataService.uploadProductImage(file);
      setEditingProduct((prev) => (prev ? { ...prev, imageUrl: url } : null));
      showToast('Image uploaded.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  }

  async function handleProductSubmit(e: FormEvent) {
    e.preventDefault();
    if (!editingProduct) return;

    const basePrice = Number(editingProduct.basePrice);
    if (!editingProduct.name.trim() || !Number.isFinite(basePrice) || basePrice <= 0) {
      showToast('Please enter a valid product name and base price greater than zero.', 'error');
      return;
    }

    const parsedCategoryPrices: Record<string, number | null> = {};
    Object.entries(editingProduct.categoryPrices).forEach(([slug, raw]) => {
      const num = Number(raw);
      parsedCategoryPrices[slug] = raw.trim() && Number.isFinite(num) && num > 0 ? num : null;
    });

    setSaving(true);
    try {
      await saveProduct({
        id: editingProduct.id,
        name: editingProduct.name.trim(),
        slug: slugify(editingProduct.slug || editingProduct.name),
        description: editingProduct.description.trim(),
        flavourNotes: editingProduct.flavourNotes.trim(),
        basePrice,
        categoryId: editingProduct.categoryId,
        categoryPrices: parsedCategoryPrices,
        imageUrl: editingProduct.imageUrl.trim(),
        accentColor: editingProduct.accentColor,
        stockQuantity: Math.max(0, Math.floor(Number(editingProduct.stockQuantity) || 0)),
        isFeatured: editingProduct.isFeatured,
        isActive: editingProduct.isActive,
      });
      setEditingProduct(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save product.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(product: Product) {
    try {
      await saveProduct({ ...product, isActive: !product.isActive });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not update product.', 'error');
    }
  }

  async function handleCategorySubmit(e: FormEvent) {
    e.preventDefault();
    if (!catName.trim()) {
      showToast('Please enter a category name.', 'error');
      return;
    }
    const overrideNum = catPriceOverride.trim() ? Number(catPriceOverride) : null;
    if (overrideNum !== null && (!Number.isFinite(overrideNum) || overrideNum <= 0)) {
      showToast('Category price override must be a positive number or left blank.', 'error');
      return;
    }

    try {
      const existing = categories.find((c) => c.id === editingCatId);
      await saveCategory({
        id: editingCatId || undefined,
        name: catName.trim(),
        slug: slugify(catName),
        description: catDesc.trim(),
        priceOverride: overrideNum,
        sortOrder: existing ? existing.sortOrder : categories.length + 1,
        isActive: existing ? existing.isActive : true,
      });
      setCatName('');
      setCatDesc('');
      setCatPriceOverride('');
      setEditingCatId(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save category.', 'error');
    }
  }

  function startEditCategory(cat: Category) {
    setEditingCatId(cat.id);
    setCatName(cat.name);
    setCatDesc(cat.description);
    setCatPriceOverride(cat.priceOverride ? String(cat.priceOverride) : '');
  }

  const filteredProducts = products.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return p.name.toLowerCase().includes(q) || p.flavourNotes.toLowerCase().includes(q);
  });

  const inputClass =
    'mt-1 w-full rounded-xl border border-[#EBD8C3] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#54352F] focus:border-[#54352F] focus:bg-white focus:outline-none';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#54352F]">Products &amp; Categories</h1>
          <p className="mt-1 text-sm text-[#7C5B54]">
            Manage flavours, base prices, optional category-specific prices, images, and visibility.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewProduct}
          className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#54352F] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#3F2622]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Switcher */}
      <div className="inline-flex items-center gap-1 rounded-xl border border-[#EBD8C3]/80 bg-white p-1">
        <button
          type="button"
          onClick={() => setTab('products')}
          className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
            tab === 'products' ? 'bg-[#FFF5E9] text-[#54352F]' : 'text-[#7C5B54] hover:text-[#54352F]'
          }`}
        >
          Products ({products.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('categories')}
          className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
            tab === 'categories' ? 'bg-[#FFF5E9] text-[#54352F]' : 'text-[#7C5B54] hover:text-[#54352F]'
          }`}
        >
          Categories ({categories.length})
        </button>
      </div>

      {tab === 'products' ? (
        <div className="rounded-2xl border border-[#EBD8C3]/80 bg-white">
          <div className="border-b border-[#EBD8C3]/70 p-4">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full max-w-xs rounded-xl border border-[#EBD8C3] bg-[#FAF7F2] px-3.5 py-2 text-sm text-[#54352F] focus:border-[#54352F] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#EBD8C3]/70 bg-[#FAF7F2] text-xs font-medium text-[#7C5B54]">
                <tr>
                  <th className="px-5 py-3">Flavour</th>
                  <th className="px-5 py-3">Default Category</th>
                  <th className="px-5 py-3 text-right">Base Price</th>
                  <th className="px-5 py-3 text-right">Stock</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBD8C3]/60">
                {filteredProducts.map((product) => {
                  const cat = categories.find((c) => c.id === product.categoryId);
                  return (
                    <tr key={product.id} className="hover:bg-[#FFF5E9]/40">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <SafeImage
                            src={product.imageUrl}
                            alt={product.name}
                            fallbackColor={product.accentColor}
                            className="h-10 w-10 shrink-0 rounded-xl bg-[#FFF5E9] object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-[#54352F]">{product.name}</p>
                            <p className="truncate text-xs text-[#7C5B54]">{product.flavourNotes || '—'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-xs text-[#7C5B54]">{cat?.name || 'Unassigned'}</td>
                      <td className="px-5 py-3 text-right font-mono text-xs font-semibold tabular-nums text-[#54352F]">
                        {formatPKR(product.basePrice)}
                      </td>
                      <td className="px-5 py-3 text-right font-mono text-xs tabular-nums text-[#54352F]">
                        {product.stockQuantity}
                      </td>
                      <td className="px-5 py-3">
                        <button
                          type="button"
                          onClick={() => void handleToggleActive(product)}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                            product.isActive
                              ? 'border-[#75DCCB] bg-[#75DCCB]/20 text-[#0F766E]'
                              : 'border-[#EBD8C3] bg-[#FAF7F2] text-[#7C5B54]'
                          }`}
                        >
                          {product.isActive ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditProduct(product)}
                            className="rounded-lg p-2 text-[#7C5B54] hover:bg-[#FFF5E9] hover:text-[#54352F]"
                            aria-label={`Edit ${product.name}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Delete "${product.name}"?`)) {
                                void deleteProduct(product.id);
                              }
                            }}
                            className="rounded-lg p-2 text-[#7C5B54] hover:bg-[#FFF5E9] hover:text-[#DC2626]"
                            aria-label={`Delete ${product.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#EBD8C3]/80 bg-white lg:col-span-7">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#EBD8C3]/70 bg-[#FAF7F2] text-xs font-medium text-[#7C5B54]">
                  <tr>
                    <th className="px-5 py-3">Category</th>
                    <th className="px-5 py-3 text-right">Optional Price Override</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBD8C3]/60">
                  {categories.map((cat) => (
                    <tr key={cat.id} className="hover:bg-[#FFF5E9]/40">
                      <td className="px-5 py-3">
                        <p className="font-semibold text-[#54352F]">{cat.name}</p>
                        <p className="text-xs text-[#7C5B54]">{cat.description || '—'}</p>
                      </td>
                      <td className="px-5 py-3 text-right font-mono text-xs tabular-nums text-[#54352F]">
                        {cat.priceOverride ? formatPKR(cat.priceOverride) : 'Uses product price'}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => startEditCategory(cat)}
                            className="rounded-lg p-2 text-[#7C5B54] hover:bg-[#FFF5E9] hover:text-[#54352F]"
                            aria-label={`Edit ${cat.name}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Delete category "${cat.name}"?`)) {
                                void deleteCategory(cat.id);
                              }
                            }}
                            className="rounded-lg p-2 text-[#7C5B54] hover:bg-[#FFF5E9] hover:text-[#DC2626]"
                            aria-label={`Delete ${cat.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <form
            onSubmit={handleCategorySubmit}
            className="space-y-4 rounded-2xl border border-[#EBD8C3]/80 bg-white p-5 lg:col-span-5"
          >
            <h2 className="font-display text-xl font-semibold text-[#54352F]">
              {editingCatId ? 'Edit Category' : 'Add Category'}
            </h2>
            <div>
              <label htmlFor="catName" className="block text-xs font-medium text-[#54352F]">
                Name *
              </label>
              <input
                id="catName"
                type="text"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="e.g., Family Packs"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="catDesc" className="block text-xs font-medium text-[#54352F]">
                Description
              </label>
              <input
                id="catDesc"
                type="text"
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                placeholder="Short category description"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="catPriceOverride" className="block text-xs font-medium text-[#54352F]">
                Optional Category Price Override (PKR)
              </label>
              <input
                id="catPriceOverride"
                type="number"
                min="0"
                step="1"
                value={catPriceOverride}
                onChange={(e) => setCatPriceOverride(e.target.value)}
                placeholder="Leave blank to use each product's price"
                className={inputClass}
              />
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                className="inline-flex min-h-10 items-center rounded-full bg-[#54352F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#3F2622]"
              >
                {editingCatId ? 'Update Category' : 'Save Category'}
              </button>
              {editingCatId ? (
                <button
                  type="button"
                  onClick={() => {
                    setEditingCatId(null);
                    setCatName('');
                    setCatDesc('');
                    setCatPriceOverride('');
                  }}
                  className="text-xs font-medium text-[#7C5B54] hover:text-[#54352F]"
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </form>
        </div>
      )}

      {/* Product Add/Edit Modal */}
      {editingProduct ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <button
            type="button"
            className="fixed inset-0 bg-[#54352F]/45"
            onClick={() => setEditingProduct(null)}
            aria-label="Close modal"
          />
          <form
            onSubmit={handleProductSubmit}
            className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-center justify-between border-b border-[#EBD8C3] pb-4">
              <h2 className="font-display text-2xl font-semibold text-[#54352F]">
                {editingProduct.id ? 'Edit Product' : 'Add Product'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="rounded-lg p-1.5 text-[#7C5B54] hover:bg-[#FFF5E9]"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#54352F]">Product Name *</label>
                <input
                  type="text"
                  required
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#54352F]">Base Price (PKR) *</label>
                <input
                  type="number"
                  required
                  min="1"
                  step="1"
                  value={editingProduct.basePrice}
                  onChange={(e) => setEditingProduct({ ...editingProduct, basePrice: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#54352F]">Stock Quantity</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={editingProduct.stockQuantity}
                  onChange={(e) => setEditingProduct({ ...editingProduct, stockQuantity: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#54352F]">Default Category</label>
                <select
                  value={editingProduct.categoryId}
                  onChange={(e) => setEditingProduct({ ...editingProduct, categoryId: e.target.value })}
                  className={inputClass}
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#54352F]">Card Accent Tint</label>
                <div className="mt-2 flex items-center gap-2">
                  {ACCENT_PRESETS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setEditingProduct({ ...editingProduct, accentColor: hex })}
                      className={`h-8 w-8 rounded-full border-2 ${
                        editingProduct.accentColor === hex ? 'border-[#54352F]' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: hex }}
                      aria-label={`Select accent color ${hex}`}
                    />
                  ))}
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#54352F]">Description</label>
                <textarea
                  rows={2}
                  value={editingProduct.description}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#54352F]">Flavour Notes</label>
                <input
                  type="text"
                  value={editingProduct.flavourNotes}
                  onChange={(e) => setEditingProduct({ ...editingProduct, flavourNotes: e.target.value })}
                  placeholder="e.g., Sweet mango · fresh cream"
                  className={inputClass}
                />
              </div>

              {/* Optional Admin-Configured Category-Specific Pricing */}
              <div className="sm:col-span-2 rounded-2xl border border-[#EBD8C3] bg-[#FAF7F2] p-4">
                <p className="text-xs font-semibold text-[#54352F]">
                  Optional Category-Specific Prices (PKR)
                </p>
                <p className="mt-0.5 text-[11px] text-[#7C5B54]">
                  Leave blank to use the product base price for that serving category.
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  {categories.map((cat) => (
                    <div key={cat.id}>
                      <label className="block text-[11px] font-medium text-[#54352F]">{cat.name}</label>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={editingProduct.categoryPrices[cat.slug] || ''}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            categoryPrices: {
                              ...editingProduct.categoryPrices,
                              [cat.slug]: e.target.value,
                            },
                          })
                        }
                        placeholder="Base price"
                        className="mt-1 w-full rounded-lg border border-[#EBD8C3] bg-white px-2.5 py-2 text-xs text-[#54352F] focus:border-[#54352F] focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Image Upload */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#54352F]">Product Image</label>
                <div className="mt-1.5 flex flex-wrap items-center gap-3">
                  <SafeImage
                    src={editingProduct.imageUrl}
                    alt="Preview"
                    fallbackColor={editingProduct.accentColor}
                    className="h-16 w-20 shrink-0 rounded-xl bg-[#FFF5E9] object-cover"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#EBD8C3] bg-white px-4 py-2 text-xs font-semibold text-[#54352F] hover:bg-[#FFF5E9]">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploading ? 'Uploading…' : 'Upload Image'}</span>
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageUpload} className="sr-only" />
                  </label>
                  <input
                    type="text"
                    value={editingProduct.imageUrl}
                    onChange={(e) => setEditingProduct({ ...editingProduct, imageUrl: e.target.value })}
                    placeholder="Or paste image URL"
                    className="min-w-[180px] flex-1 rounded-xl border border-[#EBD8C3] bg-[#FAF7F2] px-3 py-2 text-xs text-[#54352F]"
                  />
                </div>
              </div>

              <div className="flex items-center gap-6 sm:col-span-2">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#54352F]">
                  <input
                    type="checkbox"
                    checked={editingProduct.isActive}
                    onChange={(e) => setEditingProduct({ ...editingProduct, isActive: e.target.checked })}
                    className="accent-[#54352F]"
                  />
                  <span>Active (visible in shop)</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#54352F]">
                  <input
                    type="checkbox"
                    checked={editingProduct.isFeatured}
                    onChange={(e) => setEditingProduct({ ...editingProduct, isFeatured: e.target.checked })}
                    className="accent-[#54352F]"
                  />
                  <span>Featured on homepage</span>
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t border-[#EBD8C3] pt-4">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="inline-flex min-h-10 items-center rounded-full border border-[#EBD8C3] px-5 py-2 text-xs font-semibold text-[#54352F] hover:bg-[#FFF5E9]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-10 items-center rounded-full bg-[#54352F] px-6 py-2 text-xs font-semibold text-white hover:bg-[#3F2622] disabled:opacity-50"
              >
                {saving ? 'Saving…' : 'Save Product'}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
