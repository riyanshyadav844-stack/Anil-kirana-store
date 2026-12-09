import React, { useState } from 'react';
import { ArrowDown, Download, MapPin, MessageCircle } from 'lucide-react';
import { STORE_INFO } from '../types';
import { buildWhatsAppGeneralUrl } from '../utils/whatsapp';

interface HeroSectionProps {
  onBrowseCatalog: () => void;
  onOpenInstall: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onBrowseCatalog,
  onOpenInstall,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 pt-4">
      {/* Flipkart-style Wide Promotional Hero Card */}
      <div className="bg-white rounded-sm border border-zinc-200 shadow-2xs overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Column: Signature Flipkart Royal Blue Panel */}
          <div className="lg:col-span-6 bg-gradient-to-br from-[#2874F0] to-[#1A58C7] text-white p-6 sm:p-8 flex flex-col justify-center">
            <p className="text-xs sm:text-sm font-semibold text-[#FFE500] tracking-tight">
              {STORE_INFO.type} · रोज़ाना ताज़ा स्टॉक व सही दाम
            </p>

            <h1 className="mt-2 text-2xl sm:text-3xl lg:text-[36px] font-bold tracking-tight leading-[1.18]">
              ताज़ा राशन और सही बाज़ार रेट — सीधे {STORE_INFO.name} से
            </h1>

            <div className="mt-4 space-y-1.5 text-sm text-white/90">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#FFE500] shrink-0 mt-0.5" />
                <span>
                  <strong className="font-semibold text-white">{STORE_INFO.addressHindi}</strong>{' '}
                  <span className="text-white/80">({STORE_INFO.address})</span>
                </span>
              </p>
              <p className="text-xs sm:text-sm text-white/90 pl-6 tabular-nums">
                WhatsApp: <strong className="font-bold text-[#FFE500]">{STORE_INFO.whatsappDisplay}</strong> · {STORE_INFO.hours}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onBrowseCatalog}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-sm bg-[#FFE500] hover:bg-[#F5DC00] text-zinc-950 text-sm font-bold transition-colors whitespace-nowrap shrink-0 shadow-xs"
              >
                सामान व रेट देखें
                <ArrowDown className="w-4 h-4" />
              </button>

              <a
                href={buildWhatsAppGeneralUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm bg-white hover:bg-[#F0F5FF] text-[#2874F0] text-sm font-bold transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp पर पूछें
              </a>

              <button
                type="button"
                onClick={onOpenInstall}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm border border-white/40 bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4 text-[#FFE500]" />
                ऐप / APK डाउनलोड
              </button>
            </div>
          </div>

          {/* Right Column: Storefront Photo */}
          <div className="lg:col-span-6 bg-[#F1F3F6]">
            <div className="h-52 sm:h-68 lg:h-full lg:min-h-[300px] w-full overflow-hidden">
              {!heroImgFailed ? (
                <img
                  src="./src/assets/images/hero_kirana_store_1796697857569.jpg"
                  alt={`${STORE_INFO.name} — किराना सामान और ताज़ा राशन`}
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-zinc-100">
                  <p className="text-lg font-bold text-zinc-900">{STORE_INFO.name}</p>
                  <p className="mt-1 text-sm text-zinc-600">{STORE_INFO.addressHindi}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Store Highlights Strip */}
        <div className="px-4 sm:px-6 py-4 bg-white border-t border-zinc-200 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <p className="text-xs sm:text-sm font-bold text-zinc-900">सही और ताज़ा रेट (₹)</p>
            <p className="mt-0.5 text-xs text-zinc-600">हर सामान का वजन और दाम स्पष्ट</p>
          </div>
          <div>
            <p className="text-xs sm:text-sm font-bold text-zinc-900">लाइव स्टॉक स्थिति</p>
            <p className="mt-0.5 text-xs text-zinc-600">उपलब्ध या खत्म तुरंत देखें</p>
          </div>
          <div>
            <p className="text-xs sm:text-sm font-bold text-zinc-900">सीधे WhatsApp लिस्ट</p>
            <p className="mt-0.5 text-xs text-zinc-600">ऑनलाइन पेमेंट नहीं, सीधा ऑर्डर</p>
          </div>
          <div>
            <p className="text-xs sm:text-sm font-bold text-zinc-900">तेज़ मोबाइल अनुभव</p>
            <p className="mt-0.5 text-xs text-zinc-600">कम डेटा में फटाफट लोड होता है</p>
          </div>
        </div>
      </div>
    </section>
  );
};
