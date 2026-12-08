import React from 'react';
import { Download, MapPin, MessageCircle, Phone, Store } from 'lucide-react';
import { STORE_INFO, ViewMode } from '../types';
import { buildWhatsAppGeneralUrl } from '../utils/whatsapp';

interface StoreFooterProps {
  onOpenAdmin: () => void;
  onOpenInstall: () => void;
  isInstalled: boolean;
  viewMode: ViewMode;
}

export const StoreFooter: React.FC<StoreFooterProps> = ({
  onOpenAdmin,
  onOpenInstall,
  isInstalled,
  viewMode,
}) => {
  return (
    <footer
      id="store-location"
      className="border-t border-zinc-200 bg-white mt-10 pb-20 sm:pb-10"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-6 space-y-3">
            <div className="flex items-center gap-2 text-zinc-900">
              <Store className="w-5 h-5 text-emerald-700 shrink-0" />
              <h2 className="text-lg font-bold">{STORE_INFO.name}</h2>
            </div>
            <p className="text-sm text-zinc-600">
              {STORE_INFO.type} — ताज़ा आटा, चावल, दाल, तेल, मसाले और रोज़मर्रा का पूरा सामान सही दाम पर।
            </p>
            <p className="flex items-start gap-2 text-sm text-zinc-700">
              <MapPin className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>
                {STORE_INFO.addressHindi} ({STORE_INFO.address})
              </span>
            </p>
            <p className="text-xs text-zinc-500">{STORE_INFO.hours}</p>
          </div>

          <div className="md:col-span-6 flex flex-col sm:flex-row md:justify-end items-start sm:items-center gap-3">
            <a
              href={buildWhatsAppGeneralUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp: {STORE_INFO.whatsappDisplay}
            </a>

            <a
              href={`tel:${STORE_INFO.whatsappDisplay}`}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-900 text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Phone className="w-4 h-4 text-emerald-700" />
              कॉल करें
            </a>

            <button
              type="button"
              onClick={onOpenInstall}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-200 bg-[#FAFAF8] hover:bg-zinc-100 text-zinc-800 text-sm font-medium transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4 text-emerald-700" />
              ऐप / APK डाउनलोड
            </button>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-zinc-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} {STORE_INFO.name} · बलुआ</p>
          {viewMode === 'store' && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-zinc-600 hover:text-emerald-800 font-medium underline underline-offset-4"
            >
              दुकानदार लॉगिन / आसान रेट अपडेट (Admin Panel)
            </button>
          )}
        </div>
      </div>
    </footer>
  );
};
