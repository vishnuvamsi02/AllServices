'use client';

import React, { useState } from 'react';
import { useLocation, EXPANDED_SUGGESTED_AREAS } from '@/context/LocationContext';
import { useLanguage } from '@/context/LanguageContext';
import { MapPin, ChevronDown, Check, Building2, Search } from 'lucide-react';

export const LocationSelector: React.FC<{ variant?: 'header' | 'hero' }> = ({ variant = 'header' }) => {
  const {
    selectedVillageId,
    setSelectedVillageId,
    villages,
    coverageMode,
    setCoverageMode,
    customAreaName,
    setCustomArea,
    getActiveLocationLabel,
  } = useLocation();
  const { isTelugu, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [searchArea, setSearchArea] = useState('');

  const displayName = getActiveLocationLabel(isTelugu);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 rounded-xl transition-all font-medium text-left min-h-[44px] ${
          variant === 'header'
            ? 'px-3 py-2 text-xs sm:text-sm bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800'
            : 'w-full px-4 py-3 bg-white border border-slate-300 text-slate-800 shadow-sm hover:border-primary'
        }`}
      >
        <MapPin className="w-4 h-4 text-primary shrink-0" />
        <div className="flex flex-col flex-1 min-w-0">
          {variant === 'hero' && (
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              {t('nav.selectVillage')}
            </span>
          )}
          <span className="truncate font-semibold text-slate-900">
            {displayName}
          </span>
        </div>
        <ChevronDown className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-[80] bg-slate-950/35 backdrop-blur-[2px]"
            onClick={() => setIsOpen(false)}
          />
          <div className="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-16 sm:top-full sm:mt-2 sm:w-80 bg-white rounded-3xl shadow-2xl border border-slate-200/90 p-3 z-[90] animate-in fade-in zoom-in-95 duration-150">
            <div className="px-2 py-2 border-b border-slate-100 mb-2">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                {isTelugu ? 'ఏదైనా ప్రాంతం లేదా పట్టణం' : 'Search Any Area / Mandal'}
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (searchArea.trim()) {
                    setCustomArea(searchArea);
                    setSearchArea('');
                    setIsOpen(false);
                  }
                }}
                className="flex items-center gap-1.5 mt-2"
              >
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    value={searchArea}
                    onChange={(e) => setSearchArea(e.target.value)}
                    placeholder={isTelugu ? 'ఉదా. విజయవాడ, గుంటూరు...' : 'Town, area or pincode...'}
                    className="w-full pl-8 pr-2 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold focus:bg-white focus:outline-none focus:border-primary"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!searchArea.trim()}
                  className="px-2.5 py-1.5 rounded-xl bg-primary disabled:opacity-40 text-white text-xs font-bold shrink-0"
                >
                  Set
                </button>
              </form>
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedVillageId('all');
                setCoverageMode('all');
                setIsOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-colors text-left ${
                selectedVillageId === 'all' || coverageMode === 'all'
                  ? 'bg-primary/10 text-primary font-semibold'
                  : 'hover:bg-slate-50 text-slate-700'
              }`}
            >
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-primary" />
                <div>
                  <div className="font-semibold">{isTelugu ? 'అన్ని ప్రాంతాలు' : 'All Expanding Areas'}</div>
                  <div className="text-xs text-slate-400">
                    {isTelugu ? 'మొత్తం ప్రాంతంలో సేవలు చూడండి' : 'Browse across all nearby towns'}
                  </div>
                </div>
              </div>
              {(selectedVillageId === 'all' || coverageMode === 'all') && <Check className="w-4 h-4 text-primary" />}
            </button>

            <div className="my-1 border-t border-slate-100" />

            <div className="max-h-56 overflow-y-auto space-y-1">
              {villages
                .filter((village) =>
                  !searchArea.trim()
                    ? true
                    : village.name.toLowerCase().includes(searchArea.toLowerCase()) ||
                      village.mandal.toLowerCase().includes(searchArea.toLowerCase()) ||
                      village.pincode.includes(searchArea)
                )
                .map((village) => {
                const isSelected = selectedVillageId === village.id && coverageMode !== 'all';
                return (
                  <button
                    key={village.id}
                    type="button"
                    onClick={() => {
                      setSelectedVillageId(village.id);
                      if (coverageMode === 'all') setCoverageMode('nearby');
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-colors text-left ${
                      isSelected
                        ? 'bg-primary/10 text-primary font-semibold'
                        : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-slate-900">
                        {isTelugu ? village.teluguName : village.name}
                        <span className="ml-1 text-xs text-slate-500 font-normal">
                          ({isTelugu ? village.name : village.teluguName})
                        </span>
                      </div>
                      <div className="text-xs text-slate-500">
                        {village.mandal}, {village.district} • {village.pincode}
                      </div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-primary shrink-0" />}
                  </button>
                );
              })}

              <div className="pt-2 px-2 pb-1 border-t border-slate-100">
                <p className="text-[10px] font-bold text-slate-400 uppercase mb-1.5">
                  {isTelugu ? 'సమీప పట్టణాలు' : 'Expanding Nearby Towns'}
                </p>
                <div className="flex flex-wrap gap-1">
                  {EXPANDED_SUGGESTED_AREAS.slice(0, 6).map((town) => (
                    <button
                      key={town}
                      type="button"
                      onClick={() => {
                        setCustomArea(town);
                        setIsOpen(false);
                      }}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        selectedVillageId === 'custom' && customAreaName.toLowerCase() === town.toLowerCase()
                          ? 'bg-primary text-white border-primary'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-primary/10 hover:text-primary'
                      }`}
                    >
                      {town}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
