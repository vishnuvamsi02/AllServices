'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useLocation } from '@/context/LocationContext';
import { useAuth } from '@/context/AuthContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import type { ManagedPromoAd } from '@/lib/db/promoAds';
import { SmartImage } from '../common/SmartImage';
import { WhatsAppIcon } from '../common/WhatsAppIcon';
import { PaidAdsShowcase } from './PaidAdsShowcase';
import {
  Phone,
  Star,
  Sparkles,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Megaphone,
  Image as ImageIcon,
  ExternalLink,
} from 'lucide-react';

export const TopPromotionsCarousel: React.FC = () => {
  const { isTelugu } = useLanguage();
  const { selectedVillageId } = useLocation();
  const { role } = useAuth();
  const { promoAds, enquiries, providers, businesses, bookingCounts } = useMarketplace();
  const [liveAds, setLiveAds] = useState<ManagedPromoAd[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number>(0);

  useEffect(() => {
    let active = true;
    const fetchAds = async () => {
      try {
        const res = await fetch(`/api/promo-ads?villageId=${encodeURIComponent(selectedVillageId || 'all')}`, {
          cache: 'no-store',
        });
        const data = await res.json();
        if (active && res.ok && Array.isArray(data.items)) {
          setLiveAds(data.items);
        }
      } catch {
        // fallback cleanly
      }
    };
    void fetchAds();
    const onUpdated = () => void fetchAds();
    window.addEventListener('a2z:promo-ads-updated', onUpdated);
    return () => {
      active = false;
      window.removeEventListener('a2z:promo-ads-updated', onUpdated);
    };
  }, [selectedVillageId, role]);

  const visibleAds: ManagedPromoAd[] =
    liveAds.length > 0
      ? liveAds
      : promoAds.map((a) => ({
          ...a,
          isActive: true,
          targetRoles: ['guest', 'customer', 'provider', 'business', 'property_owner'],
          targetVillageIds: ['all'],
        }));

  useEffect(() => {
    setCurrentIndex(0);
  }, [visibleAds.length]);

  useEffect(() => {
    if (isPaused || visibleAds.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % visibleAds.length);
    }, 4200);
    return () => clearInterval(interval);
  }, [isPaused, visibleAds.length]);

  const getDynamicBookedLabel = (ad: ManagedPromoAd) => {
    const matchedTargetIds = new Set<string>([ad.id]);
    if (ad.phone) {
      providers.forEach((p) => {
        if (p.phone === ad.phone) matchedTargetIds.add(p.id);
      });
      businesses.forEach((b) => {
        if (b.phone === ad.phone) matchedTargetIds.add(b.id);
      });
    }
    let aggregateCount = 0;
    matchedTargetIds.forEach((tid) => {
      aggregateCount += bookingCounts[tid] || 0;
    });
    const localCount = enquiries.filter(
      (e) => e.status !== 'cancelled' && matchedTargetIds.has(e.targetId)
    ).length;
    const bookedCount = Math.max(aggregateCount, localCount);
    const starPart = (ad.rating || '4.9').split('(')[0].replace(/★/g, '').trim() || '4.9';
    return `${starPart} (${bookedCount} ${isTelugu ? 'బుకింగ్స్' : 'Booked'})`;
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + visibleAds.length) % visibleAds.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % visibleAds.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (diff > 45) {
      handleNext();
    } else if (diff < -45) {
      handlePrev();
    }
  };

  return (
    <section className="mb-6 pt-3 sm:pt-4 animate-fade-up">
      {/* Header + Format Tabs + Post Poster/Ad Trigger */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3 px-1">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-xl bg-amber-500/20 text-amber-600 flex items-center justify-center shrink-0">
            <Megaphone className="w-3.5 h-3.5" />
          </div>
          <h2 className="text-xs sm:text-sm font-black uppercase tracking-wider text-slate-700 truncate">
            {isTelugu ? 'ప్రధాన ప్రకటనలు & పోస్టర్లు' : 'Featured Local Ads & Posters'}
          </h2>
          <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800 border border-amber-300 shrink-0 whitespace-nowrap">
            <Sparkles className="w-2.5 h-2.5" />
            {isTelugu ? 'ధృవీకరించబడినవి' : 'Verified'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 ml-auto flex-wrap">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-black">
            Official Promotions
          </span>
        </div>
      </div>

      {/* Main Horizontal Sliding Carousel */}
      <div
        className="relative overflow-hidden rounded-3xl shadow-xl"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="flex transition-transform duration-700 ease-out will-change-transform"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {visibleAds.map((ad, idx) => {
            const isPoster = ad.adType === 'poster' && Boolean(ad.posterImageUrl);

            return (
              <div
                key={ad.id}
                className={`w-full shrink-0 relative bg-gradient-to-br ${ad.gradient} text-white p-4 pb-10 sm:p-6 sm:pb-10 border-2 ${ad.borderAccent} rounded-3xl`}
              >
                <div className="absolute top-0 right-0 -mr-16 -mt-16 w-56 h-56 rounded-full bg-white/10 blur-2xl pointer-events-none" />
                <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-56 h-56 rounded-full bg-amber-400/10 blur-2xl pointer-events-none" />

                {/* Top Meta Row */}
                <div className="relative z-10 flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-black uppercase tracking-wide border whitespace-nowrap ${ad.badgeBg}`}
                    >
                      {isPoster && <ImageIcon className="w-3 h-3 shrink-0" />}
                      <span>{isTelugu ? ad.tagTe : ad.tagEn}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/35 backdrop-blur-md text-[10px] sm:text-[11px] font-bold text-amber-300 whitespace-nowrap">
                      <Star className="w-3 h-3 fill-current text-amber-400 shrink-0" />
                      <span>{getDynamicBookedLabel(ad)}</span>
                    </span>
                  </div>

                  {/* Mobile Arrows + Slide Counter */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Previous slide"
                      className="sm:hidden w-7 h-7 rounded-full bg-black/40 border border-white/15 text-white flex items-center justify-center active:scale-90 transition-transform"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <span className="inline-flex items-center justify-center gap-0.5 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/20 text-[11px] font-black text-white whitespace-nowrap shrink-0 tabular-nums">
                      <span className="text-amber-300">{idx + 1}</span>
                      <span className="text-white/60 mx-0.5">/</span>
                      <span className="text-white/90">{visibleAds.length}</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Next slide"
                      className="sm:hidden w-7 h-7 rounded-full bg-black/40 border border-white/15 text-white flex items-center justify-center active:scale-90 transition-transform"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Split Poster Showcase vs Offer Banner Content */}
                {isPoster ? (
                  <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5 items-center">
                    {/* Framed Promotional Poster Visual */}
                    <div className="md:col-span-5 relative rounded-2xl overflow-hidden border-2 border-white/25 shadow-2xl bg-slate-900 aspect-[16/9] sm:aspect-[16/10] group">
                      <SmartImage
                        src={ad.posterImageUrl || ''}
                        alt={ad.titleEn}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-black/15" />
                      <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 font-black text-[10px] uppercase tracking-wider shadow-md">
                          {isTelugu ? 'ప్రమోషనల్ పోస్టర్' : 'Promotional Poster'}
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-black/60 text-white text-[10px] font-bold backdrop-blur-sm">
                          {isTelugu ? ad.locationTe : ad.locationEn}
                        </span>
                      </div>
                    </div>

                    {/* Poster Offer Details + Direct Actions */}
                    <div className="md:col-span-7 flex flex-col justify-between gap-4">
                      <div className="space-y-1.5">
                        <h3 className="text-lg sm:text-2xl font-black text-white tracking-tight leading-snug font-telugu">
                          {isTelugu ? ad.titleTe : ad.titleEn}
                        </h3>
                        <p className="text-xs sm:text-sm text-white/90 font-medium leading-relaxed">
                          {isTelugu ? ad.subtitleTe : ad.subtitleEn}
                        </p>
                        <div className="pt-1 flex items-center gap-1.5 text-xs font-bold text-amber-200">
                          <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                          <span>{isTelugu ? ad.locationTe : ad.locationEn}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <a
                          href={`tel:${ad.phone}`}
                          data-tooltip={`Call ${ad.titleEn} directly`}
                          className="btn-shimmer btn-cta-glow flex-1 sm:flex-none px-5 py-2.5 sm:py-3 bg-emerald-500 hover:bg-emerald-600 text-white text-xs sm:text-sm font-extrabold rounded-2xl shadow-lg flex items-center justify-center gap-2"
                        >
                          <Phone className="w-4 h-4 fill-current shrink-0" />
                          <span>{isTelugu ? 'కాల్ చేయండి' : 'Call Provider'}</span>
                        </a>

                        <a
                          href={`https://wa.me/91${ad.phone}?text=${encodeURIComponent(
                            isTelugu
                              ? `నమస్కారం, ఏ టు జెడ్ సర్వీసెస్ లో మీ '${ad.titleTe}' పోస్టర్ చూశాను. వివరాలు కావాలి.`
                              : `Hello, I saw your poster ad '${ad.titleEn}' on A to Z Services. Please share details.`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-tooltip={`Message ${ad.titleEn} on WhatsApp`}
                          className="btn-cta-glow flex-1 sm:flex-none px-5 py-2.5 sm:py-3 bg-white hover:bg-slate-100 text-slate-900 text-xs sm:text-sm font-extrabold rounded-2xl shadow-md flex items-center justify-center gap-2"
                        >
                          <WhatsAppIcon className="w-4 h-4 text-[#25D366] shrink-0" />
                          <span>{isTelugu ? 'వాట్సాప్' : 'WhatsApp'}</span>
                        </a>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
                    <div className="space-y-1.5 max-w-xl">
                      <h3 className="text-xl sm:text-2xl md:text-3xl font-black text-white tracking-tight leading-snug drop-shadow-sm font-telugu">
                        {isTelugu ? ad.titleTe : ad.titleEn}
                      </h3>

                      <p className="text-xs sm:text-sm text-white/90 font-medium leading-relaxed">
                        {isTelugu ? ad.subtitleTe : ad.subtitleEn}
                      </p>

                      <div className="pt-1 flex flex-wrap items-center gap-3 text-xs text-white/80">
                        <div className="flex items-center gap-1 font-bold text-amber-200">
                          <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                          <span>{isTelugu ? ad.locationTe : ad.locationEn}</span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-white/10 text-emerald-200 text-[10px] font-extrabold">
                          Verified Business Offer
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0 pt-1 md:pt-0">
                      <a
                        href={`tel:${ad.phone}`}
                        data-tooltip={`Call ${ad.titleEn} directly`}
                        className="btn-shimmer btn-cta-glow flex-1 md:flex-none px-4 sm:px-5 py-2.5 sm:py-3 bg-emerald-500 hover:bg-emerald-600 text-white text-xs sm:text-sm font-extrabold rounded-2xl shadow-lg flex items-center justify-center gap-2"
                      >
                        <Phone className="w-4 h-4 fill-current shrink-0" />
                        <span>{isTelugu ? 'కాల్ చేయండి' : 'Call Provider'}</span>
                      </a>

                      <a
                        href={`https://wa.me/91${ad.phone}?text=${encodeURIComponent(
                          isTelugu
                            ? `నమస్కారం, ఏ టు జెడ్ సర్వీసెస్ లో మీ '${ad.titleTe}' ప్రకటన చూశాను. వివరాలు కావాలి.`
                            : `Hello, I saw your ad '${ad.titleEn}' on A to Z Services. Please provide details.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-tooltip={`Message ${ad.titleEn} on WhatsApp`}
                        className="btn-cta-glow flex-1 md:flex-none px-4 sm:px-5 py-2.5 sm:py-3 bg-white hover:bg-slate-100 text-slate-900 text-xs sm:text-sm font-extrabold rounded-2xl shadow-md flex items-center justify-center gap-2"
                      >
                        <WhatsAppIcon className="w-4 h-4 text-[#25D366] shrink-0" />
                        <span>{isTelugu ? 'వాట్సాప్' : 'WhatsApp'}</span>
                      </a>

                      {ad.externalLink && (
                        <a
                          href={ad.externalLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2.5 sm:py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-black rounded-2xl shadow-md inline-flex items-center justify-center gap-1.5"
                        >
                          <span>Visit Link</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Navigation Arrows for Tablet & Desktop */}
        {visibleAds.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous advertisement"
              className="hidden sm:flex absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/45 hover:bg-black/70 text-white items-center justify-center backdrop-blur-md transition-colors border border-white/15"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next advertisement"
              className="hidden sm:flex absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/45 hover:bg-black/70 text-white items-center justify-center backdrop-blur-md transition-colors border border-white/15"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Carousel Indicator Dots */}
        <div className="absolute bottom-2.5 left-0 right-0 z-20 flex justify-center items-center gap-1.5 pointer-events-none">
          {visibleAds.map((ad, idx) => (
            <button
              key={ad.id}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all pointer-events-auto ${
                idx === currentIndex ? 'w-7 bg-white shadow-sm' : 'w-1.5 bg-white/40 hover:bg-white/70'
              }`}
            />
          ))}
        </div>
      </div>

      <PaidAdsShowcase />
    </section>
  );
};
