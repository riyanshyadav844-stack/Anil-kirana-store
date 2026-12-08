import React, { useState } from 'react';
import { VisualPresetId } from '../types';

const GENERATED_PRESET_PATHS: Partial<Record<VisualPresetId, string>> = {
  'atta-rice': './src/assets/images/product_atta_rice_1796697858081.jpg',
  'mustard-oil': './src/assets/images/product_mustard_oil_1796697858418.jpg',
  'spices-masala': './src/assets/images/product_spices_masala_1796697858085.jpg',
  'tea-sugar': './src/assets/images/product_tea_sugar_1796697858330.jpg',
  'pulses-dal': './src/assets/images/product_pulses_dal_1796697858639.jpg',
};

interface ProductVisualProps {
  preset: VisualPresetId;
  customImage?: string;
  alt: string;
  className?: string;
  dimmed?: boolean;
}

const PresetIllustration: React.FC<{ preset: VisualPresetId }> = ({ preset }) => {
  switch (preset) {
    case 'ghee-dairy':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F4F2EC" />
          <ellipse cx="120" cy="144" rx="52" ry="10" fill="#E4DFD3" />
          <rect x="82" y="58" width="76" height="84" rx="14" fill="#FFFFFF" stroke="#D6D0C4" strokeWidth="2.5" />
          <rect x="88" y="42" width="64" height="18" rx="6" fill="#B45309" />
          <rect x="90" y="76" width="60" height="44" rx="6" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.5" />
          <circle cx="120" cy="98" r="11" fill="#D97706" />
          <path d="M120 82 C125 89, 128 94, 128 99 A8 8 0 0 1 112 99 C112 94, 115 89, 120 82Z" fill="#FEF3C7" />
        </svg>
      );
    case 'biscuits-snacks':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F4F2EC" />
          <ellipse cx="120" cy="144" rx="58" ry="10" fill="#E4DFD3" />
          <rect x="70" y="54" width="100" height="72" rx="10" fill="#D97706" />
          <rect x="82" y="64" width="76" height="52" rx="6" fill="#FEF3C7" />
          <circle cx="110" cy="94" r="18" fill="#B45309" />
          <circle cx="136" cy="96" r="16" fill="#92400E" />
          <circle cx="105" cy="89" r="2" fill="#FEF3C7" />
          <circle cx="115" cy="96" r="2" fill="#FEF3C7" />
          <circle cx="108" cy="101" r="2" fill="#FEF3C7" />
        </svg>
      );
    case 'soap-cleaning':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F0F4F1" />
          <ellipse cx="120" cy="144" rx="58" ry="10" fill="#DCE5DF" />
          <rect x="74" y="64" width="92" height="58" rx="18" fill="#15803D" />
          <rect x="86" y="74" width="68" height="38" rx="12" fill="#DCFCE7" stroke="#86EFAC" strokeWidth="2" />
          <circle cx="164" cy="54" r="10" fill="#FFFFFF" stroke="#BBF7D0" strokeWidth="2" />
          <circle cx="178" cy="40" r="6" fill="#FFFFFF" stroke="#BBF7D0" strokeWidth="2" />
          <circle cx="72" cy="52" r="7" fill="#FFFFFF" stroke="#BBF7D0" strokeWidth="2" />
        </svg>
      );
    case 'salt-staple':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F2F4F6" />
          <ellipse cx="120" cy="144" rx="54" ry="10" fill="#DFE4EA" />
          <rect x="82" y="48" width="76" height="92" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
          <rect x="82" y="48" width="76" height="24" rx="10" fill="#1D4ED8" />
          <circle cx="120" cy="104" r="18" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="2" />
          <path d="M112 108 L120 94 L128 108 Z" fill="#1D4ED8" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F4F2EC" />
          <ellipse cx="120" cy="144" rx="54" ry="10" fill="#E4DFD3" />
          <rect x="84" y="54" width="72" height="84" rx="12" fill="#FFFFFF" stroke="#D6D3D1" strokeWidth="2.5" />
          <path d="M100 54 V46 C100 36 140 36 140 46 V54" fill="none" stroke="#15803D" strokeWidth="4" strokeLinecap="round" />
          <rect x="98" y="80" width="44" height="32" rx="6" fill="#ECFDF5" />
        </svg>
      );
  }
};

export const ProductVisual: React.FC<ProductVisualProps> = ({
  preset,
  customImage,
  alt,
  className = '',
  dimmed = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const src = customImage || GENERATED_PRESET_PATHS[preset];

  return (
    <div
      className={`relative overflow-hidden bg-[#F4F2EC] ${
        dimmed ? 'opacity-65 grayscale-[30%]' : ''
      } ${className}`}
    >
      {src && !imgFailed ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <PresetIllustration preset={preset} />
      )}
    </div>
  );
};
