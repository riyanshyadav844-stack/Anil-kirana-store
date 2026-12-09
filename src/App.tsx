import { useEffect, useMemo, useState } from 'react';
import { ShoppingCart, WifiOff } from 'lucide-react';
import { AdminAuthModal } from './components/AdminAuthModal';
import { AdminPanel } from './components/AdminPanel';
import { CatalogSection } from './components/CatalogSection';
import { CategoryStrip } from './components/CategoryStrip';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { OrderDrawer } from './components/OrderDrawer';
import { PWAInstallModal } from './components/PWAInstallModal';
import { StoreFooter } from './components/StoreFooter';
import { INITIAL_PRODUCTS } from './data/initialProducts';
import { usePWAInstall } from './hooks/usePWAInstall';
import { CartItem, CategoryId, Product, ViewMode } from './types';

const PRODUCTS_STORAGE_KEY = 'aneel_kerana_products_v1';
const CART_STORAGE_KEY = 'aneel_kerana_cart_v1';
const ADMIN_PIN_STORAGE_KEY = 'anil_owner_pin_v1';
const ADMIN_UNLOCKED_STORAGE_KEY = 'anil_owner_unlocked_v1';
const DEFAULT_ADMIN_PIN = '4493';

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

function loadSavedPin(): string {
  try {
    return localStorage.getItem(ADMIN_PIN_STORAGE_KEY) || DEFAULT_ADMIN_PIN;
  } catch {
    return DEFAULT_ADMIN_PIN;
  }
}

function loadAdminUnlocked(): boolean {
  try {
    return localStorage.getItem(ADMIN_UNLOCKED_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export default function App() {
  const [products, setProducts] = useState<Product[]>(loadSavedProducts);
  const [cart, setCart] = useState<CartItem[]>(loadSavedCart);
  const [viewMode, setViewMode] = useState<ViewMode>('store');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [adminPin, setAdminPin] = useState<string>(loadSavedPin);
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(loadAdminUnlocked);
  const [isAdminAuthOpen, setIsAdminAuthOpen] = useState(false);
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
    const params = new URLSearchParams(window.location.search);
    if (params.get('admin') === '1' || window.location.hash === '#admin') {
      if (isAdminUnlocked) {
        setViewMode('admin');
      } else {
        setIsAdminAuthOpen(true);
      }
    }
  }, [isAdminUnlocked]);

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

  const handleOpenAdmin = () => {
    if (isAdminUnlocked) {
      setViewMode('admin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setIsAdminAuthOpen(true);
    }
  };

  const handleAdminUnlockSuccess = () => {
    setIsAdminUnlocked(true);
    try {
      localStorage.setItem(ADMIN_UNLOCKED_STORAGE_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
    setIsAdminAuthOpen(false);
    setViewMode('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLockAdmin = () => {
    setIsAdminUnlocked(false);
    try {
      localStorage.removeItem(ADMIN_UNLOCKED_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setViewMode('store');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChangePin = (newPin: string) => {
    setAdminPin(newPin);
    try {
      localStorage.setItem(ADMIN_PIN_STORAGE_KEY, newPin);
    } catch {
      // Ignore storage errors
    }
  };

  const handleOpenInstall = () => {
    setIsInstallModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F1F3F6] text-zinc-900">
      <Header
        viewMode={viewMode}
        isAdminUnlocked={isAdminUnlocked}
        onChangeView={(mode) => {
          if (mode === 'admin') {
            handleOpenAdmin();
          } else {
            setViewMode('store');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
        onRequestAdminUnlock={handleOpenAdmin}
        cartCount={totalItems}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenInstall={handleOpenInstall}
      />

      {!isOnline && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs font-medium text-amber-900 flex items-center justify-center gap-2">
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span>ऑफलाइन मोड — सेव किया गया सामान और रेट दिख रहे हैं</span>
        </div>
      )}

      {viewMode === 'store' ? (
        <main className="flex-1">
          <CategoryStrip
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />
          <HeroSection
            onBrowseCatalog={() =>
              document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
            }
            onOpenInstall={handleOpenInstall}
          />
          <CatalogSection
            products={products}
            selectedCategory={selectedCategory}
            searchQuery={searchQuery}
            onResetFilters={() => {
              setSelectedCategory('all');
              setSearchQuery('');
            }}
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
            onChangePin={handleChangePin}
            onLockAdmin={handleLockAdmin}
          />
        </div>
      )}

      <StoreFooter
        onOpenAdmin={handleOpenAdmin}
        onOpenInstall={handleOpenInstall}
        viewMode={viewMode}
      />

      {/* Slim Mobile Bottom Sticky Order Bar */}
      {viewMode === 'store' && totalItems > 0 && (
        <div className="sm:hidden fixed bottom-0 left-0 right-0 z-30 px-3 pt-2.5 pb-[max(0.65rem,env(safe-area-inset-bottom))] bg-white/95 backdrop-blur-md border-t border-zinc-200 shadow-lg">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="w-full min-h-[46px] px-4 rounded-sm bg-[#E04F0F] hover:bg-[#C8430A] text-white flex items-center justify-between text-sm font-bold"
          >
            <span className="inline-flex items-center gap-2 tabular-nums">
              <ShoppingCart className="w-4 h-4" />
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

      <AdminAuthModal
        isOpen={isAdminAuthOpen}
        onClose={() => setIsAdminAuthOpen(false)}
        expectedPin={adminPin}
        onSuccess={handleAdminUnlockSuccess}
      />
    </div>
  );
}
