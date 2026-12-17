'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useLocation } from '@/context/LocationContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { Megaphone, X, CheckCircle2, MapPin, Check, Sparkles } from 'lucide-react';

interface PostAdModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PostAdModal: React.FC<PostAdModalProps> = ({ isOpen, onClose }) => {
  const { isTelugu } = useLanguage();
  const { villages } = useLocation();
  const { showToast } = useMarketplace();

  const [businessName, setBusinessName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedVillageIds, setSelectedVillageIds] = useState<string[]>(['v_chinchinaada']);
  const [villageError, setVillageError] = useState(false);
  const [tagline, setTagline] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!isOpen) return null;

  const toggleVillage = (id: string) => {
    setVillageError(false);
    setSelectedVillageIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectAllVillages = () => {
    setVillageError(false);
    if (selectedVillageIds.length === villages.length) {
      setSelectedVillageIds([]);
    } else {
      setSelectedVillageIds(villages.map((v) => v.id));
    }
  };

  const selectedVillageNames = villages
    .filter((v) => selectedVillageIds.includes(v.id))
    .map((v) => (isTelugu ? v.teluguName : v.name));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedVillageIds.length === 0) {
      setVillageError(true);
      return;
    }

    setIsSubmitted(true);
    const areasText =
      selectedVillageIds.length === villages.length
        ? isTelugu
          ? 'అన్ని ప్రాంతాలు'
          : 'All Local Areas'
        : selectedVillageNames.join(', ');

    showToast(
      'success',
      isTelugu ? 'ప్రకటన అభ్యర్థన అందింది!' : 'Ad Request Submitted!',
      isTelugu
        ? `${businessName} ప్రకటన (${areasText}) లోకల్ అడ్మిన్ పరిశీలన అనంతరం లైవ్ చేయబడుతుంది.`
        : `Your ad for ${businessName} (${areasText}) has been submitted for verification.`
    );
    setTimeout(() => {
      setIsSubmitted(false);
      onClose();
    }, 1800);
  };

  const allSelected = villages.length > 0 && selectedVillageIds.length === villages.length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2 sm:p-4 bg-slate-900/65 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto no-scrollbar shadow-2xl border border-slate-200/80 relative animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Mobile-Friendly Header with Ergonomic Close (X) Button */}
        <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md px-5 py-4 sm:px-6 border-b border-slate-100 flex items-center justify-between gap-3 rounded-t-3xl">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-md shadow-amber-500/25 shrink-0">
              <Megaphone className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight truncate">
                {isTelugu ? 'మీ వ్యాపార ప్రకటనను పోస్ట్ చేయండి' : 'Post Your Business Ad'}
              </h3>
              <p className="text-[11px] text-slate-500 truncate">
                {isTelugu ? 'స్థానిక ప్రజలకు మీ దుకాణం వివరాలు చేరవేయండి' : 'Reach local customers across selected areas'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-10 h-10 rounded-full bg-slate-100 hover:bg-rose-50 active:bg-rose-100 text-slate-600 hover:text-rose-600 border border-slate-200/90 shadow-xs flex items-center justify-center shrink-0 transition-all active:scale-90"
          >
            <X className="w-5 h-5 stroke-[2.5px]" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          {isSubmitted ? (
            <div className="py-8 text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h3 className="font-black text-lg text-slate-900">
                {isTelugu ? 'ధన్యవాదాలు! ప్రకటన నమోదైంది' : 'Ad Submitted Successfully!'}
              </h3>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                {isTelugu
                  ? `ఎంచుకున్న ${selectedVillageIds.length} స్థానిక ప్రాంతాలలో త్వరలోనే లైవ్ అవుతుంది.`
                  : `Live activation pending for ${selectedVillageIds.length} selected local area(s).`}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Business Name */}
              <div>
                <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
                  {isTelugu ? 'దుకాణం / వ్యాపారం పేరు' : 'Business / Shop Name'} *
                </label>
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder={isTelugu ? 'ఉదా: శ్రీ లక్ష్మి ప్యాకర్స్ & మూవర్స్' : 'e.g. Lakshmi Packers & Movers'}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>

              {/* Contact Phone */}
              <div>
                <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
                  {isTelugu ? 'సంప్రదించాల్సిన ఫోన్ నంబర్' : 'Contact Mobile Number'} *
                </label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9848012345"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>

              {/* Multi-Select Local Areas Field */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <label className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                    <MapPin className="w-3.5 h-3.5 text-primary" />
                    <span>{isTelugu ? 'స్థానిక ప్రాంతాలు (బహుళ ఎంపిక)' : 'Target Local Areas (Multi-Select)'} *</span>
                  </label>
                  <button
                    type="button"
                    onClick={selectAllVillages}
                    className="px-2.5 py-1 rounded-full bg-primary/10 hover:bg-primary/20 text-primary text-[11px] font-black transition-colors whitespace-nowrap"
                  >
                    {allSelected
                      ? (isTelugu ? 'అన్నీ తీసివేయి' : 'Clear All')
                      : (isTelugu ? 'అన్ని ప్రాంతాలు' : 'Select All')}
                  </button>
                </div>

                {/* Selected Count & Chips Strip */}
                <div className="mb-2 flex items-center justify-between gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200/80">
                  <span className="text-[11px] font-bold text-slate-600">
                    {selectedVillageIds.length === 0 ? (
                      <span className="text-rose-600 font-bold">
                        {isTelugu ? 'కనీసం ఒక ప్రాంతాన్ని ఎంచుకోండి' : 'Please select at least 1 local area'}
                      </span>
                    ) : (
                      <span className="text-emerald-700 font-extrabold flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-emerald-600" />
                        {selectedVillageIds.length} {isTelugu ? 'ప్రాంతాలు ఎంచుకోబడ్డాయి' : `Local Area${selectedVillageIds.length > 1 ? 's' : ''} Selected`}
                      </span>
                    )}
                  </span>
                  {selectedVillageIds.length > 0 && (
                    <span className="text-[10px] font-bold text-slate-400 truncate max-w-[160px]">
                      {selectedVillageNames.join(', ')}
                    </span>
                  )}
                </div>

                {/* Interactive Multi-Select Grid */}
                <div
                  className={`grid grid-cols-1 xs:grid-cols-2 gap-2 max-h-48 overflow-y-auto p-1.5 rounded-2xl border ${
                    villageError ? 'border-rose-400 bg-rose-50/40' : 'border-slate-200/80 bg-slate-50/50'
                  }`}
                >
                  {villages.map((v) => {
                    const isSelected = selectedVillageIds.includes(v.id);
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => toggleVillage(v.id)}
                        className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border text-left transition-all active:scale-[0.98] ${
                          isSelected
                            ? 'bg-gradient-to-r from-primary/10 to-indigo-50 border-primary text-primary shadow-2xs'
                            : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      >
                        <div className="min-w-0">
                          <span className="text-xs font-extrabold block truncate">
                            {isTelugu ? v.teluguName : v.name}
                          </span>
                          <span className="text-[10px] text-slate-500 block truncate">
                            {v.mandal}, {v.district}
                          </span>
                        </div>

                        <div
                          className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                            isSelected
                              ? 'bg-primary border-primary text-white'
                              : 'bg-slate-100 border-slate-300 text-transparent'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5 stroke-[3px]" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tagline / Headline */}
              <div>
                <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
                  {isTelugu ? 'ప్రకటన ముఖ్యాంశం / ఆఫర్' : 'Ad Headline / Special Offer'} *
                </label>
                <textarea
                  rows={3}
                  required
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder={isTelugu ? 'ఉదా: ఆంధ్రప్రదేశ్ అంతటా సురక్షిత రవాణా సేవలు...' : 'e.g. 24x7 Reliable household moving and tractor services...'}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-gradient-to-r from-primary to-indigo-700 hover:from-primary-hover hover:to-indigo-800 text-white text-sm font-black rounded-2xl shadow-lg shadow-primary/25 transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
              >
                <Megaphone className="w-4 h-4 text-amber-300" />
                <span>{isTelugu ? 'ప్రకటనను సమర్పించండి' : 'Submit Ad for Review'}</span>
              </button>
            </form>
          )}
        </div>

      </div>
    </div>
  );
};
