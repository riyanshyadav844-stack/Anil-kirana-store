import React, { useState } from 'react';
import { ArrowDown, Download, MapPin, MessageCircle } from 'lucide-react';
import { STORE_INFO } from '../types';
import { buildWhatsAppGeneralUrl } from '../utils/whatsapp';

interface HeroSectionProps {
  onBrowseCatalog: () => void;
  onOpenInstall: () => void;
  isInstalled: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onBrowseCatalog,
  onOpenInstall,
  isInstalled,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <section className="border-b border-zinc-200/80 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column: Clear Store Info & Actions */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs sm:text-sm font-medium text-emerald-800 tracking-tight">
              {STORE_INFO.type} · रोज़ाना ताज़ा स्टॉक व सही दाम
            </p>

            <h1 className="mt-2.5 text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-zinc-900 leading-[1.16]">
              ताज़ा राशन और सही रेट, सीधे आपके भरोसेमंद किराना स्टोर से
            </h1>

            <div className="mt-4 space-y-1.5 text-sm sm:text-base text-zinc-600">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-emerald-700 shrink-0 mt-1" />
                <span>
                  <strong className="font-semibold text-zinc-800">{STORE_INFO.addressHindi}</strong>{' '}
                  <span className="text-zinc-500">({STORE_INFO.address})</span>
                </span>
              </p>
              <p className="text-sm text-zinc-600 pl-6 tabular-nums">
                WhatsApp व संपर्क: <strong className="font-semibold text-zinc-900">{STORE_INFO.whatsappDisplay}</strong> · {STORE_INFO.hours}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onBrowseCatalog}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                सामान व रेट देखें
                <ArrowDown className="w-4 h-4" />
              </button>

              <a
                href={buildWhatsAppGeneralUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-900 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4 text-emerald-700" />
                WhatsApp पर पूछें
              </a>

              <button
                type="button"
                onClick={onOpenInstall}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-200 bg-[#FAFAF8] hover:bg-zinc-100 text-zinc-800 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4 text-emerald-700" />
                ऐप / APK डाउनलोड करें
              </button>
            </div>
          </div>

          {/* Right Column: Storefront Photography */}
          <div className="lg:col-span-6">
            <div className="h-56 sm:h-72 lg:h-full lg:min-h-[320px] w-full rounded-2xl overflow-hidden border border-zinc-200 bg-[#F4F2EC]">
              {!heroImgFailed ? (
                <img
                  src="./src/assets/images/hero_kirana_store_1796697857569.jpg"
                  alt="Aneel kerana stor — किराना सामान और ताज़ा राशन"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-emerald-50 to-stone-100">
                  <p className="text-lg font-bold text-zinc-900">{STORE_INFO.name}</p>
                  <p className="mt-1 text-sm text-zinc-600">{STORE_INFO.addressHindi}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-Width Store Highlights Strip */}
        <div className="mt-8 pt-6 border-t border-zinc-200/80 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div>
            <p className="text-sm font-semibold text-zinc-900">साफ़ रेट (₹)</p>
            <p className="mt-0.5 text-xs sm:text-sm text-zinc-600">हर सामान का वजन और दाम पहले से देखें</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-900">तुरंत स्टॉक स्थिति</p>
            <p className="mt-0.5 text-xs sm:text-sm text-zinc-600">उपलब्ध या खत्म — घर बैठे चेक करें</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-900">सीधे WhatsApp लिस्ट</p>
            <p className="mt-0.5 text-xs sm:text-sm text-zinc-600">ऑनलाइन पेमेंट नहीं, बस लिस्ट भेजें</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-900">आसान मोबाइल ऐप</p>
            <p className="mt-0.5 text-xs sm:text-sm text-zinc-600">तेज़ और सरल — हर ग्राहक के लिए</p>
          </div>
        </div>
      </div>
    </section>
  );
};
