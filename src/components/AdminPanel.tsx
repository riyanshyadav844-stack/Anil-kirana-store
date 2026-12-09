import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Edit3,
  KeyRound,
  Lock,
  Minus,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { VISUAL_PRESET_LABELS } from '../data/initialProducts';
import { CATEGORIES, CategoryId, Product, VisualPresetId } from '../types';
import { compressImageFile } from '../utils/imageCompression';
import { ProductVisual } from './ProductVisual';

interface AdminPanelProps {
  products: Product[];
  onAddProduct: (product: Omit<Product, 'id' | 'updatedAt'>) => void;
  onUpdateProduct: (id: string, updates: Partial<Omit<Product, 'id'>>) => void;
  onDeleteProduct: (id: string) => void;
  onResetDefaults: () => void;
  onBackToStore: () => void;
  onChangePin: (newPin: string) => void;
  onLockAdmin: () => void;
}

const QUICK_UNITS = ['250 g', '500 g', '1 kg', '5 kg', '250 ml', '500 ml', '1 L', '1 Packet'];

const EMPTY_FORM: Omit<Product, 'id' | 'updatedAt'> = {
  name: '',
  subtitle: '',
  searchTerms: '',
  category: 'grains',
  unit: '1 kg',
  price: 0,
  inStock: true,
  visualPreset: 'atta-rice',
  customImage: '',
};

export const AdminPanel: React.FC<AdminPanelProps> = ({
  products,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onResetDefaults,
  onBackToStore,
  onChangePin,
  onLockAdmin,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryId>('all');
  const [draftPrices, setDraftPrices] = useState<Record<string, string>>({});
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [newPinInput, setNewPinInput] = useState('');
  const [pinSavedMsg, setPinSavedMsg] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formState, setFormState] = useState<Omit<Product, 'id' | 'updatedAt'>>(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const stats = useMemo(() => {
    const inStockCount = products.filter((p) => p.inStock).length;
    return {
      total: products.length,
      inStock: inStockCount,
      outOfStock: products.length - inStockCount,
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (!q) return true;
      return `${p.name} ${p.subtitle || ''} ${p.searchTerms} ${p.unit}`
        .toLowerCase()
        .includes(q);
    });
  }, [products, search, categoryFilter]);

  const categoryLabelMap = useMemo(() => {
    const map: Record<string, string> = {};
    CATEGORIES.forEach((c) => {
      map[c.id] = c.label;
    });
    return map;
  }, []);

  const openAddForm = () => {
    setEditingId(null);
    setFormState(EMPTY_FORM);
    setFormError('');
    setIsFormOpen(true);
  };

  const openEditForm = (product: Product) => {
    setEditingId(product.id);
    setFormState({
      name: product.name,
      subtitle: product.subtitle || '',
      searchTerms: product.searchTerms,
      category: product.category,
      unit: product.unit,
      price: product.price,
      inStock: product.inStock,
      visualPreset: product.visualPreset,
      customImage: product.customImage || '',
    });
    setFormError('');
    setIsFormOpen(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setFormError('');
    try {
      const compressed = await compressImageFile(file);
      setFormState((prev) => ({ ...prev, customImage: compressed }));
    } catch {
      setFormError('फ़ोटो अपलोड नहीं हो सकी, कृपया दूसरी फ़ोटो चुनें।');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = formState.name.trim();
    const trimmedUnit = formState.unit.trim();
    const numericPrice = Number(formState.price);

    if (!trimmedName) {
      setFormError('कृपया सामान का नाम लिखें।');
      return;
    }
    if (!trimmedUnit) {
      setFormError('कृपया वजन या साइज़ लिखें (जैसे 1 kg, 500 ml)।');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setFormError('कृपया सही रेट (₹) डालें।');
      return;
    }

    const payload: Omit<Product, 'id' | 'updatedAt'> = {
      name: trimmedName,
      subtitle: formState.subtitle?.trim() || '',
      searchTerms: formState.searchTerms.trim() || `${trimmedName} ${trimmedUnit}`,
      category: formState.category,
      unit: trimmedUnit,
      price: Math.round(numericPrice),
      inStock: formState.inStock,
      visualPreset: formState.visualPreset,
      customImage: formState.customImage || undefined,
    };

    if (editingId) {
      onUpdateProduct(editingId, payload);
    } else {
      onAddProduct(payload);
    }
    setIsFormOpen(false);
    setEditingId(null);
  };

  const handleInlinePriceSave = (product: Product) => {
    const raw = draftPrices[product.id];
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed <= 0) return;

    onUpdateProduct(product.id, { price: Math.round(parsed) });
    setDraftPrices((prev) => {
      const next = { ...prev };
      delete next[product.id];
      return next;
    });
    setSavedIds((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setSavedIds((prev) => {
        const next = { ...prev };
        delete next[product.id];
        return next;
      });
    }, 1800);
  };

  return (
    <main className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-5">
      {/* Seller Header Card */}
      <div className="bg-white rounded-sm border border-zinc-200 p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#2874F0] hover:underline mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            ग्राहक स्टोर पर वापस जाएं
          </button>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900">
            दुकानदार पैनल — आसान रेट व स्टॉक अपडेट
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-zinc-600">
            नया सामान जोड़ें, रेट (₹) तुरंत बदलें या स्टॉक उपलब्ध / खत्म करें।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onLockAdmin}
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-sm border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-700 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
          >
            <Lock className="w-4 h-4" />
            लॉक करें
          </button>
          <button
            type="button"
            onClick={openAddForm}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-sm bg-[#2874F0] hover:bg-[#1E5EC9] text-white text-sm font-bold transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            नया सामान जोड़ें
          </button>
        </div>
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="p-4 rounded-sm bg-white border border-zinc-200">
          <p className="text-xs text-zinc-500">कुल सामान</p>
          <p className="mt-1 text-2xl font-bold text-zinc-900 tabular-nums">{stats.total}</p>
        </div>
        <div className="p-4 rounded-sm bg-white border border-zinc-200">
          <p className="text-xs text-emerald-700 font-semibold">उपलब्ध (In Stock)</p>
          <p className="mt-1 text-2xl font-bold text-emerald-800 tabular-nums">{stats.inStock}</p>
        </div>
        <div className="p-4 rounded-sm bg-white border border-zinc-200">
          <p className="text-xs text-amber-700 font-semibold">खत्म (Out of Stock)</p>
          <p className="mt-1 text-2xl font-bold text-amber-800 tabular-nums">{stats.outOfStock}</p>
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="bg-white rounded-sm border border-zinc-200 p-3 sm:p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#2874F0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="सामान खोजें (नाम या वजन लिखें)..."
            className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-sm bg-[#F0F5FF] border border-transparent focus:border-[#2874F0] focus:bg-white text-sm text-zinc-900 placeholder:text-zinc-500 focus:outline-none"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as CategoryId)}
          aria-label="कैटेगरी चुनें"
          className="min-h-[44px] px-3.5 py-2 rounded-sm bg-white border border-zinc-300 text-sm text-zinc-800 focus:border-[#2874F0] focus:outline-none"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.label}
            </option>
          ))}
        </select>
      </div>

      {/* Product Management List */}
      <div className="rounded-sm bg-white border border-zinc-200 divide-y divide-zinc-100 overflow-hidden">
        {filteredProducts.length === 0 ? (
          <div className="p-10 text-center text-sm text-zinc-600">
            कोई सामान नहीं मिला। नया सामान जोड़ने के लिए ऊपर "नया सामान जोड़ें" बटन दबाएं।
          </div>
        ) : (
          filteredProducts.map((product) => {
            const draftVal = draftPrices[product.id];
            const isDirty =
              draftVal !== undefined &&
              draftVal !== '' &&
              Number(draftVal) !== product.price &&
              Number(draftVal) > 0;
            const justSaved = !!savedIds[product.id];
            const isConfirmingDelete = confirmDeleteId === product.id;

            return (
              <div
                key={product.id}
                className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#F0F5FF]/40 transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <ProductVisual
                    preset={product.visualPreset}
                    customImage={product.customImage}
                    alt={product.name}
                    dimmed={!product.inStock}
                    className="w-16 h-14 rounded-xs border border-zinc-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                      <span>{categoryLabelMap[product.category]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-zinc-700 tabular-nums">{product.unit}</span>
                    </div>
                    <p className="mt-0.5 text-sm sm:text-base font-semibold text-zinc-900 truncate">
                      {product.name}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                  {/* Inline Rate Box with - / + steppers */}
                  <div className="flex items-center gap-1.5">
                    <label
                      htmlFor={`rate-${product.id}`}
                      className="text-xs font-medium text-zinc-500"
                    >
                      रेट ₹
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const next = Math.max(1, product.price - 1);
                        onUpdateProduct(product.id, { price: next });
                      }}
                      aria-label={`${product.name} का रेट ₹1 घटाएं`}
                      className="min-h-[38px] min-w-[34px] flex items-center justify-center rounded-sm border border-zinc-300 bg-zinc-50 hover:bg-zinc-100 text-zinc-700"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <input
                      id={`rate-${product.id}`}
                      type="number"
                      min={1}
                      inputMode="numeric"
                      value={draftVal !== undefined ? draftVal : String(product.price)}
                      onChange={(e) =>
                        setDraftPrices((prev) => ({
                          ...prev,
                          [product.id]: e.target.value,
                        }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && isDirty) {
                          handleInlinePriceSave(product);
                        }
                      }}
                      className="w-18 min-h-[38px] px-2 py-1 rounded-sm border border-zinc-300 text-center text-sm font-bold text-zinc-900 tabular-nums focus:border-[#2874F0] focus:outline-none bg-white"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateProduct(product.id, { price: product.price + 1 })
                      }
                      aria-label={`${product.name} का रेट ₹1 बढ़ाएं`}
                      className="min-h-[38px] min-w-[34px] flex items-center justify-center rounded-sm border border-zinc-300 bg-zinc-50 hover:bg-zinc-100 text-zinc-700"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    {isDirty && (
                      <button
                        type="button"
                        onClick={() => handleInlinePriceSave(product)}
                        className="min-h-[38px] px-3 py-1.5 rounded-sm bg-[#2874F0] hover:bg-[#1E5EC9] text-white text-xs font-bold whitespace-nowrap"
                      >
                        सेव
                      </button>
                    )}
                    {justSaved && !isDirty && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                        <Check className="w-3.5 h-3.5" />
                        सेव
                      </span>
                    )}
                  </div>

                  {/* Stock Toggle */}
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProduct(product.id, { inStock: !product.inStock })
                    }
                    className={`min-h-[38px] px-3 py-1.5 rounded-sm border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                      product.inStock
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100'
                        : 'bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100'
                    }`}
                  >
                    {product.inStock ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        उपलब्ध (In Stock)
                      </>
                    ) : (
                      <>
                        <Clock className="w-3.5 h-3.5" />
                        खत्म (Out of Stock)
                      </>
                    )}
                  </button>

                  {/* Full Edit */}
                  <button
                    type="button"
                    onClick={() => openEditForm(product)}
                    aria-label={`${product.name} बदलें`}
                    className="min-h-[38px] px-3 py-1.5 rounded-sm border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-700 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    बदलें
                  </button>

                  {/* Delete */}
                  {isConfirmingDelete ? (
                    <div className="inline-flex items-center gap-1.5 bg-red-50 border border-red-200 rounded-sm px-2 py-1">
                      <span className="text-xs font-medium text-red-800">हटाएं?</span>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteProduct(product.id);
                          setConfirmDeleteId(null);
                        }}
                        className="min-h-[32px] px-2 rounded-xs bg-red-700 text-white text-xs font-semibold hover:bg-red-800"
                      >
                        हाँ
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[32px] px-2 rounded-xs bg-white border border-zinc-300 text-zinc-700 text-xs font-medium"
                      >
                        नहीं
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(product.id)}
                      aria-label={`${product.name} हटाएं`}
                      className="min-h-[38px] px-3 py-1.5 inline-flex items-center justify-center gap-1 rounded-sm border border-red-200 bg-red-50/50 text-red-700 hover:bg-red-100 text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      हटाएं
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom PIN Change & Reset Utility */}
      <div className="bg-white rounded-sm border border-zinc-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const cleaned = newPinInput.trim();
            if (cleaned.length >= 4) {
              onChangePin(cleaned);
              setNewPinInput('');
              setPinSavedMsg('नया पिन सेव हो गया!');
              setTimeout(() => setPinSavedMsg(''), 2500);
            }
          }}
          className="flex flex-wrap items-center gap-2"
        >
          <KeyRound className="w-4 h-4 text-[#2874F0] shrink-0" />
          <label htmlFor="new-pin-field" className="text-xs font-semibold text-zinc-700">
            दुकानदार पिन बदलें:
          </label>
          <input
            id="new-pin-field"
            type="password"
            inputMode="numeric"
            minLength={4}
            maxLength={8}
            value={newPinInput}
            onChange={(e) => setNewPinInput(e.target.value)}
            placeholder="नया 4+ अंक पिन"
            className="w-32 min-h-[38px] px-2.5 py-1 rounded-sm border border-zinc-300 text-xs focus:border-[#2874F0] focus:outline-none"
          />
          <button
            type="submit"
            disabled={newPinInput.trim().length < 4}
            className="min-h-[38px] px-3 py-1 rounded-sm bg-[#2874F0] disabled:bg-zinc-300 text-white text-xs font-semibold"
          >
            पिन सेव करें
          </button>
          {pinSavedMsg && (
            <span className="text-xs font-semibold text-emerald-700">{pinSavedMsg}</span>
          )}
        </form>

        <div className="text-xs text-zinc-500">
          {confirmReset ? (
            <div className="inline-flex items-center gap-2">
              <span className="text-zinc-700 font-medium">क्या शुरुआती लिस्ट वापस लाएं?</span>
              <button
                type="button"
                onClick={() => {
                  onResetDefaults();
                  setConfirmReset(false);
                }}
                className="px-2.5 py-1.5 rounded-sm bg-zinc-900 text-white font-semibold"
              >
                हाँ, रीसेट करें
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2.5 py-1.5 rounded-sm border border-zinc-300 bg-white text-zinc-700"
              >
                रद्द करें
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 text-zinc-600 hover:text-zinc-900 font-medium"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              डिफ़ॉल्ट सामान सूची वापस लाएं
            </button>
          )}
        </div>
      </div>

      {/* Add / Edit Modal */}
      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-zinc-950/55 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-form-title"
        >
          <div className="w-full sm:max-w-lg bg-white rounded-t-xl sm:rounded-sm border border-zinc-200 shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 bg-[#2874F0] text-white flex items-center justify-between">
              <h2 id="product-form-title" className="text-base font-bold">
                {editingId ? 'सामान की जानकारी बदलें' : 'नया सामान जोड़ें'}
              </h2>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                aria-label="बंद करें"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-sm text-white/90 hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-5 overflow-y-auto space-y-4">
              {formError && (
                <p className="p-3 rounded-sm bg-red-50 border border-red-200 text-xs font-medium text-red-800">
                  {formError}
                </p>
              )}

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  सामान का नाम *
                </label>
                <input
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
                  placeholder="जैसे: आशीर्वाद आटा (Aashirvaad Atta)"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-sm border border-zinc-300 text-sm focus:border-[#2874F0] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    कैटेगरी *
                  </label>
                  <select
                    value={formState.category}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        category: e.target.value as Exclude<CategoryId, 'all'>,
                      }))
                    }
                    className="w-full min-h-[44px] px-3 py-2 rounded-sm border border-zinc-300 text-sm bg-white focus:border-[#2874F0] focus:outline-none"
                  >
                    {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                    रेट (₹ रुपये में) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    inputMode="numeric"
                    value={formState.price || ''}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, price: Number(e.target.value) }))
                    }
                    placeholder="जैसे: 215"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-sm border border-zinc-300 text-sm font-semibold tabular-nums focus:border-[#2874F0] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  वजन / साइज़ *
                </label>
                <input
                  type="text"
                  required
                  value={formState.unit}
                  onChange={(e) => setFormState((s) => ({ ...s, unit: e.target.value }))}
                  placeholder="जैसे: 1 kg, 500 ml, 1 Packet"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-sm border border-zinc-300 text-sm focus:border-[#2874F0] focus:outline-none"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {QUICK_UNITS.map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setFormState((s) => ({ ...s, unit: u }))}
                      className={`px-2.5 py-1 rounded-xs text-xs font-medium border transition-colors ${
                        formState.unit === u
                          ? 'bg-[#2874F0] text-white border-[#2874F0]'
                          : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100'
                      }`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                  छोटी जानकारी (वैकल्पिक)
                </label>
                <input
                  type="text"
                  value={formState.subtitle}
                  onChange={(e) => setFormState((s) => ({ ...s, subtitle: e.target.value }))}
                  placeholder="जैसे: शुद्ध और ताज़ा पैक"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-sm border border-zinc-300 text-sm focus:border-[#2874F0] focus:outline-none"
                />
              </div>

              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-zinc-700">
                  सामान की फ़ोटो चुनें या अपलोड करें
                </label>
                <div className="flex items-center gap-3">
                  <ProductVisual
                    preset={formState.visualPreset}
                    customImage={formState.customImage}
                    alt="पूर्वावलोकन"
                    className="w-20 h-16 rounded-xs border border-zinc-200 shrink-0"
                  />
                  <div className="flex-1 space-y-2">
                    <select
                      value={formState.visualPreset}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          visualPreset: e.target.value as VisualPresetId,
                        }))
                      }
                      className="w-full min-h-[40px] px-3 py-1.5 rounded-sm border border-zinc-300 text-xs bg-white focus:border-[#2874F0] focus:outline-none"
                    >
                      {(Object.keys(VISUAL_PRESET_LABELS) as VisualPresetId[]).map((key) => (
                        <option key={key} value={key}>
                          {VISUAL_PRESET_LABELS[key]}
                        </option>
                      ))}
                    </select>

                    <div className="flex items-center gap-2">
                      <label className="min-h-[36px] px-3 py-1.5 rounded-sm border border-zinc-300 bg-zinc-50 hover:bg-zinc-100 text-xs font-medium text-zinc-800 inline-flex items-center gap-1.5 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        {uploadingPhoto ? 'अपलोड हो रहा है...' : 'फ़ोन से फ़ोटो चुनें'}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handlePhotoUpload}
                          className="hidden"
                        />
                      </label>
                      {formState.customImage && (
                        <button
                          type="button"
                          onClick={() =>
                            setFormState((s) => ({ ...s, customImage: '' }))
                          }
                          className="text-xs text-red-700 hover:underline"
                        >
                          फ़ोटो हटाएं
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <label className="flex items-center gap-2.5 p-3 rounded-sm border border-zinc-200 bg-zinc-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formState.inStock}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, inStock: e.target.checked }))
                  }
                  className="w-4 h-4 accent-[#2874F0]"
                />
                <span className="text-sm font-medium text-zinc-900">
                  सामान अभी दुकान में उपलब्ध (In Stock) है
                </span>
              </label>

              <div className="pt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="flex-1 min-h-[46px] rounded-sm border border-zinc-300 bg-white hover:bg-zinc-50 text-sm font-semibold text-zinc-700"
                >
                  रद्द करें
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[46px] rounded-sm bg-[#2874F0] hover:bg-[#1E5EC9] text-white text-sm font-bold"
                >
                  {editingId ? 'बदलाव सेव करें' : 'सामान जोड़ें'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};
