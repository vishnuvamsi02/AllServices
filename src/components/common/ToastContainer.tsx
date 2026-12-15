'use client';

import React from 'react';
import { useMarketplace } from '@/context/MarketplaceContext';
import { CheckCircle2, AlertCircle, Info, X, Sparkles } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useMarketplace();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-20 inset-x-3 sm:inset-x-auto sm:bottom-6 sm:right-6 z-50 flex flex-col gap-2.5 sm:max-w-sm sm:w-full pointer-events-none">
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';

        return (
          <div
            key={toast.id}
            role="status"
            aria-live="polite"
            className={`pointer-events-auto relative overflow-hidden flex items-start gap-3 p-3.5 sm:p-4 rounded-2xl shadow-2xl border backdrop-blur-xl animate-pop-celebrate ${
              isSuccess
                ? 'bg-gradient-to-r from-emerald-950/95 via-teal-950/95 to-slate-900/95 text-white border-emerald-500/50 shadow-emerald-950/40'
                : isError
                ? 'bg-gradient-to-r from-rose-950/95 to-slate-950/95 text-white border-rose-500/50'
                : 'bg-slate-900/95 text-white border-indigo-400/35'
            }`}
          >
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                isSuccess
                  ? 'bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-400/40'
                  : isError
                  ? 'bg-rose-500/20 text-rose-400 ring-1 ring-rose-400/40'
                  : 'bg-sky-500/20 text-sky-400 ring-1 ring-sky-400/40'
              }`}
            >
              {isSuccess ? (
                <CheckCircle2 className="w-5 h-5 animate-bounce" style={{ animationIterationCount: 1 }} />
              ) : isError ? (
                <AlertCircle className="w-5 h-5" />
              ) : (
                <Info className="w-5 h-5" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                {isSuccess && <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />}
                <h4 className="text-xs sm:text-sm font-black tracking-tight truncate">
                  {toast.title}
                </h4>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-200 mt-0.5 leading-snug">
                {toast.message}
              </p>
            </div>

            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-white/60 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Draining Auto-Dismiss Progress Bar */}
            <div
              className={`absolute bottom-0 inset-x-0 h-1 animate-toast-progress ${
                isSuccess ? 'bg-gradient-to-r from-emerald-400 to-amber-300' : isError ? 'bg-rose-400' : 'bg-sky-400'
              }`}
            />
          </div>
        );
      })}
    </div>
  );
};
