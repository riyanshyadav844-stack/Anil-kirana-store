import React from 'react';
import { Download, Lock, MapPin, MessageCircle, Phone, Store } from 'lucide-react';
import { STORE_INFO, ViewMode } from '../types';
import { buildWhatsAppGeneralUrl } from '../utils/whatsapp';

interface StoreFooterProps {
  onOpenAdmin: () => void;
  onOpenInstall: () => void;
  viewMode: ViewMode;
}

export const StoreFooter: React.FC<StoreFooterProps> = ({
  onOpenAdmin,
  onOpenInstall,
  viewMode,
}) => {
  return (
    <footer
      id="store-location"
      className="bg-[#172337] text-zinc-200 mt-8 pb-20 sm:pb-0"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-6 space-y-3">
            <div className="flex items-center gap-2 text-white">
              <Store className="w-5 h-5 text-[#FFE500] shrink-0" />
              <h2 className="text-lg font-bold">{STORE_INFO.name}</h2>
            </div>
            <p className="text-sm text-zinc-300">
              {STORE_INFO.type} — ताज़ा आटा, चावल, दाल, तेल, मसाले और रोज़मर्रा का पूरा सामान सही बाज़ार रेट पर।
            </p>
            <p className="flex items-start gap-2 text-sm text-zinc-200">
              <MapPin className="w-4 h-4 text-[#FFE500] shrink-0 mt-0.5" />
              <span>
                {STORE_INFO.addressHindi} ({STORE_INFO.address})
              </span>
            </p>
            <p className="text-xs text-zinc-400">{STORE_INFO.hours}</p>
          </div>

          <div className="md:col-span-6 flex flex-col sm:flex-row md:justify-end items-start sm:items-center gap-3">
            <a
              href={buildWhatsAppGeneralUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#E04F0F] hover:bg-[#C8430A] text-white text-sm font-bold transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp: {STORE_INFO.whatsappDisplay}
            </a>

            <a
              href={`tel:${STORE_INFO.whatsappDisplay}`}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-sm border border-zinc-600 bg-white/5 hover:bg-white/10 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Phone className="w-4 h-4 text-[#FFE500]" />
              कॉल करें
            </a>

            <button
              type="button"
              onClick={onOpenInstall}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-sm border border-zinc-600 bg-white/5 hover:bg-white/10 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4 text-[#FFE500]" />
              ऐप / APK डाउनलोड
            </button>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-zinc-700/70 flex items-center justify-between gap-3 text-xs text-zinc-400">
          <p>© {new Date().getFullYear()} {STORE_INFO.name} · बलुआ</p>
          {viewMode === 'store' && (
            <button
              type="button"
              onClick={onOpenAdmin}
              aria-label="दुकानदार लॉगिन"
              className="min-h-[36px] px-2 inline-flex items-center justify-center gap-1.5 text-zinc-400 hover:text-white transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>दुकानदार</span>
            </button>
          )}
        </div>
      </div>
    </footer>
  );
};
