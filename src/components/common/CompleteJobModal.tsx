'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { CheckCircle2, X, Wrench, IndianRupee, ShieldCheck, Car, MapPin } from 'lucide-react';

interface CompleteJobModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookingId: string;
  customerName: string;
  serviceRequested: string;
  vehicleDetails?: string;
  location?: string;
  bookingDate?: string;
  preferredTime?: string;
}

export const CompleteJobModal: React.FC<CompleteJobModalProps> = ({
  isOpen,
  onClose,
  bookingId,
  customerName,
  serviceRequested,
  vehicleDetails,
  location,
  bookingDate,
  preferredTime,
}) => {
  const { isTelugu } = useLanguage();
  const { completeBooking, showToast } = useMarketplace();

  const [workDescription, setWorkDescription] = useState('');
  const [amountCharged, setAmountCharged] = useState('');
  const [providerConfirmed, setProviderConfirmed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const cleanVehicle =
    vehicleDetails &&
    vehicleDetails.trim() &&
    vehicleDetails.trim().toLowerCase() !== 'vehicle' &&
    vehicleDetails.trim().toLowerCase() !== 'standard service'
      ? vehicleDetails.trim()
      : '';
  const hasVehicle = Boolean(cleanVehicle);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!workDescription.trim()) {
      showToast(
        'error',
        isTelugu ? 'పని వివరాలు అవసరం' : 'Description Required',
        isTelugu
          ? 'దయచేసి పూర్తి చేసిన పని వివరాలను నమోదు చేయండి.'
          : 'Please describe the work performed for this service.'
      );
      return;
    }

    const numAmount = parseFloat(amountCharged);
    if (isNaN(numAmount) || numAmount <= 0) {
      showToast(
        'error',
        isTelugu ? 'సరైన మొత్తం అవసరం' : 'Valid Amount Required',
        isTelugu
          ? 'దయచేసి వసూలు చేసిన తుది మొత్తాన్ని నమోదు చేయండి.'
          : 'Please enter the actual service amount charged.'
      );
      return;
    }

    if (!providerConfirmed) {
      showToast(
        'error',
        isTelugu ? 'ధృవీకరణ అవసరం' : 'Confirmation Required',
        isTelugu
          ? 'దయచేసి సేవ పూర్తి చేసినట్లు బాక్స్ చెక్ చేయండి.'
          : 'Please confirm you have successfully completed the service.'
      );
      return;
    }

    setIsSubmitting(true);
    completeBooking(bookingId, workDescription.trim(), numAmount, workDescription.trim(), true);
    setTimeout(() => {
      setIsSubmitting(false);
      onClose();
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2 sm:p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90dvh] overflow-y-auto p-4 sm:p-6 shadow-2xl border border-slate-100 relative my-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-3.5 right-3.5 text-slate-400 hover:text-slate-600 p-2 rounded-xl hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4 pr-8">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-200">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Booking #{bookingId}
            </span>
            <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight leading-snug">
              {isTelugu
                ? 'సేవ పూర్తయినట్లు ధృవీకరించండి'
                : hasVehicle
                ? 'Confirm Vehicle Service Completion'
                : 'Confirm Service Completion'}
            </h3>
          </div>
        </div>

        {/* Booking Details Card */}
        <div className="bg-slate-50 rounded-2xl p-3.5 mb-4 border border-slate-200/80 text-xs space-y-2">
          <div className="flex items-start justify-between gap-2">
            <span className="text-slate-500 shrink-0">{isTelugu ? 'వినియోగదారుడు:' : 'Customer:'}</span>
            <span className="font-bold text-slate-900 text-right break-words">{customerName}</span>
          </div>
          <div className="flex items-start justify-between gap-2">
            <span className="text-slate-500 shrink-0">{isTelugu ? 'సేవ:' : 'Service:'}</span>
            <span className="font-bold text-primary text-right break-words">{serviceRequested}</span>
          </div>
          {hasVehicle && (
            <div className="flex items-start justify-between gap-2">
              <span className="text-slate-500 shrink-0">{isTelugu ? 'వాహనం:' : 'Vehicle:'}</span>
              <span className="font-bold text-indigo-700 flex items-center gap-1 text-right">
                <Car className="w-3.5 h-3.5 shrink-0" />
                <span>{cleanVehicle}</span>
              </span>
            </div>
          )}
          {location && (
            <div className="flex items-start justify-between gap-2">
              <span className="text-slate-500 shrink-0">{isTelugu ? 'ప్రాంతం:' : 'Location:'}</span>
              <span className="font-semibold text-slate-700 flex items-center gap-1 text-right break-words">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{location}</span>
              </span>
            </div>
          )}
          {(bookingDate || preferredTime) && (
            <div className="flex items-start justify-between gap-2">
              <span className="text-slate-500 shrink-0">{isTelugu ? 'సమయం:' : 'Schedule:'}</span>
              <span className="font-semibold text-slate-700 text-right">
                {[bookingDate, preferredTime].filter(Boolean).join(' • ')}
              </span>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-primary shrink-0" />
              <span>
                {isTelugu
                  ? 'పూర్తి చేసిన పని వివరాలు (Work Notes)'
                  : hasVehicle
                  ? 'Work Notes & Parts Replaced'
                  : 'Work Notes & Service Summary'}{' '}
                *
              </span>
            </label>
            <textarea
              rows={3}
              value={workDescription}
              onChange={(e) => setWorkDescription(e.target.value)}
              placeholder={
                isTelugu
                  ? 'పూర్తి చేసిన పని వివరాలను ఇక్కడ రాయండి...'
                  : hasVehicle
                  ? 'e.g. Changed engine oil, fitted new OEM oil filter, adjusted brake tension...'
                  : 'e.g. Inspected wiring fault, replaced MCB switch, tested power load...'
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-medium bg-slate-50/50"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <IndianRupee className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>
                {isTelugu
                  ? 'వసూలు చేసిన తుది మొత్తం (Actual Service Amount)'
                  : 'Actual Service Amount (₹)'}{' '}
                *
              </span>
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-3 text-slate-500 font-bold text-sm">₹</span>
              <input
                type="number"
                min="1"
                step="1"
                value={amountCharged}
                onChange={(e) => setAmountCharged(e.target.value)}
                placeholder={
                  isTelugu
                    ? 'కస్టమర్ నుండి వసూలు చేసిన మొత్తం నమోదు చేయండి (ఉదా: 450)'
                    : 'Enter final amount collected from customer (e.g. 450)'
                }
                className="w-full h-11 pl-8 pr-4 rounded-xl border border-slate-200 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 bg-slate-50/50"
                required
              />
            </div>
          </div>

          {/* Mandatory Provider Completion Confirmation Checkbox */}
          <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={providerConfirmed}
                onChange={(e) => setProviderConfirmed(e.target.checked)}
                className="w-4 h-4 mt-0.5 accent-emerald-600 rounded shrink-0"
                required
              />
              <span className="text-xs font-bold text-emerald-950 leading-relaxed">
                {isTelugu
                  ? 'నేను ఈ కస్టమర్‌కి సేవను విజయవంతంగా పూర్తి చేశానని మరియు సరైన బిల్లింగ్ వివరాలను నమోదు చేశానని ధృవీకరిస్తున్నాను.'
                  : hasVehicle
                  ? 'I confirm that I have successfully completed this vehicle service for this customer with accurate billing.'
                  : 'I confirm that I have successfully completed this service for this customer with accurate billing.'}
              </span>
            </label>
            <div className="mt-1.5 text-[11px] text-emerald-700 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Counts toward customer’s Monthly 10-Service Loyalty Rewards counter.</span>
            </div>
          </div>

          <div className="flex flex-col-reverse sm:grid sm:grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[44px] py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all"
            >
              {isTelugu ? 'రద్దు' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !providerConfirmed}
              className="w-full min-h-[44px] py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold shadow-md hover:shadow transition-all flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {isSubmitting
                  ? isTelugu
                    ? 'నమోదవుతోంది...'
                    : 'Confirming...'
                  : isTelugu
                  ? 'సేవను పూర్తయినట్లు నమోదు చేయండి'
                  : 'Confirm & Complete Job'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
