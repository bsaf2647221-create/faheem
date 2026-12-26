import type { BusinessSettings, Category, PricingBreakdown, Product } from '../types';

/**
 * Formats an amount in Pakistani Rupees (PKR) with clean tabular formatting.
 */
export function formatPKR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount * 100) / 100 : 0;
  const formatted = new Intl.NumberFormat('en-PK', {
    minimumFractionDigits: Number.isInteger(safe) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(safe);
  return `Rs. ${formatted}`;
}

/**
 * Resolves the authoritative unit price for a product in a given category.
 * Respects strict priority:
 *   1. Product-specific category override (only if admin configured a positive value)
 *   2. Business settings category default override (only if admin configured a positive value)
 *   3. Product base price
 * Never invents category-specific pricing automatically.
 */
export function resolveUnitPrice(
  product: Product,
  categorySlug: string,
  settings: BusinessSettings,
  categories?: Category[]
): number {
  const slug = categorySlug.toLowerCase();

  const productOverride = product.categoryPrices?.[slug];
  if (typeof productOverride === 'number' && productOverride > 0) {
    return productOverride;
  }

  const matchedCategory = categories?.find((c) => c.slug.toLowerCase() === slug);
  if (matchedCategory && typeof matchedCategory.priceOverride === 'number' && matchedCategory.priceOverride > 0) {
    return matchedCategory.priceOverride;
  }

  const settingOverride = settings.categoryDefaultPrices?.[slug];
  if (typeof settingOverride === 'number' && settingOverride > 0) {
    return settingOverride;
  }

  return product.basePrice;
}

/**
 * Exact Creamy Studio business rules engine:
 * - Minimum delivery order: subtotal >= settings.minimumOrderAmount (default Rs. 250)
 *   - Rs. 249 -> NOT eligible
 *   - Rs. 250 -> Eligible
 * - Discount condition: STRICTLY greater than settings.discountThreshold (default Rs. 5,000)
 *   - Rs. 5,000 -> NO discount (0%)
 *   - Rs. 5,001 -> Eligible (10% discount)
 * - Formula:
 *   - Discount = Eligible Subtotal * (discountPercentage / 100)
 *   - Final Amount = Subtotal - Discount + Delivery Charges
 */
export function calculatePricingBreakdown(
  subtotalInput: number,
  settings: BusinessSettings
): PricingBreakdown {
  const subtotal = Math.max(0, Math.round(subtotalInput * 100) / 100);
  const minimumOrder = Math.max(0, settings.minimumOrderAmount);
  const threshold = Math.max(0, settings.discountThreshold);
  const discountRate = Math.min(100, Math.max(0, settings.discountPercentage));
  const deliveryCharge = subtotal > 0 ? Math.max(0, settings.deliveryCharge) : 0;

  const isEligibleForDelivery = subtotal >= minimumOrder;
  const amountNeededForMinimum = isEligibleForDelivery
    ? 0
    : Math.round((minimumOrder - subtotal) * 100) / 100;

  // Strictly greater than threshold (> 5000)
  const isEligibleForDiscount = subtotal > threshold;
  const discountAmount = isEligibleForDiscount
    ? Math.round(((subtotal * discountRate) / 100) * 100) / 100
    : 0;
  const amountNeededForDiscount = isEligibleForDiscount
    ? 0
    : Math.round((threshold - subtotal + 1) * 100) / 100;

  const finalAmount =
    subtotal > 0 ? Math.max(0, Math.round((subtotal - discountAmount + deliveryCharge) * 100) / 100) : 0;

  return {
    subtotal,
    isEligibleForDelivery,
    amountNeededForMinimum,
    isEligibleForDiscount,
    discountPercentage: isEligibleForDiscount ? discountRate : 0,
    discountAmount,
    amountNeededForDiscount,
    deliveryCharge,
    finalAmount,
  };
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function isValidImageUrl(url: string): boolean {
  if (!url) return true;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return true;
  if (trimmed.startsWith('data:image/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
