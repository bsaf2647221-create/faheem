import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { dataService } from '../services/dataService';
import { calculatePricingBreakdown, resolveUnitPrice } from '../services/pricing';
import { INITIAL_CATEGORIES, INITIAL_PRODUCTS, INITIAL_SETTINGS } from '../services/seedData';
import type {
  BusinessSettings,
  CartItem,
  Category,
  CreateOrderInput,
  Customer,
  Order,
  OrderStatus,
  PricingBreakdown,
  Product,
  ToastMessage,
} from '../types';
import { useAuth } from './AuthContext';

const CART_STORAGE_KEY = 'creamy_studio_cart_v1';

interface StoreContextValue {
  categories: Category[];
  products: Product[];
  settings: BusinessSettings;
  orders: Order[];
  customers: Customer[];
  cart: CartItem[];
  cartCount: number;
  pricing: PricingBreakdown;
  isCartDrawerOpen: boolean;
  isLoading: boolean;
  error: string | null;
  lastOrder: Order | null;
  toasts: ToastMessage[];
  setCartDrawerOpen: (open: boolean) => void;
  addToCart: (product: Product, categorySlug?: string, quantity?: number) => void;
  updateCartQuantity: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  placeOrder: (input: Omit<CreateOrderInput, 'items'>) => Promise<Order>;
  refreshCatalog: () => Promise<void>;
  refreshAdminData: () => Promise<void>;
  saveProduct: (product: Omit<Product, 'id'> & { id?: string }) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  saveCategory: (category: Omit<Category, 'id'> & { id?: string }) => Promise<void>;
  deleteCategory: (categoryId: string) => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  updateSettings: (settings: BusinessSettings) => Promise<void>;
  showToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const { adminUser } = useAuth();
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [settings, setSettings] = useState<BusinessSettings>(INITIAL_SETTINGS);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [isCartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshCatalog = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await dataService.fetchPublicCatalog();
      setCategories(data.categories);
      setProducts(data.products);
      setSettings(data.settings);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load menu right now.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshAdminData = useCallback(async () => {
    try {
      const data = await dataService.fetchAdminOrdersAndCustomers();
      setOrders(data.orders);
      setCustomers(data.customers);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not load orders.', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    if (adminUser) {
      void refreshAdminData();
    } else {
      setOrders([]);
      setCustomers([]);
    }
  }, [adminUser, refreshAdminData]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [cart]);

  // Keep cart item unit prices synchronized whenever admin updates prices or category overrides
  const syncedCart = useMemo(() => {
    return cart.map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return item;
      const latestUnitPrice = resolveUnitPrice(product, item.categorySlug, settings, categories);
      return latestUnitPrice === item.unitPrice ? item : { ...item, unitPrice: latestUnitPrice };
    });
  }, [cart, products, settings, categories]);

  const cartSubtotal = useMemo(
    () => syncedCart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [syncedCart]
  );

  const pricing = useMemo(
    () => calculatePricingBreakdown(cartSubtotal, settings),
    [cartSubtotal, settings]
  );

  const cartCount = useMemo(
    () => syncedCart.reduce((sum, item) => sum + item.quantity, 0),
    [syncedCart]
  );

  const addToCart = useCallback(
    (product: Product, categorySlug?: string, quantity = 1) => {
      const fallbackCat =
        categories.find((c) => c.id === product.categoryId) || categories.find((c) => c.isActive) || categories[0];
      const chosenCat = categorySlug
        ? categories.find((c) => c.slug === categorySlug) || fallbackCat
        : fallbackCat;

      const resolvedSlug = chosenCat?.slug || 'scoops';
      const resolvedName = chosenCat?.name || 'Scoops';
      const key = `${product.id}::${resolvedSlug}`;
      const unitPrice = resolveUnitPrice(product, resolvedSlug, settings, categories);

      setCart((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key ? { ...item, quantity: item.quantity + quantity, unitPrice } : item
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            productName: product.name,
            imageUrl: product.imageUrl,
            accentColor: product.accentColor,
            categorySlug: resolvedSlug,
            categoryName: resolvedName,
            unitPrice,
            quantity,
          },
        ];
      });

      showToast(`Added ${product.name} (${resolvedName}) to cart.`);
    },
    [categories, settings, showToast]
  );

  const updateCartQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setCart((prev) => prev.map((item) => (item.key === key ? { ...item, quantity: Math.min(99, quantity) } : item)));
  }, []);

  const removeFromCart = useCallback(
    (key: string) => {
      setCart((prev) => prev.filter((item) => item.key !== key));
      showToast('Item removed from cart.', 'info');
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const placeOrder = useCallback(
    async (input: Omit<CreateOrderInput, 'items'>): Promise<Order> => {
      if (syncedCart.length === 0) {
        throw new Error('Your cart is empty.');
      }
      if (!pricing.isEligibleForDelivery) {
        throw new Error(`Minimum delivery order is Rs. ${settings.minimumOrderAmount}.`);
      }

      const created = await dataService.createOrder(
        { ...input, items: syncedCart },
        products,
        categories,
        settings
      );

      setLastOrder(created);
      setCart([]);
      setCartDrawerOpen(false);
      if (adminUser) {
        await refreshAdminData();
      }
      showToast(`Order ${created.orderNumber} placed successfully.`);
      return created;
    },
    [syncedCart, pricing.isEligibleForDelivery, settings, products, categories, adminUser, refreshAdminData, showToast]
  );

  const saveProduct = useCallback(
    async (product: Omit<Product, 'id'> & { id?: string }) => {
      await dataService.saveProduct(product);
      await refreshCatalog();
      showToast(product.id ? 'Product updated.' : 'Product added.');
    },
    [refreshCatalog, showToast]
  );

  const deleteProduct = useCallback(
    async (productId: string) => {
      await dataService.deleteProduct(productId);
      await refreshCatalog();
      showToast('Product deleted.', 'info');
    },
    [refreshCatalog, showToast]
  );

  const saveCategory = useCallback(
    async (category: Omit<Category, 'id'> & { id?: string }) => {
      await dataService.saveCategory(category);
      await refreshCatalog();
      showToast(category.id ? 'Category updated.' : 'Category added.');
    },
    [refreshCatalog, showToast]
  );

  const deleteCategory = useCallback(
    async (categoryId: string) => {
      await dataService.deleteCategory(categoryId);
      await refreshCatalog();
      showToast('Category deleted.', 'info');
    },
    [refreshCatalog, showToast]
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      const updated = await dataService.updateOrderStatus(orderId, status);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      showToast(`Order marked as ${status}.`);
    },
    [showToast]
  );

  const updateSettings = useCallback(
    async (next: BusinessSettings) => {
      const saved = await dataService.updateBusinessSettings(next);
      setSettings(saved);
      showToast('Business settings saved.');
    },
    [showToast]
  );

  return (
    <StoreContext.Provider
      value={{
        categories,
        products,
        settings,
        orders,
        customers,
        cart: syncedCart,
        cartCount,
        pricing,
        isCartDrawerOpen,
        isLoading,
        error,
        lastOrder,
        toasts,
        setCartDrawerOpen,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        placeOrder,
        refreshCatalog,
        refreshAdminData,
        saveProduct,
        deleteProduct,
        saveCategory,
        deleteCategory,
        updateOrderStatus,
        updateSettings,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
