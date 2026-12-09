import React, { useState } from 'react';
import { Lock, X } from 'lucide-react';
import { STORE_INFO } from '../types';

interface AdminAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  expectedPin: string;
  onSuccess: () => void;
}

export const AdminAuthModal: React.FC<AdminAuthModalProps> = ({
  isOpen,
  onClose,
  expectedPin,
  onSuccess,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() === expectedPin) {
      setPin('');
      setError('');
      onSuccess();
    } else {
      setError('गलत पिन। कृपया सही 4-अंकों का दुकानदार पिन डालें।');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-pin-title"
    >
      <div className="w-full max-w-sm bg-white rounded-sm border border-zinc-200 shadow-xl overflow-hidden">
        <div className="px-5 py-4 bg-[#2874F0] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#FFE500]" />
            <h2 id="admin-pin-title" className="text-sm sm:text-base font-bold">
              दुकानदार लॉगिन — {STORE_INFO.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setPin('');
              setError('');
              onClose();
            }}
            aria-label="बंद करें"
            className="min-h-[38px] min-w-[38px] -mr-2 flex items-center justify-center rounded-sm text-white/90 hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <p className="text-xs sm:text-sm text-zinc-600">
            सामान जोड़ने या रेट बदलने के लिए अपना 4-अंकों का दुकानदार पिन डालें। यह विकल्प केवल दुकान मालिक के लिए है।
          </p>

          {error && (
            <p className="p-2.5 rounded-sm bg-red-50 border border-red-200 text-xs font-medium text-red-800">
              {error}
            </p>
          )}

          <div>
            <label
              htmlFor="shopkeeper-pin-input"
              className="block text-xs font-semibold text-zinc-700 mb-1.5"
            >
              दुकानदार पिन (4 अंक)
            </label>
            <input
              id="shopkeeper-pin-input"
              type="password"
              inputMode="numeric"
              maxLength={8}
              autoFocus
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                if (error) setError('');
              }}
              placeholder="••••"
              className="w-full min-h-[46px] px-3.5 py-2 rounded-sm border border-zinc-300 text-center text-lg font-bold tracking-[0.4em] text-zinc-900 focus:border-[#2874F0] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setPin('');
                setError('');
                onClose();
              }}
              className="flex-1 min-h-[44px] rounded-sm border border-zinc-300 bg-white hover:bg-zinc-50 text-sm font-semibold text-zinc-700"
            >
              रद्द करें
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[44px] rounded-sm bg-[#2874F0] hover:bg-[#1E5EC9] text-white text-sm font-bold"
            >
              खोलें
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
