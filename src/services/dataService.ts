import { INITIAL_CATEGORIES, INITIAL_PRODUCTS, INITIAL_SETTINGS } from './seedData';
import { calculatePricingBreakdown, resolveUnitPrice, slugify } from './pricing';
import { isSupabaseConfigured, supabase } from './supabaseClient';
import type {
  BusinessSettings,
  Category,
  CreateOrderInput,
  Customer,
  Order,
  OrderStatus,
  Product,
} from '../types';

const STORAGE_KEYS = {
  categories: 'creamy_studio_categories_v1',
  products: 'creamy_studio_products_v1',
  settings: 'creamy_studio_settings_v1',
  orders: 'creamy_studio_orders_v1',
  customers: 'creamy_studio_customers_v1',
  localAdmin: 'creamy_studio_local_admin_v1',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// Local password hashing via Web Crypto PBKDF2 for preview mode when Supabase isn't configured yet
export async function hashPassword(password: string, existingSaltHex?: string): Promise<{ hashHex: string; saltHex: string }> {
  const enc = new TextEncoder();
  const saltBytes = existingSaltHex
    ? new Uint8Array(existingSaltHex.match(/.{1,2}/g)!.map((byte) => parseInt(byte, 16)))
    : crypto.getRandomValues(new Uint8Array(16));

  const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const derivedBits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: saltBytes, iterations: 100000, hash: 'SHA-256' },
    keyMaterial,
    256
  );

  const hashHex = Array.from(new Uint8Array(derivedBits))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  const saltHex = Array.from(saltBytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  return { hashHex, saltHex };
}

export interface StoredLocalAdmin {
  email: string;
  fullName: string;
  hashHex: string;
  saltHex: string;
}

export function getLocalAdminRecord(): StoredLocalAdmin | null {
  return readJson<StoredLocalAdmin | null>(STORAGE_KEYS.localAdmin, null);
}

export function saveLocalAdminRecord(record: StoredLocalAdmin): void {
  writeJson(STORAGE_KEYS.localAdmin, record);
}

// Supabase row mappers
function mapCategoryFromDb(row: Record<string, unknown>): Category {
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    description: String(row.description ?? ''),
    priceOverride: row.price_override !== null && row.price_override !== undefined ? Number(row.price_override) : null,
    sortOrder: Number(row.sort_order ?? 0),
    isActive: Boolean(row.is_active),
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

function mapProductFromDb(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    description: String(row.description ?? ''),
    flavourNotes: String(row.flavour_notes ?? ''),
    basePrice: Number(row.base_price),
    categoryId: String(row.category_id ?? ''),
    categoryPrices: (row.category_prices as Record<string, number | null>) || {},
    imageUrl: String(row.image_url ?? ''),
    accentColor: String(row.accent_color ?? '#F68F9C'),
    stockQuantity: Number(row.stock_quantity ?? 0),
    isFeatured: Boolean(row.is_featured),
    isActive: Boolean(row.is_active),
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

function mapSettingsFromDb(row: Record<string, unknown>): BusinessSettings {
  return {
    businessName: String(row.business_name ?? INITIAL_SETTINGS.businessName),
    tagline: String(row.tagline ?? INITIAL_SETTINGS.tagline),
    email: String(row.email ?? INITIAL_SETTINGS.email),
    phone: String(row.phone ?? INITIAL_SETTINGS.phone),
    address: String(row.address ?? INITIAL_SETTINGS.address),
    hours: String(row.hours ?? INITIAL_SETTINGS.hours),
    currency: String(row.currency ?? 'PKR'),
    discountPercentage: Number(row.discount_percentage ?? 10),
    discountThreshold: Number(row.discount_threshold ?? 5000),
    minimumOrderAmount: Number(row.minimum_order_amount ?? 250),
    deliveryCharge: Number(row.delivery_charge ?? 150),
    categoryDefaultPrices: (row.category_default_prices as Record<string, number | null>) || {},
  };
}

function mapOrderFromDb(row: Record<string, unknown>): Order {
  const rawItems = Array.isArray(row.order_items) ? (row.order_items as Record<string, unknown>[]) : [];
  return {
    id: String(row.id),
    orderNumber: String(row.order_number),
    customerId: String(row.customer_id),
    customerName: String(row.customer_name),
    customerEmail: String(row.customer_email),
    customerPhone: String(row.customer_phone),
    deliveryAddress: String(row.delivery_address),
    city: String(row.city ?? 'Karachi'),
    postalCode: String(row.postal_code ?? ''),
    deliveryNotes: String(row.delivery_notes ?? ''),
    paymentMethod: row.payment_method === 'card' ? 'card' : 'cod',
    status: row.status as OrderStatus,
    subtotal: Number(row.subtotal),
    discountPercentage: Number(row.discount_percentage ?? 0),
    discountAmount: Number(row.discount_amount ?? 0),
    deliveryCharge: Number(row.delivery_charge ?? 0),
    finalAmount: Number(row.final_amount),
    items: rawItems.map((item) => ({
      id: item.id ? String(item.id) : undefined,
      productId: String(item.product_id ?? ''),
      productName: String(item.product_name),
      categoryName: String(item.category_name),
      unitPrice: Number(item.unit_price),
      quantity: Number(item.quantity),
      lineTotal: Number(item.line_total),
    })),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at ?? row.created_at),
  };
}

export const dataService = {
  async fetchPublicCatalog(): Promise<{
    categories: Category[];
    products: Product[];
    settings: BusinessSettings;
  }> {
    if (isSupabaseConfigured && supabase) {
      const [catRes, prodRes, setRes] = await Promise.all([
        supabase.from('categories').select('*').order('sort_order', { ascending: true }),
        supabase.from('products').select('*').order('created_at', { ascending: true }),
        supabase.from('business_settings').select('*').eq('id', 1).maybeSingle(),
      ]);

      if (catRes.error) throw new Error(catRes.error.message);
      if (prodRes.error) throw new Error(prodRes.error.message);
      if (setRes.error) throw new Error(setRes.error.message);

      return {
        categories: (catRes.data || []).map(mapCategoryFromDb),
        products: (prodRes.data || []).map(mapProductFromDb),
        settings: setRes.data ? mapSettingsFromDb(setRes.data) : INITIAL_SETTINGS,
      };
    }

    const categories = readJson<Category[]>(STORAGE_KEYS.categories, INITIAL_CATEGORIES);
    const products = readJson<Product[]>(STORAGE_KEYS.products, INITIAL_PRODUCTS);
    const settings = readJson<BusinessSettings>(STORAGE_KEYS.settings, INITIAL_SETTINGS);

    if (!localStorage.getItem(STORAGE_KEYS.categories)) writeJson(STORAGE_KEYS.categories, categories);
    if (!localStorage.getItem(STORAGE_KEYS.products)) writeJson(STORAGE_KEYS.products, products);
    if (!localStorage.getItem(STORAGE_KEYS.settings)) writeJson(STORAGE_KEYS.settings, settings);

    return { categories, products, settings };
  },

  async fetchAdminOrdersAndCustomers(): Promise<{ orders: Order[]; customers: Customer[] }> {
    if (isSupabaseConfigured && supabase) {
      const [orderRes, custRes] = await Promise.all([
        supabase
          .from('orders')
          .select('*, order_items(*)')
          .order('created_at', { ascending: false }),
        supabase.from('customers').select('*').order('created_at', { ascending: false }),
      ]);

      if (orderRes.error) throw new Error(orderRes.error.message);
      if (custRes.error) throw new Error(custRes.error.message);

      return {
        orders: (orderRes.data || []).map((row) => mapOrderFromDb(row as Record<string, unknown>)),
        customers: (custRes.data || []).map((row) => ({
          id: String(row.id),
          authUserId: row.auth_user_id ? String(row.auth_user_id) : null,
          fullName: String(row.full_name),
          email: String(row.email),
          phone: String(row.phone ?? ''),
          address: String(row.address ?? ''),
          city: String(row.city ?? ''),
          postalCode: String(row.postal_code ?? ''),
          createdAt: String(row.created_at),
        })),
      };
    }

    return {
      orders: readJson<Order[]>(STORAGE_KEYS.orders, []),
      customers: readJson<Customer[]>(STORAGE_KEYS.customers, []),
    };
  },

  async createOrder(
    input: CreateOrderInput,
    products: Product[],
    categories: Category[],
    settings: BusinessSettings
  ): Promise<Order> {
    if (isSupabaseConfigured && supabase) {
      // Preferred trusted server-side RPC on Supabase PostgreSQL
      const { data, error } = await supabase.rpc('place_order', {
        p_customer_name: input.customerName.trim(),
        p_customer_email: input.customerEmail.trim().toLowerCase(),
        p_customer_phone: input.customerPhone.trim(),
        p_delivery_address: input.deliveryAddress.trim(),
        p_city: input.city.trim(),
        p_postal_code: input.postalCode.trim(),
        p_delivery_notes: input.deliveryNotes.trim(),
        p_payment_method: input.paymentMethod,
        p_items: input.items.map((item) => ({
          productId: item.productId,
          categorySlug: item.categorySlug,
          quantity: item.quantity,
        })),
      });

      if (error) {
        throw new Error(error.message);
      }

      const rpc = data as Record<string, unknown>;
      const nowIso = new Date().toISOString();
      const rawItems = (rpc.items as Record<string, unknown>[]) || [];

      return {
        id: String(rpc.id),
        orderNumber: String(rpc.order_number),
        customerId: '',
        customerName: input.customerName.trim(),
        customerEmail: input.customerEmail.trim().toLowerCase(),
        customerPhone: input.customerPhone.trim(),
        deliveryAddress: input.deliveryAddress.trim(),
        city: input.city.trim(),
        postalCode: input.postalCode.trim(),
        deliveryNotes: input.deliveryNotes.trim(),
        paymentMethod: input.paymentMethod,
        status: 'Pending',
        subtotal: Number(rpc.subtotal),
        discountPercentage: Number(rpc.discount_percentage ?? 0),
        discountAmount: Number(rpc.discount_amount ?? 0),
        deliveryCharge: Number(rpc.delivery_charge ?? 0),
        finalAmount: Number(rpc.final_amount),
        items: rawItems.map((it) => ({
          productId: String(it.product_id),
          productName: String(it.product_name),
          categoryName: String(it.category_name),
          unitPrice: Number(it.unit_price),
          quantity: Number(it.quantity),
          lineTotal: Number(it.line_total),
        })),
        createdAt: nowIso,
        updatedAt: nowIso,
      };
    }

    // Local preview persistence with identical authoritative recalculation
    const verifiedItems = input.items.map((item) => {
      const product = products.find((p) => p.id === item.productId && p.isActive);
      if (!product) {
        throw new Error(`Product "${item.productName}" is no longer available.`);
      }
      const unitPrice = resolveUnitPrice(product, item.categorySlug, settings, categories);
      const quantity = Math.max(1, Math.floor(item.quantity));
      return {
        productId: product.id,
        productName: product.name,
        categoryName: item.categoryName,
        unitPrice,
        quantity,
        lineTotal: Math.round(unitPrice * quantity * 100) / 100,
      };
    });

    const subtotal = verifiedItems.reduce((sum, it) => sum + it.lineTotal, 0);
    const pricing = calculatePricingBreakdown(subtotal, settings);

    if (!pricing.isEligibleForDelivery) {
      throw new Error(`Minimum delivery order is Rs. ${settings.minimumOrderAmount}.`);
    }

    const customers = readJson<Customer[]>(STORAGE_KEYS.customers, []);
    const emailLower = input.customerEmail.trim().toLowerCase();
    let customer = customers.find((c) => c.email.toLowerCase() === emailLower);
    const nowIso = new Date().toISOString();

    if (customer) {
      customer.fullName = input.customerName.trim();
      customer.phone = input.customerPhone.trim();
      customer.address = input.deliveryAddress.trim();
      customer.city = input.city.trim();
      customer.postalCode = input.postalCode.trim();
    } else {
      customer = {
        id: generateId('cust'),
        fullName: input.customerName.trim(),
        email: emailLower,
        phone: input.customerPhone.trim(),
        address: input.deliveryAddress.trim(),
        city: input.city.trim(),
        postalCode: input.postalCode.trim(),
        createdAt: nowIso,
      };
      customers.unshift(customer);
    }
    writeJson(STORAGE_KEYS.customers, customers);

    const randomCode = Math.random().toString(36).slice(2, 7).toUpperCase();
    const dateStamp = nowIso.slice(2, 10).replace(/-/g, '');
    const order: Order = {
      id: generateId('ord'),
      orderNumber: `CS-${dateStamp}-${randomCode}`,
      customerId: customer.id,
      customerName: customer.fullName,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      deliveryAddress: customer.address,
      city: customer.city,
      postalCode: customer.postalCode,
      deliveryNotes: input.deliveryNotes.trim(),
      paymentMethod: input.paymentMethod,
      status: 'Pending',
      subtotal: pricing.subtotal,
      discountPercentage: pricing.discountPercentage,
      discountAmount: pricing.discountAmount,
      deliveryCharge: pricing.deliveryCharge,
      finalAmount: pricing.finalAmount,
      items: verifiedItems,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const orders = readJson<Order[]>(STORAGE_KEYS.orders, []);
    orders.unshift(order);
    writeJson(STORAGE_KEYS.orders, orders);

    return order;
  },

  async saveProduct(product: Omit<Product, 'id'> & { id?: string }): Promise<Product> {
    const slug = slugify(product.slug || product.name);
    if (isSupabaseConfigured && supabase) {
      const payload = {
        name: product.name.trim(),
        slug,
        description: product.description.trim(),
        flavour_notes: product.flavourNotes.trim(),
        base_price: product.basePrice,
        category_id: product.categoryId || null,
        category_prices: product.categoryPrices || {},
        image_url: product.imageUrl.trim(),
        accent_color: product.accentColor,
        stock_quantity: product.stockQuantity,
        is_featured: product.isFeatured,
        is_active: product.isActive,
      };

      const query = product.id
        ? supabase.from('products').update(payload).eq('id', product.id).select().single()
        : supabase.from('products').insert(payload).select().single();

      const { data, error } = await query;
      if (error) throw new Error(error.message);
      return mapProductFromDb(data);
    }

    const products = readJson<Product[]>(STORAGE_KEYS.products, INITIAL_PRODUCTS);
    const nowIso = new Date().toISOString();
    if (product.id) {
      const idx = products.findIndex((p) => p.id === product.id);
      const updated: Product = { ...product, id: product.id, slug, updatedAt: nowIso };
      if (idx >= 0) products[idx] = updated;
      else products.push(updated);
      writeJson(STORAGE_KEYS.products, products);
      return updated;
    }

    const created: Product = {
      ...product,
      id: generateId('prod'),
      slug,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    products.push(created);
    writeJson(STORAGE_KEYS.products, products);
    return created;
  },

  async deleteProduct(productId: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('products').delete().eq('id', productId);
      if (error) throw new Error(error.message);
      return;
    }
    const products = readJson<Product[]>(STORAGE_KEYS.products, INITIAL_PRODUCTS);
    writeJson(
      STORAGE_KEYS.products,
      products.filter((p) => p.id !== productId)
    );
  },

  async saveCategory(category: Omit<Category, 'id'> & { id?: string }): Promise<Category> {
    const slug = slugify(category.slug || category.name);
    if (isSupabaseConfigured && supabase) {
      const payload = {
        name: category.name.trim(),
        slug,
        description: category.description.trim(),
        price_override: category.priceOverride && category.priceOverride > 0 ? category.priceOverride : null,
        sort_order: category.sortOrder,
        is_active: category.isActive,
      };
      const query = category.id
        ? supabase.from('categories').update(payload).eq('id', category.id).select().single()
        : supabase.from('categories').insert(payload).select().single();

      const { data, error } = await query;
      if (error) throw new Error(error.message);
      return mapCategoryFromDb(data);
    }

    const categories = readJson<Category[]>(STORAGE_KEYS.categories, INITIAL_CATEGORIES);
    if (category.id) {
      const idx = categories.findIndex((c) => c.id === category.id);
      const updated: Category = { ...category, id: category.id, slug };
      if (idx >= 0) categories[idx] = updated;
      else categories.push(updated);
      writeJson(STORAGE_KEYS.categories, categories);
      return updated;
    }

    const created: Category = { ...category, id: generateId('cat'), slug };
    categories.push(created);
    writeJson(STORAGE_KEYS.categories, categories);
    return created;
  },

  async deleteCategory(categoryId: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('categories').delete().eq('id', categoryId);
      if (error) throw new Error(error.message);
      return;
    }
    const categories = readJson<Category[]>(STORAGE_KEYS.categories, INITIAL_CATEGORIES);
    writeJson(
      STORAGE_KEYS.categories,
      categories.filter((c) => c.id !== categoryId)
    );
  },

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', orderId)
        .select('*, order_items(*)')
        .single();
      if (error) throw new Error(error.message);
      return mapOrderFromDb(data as Record<string, unknown>);
    }

    const orders = readJson<Order[]>(STORAGE_KEYS.orders, []);
    const idx = orders.findIndex((o) => o.id === orderId);
    if (idx === -1) throw new Error('Order not found.');
    orders[idx] = { ...orders[idx], status, updatedAt: new Date().toISOString() };
    writeJson(STORAGE_KEYS.orders, orders);
    return orders[idx];
  },

  async updateBusinessSettings(settings: BusinessSettings): Promise<BusinessSettings> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('business_settings')
        .update({
          business_name: settings.businessName.trim(),
          tagline: settings.tagline.trim(),
          email: settings.email.trim(),
          phone: settings.phone.trim(),
          address: settings.address.trim(),
          hours: settings.hours.trim(),
          currency: settings.currency,
          discount_percentage: settings.discountPercentage,
          discount_threshold: settings.discountThreshold,
          minimum_order_amount: settings.minimumOrderAmount,
          delivery_charge: settings.deliveryCharge,
          category_default_prices: settings.categoryDefaultPrices || {},
        })
        .eq('id', 1)
        .select()
        .single();

      if (error) throw new Error(error.message);
      return mapSettingsFromDb(data);
    }

    writeJson(STORAGE_KEYS.settings, settings);
    return settings;
  },

  async uploadProductImage(file: File): Promise<string> {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      throw new Error('Please upload a JPG, PNG, or WebP image.');
    }
    if (file.size > 2 * 1024 * 1024) {
      throw new Error('Image must be 2 MB or smaller.');
    }

    if (isSupabaseConfigured && supabase) {
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const filePath = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await supabase.storage.from('product-images').upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });
      if (error) throw new Error(error.message);
      const { data } = supabase.storage.from('product-images').getPublicUrl(filePath);
      return data.publicUrl;
    }

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Could not read the selected image.'));
      reader.readAsDataURL(file);
    });
  },
};
