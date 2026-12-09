export type CategoryId =
  | 'all'
  | 'grains'
  | 'oil-spices'
  | 'tea-snacks'
  | 'dairy-drinks'
  | 'household';

export type VisualPresetId =
  | 'atta-rice'
  | 'mustard-oil'
  | 'spices-masala'
  | 'tea-sugar'
  | 'pulses-dal'
  | 'ghee-dairy'
  | 'biscuits-snacks'
  | 'soap-cleaning'
  | 'salt-staple';

export interface Product {
  id: string;
  name: string;
  subtitle?: string;
  searchTerms: string;
  category: Exclude<CategoryId, 'all'>;
  unit: string;
  price: number;
  inStock: boolean;
  visualPreset: VisualPresetId;
  customImage?: string;
  updatedAt: number;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type ViewMode = 'store' | 'admin';

export interface CategoryOption {
  id: CategoryId;
  label: string;
}

export const STORE_INFO = {
  name: 'अनिल किराना स्टोर',
  type: 'किराना व जनरल स्टोर',
  address: 'Balua me Paramans Gate se 200 meter aage',
  addressHindi: 'बलुआ में परमहंस गेट से 200 मीटर आगे',
  whatsappDisplay: '9082194493',
  whatsappNumber: '919082194493',
  hours: 'सुबह 7:00 बजे – रात 8:00 बजे तक (रोज़ाना खुला)',
};

export const CATEGORIES: CategoryOption[] = [
  { id: 'all', label: 'सभी सामान' },
  { id: 'grains', label: 'आटा, चावल व दाल' },
  { id: 'oil-spices', label: 'तेल व मसाले' },
  { id: 'tea-snacks', label: 'चाय, चीनी व नाश्ता' },
  { id: 'dairy-drinks', label: 'घी, दूध व नमक' },
  { id: 'household', label: 'साबुन व साफ-सफाई' },
];
