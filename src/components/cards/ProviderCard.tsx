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
  ArrowRight,
  Award,
} from 'lucide-react';
import Link from 'next/link';

interface ProviderCardProps {
  provider: ServiceProvider;
}

export const ProviderCard: React.FC<ProviderCardProps> = ({ provider }) => {
  const { t, isTelugu } = useLanguage();
  const { favorites, toggleFavorite, bookingCounts, initiateContactLead } = useMarketplace();
  const bookedCount = bookingCounts[provider.id] || 0;
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);

  const isFavorited = favorites.providers.includes(provider.id);

  const name = isTelugu ? provider.teluguName : provider.name;
  const localArea = isTelugu ? provider.villageTelugu : provider.villageName;
  const category = isTelugu ? provider.categoryTelugu : provider.category;
  const about = isTelugu ? provider.aboutTelugu : provider.about;

  // Show strictly up to 3 provider-selected featured services (or top 3 if none configured)
  const featuredServices = React.useMemo(() => {
    if (provider.featuredServiceIds && provider.featuredServiceIds.length > 0) {
      const picked = provider.services.filter((s) =>
        provider.featuredServiceIds!.includes(s.id)
      );
      if (picked.length > 0) return picked.slice(0, 3);
    }
    return provider.services.slice(0, 3);
  }, [provider.services, provider.featuredServiceIds]);

  return (
    <>
      <div className="card-interactive h-full bg-white rounded-3xl border border-slate-200/90 hover:border-primary/40 shadow-card hover:shadow-lift flex flex-col overflow-hidden group">
        
        {/* Modern Top Accent Strip */}
        <div className="h-1.5 bg-gradient-to-r from-primary via-indigo-500 to-emerald-500 opacity-90" />

        {/* Card Header & Avatar */}
        <div className="p-4 sm:p-5 pb-3">
          <div className="flex items-start gap-3">
            {/* Fixed-size avatar (w-16 h-16) — never squishes flex text on mobile */}
            <div className="relative w-16 h-16 sm:w-20 sm:h-20 shrink-0">
              <SmartImage
                src={provider.avatar}
                alt={provider.name}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-slate-100 shadow-sm group-hover:scale-105 transition-transform duration-300"
              />
              {provider.isVerified && (
                <div
                  className="absolute -bottom-1.5 -right-1.5 bg-emerald-600 text-white p-1 rounded-full shadow-md ring-2 ring-white"
                  title={t('common.verified')}
                >
                  <ShieldCheck className="w-3.5 h-3.5 fill-current text-white" />
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-primary/10 text-primary">
                    <Wrench className="w-3 h-3 shrink-0" />
                    <span className="truncate max-w-[120px] sm:max-w-none">{category}</span>
                  </span>
                  {provider.isVerified && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                      <CheckCircle className="w-3 h-3 shrink-0" />
                      <span>{isTelugu ? 'ధృవీకృతం' : 'Verified'}</span>
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => toggleFavorite('providers', provider.id)}
                  className={`w-9 h-9 rounded-xl border transition-all shrink-0 flex items-center justify-center active:scale-90 ${
                    isFavorited
                      ? 'bg-rose-50 border-rose-200 text-rose-500 shadow-2xs'
                      : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-rose-500'
                  }`}
                  title={isFavorited ? 'Remove from favorites' : 'Save to favorites'}
                >
                  <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
                </button>
              </div>

              <h3 className="text-base sm:text-lg font-black text-slate-900 mt-1.5 tracking-tight group-hover:text-primary transition-colors leading-snug line-clamp-2">
                <Link href={`/services/${provider.id}`}>
                  {name}
                </Link>
              </h3>

              <div className="flex items-center gap-2 text-xs text-slate-500 mt-1 flex-wrap">
                <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                  <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                  <span>{localArea}</span>
                </span>
                <span className="text-slate-300">•</span>
                <span className="font-semibold text-slate-700">
                  {provider.experienceYears} {t('common.years')} {t('common.experience')}
                </span>
              </div>
            </div>
          </div>

          {/* Description */}
          <p className="mt-3 text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
            {about}
          </p>

          {/* Rating & Working hours row (Zero truncation on mobile!) */}
          <div className="mt-3 pt-3 border-t border-slate-100 space-y-2 text-xs text-slate-600">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5">
                <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 font-bold">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-current" />
                  <span>{provider.rating}</span>
                </div>
                <span className="text-slate-500 font-medium text-[11px]">
                  ({provider.reviewCount} {t('common.reviews')}) • {bookedCount} {isTelugu ? 'బుకింగ్స్' : 'Booked'}
                </span>
              </div>

              <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/80">
                {isTelugu ? 'అందుబాటులో ఉంది' : 'Available'}
              </span>
            </div>

            <div className="flex items-start gap-1.5 text-[11px] text-slate-600 font-semibold bg-slate-50/80 px-2.5 py-1.5 rounded-xl border border-slate-200/60">
              <Clock className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
              <span className="leading-snug">{isTelugu ? provider.workingHoursTelugu : provider.workingHours}</span>
            </div>
          </div>

          {/* Top-3 Provider-Selected Featured Services & Starting Prices */}
          {featuredServices.length > 0 && (
            <div className="mt-3 pt-3 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-slate-400">
                <span className="inline-flex items-center gap-1 text-primary">
                  <Award className="w-3 h-3 text-amber-500" />
                  <span>{isTelugu ? 'ప్రధాన సేవలు' : 'Top Featured Services'}</span>
                </span>
                <span className="text-emerald-700">{isTelugu ? 'ప్రారంభ ధరలు' : 'Starts From'}</span>
              </div>
              <div className="space-y-1.5">
                {featuredServices.map((srv) => (
                  <div
                    key={srv.id}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-50/90 hover:bg-blue-50/40 border border-slate-200/80 flex items-center justify-between gap-2 text-[11px] transition-colors"
                  >
                    <span className="font-bold text-slate-800 truncate flex items-center gap-1.5 min-w-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                      <span className="truncate">{isTelugu ? srv.teluguName : srv.name}</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-emerald-50 border border-emerald-200/90 text-emerald-700 font-black whitespace-nowrap shrink-0">
                      {srv.price}
                    </span>
                  </div>
                ))}
              </div>

              <Link
                href={`/services/${provider.id}#services-list`}
                className="w-full py-1.5 px-3 rounded-xl bg-primary/6 hover:bg-primary text-primary hover:text-white border border-primary/15 text-[11px] font-black flex items-center justify-between transition-colors group/viewall"
              >
                <span>
                  {isTelugu
                    ? `అన్ని సేవలు చూడండి (${provider.services.length})`
                    : `View All Services (${provider.services.length})`}
                </span>
                <ArrowRight className="w-3.5 h-3.5 group-hover/viewall:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          )}
        </div>

        {/* Clean Action Buttons (Stacks cleanly on narrow 320px phones; 3-column on sm+) */}
        <div className="mt-auto p-3 sm:p-4 pt-3 bg-slate-50/80 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() =>
              void initiateContactLead({
                interactionType: 'call',
                targetType: 'provider',
                targetId: provider.id,
                targetName: provider.name,
                listingId: provider.id,
                villageId: provider.villageId,
                villageName: provider.villageName,
                serviceRequested: provider.services[0]?.name || provider.category,
                phone: `${provider.callingCountryCode || '+91'}${provider.phone}`,
              })
            }
            aria-label={`Call ${provider.name}`}
            className="btn-shimmer btn-cta-glow min-h-[42px] px-2.5 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-extrabold rounded-xl shadow-xs flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Phone className="w-3.5 h-3.5 fill-current shrink-0" />
            <span>{t('common.callNow')}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              void initiateContactLead({
                interactionType: 'whatsapp',
                targetType: 'provider',
                targetId: provider.id,
                targetName: provider.name,
                listingId: provider.id,
                villageId: provider.villageId,
                villageName: provider.villageName,
                serviceRequested: provider.services[0]?.name || provider.category,
                phone: `${provider.whatsappCountryCode || '+91'}${provider.whatsapp || provider.phone}`,
                whatsappMessage: isTelugu
                  ? `నమస్కారం ${provider.teluguName} గారు, నేను A to Z Services పోర్టల్ లో మీ వివరాలు చూసి సంప్రదిస్తున్నాను.`
                  : `Hello ${provider.name}, I found your contact on A to Z Services portal and need your service.`,
              })
            }
            aria-label={`WhatsApp ${provider.name}`}
            className="btn-cta-glow min-h-[42px] px-2.5 py-2 bg-[#25D366] hover:bg-[#1fb857] text-white text-xs font-extrabold rounded-xl shadow-xs flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
            <span>{t('common.whatsapp')}</span>
          </button>

          <button
            type="button"
            onClick={() => setEnquiryModalOpen(true)}
            className="col-span-2 sm:col-span-1 btn-cta-glow min-h-[42px] px-2.5 py-2 bg-white hover:bg-slate-100 text-slate-900 border border-slate-300 text-xs font-extrabold rounded-xl flex items-center justify-center gap-1 whitespace-nowrap"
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
