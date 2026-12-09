import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MessageCircle,
  Minus,
  Plus,
  ShoppingCart,
} from 'lucide-react';
import { CATEGORIES, CategoryId, Product, STORE_INFO } from '../types';
import { buildWhatsAppProductInquiryUrl } from '../utils/whatsapp';
import { ProductVisual } from './ProductVisual';

interface CatalogSectionProps {
  products: Product[];
  selectedCategory: CategoryId;
  searchQuery: string;
  onResetFilters: () => void;
  cartQuantities: Record<string, number>;
  onAddToCart: (productId: string) => void;
  onUpdateQuantity: (productId: string, delta: number) => void;
}

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  products,
  selectedCategory,
  searchQuery,
  onResetFilters,
  cartQuantities,
  onAddToCart,
  onUpdateQuantity,
}) => {
  const [onlyInStock, setOnlyInStock] = useState(false);

  const categoryLabelMap = useMemo(() => {
    const map: Record<string, string> = {};
    CATEGORIES.forEach((c) => {
      map[c.id] = c.label;
    });
    return map;
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      if (selectedCategory !== 'all' && product.category !== selectedCategory) {
        return false;
      }
      if (onlyInStock && !product.inStock) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        product.name,
        product.subtitle || '',
        product.searchTerms,
        product.unit,
        categoryLabelMap[product.category] || '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [products, selectedCategory, onlyInStock, searchQuery, categoryLabelMap]);

  const activeCategoryTitle =
    selectedCategory === 'all'
      ? 'सभी किराना सामान और ताज़ा रेट'
      : categoryLabelMap[selectedCategory] || 'सामान सूची';

  return (
    <section id="catalog" className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6">
      <div className="bg-white rounded-sm border border-zinc-200 shadow-2xs overflow-hidden">
        {/* Flipkart Section Title Bar */}
        <div className="px-4 sm:px-6 py-4 border-b border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-zinc-900">
              {activeCategoryTitle}
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-zinc-500">
              कुल{' '}
              <span className="tabular-nums font-semibold text-zinc-800">
                {filteredProducts.length}
              </span>{' '}
              सामान उपलब्ध सूची में
            </p>
          </div>

          <button
            type="button"
            onClick={() => setOnlyInStock((prev) => !prev)}
            aria-pressed={onlyInStock}
            className={`min-h-[40px] px-3.5 py-2 rounded-sm text-xs sm:text-sm font-semibold border whitespace-nowrap shrink-0 self-start sm:self-auto transition-colors ${
              onlyInStock
                ? 'bg-[#F0F5FF] border-[#2874F0] text-[#2874F0]'
                : 'bg-white border-zinc-300 text-zinc-700 hover:bg-zinc-50'
            }`}
          >
            {onlyInStock ? '✓ केवल उपलब्ध (In Stock)' : 'केवल उपलब्ध सामान दिखाएं'}
          </button>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <p className="text-base font-bold text-zinc-900">
              इस खोज या कैटेगरी में कोई सामान नहीं मिला
            </p>
            <p className="mt-1.5 text-sm text-zinc-600">
              दूसरा नाम लिखकर खोजें या सीधे WhatsApp पर दुकान से पूछ लें।
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onResetFilters();
                  setOnlyInStock(false);
                }}
                className="min-h-[44px] px-4 py-2 rounded-sm border border-zinc-300 bg-white hover:bg-zinc-50 text-sm font-semibold text-zinc-800"
              >
                सभी सामान दिखाएं
              </button>
              <a
                href={`https://wa.me/919082194493?text=${encodeURIComponent(
                  `नमस्ते ${STORE_INFO.name}, क्या आपके पास "${searchQuery || 'यह सामान'}" उपलब्ध है?`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-[#E04F0F] hover:bg-[#C8430A] text-white text-sm font-semibold"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp पर पूछें
              </a>
            </div>
          </div>
        ) : (
          <div className="p-3 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 bg-[#F1F3F6]/40">
            {filteredProducts.map((product) => {
              const qty = cartQuantities[product.id] || 0;
              const categoryName = categoryLabelMap[product.category] || 'किराना';

              return (
                <article
                  key={product.id}
                  className="group flex flex-col rounded-sm bg-white border border-zinc-200 overflow-hidden transition-all duration-200 hover:shadow-md hover:-translate-y-0.5"
                >
                  {/* 4:3 Imagery */}
                  <ProductVisual
                    preset={product.visualPreset}
                    customImage={product.customImage}
                    alt={`${product.name} (${product.unit})`}
                    dimmed={!product.inStock}
                    className="aspect-[4/3] w-full border-b border-zinc-100"
                  />

                  {/* Content */}
                  <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                        <span className="truncate">{categoryName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-zinc-700 tabular-nums shrink-0">
                          {product.unit}
                        </span>
                      </div>

                      <h3 className="mt-1 text-sm sm:text-[15px] font-semibold text-zinc-900 group-hover:text-[#2874F0] transition-colors leading-snug">
                        {product.name}
                      </h3>

                      {product.subtitle && (
                        <p className="mt-0.5 text-xs text-zinc-500 line-clamp-1">
                          {product.subtitle}
                        </p>
                      )}

                      {/* Explicit Stock Status */}
                      <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold">
                        {product.inStock ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            उपलब्ध (In Stock)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-amber-700">
                            <Clock className="w-3.5 h-3.5 shrink-0" />
                            खत्म (Out of Stock)
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Price & Flipkart-style Action Button */}
                    <div className="pt-3 border-t border-zinc-100 space-y-2.5">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-lg sm:text-xl font-bold text-zinc-900 tabular-nums">
                          ₹{product.price}
                        </span>
                        <span className="text-xs text-zinc-500">/ {product.unit}</span>
                      </div>

                      {product.inStock ? (
                        qty === 0 ? (
                          <button
                            type="button"
                            onClick={() => onAddToCart(product.id)}
                            className="w-full min-h-[42px] px-3 py-2 rounded-sm bg-[#FF9F00] hover:bg-[#F39700] text-zinc-950 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                          >
                            <ShoppingCart className="w-4 h-4 shrink-0" />
                            लिस्ट में जोड़ें
                          </button>
                        ) : (
                          <div className="w-full inline-flex items-center justify-between rounded-sm border border-[#2874F0] bg-[#F0F5FF] overflow-hidden">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(product.id, -1)}
                              aria-label={`${product.name} की मात्रा घटाएं`}
                              className="min-h-[42px] min-w-[44px] flex items-center justify-center text-[#2874F0] hover:bg-blue-100/70 transition-colors"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="px-3 text-sm font-bold text-zinc-900 tabular-nums">
                              {qty} जोड़ा गया
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(product.id, 1)}
                              aria-label={`${product.name} की मात्रा बढ़ाएं`}
                              className="min-h-[42px] min-w-[44px] flex items-center justify-center text-[#2874F0] hover:bg-blue-100/70 transition-colors"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        )
                      ) : (
                        <a
                          href={buildWhatsAppProductInquiryUrl(product)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full min-h-[42px] px-3 py-2 rounded-sm border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-[#2874F0]" />
                          पूछें कब आएगा
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
