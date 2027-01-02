'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { BadgePercent, Copy, Check, ArrowRight, Clock, Tag } from 'lucide-react';
import type { SpecialOffer } from '@/data/types';
import { useAuth } from '@/context/AuthContext';
import { useLocation } from '@/context/LocationContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { formatRemainingCountdown } from '@/utils/couponDisplay';

interface SpecialOffersBannerProps {
  compact?: boolean;
}

export const SpecialOffersBanner: React.FC<SpecialOffersBannerProps> = ({ compact = false }) => {
  const { role, currentUser } = useAuth();
  const { selectedVillageId } = useLocation();
  const { showToast } = useMarketplace();

  const [offers, setOffers] = useState<SpecialOffer[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const effectiveVillageId =
    selectedVillageId && selectedVillageId !== 'all'
      ? selectedVillageId
      : currentUser?.villageId || '';

  const loadOffers = useCallback(async () => {
    try {
      const qs = new URLSearchParams();
      if (effectiveVillageId) qs.set('villageId', effectiveVillageId);
      const res = await fetch(`/api/special-offers?${qs.toString()}`, { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json().catch(() => ({}));
      if (Array.isArray(data.items)) {
        setOffers(data.items);
      }
    } catch {
      // Silently preserve existing banners on transient network errors
    }
  }, [effectiveVillageId]);

  useEffect(() => {
    void loadOffers();

    // Dynamic real-time refresh every 30s, on focus/visibility, and on broadcast event
    const interval = setInterval(() => void loadOffers(), 30_000);
    const onFocus = () => void loadOffers();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') void loadOffers();
    };
    const onCustom = () => void loadOffers();

    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('a2z:special-offers-updated', onCustom);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('a2z:special-offers-updated', onCustom);
    };
  }, [loadOffers, role, currentUser?.id]);

  if (offers.length === 0) return null;

  const handleCopy = (offer: SpecialOffer) => {
    if (!offer.promoCode) return;
    navigator.clipboard.writeText(offer.promoCode).catch(() => {});
    setCopiedId(offer.id);
    showToast('success', 'Promo Code Copied', `Code ${offer.promoCode} copied to clipboard.`);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <section className={compact ? 'my-4' : 'my-5'} aria-label="Special Offers and Discounts">
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-black text-slate-900">
          <span className="w-6 h-6 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
            <BadgePercent className="w-3.5 h-3.5" />
          </span>
          <span>Special Offers &amp; Discounts</span>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-black">
          {offers.length} Live
        </span>
      </div>

      <div className={`grid gap-3 ${offers.length === 1 ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
        {offers.map((offer) => (
          <div
            key={offer.id}
            className="rounded-2xl sm:rounded-3xl bg-gradient-to-r from-[#0F172A] via-[#174A7E] to-[#0F3D5E] text-white p-3.5 sm:p-5 shadow-md border border-white/10 flex flex-col justify-between gap-3 min-w-0"
          >
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] sm:text-[11px] font-black shadow-xs">
                  {offer.discountLabel}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-white/80">
                  <Clock className="w-3 h-3 shrink-0" />
                  <span>{formatRemainingCountdown(offer.expiresAt)}</span>
                </span>
              </div>

              <h3 className="text-sm sm:text-base font-black tracking-tight break-words">
                {offer.title}
              </h3>
              {offer.description && (
                <p className="text-[11px] sm:text-xs text-white/85 leading-relaxed break-words">
                  {offer.description}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/15">
              {offer.promoCode ? (
                <button
                  type="button"
                  onClick={() => handleCopy(offer)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-amber-300 font-mono text-[11px] font-black transition-colors"
                >
                  <Tag className="w-3 h-3 shrink-0" />
                  <span>{offer.promoCode}</span>
                  {copiedId === offer.id ? (
                    <Check className="w-3.5 h-3.5 text-emerald-300" />
                  ) : (
                    <Copy className="w-3 h-3 text-white/80" />
                  )}
                </button>
              ) : (
                <span />
              )}

              {offer.ctaUrl && (
                <Link
                  href={offer.ctaUrl}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-black transition-colors shrink-0"
                >
                  <span>{offer.ctaLabel || 'Explore Offer'}</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
