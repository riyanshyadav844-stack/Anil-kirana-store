import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  MoreVertical,
  Share2,
  Smartphone,
  X,
} from 'lucide-react';
import { STORE_INFO } from '../types';

interface PWAInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onTriggerNativeInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
}

export const PWAInstallModal: React.FC<PWAInstallModalProps> = ({
  isOpen,
  onClose,
  isInstallable,
  isInstalled,
  isIOS,
  onTriggerNativeInstall,
}) => {
  const [copiedUrl, setCopiedUrl] = useState(false);

  if (!isOpen) return null;

  const currentUrl =
    typeof window !== 'undefined' ? window.location.origin : '';
  const pwaBuilderUrl = `https://www.pwabuilder.com/reportcard?site=${encodeURIComponent(
    currentUrl
  )}`;

  const handleInstallClick = async () => {
    const outcome = await onTriggerNativeInstall();
    if (outcome === 'accepted') {
      onClose();
    }
  };

  const handleCopyUrl = async () => {
    if (!currentUrl) return;
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-zinc-950/50 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-modal-title"
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl border border-zinc-200 shadow-xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-200">
          <div className="flex items-center gap-2.5">
            <Smartphone className="w-5 h-5 text-emerald-700 shrink-0" />
            <h2 id="install-modal-title" className="text-base font-bold text-zinc-900">
              ऐप डाउनलोड और Android APK विकल्प
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="बंद करें"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {/* Option 1: Direct 1-Tap Phone Install (WebAPK) */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-zinc-900">
              1. सीधे फ़ोन में इंस्टॉल करें (बिना किसी फाइल के)
            </h3>

            {isInstalled ? (
              <div className="flex items-start gap-3 p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div className="text-sm text-emerald-950">
                  <p className="font-semibold">ऐप फ़ोन में इंस्टॉल हो चुका है</p>
                  <p className="mt-1 text-emerald-800">
                    {STORE_INFO.name} आपकी होम स्क्रीन पर जुड़ गया है और ऑफलाइन भी चलता है।
                  </p>
                </div>
              </div>
            ) : isInstallable ? (
              <div className="space-y-3">
                <p className="text-sm text-zinc-600 leading-relaxed">
                  Android Chrome सीधे <strong>{STORE_INFO.name}</strong> को मोबाइल ऐप (WebAPK) की तरह आपके फ़ोन में इंस्टॉल कर देगा।
                </p>
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold px-4 py-3 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  अभी फ़ोन में ऐप इंस्टॉल करें
                </button>
              </div>
            ) : isIOS ? (
              <ol className="space-y-2 bg-zinc-50 border border-zinc-200 rounded-xl p-4 text-sm text-zinc-700">
                <li className="flex items-start gap-2.5">
                  <span className="font-semibold text-zinc-900 tabular-nums">1.</span>
                  <span>
                    नीचे Safari बार में <Share2 className="inline w-4 h-4 mx-0.5 text-emerald-700" /> <strong>Share</strong> बटन दबाएं।
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-semibold text-zinc-900 tabular-nums">2.</span>
                  <span>
                    <strong>Add to Home Screen</strong> चुनें और <strong>Add</strong> दबाएं।
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="space-y-2 bg-zinc-50 border border-zinc-200 rounded-xl p-4 text-sm text-zinc-700">
                <li className="flex items-start gap-2.5">
                  <span className="font-semibold text-zinc-900 tabular-nums">1.</span>
                  <span>इस पेज को मोबाइल के <strong>Google Chrome</strong> में खोलें।</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-semibold text-zinc-900 tabular-nums">2.</span>
                  <span>
                    ऊपर दाईं ओर <MoreVertical className="inline w-4 h-4 mx-0.5 text-zinc-700" /> मेन्यू में <strong>Install app</strong> / <strong>Add to Home screen</strong> चुनें।
                  </span>
                </li>
              </ol>
            )}
          </div>

          {/* Option 2: Real .APK Package Generator for Sharing */}
          <div className="pt-4 border-t border-zinc-200 space-y-3">
            <h3 className="text-sm font-bold text-zinc-900">
              2. अलग Android .APK फ़ाइल डाउनलोड करें (WhatsApp पर भेजने के लिए)
            </h3>
            <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
              यह ऐप पहले से Android APK (PWA) के लिए तैयार है। यदि आप WhatsApp पर भेजने के लिए इसकी एक <strong>.apk फ़ाइल</strong> बनाना चाहते हैं, तो नीचे दिए लिंक को कॉपी करके PWABuilder से 1 मिनट में असली Android APK डाउनलोड कर सकते हैं:
            </p>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={handleCopyUrl}
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-800 text-xs sm:text-sm font-semibold px-3.5 transition-colors"
              >
                {copiedUrl ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-700" />
                    स्टोर लिंक कॉपी हो गया
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    स्टोर का लिंक कॉपी करें
                  </>
                )}
              </button>

              <a
                href={pwaBuilderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs sm:text-sm font-semibold px-3.5 transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                PWABuilder से .APK बनाएं
              </a>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[44px] rounded-xl border border-zinc-200 text-zinc-700 hover:bg-zinc-50 text-sm font-medium transition-colors"
          >
            बंद करें
          </button>
        </div>
      </div>
    </div>
  );
};
