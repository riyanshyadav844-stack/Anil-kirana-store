import React from 'react';
import {
  Coffee,
  Droplets,
  LayoutGrid,
  Milk,
  Search,
  Sparkles,
  Wheat,
  X,
} from 'lucide-react';
import { CATEGORIES, CategoryId } from '../types';

interface CategoryStripProps {
  selectedCategory: CategoryId;
  onSelectCategory: (cat: CategoryId) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

const CATEGORY_ICONS: Record<CategoryId, React.ReactNode> = {
  all: <LayoutGrid className="w-5 h-5 text-[#2874F0]" />,
  grains: <Wheat className="w-5 h-5 text-amber-600" />,
  'oil-spices': <Droplets className="w-5 h-5 text-orange-600" />,
  'tea-snacks': <Coffee className="w-5 h-5 text-emerald-700" />,
  'dairy-drinks': <Milk className="w-5 h-5 text-sky-600" />,
  household: <Sparkles className="w-5 h-5 text-indigo-600" />,
};

export const CategoryStrip: React.FC<CategoryStripProps> = ({
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
}) => {
  return (
    <div className="bg-white border-b border-zinc-200 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 space-y-3">
        {/* Flipkart-style Search Bar */}
        <div className="relative max-w-2xl mx-auto">
          <Search className="w-4 h-4 text-[#2874F0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              onSearchChange(e.target.value);
              const catalogEl = document.getElementById('catalog');
              if (catalogEl && e.target.value.length === 1) {
                catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }}
            placeholder="सामान, ब्रांड या वजन खोजें (जैसे: आटा, atta, सरसों तेल, दाल, नमक...)"
            aria-label="सामान खोजें"
            className="w-full min-h-[44px] pl-10 pr-10 py-2 rounded-sm bg-[#F0F5FF] border border-transparent focus:border-[#2874F0] focus:bg-white text-sm text-zinc-900 placeholder:text-zinc-500 focus:outline-none transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="खोज साफ़ करें"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-sm text-zinc-500 hover:text-zinc-900"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Flipkart Visual Category Strip */}
        <div
          className="flex items-center justify-start sm:justify-center gap-2 sm:gap-5 overflow-x-auto pb-1"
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
                onClick={() => {
                  onSelectCategory(category.id);
                  document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`min-h-[44px] px-3 py-2 rounded-sm flex items-center gap-2 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  isActive
                    ? 'border-[#2874F0] text-[#2874F0] bg-[#F0F5FF]/70'
                    : 'border-transparent text-zinc-700 hover:text-[#2874F0] hover:bg-zinc-50'
                }`}
              >
                <span className="shrink-0">{CATEGORY_ICONS[category.id]}</span>
                <span>{category.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
