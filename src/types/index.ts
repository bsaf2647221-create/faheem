export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Preparing'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export type PaymentMethod = 'cod' | 'card';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  priceOverride: number | null;
  sortOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  flavourNotes: string;
  basePrice: number;
  categoryId: string;
  /** Admin-configured per-category overrides keyed by category slug. Empty by default. */
  categoryPrices: Record<string, number | null>;
  imageUrl: string;
  accentColor: string;
  stockQuantity: number;
  isFeatured: boolean;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartItem {
  key: string; // `${productId}::${categorySlug}`
  productId: string;
  productName: string;
  imageUrl: string;
  accentColor: string;
  categorySlug: string;
  categoryName: string;
  unitPrice: number;
  quantity: number;
}

export interface Customer {
  id: string;
  authUserId?: string | null;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  createdAt: string;
}

export interface OrderItem {
  id?: string;
  productId: string;
  productName: string;
  categoryName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  city: string;
  postalCode: string;
  deliveryNotes: string;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  subtotal: number;
  discountPercentage: number;
  discountAmount: number;
  deliveryCharge: number;
  finalAmount: number;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface BusinessSettings {
  businessName: string;
  tagline: string;
  email: string;
  phone: string;
  address: string;
  hours: string;
  currency: string;
  discountPercentage: number;
  discountThreshold: number;
  minimumOrderAmount: number;
  deliveryCharge: number;
  /** Admin-configurable default price per category slug (e.g., scoops, tubs, cones). Empty by default. */
  categoryDefaultPrices: Record<string, number | null>;
}

export interface PricingBreakdown {
  subtotal: number;
  isEligibleForDelivery: boolean;
  amountNeededForMinimum: number;
  isEligibleForDiscount: boolean;
  discountPercentage: number;
  discountAmount: number;
  amountNeededForDiscount: number;
  deliveryCharge: number;
  finalAmount: number;
}

export interface CreateOrderInput {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  city: string;
  postalCode: string;
  deliveryNotes: string;
  paymentMethod: PaymentMethod;
  items: CartItem[];
}

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: 'admin' | 'super_admin';
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}
