import React from 'react';
import { ShoppingBag } from 'lucide-react';
import { STORE_INFO, ViewMode } from '../types';

interface HeaderProps {
  viewMode: ViewMode;
  onChangeView: (mode: ViewMode) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenInstall: () => void;
  isInstalled: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  viewMode,
  onChangeView,
  cartCount,
  onOpenCart,
  onOpenInstall,
  isInstalled,
}) => {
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
    <header className="sticky top-0 z-30 bg-[#FAFAF8]/95 backdrop-blur-md border-b border-zinc-200/80 pt-[env(safe-area-inset-top)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            onChangeView('store');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="text-base sm:text-lg font-bold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 text-left hover:text-emerald-800 transition-colors"
        >
          {STORE_INFO.name}
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-600">
          <button
            type="button"
            onClick={() => handleNavAnchor('catalog')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-zinc-900 ${
              viewMode === 'store' ? 'text-zinc-900 underline underline-offset-4 decoration-emerald-700' : ''
            }`}
          >
            सामान सूची
          </button>
          <button
            type="button"
            onClick={() => handleNavAnchor('store-location')}
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-zinc-900"
          >
            दुकान पता
          </button>
          <button
            type="button"
            onClick={onOpenInstall}
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-zinc-900"
          >
            ऐप / APK
          </button>
          <button
            type="button"
            onClick={() => onChangeView(viewMode === 'admin' ? 'store' : 'admin')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-zinc-900 ${
              viewMode === 'admin' ? 'text-emerald-800 font-semibold underline underline-offset-4 decoration-emerald-700' : ''
            }`}
          >
            रेट अपडेट
          </button>
        </nav>

        {/* Zone 3: Single Primary Action (+ compact mobile Admin link before CTA) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onChangeView(viewMode === 'admin' ? 'store' : 'admin')}
            className="md:hidden min-h-[40px] px-2.5 text-xs font-semibold text-zinc-700 hover:text-emerald-800 whitespace-nowrap shrink-0"
          >
            {viewMode === 'admin' ? 'स्टोर देखें' : 'रेट अपडेट'}
          </button>
          <button
            type="button"
            onClick={onOpenCart}
            className="min-h-[40px] sm:min-h-[42px] inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span>ऑर्डर लिस्ट</span>
            {cartCount > 0 && (
              <span className="tabular-nums font-bold">({cartCount})</span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
