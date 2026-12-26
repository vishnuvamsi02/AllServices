'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useLocation } from '@/context/LocationContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { compressImageToDataUrl } from '@/utils/compressImage';
import {
  Megaphone,
  X,
  CheckCircle2,
  MapPin,
  Check,
  Sparkles,
  Image as ImageIcon,
  UploadCloud,
  Tag,
} from 'lucide-react';

interface PostAdModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const POSTER_TEMPLATES = [
  {
    id: 'tpl_home',
    label: 'Home Care',
    url: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80&w=900',
  },
  {
    id: 'tpl_auto',
    label: 'Auto / Garage',
    url: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&q=80&w=900',
  },
  {
    id: 'tpl_store',
    label: 'Shop / Festive',
    url: 'https://images.unsplash.com/photo-1556740738-b6a63e27c4df?auto=format&fit=crop&q=80&w=900',
  },
];

export const PostAdModal: React.FC<PostAdModalProps> = ({ isOpen, onClose }) => {
  const { isTelugu } = useLanguage();
  const { villages } = useLocation();
  const { showToast, addPromoAd } = useMarketplace();

  const [adType, setAdType] = useState<'poster' | 'offer'>('poster');
  const [businessName, setBusinessName] = useState('');
  const [phone, setPhone] = useState('');
  const [offerTag, setOfferTag] = useState('SPECIAL PROMO OFFER');
  const [selectedVillageIds, setSelectedVillageIds] = useState<string[]>(['v_chinchinaada']);
  const [villageError, setVillageError] = useState(false);
  const [tagline, setTagline] = useState('');
  const [posterImageUrl, setPosterImageUrl] = useState(POSTER_TEMPLATES[0].url);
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

  const handlePosterUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    try {
      const compressed = await compressImageToDataUrl(file, {
        maxDimension: 1280,
        maxBytes: 240_000,
        quality: 0.82,
      });
      setPosterImageUrl(compressed.dataUrl);
    } catch {
      // ignore failed decode
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedVillageIds.length === 0) {
      setVillageError(true);
      return;
    }

    const areasText =
      selectedVillageIds.length === villages.length
        ? isTelugu
          ? 'అన్ని ప్రాంతాలు'
          : 'All Local Areas'
        : selectedVillageNames.join(', ');

    addPromoAd({
      adType,
      tagEn: adType === 'poster' ? `🖼️ ${offerTag || 'PROMO POSTER'}` : `⭐ ${offerTag || 'BUSINESS OFFER'}`,
      tagTe: adType === 'poster' ? `🖼️ ${offerTag || 'ప్రత్యేక పోస్టర్'}` : `⭐ ${offerTag || 'వ్యాపార ఆఫర్'}`,
      titleEn: businessName.trim(),
      titleTe: businessName.trim(),
      subtitleEn: tagline.trim(),
      subtitleTe: tagline.trim(),
      locationEn: areasText,
      locationTe: areasText,
      rating: 'New Featured Listing',
      phone: phone.trim(),
      posterImageUrl: adType === 'poster' ? posterImageUrl : undefined,
      gradient: adType === 'poster' ? 'from-indigo-800 via-blue-900 to-slate-950' : 'from-emerald-700 via-teal-800 to-slate-900',
      badgeBg: adType === 'poster' ? 'bg-amber-400 text-slate-950 border-amber-300' : 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
      borderAccent: adType === 'poster' ? 'border-amber-400/60' : 'border-emerald-400/50',
    });

    setIsSubmitted(true);
    showToast(
      'success',
      isTelugu ? 'మీ ప్రకటన లైవ్ అయింది!' : 'Ad & Poster Published Live!',
      isTelugu
        ? `${businessName} (${areasText}) ప్రచార విభాగంలో ప్రదర్శించబడింది.`
        : `Your ${adType === 'poster' ? 'promotional poster' : 'business offer'} for ${businessName} is now live in Featured Ads.`
    );
    setTimeout(() => {
      setIsSubmitted(false);
      setBusinessName('');
      setPhone('');
      setTagline('');
      onClose();
    }, 1500);
  };

  const allSelected = villages.length > 0 && selectedVillageIds.length === villages.length;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-2 sm:p-4 bg-slate-900/65 backdrop-blur-sm animate-in fade-in duration-200"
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
                {isTelugu ? 'పోస్టర్ / వ్యాపార ప్రకటన పోస్ట్ చేయండి' : 'Post Business Offer or Poster'}
              </h3>
              <p className="text-[11px] text-slate-500 truncate">
                {isTelugu ? 'స్థానిక ప్రజలకు మీ దుకాణం & పోస్టర్ చేరవేయండి' : 'Publish offers or poster banners directly on Home'}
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
                {isTelugu ? 'ధన్యవాదాలు! ప్రకటన లైవ్ అయింది' : 'Published to Featured Ads!'}
              </h3>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                {isTelugu
                  ? `ఎంచుకున్న ${selectedVillageIds.length} స్థానిక ప్రాంతాలలో లైవ్ ప్రదర్శించబడుతోంది.`
                  : `Now showcased live across ${selectedVillageIds.length} selected local area(s).`}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Ad Format Switcher: Poster vs Business Offer */}
              <div>
                <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
                  {isTelugu ? 'ప్రకటన రకం ఎంచుకోండి' : 'Ad Format'}
                </label>
                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-2xl border border-slate-200/80">
                  <button
                    type="button"
                    onClick={() => setAdType('poster')}
                    className={`py-2.5 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all ${
                      adType === 'poster'
                        ? 'bg-primary text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <ImageIcon className="w-4 h-4 shrink-0" />
                    <span>{isTelugu ? 'పోస్టర్ ప్రకటన' : 'Poster Banner Ad'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdType('offer')}
                    className={`py-2.5 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all ${
                      adType === 'offer'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Tag className="w-4 h-4 shrink-0" />
                    <span>{isTelugu ? 'బిజినెస్ ఆఫర్' : 'Business Offer Card'}</span>
                  </button>
                </div>
              </div>

              {/* Poster Image Uploader + Presets when adType === 'poster' */}
              {adType === 'poster' && (
                <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-200/80 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-indigo-950 flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-primary" />
                      <span>{isTelugu ? 'ప్రమోషనల్ పోస్టర్ చిత్రం' : 'Promotional Poster Image'}</span>
                    </span>
                    <label className="cursor-pointer inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-primary hover:bg-primary-hover text-white text-[11px] font-black shadow-2xs transition-colors">
                      <UploadCloud className="w-3.5 h-3.5" />
                      <span>{isTelugu ? 'పోస్టర్ అప్‌లోడ్' : 'Upload Poster'}</span>
                      <input type="file" accept="image/*" onChange={handlePosterUpload} className="hidden" />
                    </label>
                  </div>

                  {/* Preview */}
                  <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden border border-indigo-200 bg-slate-900">
                    <img src={posterImageUrl} alt="Poster preview" className="w-full h-full object-cover" />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 text-[10px] font-black uppercase">
                      Poster Preview
                    </span>
                  </div>

                  {/* Quick Poster Templates */}
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
                    <span className="text-[10px] font-bold text-slate-500 shrink-0">Presets:</span>
                    {POSTER_TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => setPosterImageUrl(tpl.url)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold border shrink-0 transition-colors ${
                          posterImageUrl === tpl.url
                            ? 'bg-primary text-white border-primary'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {tpl.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Business Name + Tag */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
                    {isTelugu ? 'దుకాణం / బ్రాండ్ పేరు' : 'Business / Brand Name'} *
                  </label>
                  <input
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder={isTelugu ? 'ఉదా: లక్ష్మి ఎలక్ట్రికల్స్' : 'e.g. Lakshmi Electricals'}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
                    {isTelugu ? 'బ్యాడ్జ్ / ఆఫర్ ట్యాగ్' : 'Offer Badge Tag'}
                  </label>
                  <input
                    type="text"
                    value={offerTag}
                    onChange={(e) => setOfferTag(e.target.value)}
                    placeholder="e.g. 20% FESTIVE OFFER"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>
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
                  className={`grid grid-cols-1 xs:grid-cols-2 gap-2 max-h-40 overflow-y-auto p-1.5 rounded-2xl border ${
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
                  {isTelugu ? 'ప్రకటన వివరాలు / ఆఫర్' : 'Offer Description / Details'} *
                </label>
                <textarea
                  rows={2}
                  required
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder={isTelugu ? 'ఉదా: 24x7 నమ్మకమైన గృహ మరియు వాహన సేవలు...' : 'e.g. Flat 20% off on home wiring, inverter installation & AC service...'}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
                />
              </div>

              <button
                type="submit"
                className="btn-shimmer btn-cta-glow w-full py-3.5 bg-gradient-to-r from-primary to-indigo-700 hover:from-primary-hover hover:to-indigo-800 text-white text-sm font-black rounded-2xl shadow-lg shadow-primary/25 flex items-center justify-center gap-2"
              >
                <Megaphone className="w-4 h-4 text-amber-300" />
                <span>{isTelugu ? 'ప్రకటనను ప్రచురించండి' : 'Publish to Featured Ads'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
