'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { EnquiryModal } from '@/components/common/EnquiryModal';
import { SmartImage } from '@/components/common/SmartImage';
import { WhatsAppIcon } from '@/components/common/WhatsAppIcon';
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
  ArrowLeft,
  Award,
} from 'lucide-react';

export default function ProviderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { t, isTelugu } = useLanguage();
  const { providers, favorites, toggleFavorite, initiateContactLead } = useMarketplace();
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);

  const providerId = params?.id as string;
  const provider = providers.find((p) => p.id === providerId);

  if (!provider) {
    return (
      <div className="bg-surface-bg min-h-screen py-16 px-4 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-amber-200/80 shadow-md text-center space-y-4">
          <h1 className="text-lg font-black text-slate-900">
            {isTelugu ? 'ప్రొఫైల్ అందుబాటులో లేదు' : 'Provider Profile Unavailable'}
          </h1>
          <p className="text-xs text-slate-500">
            {isTelugu
              ? 'ఈ నిపుణుడి మెంబర్‌షిప్ యాక్టివ్‌గా లేదు లేదా ప్రొఫైల్ అందుబాటులో లేదు.'
              : 'This provider profile is currently hidden because their membership is inactive or unavailable.'}
          </p>
          <button
            type="button"
            onClick={() => router.push('/services')}
            className="px-5 py-2.5 rounded-full bg-[#0F172A] text-amber-300 text-xs font-black"
          >
            {isTelugu ? 'సేవలకు తిరిగి వెళ్లండి' : 'Browse Active Providers'}
          </button>
        </div>
      </div>
    );
  }

  const isFavorited = favorites.providers.includes(provider.id);

  const name = isTelugu ? provider.teluguName : provider.name;
  const localArea = isTelugu ? provider.villageTelugu : provider.villageName;
  const category = isTelugu ? provider.categoryTelugu : provider.category;
  const about = isTelugu ? provider.aboutTelugu : provider.about;

  return (
    <div className="bg-surface-bg min-h-screen py-6 sm:py-10 pb-24">
      <div className="max-w-5xl mx-auto px-2.5 sm:px-6 lg:px-8">
        
        {/* Back Link */}
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-600 hover:text-primary transition-colors mb-5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isTelugu ? 'తిరిగి సేవలకు వెళ్ళండి' : 'Back to Services'}</span>
        </button>

        {/* Redesigned Modern Provider Profile Card (No exposed phone numbers, unified alignment) */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-card overflow-hidden mb-8">
          {/* Subtle Top Accent Banner */}
          <div className="h-3 bg-gradient-to-r from-primary via-indigo-600 to-emerald-500" />

          <div className="p-5 sm:p-8 relative">
            {/* Top-Right Save Bookmark Button */}
            <button
              type="button"
              onClick={() => toggleFavorite('providers', provider.id)}
              aria-label={isFavorited ? 'Remove from saved' : 'Save provider'}
              className={`btn-cta-glow absolute top-5 right-5 sm:top-7 sm:right-7 px-3.5 py-2 rounded-2xl border text-xs font-extrabold flex items-center gap-1.5 shadow-2xs ${
                isFavorited
                  ? 'bg-rose-50 border-rose-200 text-rose-600'
                  : 'bg-slate-50 hover:bg-rose-50 border-slate-200 text-slate-600 hover:text-rose-600'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
              <span>{isFavorited ? (isTelugu ? 'సేవ్ చేయబడింది' : 'Saved') : (isTelugu ? 'సేవ్' : 'Save')}</span>
            </button>

            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-6 pr-0 sm:pr-24 text-center sm:text-left">
              <div className="relative shrink-0">
                <SmartImage
                  src={provider.avatar}
                  alt={provider.name}
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover border-4 border-slate-100 shadow-md"
                />
                {provider.isVerified && (
                  <div
                    className="absolute -bottom-2 -right-2 bg-emerald-600 text-white p-1.5 rounded-xl shadow-md ring-2 ring-white"
                    title={t('common.verified')}
                  >
                    <ShieldCheck className="w-4 h-4 fill-current" />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap mb-2">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-primary/10 text-primary inline-flex items-center gap-1.5">
                    <Wrench className="w-3.5 h-3.5" />
                    <span>{category}</span>
                  </span>
                  {provider.isVerified && (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80 inline-flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>{isTelugu ? 'లోకల్ అడ్మిన్ ధృవీకరణ' : 'Local Admin Verified'}</span>
                    </span>
                  )}
                </div>

                <h1 className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight leading-snug">
                  {name}
                </h1>

                <div className="flex items-center justify-center sm:justify-start gap-3 sm:gap-4 text-xs sm:text-sm text-slate-600 mt-2.5 flex-wrap">
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-800 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/60">
                    <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span>{localArea}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-800 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/60">
                    <Award className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>{provider.experienceYears} {t('common.years')} {t('common.experience')}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 font-black">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-current shrink-0" />
                    <span>{provider.rating}</span>
                    <span className="font-semibold text-xs text-amber-800/80">
                      ({provider.reviewCount} {isTelugu ? 'స్థానిక సమీక్షలు' : 'local reviews'})
                    </span>
                  </span>
                </div>
              </div>
            </div>

            {/* Single Unified Contact Action Bar (No duplicate buttons elsewhere on page, no raw phone text) */}
            <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                    serviceRequested: provider.category || 'Service Call Enquiry',
                    phone: `${provider.callingCountryCode || '+91'}${provider.phone}`,
                  })
                }
                aria-label="Call service provider"
                className="btn-shimmer btn-cta-glow py-3.5 px-4 bg-gradient-to-r from-primary to-indigo-700 text-white text-sm font-black rounded-2xl shadow-md flex items-center justify-center gap-2"
              >
                <Phone className="w-4 h-4 fill-current shrink-0" />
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
                    serviceRequested: provider.category || 'WhatsApp Service Enquiry',
                    phone: `${provider.whatsappCountryCode || '+91'}${provider.whatsapp}`,
                    whatsappMessage: isTelugu
                      ? `నమస్కారం ${provider.teluguName} గారు, నేను A to Z Services లో మీ వివరాలు చూసి సంప్రదిస్తున్నాను.`
                      : `Hello ${provider.name}, I found your profile on A to Z Services.`,
                  })
                }
                className="btn-shimmer btn-cta-glow py-3.5 px-4 bg-[#25D366] hover:bg-[#1fb857] text-white text-sm font-black rounded-2xl shadow-md flex items-center justify-center gap-2"
              >
                <WhatsAppIcon className="w-4 h-4 shrink-0" />
                <span>{t('common.whatsapp')}</span>
              </button>

              <button
                type="button"
                onClick={() => setEnquiryModalOpen(true)}
                className="btn-cta-glow py-3.5 px-4 bg-slate-900 hover:bg-slate-800 text-white text-sm font-black rounded-2xl shadow-md flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4 text-amber-300 shrink-0" />
                <span>{t('common.sendEnquiry')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* 2 Column Details: About/Services/Reviews + Clean Info Sidebar (Zero Duplicate Contact Buttons) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
          
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* About & Complete Business Information */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-card space-y-5">
              <div>
                <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                    {isTelugu ? 'పరిచయం & నైపుణ్యాలు' : 'About & Business Details'}
                  </h2>
                  {provider.subcategory && (
                    <span className="px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-xs font-bold">
                      {provider.subcategory}
                    </span>
                  )}
                </div>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                  {about}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-100 text-xs sm:text-sm">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1.5">
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-primary" /> Business Hours
                  </span>
                  {provider.businessSchedule && provider.businessSchedule.length > 0 ? (
                    <div className="space-y-1 text-xs">
                      {provider.businessSchedule.map((d) => (
                        <div key={d.day} className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-700 w-9">{d.day}</span>
                          {d.closed ? (
                            <span className="text-rose-600 font-semibold">Closed</span>
                          ) : (
                            <span className="font-semibold text-slate-900">
                              {d.openTime} – {d.closeTime}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <>
                      <p className="font-bold text-slate-900">
                        {isTelugu ? provider.workingHoursTelugu : provider.workingHours}
                      </p>
                      {provider.workingDays && provider.workingDays.length > 0 && (
                        <p className="text-xs text-slate-600 font-medium">
                          Days: {provider.workingDays.join(', ')}
                        </p>
                      )}
                    </>
                  )}
                </div>

                {(provider.address || provider.city || provider.pincode) && (
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1">
                    <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600" /> Business Address
                    </span>
                    {provider.address && <p className="font-bold text-slate-900">{provider.address}</p>}
                    <p className="text-xs text-slate-600 font-medium">
                      {[provider.city || localArea, provider.state || 'Andhra Pradesh', provider.pincode]
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                  </div>
                )}
              </div>

              {provider.serviceAreas && provider.serviceAreas.length > 0 && (
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 block">
                    Service Areas Covered
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {provider.serviceAreas.map((area) => (
                      <span
                        key={area}
                        className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Services Offered & Starting Prices */}
            <div id="services-list" className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-card scroll-mt-24">
              <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                    {isTelugu ? 'అందించే సేవలు & ప్రారంభ ధరలు' : 'Services Offered & Starting Prices'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isTelugu
                      ? 'ప్రతి సేవకు కనీస ప్రారంభ ధరలు ముందుగానే స్పష్టంగా చూపబడ్డాయి.'
                      : 'Clear minimum starting rates listed directly by the service provider.'}
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-black">
                  {provider.services.length} {isTelugu ? 'సేవలు' : 'Listed Services'}
                </span>
              </div>

              <div className="space-y-3">
                {provider.services.map((srv) => (
                  <div
                    key={srv.id}
                    className="p-4 rounded-2xl bg-slate-50/80 hover:bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary/15 to-indigo-100 text-primary flex items-center justify-center font-black text-xs shrink-0 mt-0.5">
                        ✓
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-extrabold text-sm sm:text-base text-slate-900 leading-snug">
                          {isTelugu ? srv.teluguName : srv.name}
                        </h3>
                        {(srv.description || srv.teluguDescription) && (
                          <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                            {isTelugu ? (srv.teluguDescription || srv.description) : srv.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200/60">
                      <div className="text-left sm:text-right">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                          {isTelugu ? 'ప్రారంభ ధర' : 'Starts From'}
                        </span>
                        <span className="text-sm sm:text-base font-black text-emerald-700">
                          {srv.price}
                          {srv.unit ? (
                            <span className="text-[11px] font-semibold text-slate-500"> / {srv.unit}</span>
                          ) : null}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEnquiryModalOpen(true)}
                        className="px-3.5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-black shadow-2xs transition-colors whitespace-nowrap"
                      >
                        {isTelugu ? 'బుక్ చేయి' : 'Book'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Customer Reviews */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-card">
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight mb-4">
                {isTelugu ? 'స్థానిక కస్టమర్ల అభిప్రాయాలు' : 'Customer Reviews'}
              </h2>

              {provider.reviewsList.length === 0 ? (
                <p className="text-xs sm:text-sm text-slate-500">
                  {isTelugu ? 'ఇంకా సమీక్షలు నమోదు కాలేదు.' : 'Be the first to review after completing your service booking.'}
                </p>
              ) : (
                <div className="space-y-4">
                  {provider.reviewsList.map((rev) => (
                    <div key={rev.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-slate-900">{rev.author}</span>
                        <span className="text-xs text-slate-400">{rev.date}</span>
                      </div>
                      <div className="flex items-center gap-1 text-amber-500">
                        {[...Array(rev.rating)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        &ldquo;{rev.comment}&rdquo;
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Right Sidebar: Clean Service Guarantees & Timings (Zero Duplicate Contact Buttons) */}
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-card sticky top-24 space-y-4">
              <h3 className="text-base sm:text-lg font-black text-slate-900">
                {isTelugu ? 'సేవా భరోసా & వివరాలు' : 'A to Z Services Assurance'}
              </h3>

              <div className="space-y-3 text-xs sm:text-sm">
                <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 flex items-start gap-2.5 text-emerald-900">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">{isTelugu ? '0% కమీషన్ — డైరెక్ట్ పేమెంట్' : '0% Commission • Direct Payment'}</span>
                    <span className="text-[11px] text-emerald-700/90">Pay directly after service completion.</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200/80 flex items-start gap-2.5 text-blue-900">
                  <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">{isTelugu ? 'స్థానికంగా ధృవీకరించబడింది' : 'Locally Verified Professional'}</span>
                    <span className="text-[11px] text-blue-700/90">Aadhaar & local skill background checked.</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 flex items-start gap-2.5 text-amber-900">
                  <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">{isTelugu ? 'పనివేళలు' : 'Working Hours'}</span>
                    <span className="text-[11px] text-amber-800/90">{isTelugu ? provider.workingHoursTelugu : provider.workingHours}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>

      <EnquiryModal
        isOpen={enquiryModalOpen}
        onClose={() => setEnquiryModalOpen(false)}
        target={{
          id: provider.id,
          type: 'provider',
          name: name,
          villageId: provider.villageId,
          villageName: localArea,
          defaultService: isTelugu ? provider.services[0]?.teluguName : provider.services[0]?.name,
        }}
      />
    </div>
  );
}
