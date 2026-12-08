import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MessageCircle,
  Minus,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { CATEGORIES, CategoryId, Product } from '../types';
import { buildWhatsAppProductInquiryUrl } from '../utils/whatsapp';
import { ProductVisual } from './ProductVisual';

interface CatalogSectionProps {
  products: Product[];
  cartQuantities: Record<string, number>;
  onAddToCart: (productId: string) => void;
  onUpdateQuantity: (productId: string, delta: number) => void;
}

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  products,
  cartQuantities,
  onAddToCart,
  onUpdateQuantity,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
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

  return (
    <section id="catalog" className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Section Header + Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">
            सामान की सूची और रेट
          </h2>
          <p className="mt-1 text-sm text-zinc-600">
            सामान चुनें और सीधे WhatsApp पर लिस्ट भेजें · कुल{' '}
            <span className="tabular-nums font-medium text-zinc-900">{filteredProducts.length}</span>{' '}
            सामान दिख रहे हैं
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="सामान खोजें (जैसे: आटा, atta, तेल, दाल...)"
            aria-label="सामान खोजें"
            className="w-full min-h-[46px] pl-10 pr-10 py-2.5 rounded-xl bg-white border border-zinc-300 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-700 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="खोज साफ़ करें"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-700"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Tabs + Stock Toggle */}
      <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-200/80">
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 -mx-1 px-1"
          role="tablist"
          aria-label="सामान की कैटेगरी"
        >
          {CATEGORIES.map((category) => {
            const isActive = selectedCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(category.id)}
                className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-zinc-900 text-white'
                    : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200/80 hover:text-zinc-900'
                }`}
              >
                {category.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setOnlyInStock((prev) => !prev)}
          aria-pressed={onlyInStock}
          className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border whitespace-nowrap shrink-0 self-start sm:self-auto transition-colors ${
            onlyInStock
              ? 'bg-emerald-50 border-emerald-700 text-emerald-900'
              : 'bg-white border-zinc-300 text-zinc-700 hover:bg-zinc-50'
          }`}
        >
          {onlyInStock ? '✓ केवल उपलब्ध सामान' : 'केवल उपलब्ध (In Stock) दिखाएं'}
        </button>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="mt-10 py-14 px-6 rounded-2xl bg-white border border-zinc-200 text-center">
          <p className="text-base font-semibold text-zinc-900">
            इस खोज या कैटेगरी में कोई सामान नहीं मिला
          </p>
          <p className="mt-1.5 text-sm text-zinc-600">
            आप दूसरा नाम लिखकर खोजें या सीधे WhatsApp पर दुकान से पूछ लें।
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setOnlyInStock(false);
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-50 text-sm font-medium text-zinc-800"
            >
              सभी सामान दिखाएं
            </button>
            <a
              href={`https://wa.me/919082194493?text=${encodeURIComponent(
                `नमस्ते Aneel kerana stor, क्या आपके पास "${searchQuery || 'यह सामान'}" उपलब्ध है?`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp पर पूछें
            </a>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {filteredProducts.map((product) => {
            const qty = cartQuantities[product.id] || 0;
            const categoryName = categoryLabelMap[product.category] || 'किराना';

            return (
              <article
                key={product.id}
                className="group flex flex-col rounded-2xl bg-white border border-zinc-200/90 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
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
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    {/* Unboxed Metadata Line (Zero-Pill Discipline) */}
                    <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                      <span className="truncate">{categoryName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-zinc-700 tabular-nums shrink-0">
                        {product.unit}
                      </span>
                    </div>

                    <h3 className="mt-1.5 text-base font-semibold text-zinc-900 leading-snug">
                      {product.name}
                    </h3>

                    {product.subtitle && (
                      <p className="mt-1 text-xs sm:text-sm text-zinc-500 line-clamp-1">
                        {product.subtitle}
                      </p>
                    )}

                    {/* Explicit Stock Status (Text + Icon, never color alone, no pill) */}
                    <div className="mt-2.5 flex items-center gap-1.5 text-xs font-medium">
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

                  {/* Price & Action Footer */}
                  <div className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-lg sm:text-xl font-bold text-zinc-900 tabular-nums">
                        ₹{product.price}
                      </span>
                      <span className="ml-1.5 text-xs text-zinc-500">/ {product.unit}</span>
                    </div>

                    {product.inStock ? (
                      qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => onAddToCart(product.id)}
                          className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                        >
                          <Plus className="w-4 h-4" />
                          लिस्ट में जोड़ें
                        </button>
                      ) : (
                        <div className="inline-flex items-center rounded-xl border border-emerald-700 bg-emerald-50 overflow-hidden shrink-0">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(product.id, -1)}
                            aria-label={`${product.name} की मात्रा घटाएं`}
                            className="min-h-[42px] min-w-[40px] flex items-center justify-center text-emerald-800 hover:bg-emerald-100 transition-colors"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="px-2.5 text-sm font-bold text-emerald-950 tabular-nums">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(product.id, 1)}
                            aria-label={`${product.name} की मात्रा बढ़ाएं`}
                            className="min-h-[42px] min-w-[40px] flex items-center justify-center text-emerald-800 hover:bg-emerald-100 transition-colors"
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
                        className="min-h-[42px] px-3.5 py-2 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-emerald-700" />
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
    </section>
  );
};
