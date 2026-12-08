import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { CartItem, Product, STORE_INFO } from '../types';
import {
  buildWhatsAppGeneralUrl,
  buildWhatsAppOrderUrl,
  formatOrderMessage,
} from '../utils/whatsapp';
import { ProductVisual } from './ProductVisual';

interface OrderDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  products: Product[];
  onUpdateQuantity: (productId: string, delta: number) => void;
  onClearCart: () => void;
}

export const OrderDrawer: React.FC<OrderDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  products,
  onUpdateQuantity,
  onClearCart,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);

  const detailedItems = useMemo(() => {
    return cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        return product ? { product, quantity: item.quantity } : null;
      })
      .filter((entry): entry is { product: Product; quantity: number } => entry !== null);
  }, [cart, products]);

  const totalAmount = useMemo(() => {
    return detailedItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  }, [detailedItems]);

  const whatsAppUrl = useMemo(() => {
    return buildWhatsAppOrderUrl(cart, products, customerName, customerAddress, note);
  }, [cart, products, customerName, customerAddress, note]);

  const handleCopyText = async () => {
    const text = formatOrderMessage(detailedItems, customerName, customerAddress, note);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback silently ignored if unavailable
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-zinc-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-drawer-title"
    >
      <div className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-l border-zinc-200">
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-emerald-700 shrink-0" />
            <div>
              <h2 id="order-drawer-title" className="text-base font-bold text-zinc-900">
                आपकी ऑर्डर / पूछताछ लिस्ट
              </h2>
              <p className="text-xs text-zinc-500">
                WhatsApp: {STORE_INFO.whatsappDisplay} · ऑनलाइन पेमेंट की ज़रूरत नहीं
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="लिस्ट बंद करें"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {detailedItems.length === 0 ? (
            <div className="py-12 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-zinc-100 text-zinc-500 flex items-center justify-center mx-auto">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div>
                <p className="text-base font-semibold text-zinc-900">
                  आपकी लिस्ट अभी खाली है
                </p>
                <p className="mt-1 text-sm text-zinc-600">
                  सामान चुनें या कोई भी सवाल पूछने के लिए नीचे WhatsApp बटन दबाएं।
                </p>
              </div>
              <a
                href={buildWhatsAppGeneralUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold"
              >
                <MessageCircle className="w-4 h-4" />
                दुकान पर सीधे सवाल पूछें
              </a>
            </div>
          ) : (
            <>
              <div className="divide-y divide-zinc-100 border border-zinc-200 rounded-xl overflow-hidden">
                {detailedItems.map(({ product, quantity }) => (
                  <div key={product.id} className="p-3.5 flex items-center gap-3 bg-white">
                    <ProductVisual
                      preset={product.visualPreset}
                      customImage={product.customImage}
                      alt={product.name}
                      className="w-14 h-12 rounded-lg shrink-0 border border-zinc-100"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-zinc-900 truncate">
                        {product.name}
                      </p>
                      <p className="text-xs text-zinc-500 tabular-nums">
                        {product.unit} · ₹{product.price} × {quantity} ={' '}
                        <strong className="text-zinc-900">₹{product.price * quantity}</strong>
                      </p>
                    </div>
                    <div className="inline-flex items-center rounded-lg border border-zinc-200 bg-zinc-50 shrink-0">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(product.id, -1)}
                        aria-label="कम करें"
                        className="min-h-[38px] min-w-[34px] flex items-center justify-center text-zinc-700 hover:bg-zinc-200/70"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2 text-xs font-bold text-zinc-900 tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(product.id, 1)}
                        aria-label="बढ़ाएं"
                        className="min-h-[38px] min-w-[34px] flex items-center justify-center text-zinc-700 hover:bg-zinc-200/70"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Optional Customer Info */}
              <div className="space-y-3 pt-1">
                <p className="text-xs font-semibold text-zinc-700">
                  अपनी जानकारी लिखें (वैकल्पिक — ज़रूरी नहीं)
                </p>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="आपका नाम (जैसे: रमेश कुमार)"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-zinc-300 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-700 focus:outline-none"
                />
                <input
                  type="text"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  placeholder="पता या मोहल्ला (जैसे: बलुआ गेट के पास)"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-zinc-300 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-700 focus:outline-none"
                />
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="कोई सवाल या अतिरिक्त सामान लिखें..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-700 focus:outline-none resize-none"
                />
              </div>
            </>
          )}
        </div>

        {/* Drawer Footer */}
        {detailedItems.length > 0 && (
          <div className="px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] border-t border-zinc-200 bg-[#FAFAF8] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-zinc-600">अनुमानित कुल राशि</span>
              <span className="text-xl font-bold text-zinc-900 tabular-nums">
                ₹{totalAmount}
              </span>
            </div>

            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold px-4 py-3 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp पर लिस्ट भेजें
            </a>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyText}
                className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-50 text-xs font-medium text-zinc-700 px-3"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                    लिस्ट कॉपी हो गई
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    लिस्ट कॉपी करें
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onClearCart}
                className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-300 bg-white hover:bg-red-50 hover:text-red-700 hover:border-red-200 text-xs font-medium text-zinc-600 px-3 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                साफ़ करें
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
