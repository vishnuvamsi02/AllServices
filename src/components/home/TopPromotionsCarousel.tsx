'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useLocation } from '@/context/LocationContext';
import { useAuth } from '@/context/AuthContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import type { ManagedPromoAd } from '@/lib/db/promoAds';
import Link from 'next/link';
import { SmartImage } from '../common/SmartImage';
import { DefaultPromoBanner } from './DefaultPromoBanner';
import { SampleProviderPoster } from './SampleProviderPoster';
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

  const defaultPromoSlide: ManagedPromoAd = {
    id: 'default_promote_business_poster',
    adType: 'poster',
    posterImageUrl: '/images/default-promo-banner.jpg',
    tagEn: 'Promote With Us',
    tagTe: 'మాతో ప్రచారం చేయండి',
    titleEn: 'Promote Your Business',
    titleTe: 'మీ వ్యాపారాన్ని ప్రచారం చేయండి',
    subtitleEn: 'Showcase your services, reach more customers, and grow your business with us.',
    subtitleTe: 'మీ సేవలను చూపించండి, ఎక్కువ మంది కస్టమర్లను చేరుకోండి.',
    badgeBg: 'bg-amber-400/20 text-amber-200 border-amber-300/40',
    gradient: 'from-[#0F2B5C] via-[#134E7E] to-[#0E7490]',
    borderAccent: 'border-amber-300/40',
    locationEn: 'All Locations',
    locationTe: 'అన్ని ప్రాంతాలు',
    phone: '',
    rating: '',
    isActive: true,
    targetRoles: ['guest', 'customer', 'provider', 'business', 'property_owner'],
    targetVillageIds: ['all'],
  };

  const baseAds: ManagedPromoAd[] = (
    liveAds.length > 0
      ? liveAds
      : promoAds.map((a) => ({
          ...a,
          isActive: true,
          targetRoles: ['guest', 'customer', 'provider', 'business', 'property_owner'],
          targetVillageIds: ['all'],
        }))
  ).filter((ad) => ad.adType === 'poster' && Boolean(ad.posterImageUrl));

  const sampleProviderSlide: ManagedPromoAd = {
    id: 'sample_provider_poster_preview',
    adType: 'poster',
    posterImageUrl: '',
    tagEn: 'Sample Ad Preview',
    tagTe: 'నమూనా ప్రకటన',
    titleEn: 'Sri Sai Electrical Works',
    titleTe: 'శ్రీ సాయి ఎలక్ట్రికల్ వర్క్స్',
    subtitleEn: 'Fast, safe & reliable home electrical services.',
    subtitleTe: 'వేగవంతమైన మరియు సురక్షితమైన ఎలక్ట్రికల్ సేవలు.',
    badgeBg: 'bg-amber-400/20 text-amber-200 border-amber-300/40',
    gradient: 'from-[#0B1F44] via-[#12396E] to-[#1D4E89]',
    borderAccent: 'border-amber-300/40',
    locationEn: 'Local Hub',
    locationTe: 'స్థానిక కేంద్రం',
    phone: providers[0]?.phone || '9849123456',
    rating: '4.9',
    isActive: true,
    targetRoles: ['guest', 'customer', 'provider', 'business', 'property_owner'],
    targetVillageIds: ['all'],
  };

  const visibleAds: ManagedPromoAd[] =
    baseAds.length > 0
      ? [defaultPromoSlide, ...baseAds]
      : [defaultPromoSlide, sampleProviderSlide];

  const postAdHref =
    role === 'provider'
      ? '/dashboard/provider?tab=promote'
      : role === 'business'
      ? '/dashboard/business?tab=promote'
      : role === 'property_owner'
      ? '/dashboard/property-owner?tab=promote'
      : '/auth/register?role=provider';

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

  const getAdDetailHref = (ad: ManagedPromoAd): string => {
    const cleanPhone = (ad.phone || '').replace(/\D/g, '').slice(-10);
    if (cleanPhone) {
      const matchedProvider = providers.find(
        (p) => (p.phone || '').replace(/\D/g, '').slice(-10) === cleanPhone
      );
      if (matchedProvider) return `/services/${matchedProvider.id}`;
      const matchedBusiness = businesses.find(
        (b) => (b.phone || '').replace(/\D/g, '').slice(-10) === cleanPhone
      );
      if (matchedBusiness) return `/businesses/${matchedBusiness.id}`;
    }
    return '/services';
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

      {/* Main Horizontal Sliding Carousel — Responsive Full-Width Banner */}
      <div
        className="relative overflow-hidden rounded-3xl shadow-xl w-full min-h-[214px] aspect-[16/10] sm:aspect-auto sm:h-[300px] md:h-[340px]"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="flex h-full transition-transform duration-700 ease-out will-change-transform"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {visibleAds.map((ad, idx) => {
            if (ad.id === 'default_promote_business_poster') {
              return (
                <div
                  key={ad.id}
                  className="w-full h-full shrink-0 relative rounded-3xl overflow-hidden border-2 border-amber-300/40"
                >
                  <Link
                    href={postAdHref}
                    className="block relative w-full h-full group focus:outline-none"
                    aria-label="Promote Your Business — Post Your Ad Now"
                  >
                    <DefaultPromoBanner
                      counterLabel={`${idx + 1} / ${visibleAds.length}`}
                    />
                  </Link>
                </div>
              );
            }

            if (ad.id === 'sample_provider_poster_preview') {
              const targetHref = providers[0] ? `/services/${providers[0].id}` : '/services';
              return (
                <div
                  key={ad.id}
                  className="w-full h-full shrink-0 relative rounded-3xl overflow-hidden border-2 border-amber-300/35 group"
                >
                  <Link
                    href={targetHref}
                    aria-label="Preview Sri Sai Electrical Works details"
                    className="block w-full h-full"
                  >
                    <SampleProviderPoster />
                  </Link>

                  {/* Slide Counter */}
                  <span className="absolute top-3 right-3 z-20 inline-flex items-center justify-center gap-0.5 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/20 text-[11px] font-black text-white whitespace-nowrap tabular-nums">
                    <span className="text-amber-300">{idx + 1}</span>
                    <span className="text-white/60 mx-0.5">/</span>
                    <span className="text-white/90">{visibleAds.length}</span>
                  </span>

                  {/* Only Call & WhatsApp Contact Buttons */}
                  <div className="absolute bottom-2.5 right-2.5 sm:bottom-3 sm:right-3 z-20 flex items-center gap-1.5 sm:gap-2">
                    <a
                      href={`tel:${ad.phone}`}
                      className="btn-shimmer px-3 py-1.5 sm:px-4 sm:py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-[11px] sm:text-xs font-extrabold rounded-full shadow-lg flex items-center gap-1.5"
                    >
                      <Phone className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current shrink-0" />
                      <span>{isTelugu ? 'కాల్' : 'Call'}</span>
                    </a>
                    <a
                      href={`https://wa.me/91${ad.phone}?text=${encodeURIComponent(
                        `Hello, I saw your poster ad '${ad.titleEn}' on A to Z Services.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 sm:px-4 sm:py-2 bg-white hover:bg-slate-100 text-slate-900 text-[11px] sm:text-xs font-extrabold rounded-full shadow-lg flex items-center gap-1.5"
                    >
                      <WhatsAppIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#25D366] shrink-0" />
                      <span>{isTelugu ? 'వాట్సాప్' : 'WhatsApp'}</span>
                    </a>
                  </div>
                </div>
              );
            }

            const isPoster = ad.adType === 'poster' && Boolean(ad.posterImageUrl);

            if (isPoster) {
              return (
                <div
                  key={ad.id}
                  className="w-full h-full shrink-0 relative rounded-3xl overflow-hidden bg-slate-900 border-2 border-white/15 group"
                >
                  <Link
                    href={getAdDetailHref(ad)}
                    aria-label={`View details for ${ad.titleEn}`}
                    className="block w-full h-full"
                  >
                    <SmartImage
                      src={ad.posterImageUrl || ''}
                      alt={ad.titleEn}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-700"
                    />
                  </Link>

                  {/* Slide Counter */}
                  <span className="absolute top-3 right-3 z-20 inline-flex items-center justify-center gap-0.5 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/20 text-[11px] font-black text-white whitespace-nowrap tabular-nums">
                    <span className="text-amber-300">{idx + 1}</span>
                    <span className="text-white/60 mx-0.5">/</span>
                    <span className="text-white/90">{visibleAds.length}</span>
                  </span>

                  {/* Only Call & WhatsApp Contact Buttons */}
                  {ad.phone && (
                    <div className="absolute bottom-3 right-3 z-20 flex items-center gap-2">
                      <a
                        href={`tel:${ad.phone}`}
                        data-tooltip={`Call ${ad.titleEn} directly`}
                        className="btn-shimmer px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-extrabold rounded-full shadow-lg flex items-center gap-1.5"
                      >
                        <Phone className="w-3.5 h-3.5 fill-current shrink-0" />
                        <span>{isTelugu ? 'కాల్' : 'Call'}</span>
                      </a>
                      <a
                        href={`https://wa.me/91${ad.phone}?text=${encodeURIComponent(
                          isTelugu
                            ? `నమస్కారం, ఏ టు జెడ్ సర్వీసెస్ లో మీ '${ad.titleTe}' పోస్టర్ చూశాను.`
                            : `Hello, I saw your poster ad '${ad.titleEn}' on A to Z Services.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-tooltip={`Message ${ad.titleEn} on WhatsApp`}
                        className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-900 text-xs font-extrabold rounded-full shadow-lg flex items-center gap-1.5"
                      >
                        <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366] shrink-0" />
                        <span>{isTelugu ? 'వాట్సాప్' : 'WhatsApp'}</span>
                      </a>
                    </div>
                  )}
                </div>
              );
            }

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

                {/* Poster-First Visual Showcase with Minimal Overlay Info */}
                {isPoster ? (
                  <div className="relative z-10 space-y-2.5">
                    <div className="relative rounded-2xl overflow-hidden border border-white/25 shadow-2xl bg-slate-900 aspect-video group">
                      <Link
                        href={getAdDetailHref(ad)}
                        aria-label={`View details for ${ad.titleEn}`}
                        className="block w-full h-full"
                      >
                        <SmartImage
                          src={ad.posterImageUrl || ''}
                          alt={ad.titleEn}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-700"
                        />
                      </Link>
                      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent pointer-events-none" />
                      <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2 flex-wrap">
                        <Link href={getAdDetailHref(ad)} className="min-w-0 hover:opacity-90 transition-opacity">
                          <h3 className="text-sm sm:text-lg font-black text-white tracking-tight truncate drop-shadow-sm font-telugu">
                            {isTelugu ? ad.titleTe : ad.titleEn}
                          </h3>
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-200">
                            <MapPin className="w-3 h-3 text-amber-300 shrink-0" />
                            <span className="truncate">{isTelugu ? ad.locationTe : ad.locationEn}</span>
                          </span>
                        </Link>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <a
                            href={`tel:${ad.phone}`}
                            data-tooltip={`Call ${ad.titleEn} directly`}
                            className="btn-shimmer px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-extrabold rounded-full shadow-md flex items-center gap-1.5"
                          >
                            <Phone className="w-3.5 h-3.5 fill-current shrink-0" />
                            <span>{isTelugu ? 'కాల్' : 'Call'}</span>
                          </a>
                          <a
                            href={`https://wa.me/91${ad.phone}?text=${encodeURIComponent(
                              isTelugu
                                ? `నమస్కారం, ఏ టు జెడ్ సర్వీసెస్ లో మీ '${ad.titleTe}' పోస్టర్ చూశాను.`
                                : `Hello, I saw your poster ad '${ad.titleEn}' on A to Z Services.`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-tooltip={`Message ${ad.titleEn} on WhatsApp`}
                            className="px-3.5 py-1.5 bg-white hover:bg-slate-100 text-slate-900 text-xs font-extrabold rounded-full shadow-md flex items-center gap-1.5"
                          >
                            <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366] shrink-0" />
                            <span>{isTelugu ? 'వాట్సాప్' : 'WhatsApp'}</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-2">
                    <div className="min-w-0">
                      <h3 className="text-base sm:text-xl font-black text-white tracking-tight truncate drop-shadow-sm font-telugu">
                        {isTelugu ? ad.titleTe : ad.titleEn}
                      </h3>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-amber-200 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                        <span className="truncate">{isTelugu ? ad.locationTe : ad.locationEn}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <a
                        href={`tel:${ad.phone}`}
                        data-tooltip={`Call ${ad.titleEn} directly`}
                        className="btn-shimmer px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-extrabold rounded-full shadow-md flex items-center gap-1.5"
                      >
                        <Phone className="w-3.5 h-3.5 fill-current shrink-0" />
                        <span>{isTelugu ? 'కాల్' : 'Call'}</span>
                      </a>

                      <a
                        href={`https://wa.me/91${ad.phone}?text=${encodeURIComponent(
                          isTelugu
                            ? `నమస్కారం, ఏ టు జెడ్ సర్వీసెస్ లో మీ '${ad.titleTe}' ప్రకటన చూశాను.`
                            : `Hello, I saw your ad '${ad.titleEn}' on A to Z Services.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-tooltip={`Message ${ad.titleEn} on WhatsApp`}
                        className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-900 text-xs font-extrabold rounded-full shadow-md flex items-center gap-1.5"
                      >
                        <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366] shrink-0" />
                        <span>{isTelugu ? 'వాట్సాప్' : 'WhatsApp'}</span>
                      </a>

                      {ad.externalLink && (
                        <a
                          href={ad.externalLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black rounded-full shadow-md inline-flex items-center gap-1"
                        >
                          <span>Visit</span>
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

      </div>

      {/* Carousel Indicator Dots — Cleanly Below Banner */}
      {visibleAds.length > 1 && (
        <div className="mt-2.5 flex justify-center items-center gap-1.5">
          {visibleAds.map((ad, idx) => (
            <button
              key={ad.id}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                idx === currentIndex
                  ? 'w-7 bg-primary shadow-xs'
                  : 'w-2 bg-slate-300 hover:bg-slate-400'
              }`}
            />
          ))}
        </div>
      )}

      <PaidAdsShowcase />
    </section>
  );
};
