import React, { useRef } from 'react';
import { ShoppingCart } from 'lucide-react';
import { STORE_INFO, ViewMode } from '../types';

interface HeaderProps {
  viewMode: ViewMode;
  isAdminUnlocked: boolean;
  onChangeView: (mode: ViewMode) => void;
  onRequestAdminUnlock: () => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenInstall: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  viewMode,
  isAdminUnlocked,
  onChangeView,
  onRequestAdminUnlock,
  cartCount,
  onOpenCart,
  onOpenInstall,
}) => {
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);

  const handleBrandTap = () => {
    onChangeView('store');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    tapCountRef.current += 1;
    if (tapTimerRef.current) {
      window.clearTimeout(tapTimerRef.current);
    }
    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      onRequestAdminUnlock();
      return;
    }
    tapTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 1500);
  };

  const handleNavAnchor = (sectionId: string) => {
    if (viewMode !== 'store') {
      onChangeView('store');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-[#2874F0] text-white shadow-sm pt-[env(safe-area-inset-top)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line Brand Wordmark (5 taps also opens Shopkeeper PIN) */}
        <button
          type="button"
          onClick={handleBrandTap}
          className="text-lg sm:text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 text-left hover:opacity-95 transition-opacity"
        >
          {STORE_INFO.name}
        </button>

        {/* Zone 2: Clean customer navigation (+ owner tab ONLY when unlocked on shopkeeper device) */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-white/90">
          <button
            type="button"
            onClick={() => handleNavAnchor('catalog')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-white ${
              viewMode === 'store' ? 'text-white underline underline-offset-4 decoration-[#FFE500] decoration-2' : ''
            }`}
          >
            सामान सूची
          </button>
          <button
            type="button"
            onClick={() => handleNavAnchor('store-location')}
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-white"
          >
            दुकान पता
          </button>
          <button
            type="button"
            onClick={onOpenInstall}
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-white"
          >
            ऐप / APK
          </button>
          {isAdminUnlocked && (
            <button
              type="button"
              onClick={() => onChangeView(viewMode === 'admin' ? 'store' : 'admin')}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-white ${
                viewMode === 'admin'
                  ? 'text-[#FFE500] font-bold underline underline-offset-4 decoration-[#FFE500] decoration-2'
                  : 'text-[#FFE500]'
              }`}
            >
              सामान जोड़ें/हटाएं
            </button>
          )}
        </nav>

        {/* Zone 3: Primary Cart / Order List CTA */}
        <div className="flex items-center gap-2 shrink-0">
          {isAdminUnlocked && (
            <button
              type="button"
              onClick={() => onChangeView(viewMode === 'admin' ? 'store' : 'admin')}
              className="md:hidden min-h-[40px] px-2.5 text-xs font-bold text-[#FFE500] hover:underline whitespace-nowrap shrink-0"
            >
              {viewMode === 'admin' ? 'स्टोर देखें' : 'मेनू बदलें'}
            </button>
          )}
          <button
            type="button"
            onClick={onOpenCart}
            className="min-h-[40px] inline-flex items-center gap-2 px-3.5 sm:px-5 py-2 rounded-sm bg-white hover:bg-[#F0F5FF] text-[#2874F0] text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 shadow-xs"
          >
            <ShoppingCart className="w-4 h-4 shrink-0" />
            <span>ऑर्डर लिस्ट</span>
            {cartCount > 0 && (
              <span className="tabular-nums font-bold text-zinc-900 bg-[#FFE500] px-1.5 py-0.5 rounded-xs text-[11px] leading-none">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
