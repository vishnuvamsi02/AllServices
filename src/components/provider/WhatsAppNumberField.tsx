'use client';

import React from 'react';
import { Check, Copy } from 'lucide-react';
import { WhatsAppIcon } from '@/components/common/WhatsAppIcon';

interface WhatsAppNumberFieldProps {
  callingCode: string;
  callingPhone: string;
  waCode: string;
  whatsapp: string;
  onWaCodeChange: (code: string) => void;
  onWhatsappChange: (phone: string) => void;
}

export const WhatsAppNumberField: React.FC<WhatsAppNumberFieldProps> = ({
  callingCode,
  callingPhone,
  waCode,
  whatsapp,
  onWaCodeChange,
  onWhatsappChange,
}) => {
  const cleanCalling = callingPhone.replace(/\D/g, '');
  const cleanWa = whatsapp.replace(/\D/g, '');
  const isSameAsCalling =
    Boolean(cleanCalling) && cleanWa === cleanCalling && waCode === callingCode;

  const handleToggleSame = () => {
    if (isSameAsCalling) {
      // Allow entering a separate WhatsApp number
      onWhatsappChange('');
    } else {
      onWaCodeChange(callingCode);
      onWhatsappChange(callingPhone);
    }
  };

  return (
    <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/55 via-white to-slate-50/60 p-3.5 sm:p-4 space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shadow-2xs shrink-0">
            <WhatsAppIcon className="w-3.5 h-3.5" />
          </span>
          <div>
            <label className="block text-xs font-black text-slate-800 uppercase tracking-wider leading-tight">
              WhatsApp Number <span className="text-rose-600">*</span>
            </label>
            <p className="text-[11px] text-slate-500 font-medium">
              Customers reach you here for WhatsApp enquiries
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleToggleSame}
          aria-pressed={isSameAsCalling}
          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
            isSameAsCalling
              ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
              : 'bg-white hover:bg-emerald-50 text-slate-700 border-slate-200 hover:border-emerald-300'
          }`}
        >
          <span
            className={`w-4 h-4 rounded-full flex items-center justify-center transition-colors ${
              isSameAsCalling ? 'bg-white text-emerald-600' : 'bg-slate-100 text-slate-500'
            }`}
          >
            {isSameAsCalling ? <Check className="w-2.5 h-2.5 stroke-[3]" /> : <Copy className="w-2.5 h-2.5" />}
          </span>
          <span>Same as calling number</span>
        </button>
      </div>

      <div className="flex gap-2">
        <select
          aria-label="WhatsApp country code"
          value={waCode}
          onChange={(e) => onWaCodeChange(e.target.value)}
          className="px-2.5 py-2.5 leading-5 rounded-xl border border-slate-200 text-xs font-bold bg-white text-slate-900 focus:border-emerald-500 outline-none"
        >
          <option value="+91">+91 (IN)</option>
          <option value="+1">+1 (US)</option>
          <option value="+971">+971 (UAE)</option>
        </select>
        <input
          type="tel"
          value={whatsapp}
          onChange={(e) => onWhatsappChange(e.target.value)}
          placeholder="Enter your WhatsApp number if it is different from your calling number"
          className="flex-1 h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 outline-none"
        />
      </div>
    </div>
  );
};
