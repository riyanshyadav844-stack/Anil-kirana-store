import { useEffect, useMemo, useState } from 'react';
import { ShoppingBag, WifiOff } from 'lucide-react';
import { AdminPanel } from './components/AdminPanel';
import { CatalogSection } from './components/CatalogSection';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { OrderDrawer } from './components/OrderDrawer';
import { PWAInstallModal } from './components/PWAInstallModal';
import { StoreFooter } from './components/StoreFooter';
import { INITIAL_PRODUCTS } from './data/initialProducts';
import { usePWAInstall } from './hooks/usePWAInstall';
import { CartItem, Product, ViewMode } from './types';

const PRODUCTS_STORAGE_KEY = 'aneel_kerana_products_v1';
const CART_STORAGE_KEY = 'aneel_kerana_cart_v1';

function loadSavedProducts(): Product[] {
  try {
    const raw = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (!raw) return INITIAL_PRODUCTS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return INITIAL_PRODUCTS;
  } catch {
    return INITIAL_PRODUCTS;
  }
}

function loadSavedCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [products, setProducts] = useState<Product[]>(loadSavedProducts);
  const [cart, setCart] = useState<CartItem[]>(loadSavedCart);
  const [viewMode, setViewMode] = useState<ViewMode>('store');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  useEffect(() => {
    try {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const cartQuantities = useMemo(() => {
    const map: Record<string, number> = {};
    cart.forEach((item) => {
      map[item.productId] = item.quantity;
    });
    return map;
  }, [cart]);

  const { totalItems, totalAmount } = useMemo(() => {
    let items = 0;
    let amount = 0;
    cart.forEach((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (product) {
        items += item.quantity;
        amount += product.price * item.quantity;
      }
    });
    return { totalItems: items, totalAmount: amount };
  }, [cart, products]);

  const handleAddToCart = (productId: string) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { productId, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleAddProduct = (newProduct: Omit<Product, 'id' | 'updatedAt'>) => {
    const created: Product = {
      ...newProduct,
      id: `prod-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      updatedAt: Date.now(),
    };
    setProducts((prev) => [created, ...prev]);
  };

  const handleUpdateProduct = (
    id: string,
    updates: Partial<Omit<Product, 'id'>>
  ) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, ...updates, updatedAt: Date.now() } : p
      )
    );
  };

  const handleDeleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setCart((prev) => prev.filter((c) => c.productId !== id));
  };

  const handleResetDefaults = () => {
    setProducts(INITIAL_PRODUCTS);
  };

  const handleOpenInstall = () => {
    setIsInstallModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-zinc-900">
      <Header
        viewMode={viewMode}
        onChangeView={(mode) => {
          setViewMode(mode);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        cartCount={totalItems}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenInstall={handleOpenInstall}
        isInstalled={isInstalled}
      />

      {!isOnline && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs font-medium text-amber-900 flex items-center justify-center gap-2">
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span>ऑफलाइन मोड — सेव किया गया सामान और रेट दिख रहे हैं</span>
        </div>
      )}

      {viewMode === 'store' ? (
        <main className="flex-1">
          <HeroSection
            onBrowseCatalog={() =>
              document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
            }
            onOpenInstall={handleOpenInstall}
            isInstalled={isInstalled}
          />
          <CatalogSection
            products={products}
            cartQuantities={cartQuantities}
            onAddToCart={handleAddToCart}
            onUpdateQuantity={handleUpdateQuantity}
          />
        </main>
      ) : (
        <div className="flex-1">
          <AdminPanel
            products={products}
            onAddProduct={handleAddProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
            onResetDefaults={handleResetDefaults}
            onBackToStore={() => {
              setViewMode('store');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </div>
      )}

      <StoreFooter
        onOpenAdmin={() => {
          setViewMode('admin');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenInstall={handleOpenInstall}
        isInstalled={isInstalled}
        viewMode={viewMode}
      />

      {/* Slim Mobile Bottom Sticky Order Bar (only shown when items added, well under 15% mobile height cap) */}
      {viewMode === 'store' && totalItems > 0 && (
        <div className="sm:hidden fixed bottom-0 left-0 right-0 z-30 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-white/95 backdrop-blur-md border-t border-zinc-200">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="w-full min-h-[46px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white flex items-center justify-between text-sm font-semibold shadow-sm"
          >
            <span className="inline-flex items-center gap-2 tabular-nums">
              <ShoppingBag className="w-4 h-4" />
              {totalItems} सामान · ₹{totalAmount}
            </span>
            <span>लिस्ट देखें →</span>
          </button>
        </div>
      )}

      <OrderDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        products={products}
        onUpdateQuantity={handleUpdateQuantity}
        onClearCart={handleClearCart}
      />

      <PWAInstallModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        isIOS={isIOS}
        onTriggerNativeInstall={install}
      />
    </div>
  );
}
