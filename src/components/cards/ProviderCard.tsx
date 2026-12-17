'use client';

import React, { useState } from 'react';
import { ServiceProvider } from '@/data/types';
import { useLanguage } from '@/context/LanguageContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { EnquiryModal } from '../common/EnquiryModal';
import { SmartImage } from '../common/SmartImage';
import { WhatsAppIcon } from '../common/WhatsAppIcon';
import {
  Phone,
  Star,
  ShieldCheck,
  MapPin,
  Clock,
  Heart,
  Send,
  Wrench,
  CheckCircle,
} from 'lucide-react';
import Link from 'next/link';

interface ProviderCardProps {
  provider: ServiceProvider;
}

export const ProviderCard: React.FC<ProviderCardProps> = ({ provider }) => {
  const { t, isTelugu } = useLanguage();
  const { favorites, toggleFavorite } = useMarketplace();
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);

  const isFavorited = favorites.providers.includes(provider.id);

  const name = isTelugu ? provider.teluguName : provider.name;
  const localArea = isTelugu ? provider.villageTelugu : provider.villageName;
  const category = isTelugu ? provider.categoryTelugu : provider.category;
  const about = isTelugu ? provider.aboutTelugu : provider.about;

  return (
    <>
      <div className="bg-white rounded-3xl border border-slate-200/90 hover:border-primary/40 shadow-card hover:shadow-lift transition-all duration-300 flex flex-col justify-between overflow-hidden group">
        
        {/* Modern Top Accent Strip */}
        <div className="h-1.5 bg-gradient-to-r from-primary via-indigo-500 to-emerald-500 opacity-85" />

        {/* Card Header & Avatar */}
        <div className="p-4 sm:p-5 pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="relative shrink-0">
                <SmartImage
                  src={provider.avatar}
                  alt={provider.name}
                  className="w-15 h-15 sm:w-16 sm:h-16 rounded-2xl object-cover border-2 border-slate-100 shadow-sm group-hover:scale-105 transition-transform"
                />
                {provider.isVerified && (
                  <div
                    className="absolute -bottom-1 -right-1 bg-emerald-600 text-white p-1 rounded-full shadow-md ring-2 ring-white"
                    title={t('common.verified')}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 fill-current text-white" />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-primary/10 text-primary">
                    <Wrench className="w-3 h-3 shrink-0" />
                    <span>{category}</span>
                  </span>
                  {provider.isVerified && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                      <CheckCircle className="w-3 h-3 shrink-0" />
                      <span>{isTelugu ? 'ధృవీకృతం' : 'Verified'}</span>
                    </span>
                  )}
                </div>

                <h3 className="text-base sm:text-lg font-black text-slate-900 mt-1.5 tracking-tight group-hover:text-primary transition-colors leading-snug line-clamp-2">
                  <Link href={`/services/${provider.id}`}>
                    {name}
                  </Link>
                </h3>

                <div className="flex items-center gap-2.5 text-xs text-slate-500 mt-1 flex-wrap">
                  <span className="flex items-center gap-1 font-semibold text-slate-700">
                    <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span>{localArea}</span>
                  </span>
                  <span>•</span>
                  <span className="font-semibold text-slate-700">
                    {provider.experienceYears} {t('common.years')} {t('common.experience')}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => toggleFavorite('providers', provider.id)}
              className={`w-10 h-10 rounded-2xl border transition-colors shrink-0 flex items-center justify-center ${
                isFavorited
                  ? 'bg-rose-50 border-rose-200 text-rose-500'
                  : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-rose-500'
              }`}
              title={isFavorited ? 'Remove from favorites' : 'Save to favorites'}
            >
              <Heart className={`w-4.5 h-4.5 ${isFavorited ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Description */}
          <p className="mt-3 text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
            {about}
          </p>

          {/* Rating & Working hours row */}
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600 flex-wrap gap-2">
            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 font-bold">
                <Star className="w-3.5 h-3.5 text-amber-500 fill-current" />
                <span>{provider.rating}</span>
              </div>
              <span className="text-slate-500 font-medium text-[11px]">
                ({provider.reviewCount} {t('common.reviews')})
              </span>
            </div>

            <div className="flex items-center gap-1 text-[11px] text-slate-500 font-medium">
              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate max-w-[160px]">{isTelugu ? provider.workingHoursTelugu : provider.workingHours}</span>
            </div>
          </div>

          {/* Sample service tags (No price clutter) */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {provider.services.slice(0, 2).map((srv) => (
              <span
                key={srv.id}
                className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80 text-slate-700 text-[11px] font-semibold"
              >
                {isTelugu ? srv.teluguName : srv.name}
              </span>
            ))}
          </div>
        </div>

        {/* Clean Action Buttons (No phone numbers rendered in text) */}
        <div className="p-4 pt-3 bg-slate-50/80 border-t border-slate-100 grid grid-cols-3 gap-2">
          <a
            href={`tel:${provider.phone}`}
            aria-label={`Call ${provider.name}`}
            className="btn-shimmer btn-cta-glow min-h-[42px] px-2.5 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-extrabold rounded-xl shadow-xs flex items-center justify-center gap-1.5"
          >
            <Phone className="w-3.5 h-3.5 fill-current shrink-0" />
            <span>{t('common.callNow')}</span>
          </a>

          <a
            href={`https://wa.me/91${provider.whatsapp}?text=${encodeURIComponent(
              isTelugu 
                ? `నమస్కారం ${provider.teluguName} గారు, నేను A to Z Services పోర్టల్ లో మీ వివరాలు చూసి సంప్రదిస్తున్నాను.` 
                : `Hello ${provider.name}, I found your contact on A to Z Services portal and need your service.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-cta-glow min-h-[42px] px-2.5 py-2 bg-[#25D366] hover:bg-[#1fb857] text-white text-xs font-extrabold rounded-xl shadow-xs flex items-center justify-center gap-1.5"
          >
            <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
            <span>{t('common.whatsapp')}</span>
          </a>

          <button
            type="button"
            onClick={() => setEnquiryModalOpen(true)}
            className="btn-cta-glow min-h-[42px] px-2.5 py-2 bg-white hover:bg-slate-100 text-slate-900 border border-slate-300 text-xs font-extrabold rounded-xl flex items-center justify-center gap-1"
          >
            <Send className="w-3.5 h-3.5 text-primary shrink-0" />
            <span>{isTelugu ? 'బుక్' : 'Book'}</span>
          </button>
        </div>
      </div>

      <EnquiryModal
        isOpen={enquiryModalOpen}
        onClose={() => setEnquiryModalOpen(false)}
        target={{
          id: provider.id,
          type: 'provider',
          name: isTelugu ? provider.teluguName : provider.name,
          villageId: provider.villageId,
          villageName: localArea,
          defaultService: isTelugu ? provider.services[0]?.teluguName : provider.services[0]?.name,
        }}
      />
    </>
  );
};
