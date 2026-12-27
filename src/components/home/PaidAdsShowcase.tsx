'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { useLocation } from '@/context/LocationContext';
import { useAuth } from '@/context/AuthContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { SmartImage } from '@/components/common/SmartImage';
import { AppCard } from '@/components/common/AppCard';
import { WhatsAppIcon } from '@/components/common/WhatsAppIcon';
import {
  MapPin,
  Phone,
  Send,
  Sparkles,
  Tag,
  X,
  CheckCircle2,
  ExternalLink,
  Eye,
} from 'lucide-react';
import type { PaidAdvertisementRecord } from '@/lib/db/paidAds';

export const PaidAdsShowcase: React.FC = () => {
  const { selectedVillageId } = useLocation();
  const { currentUser } = useAuth();
  const { providers, businesses } = useMarketplace();
  const [ads, setAds] = useState<PaidAdvertisementRecord[]>([]);

  const getAdvertiserDetailHref = (ad: PaidAdvertisementRecord): string => {
    const cleanPhone = (ad.contactPhone || '').replace(/\D/g, '').slice(-10);
    if (ad.advertiserRole === 'provider') {
      const matched = providers.find(
        (p) =>
          p.id === ad.advertiserId ||
          (cleanPhone && (p.phone || '').replace(/\D/g, '').slice(-10) === cleanPhone)
      );
      return `/services/${matched ? matched.id : ad.advertiserId}`;
    }
    if (ad.advertiserRole === 'business') {
      const matched = businesses.find(
        (b) =>
          b.id === ad.advertiserId ||
          (cleanPhone && (b.phone || '').replace(/\D/g, '').slice(-10) === cleanPhone)
      );
      return `/businesses/${matched ? matched.id : ad.advertiserId}`;
    }
    if (ad.advertiserRole === 'property_owner') {
      return '/properties';
    }
    return '/services';
  };
  const [selectedAd, setSelectedAd] = useState<PaidAdvertisementRecord | null>(null);
  const [enquiryAd, setEnquiryAd] = useState<PaidAdvertisementRecord | null>(null);

  const [leadName, setLeadName] = useState(currentUser?.name || '');
  const [contactPhone, setContactPhone] = useState(currentUser?.phone || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [message, setMessage] = useState('');
  const [consentShared, setConsentShared] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch(
          `/api/paid-ads?villageId=${encodeURIComponent(selectedVillageId || 'all')}`,
          { cache: 'no-store' }
        );
        const data = await res.json();
        if (active && res.ok && Array.isArray(data.items)) {
          setAds(data.items);
          data.items.slice(0, 6).forEach((ad: PaidAdvertisementRecord) => {
            void fetch('/api/paid-ads/track', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ adId: ad.id, eventType: 'impression' }),
            }).catch(() => {});
          });
        }
      } catch {
        // ignore
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [selectedVillageId]);

  if (ads.length === 0) return null;

  const trackClick = (adId: string) => {
    void fetch('/api/paid-ads/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ adId, eventType: 'click' }),
    }).catch(() => {});
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enquiryAd) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/paid-ads/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adId: enquiryAd.id,
          leadName,
          contactPhone,
          email: email || undefined,
          message,
          consentShared,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Could not send enquiry.' });
        return;
      }
      setFeedback({ type: 'success', text: 'Enquiry sent! The advertiser will contact you shortly.' });
      setMessage('');
      setTimeout(() => {
        setEnquiryAd(null);
        setFeedback(null);
      }, 1400);
    } catch {
      setFeedback({ type: 'error', text: 'Network error while sending enquiry.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-4 space-y-3">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-3.5 h-3.5" />
          </span>
          <div>
            <h3 className="text-sm sm:text-base font-black text-slate-900">
              Promoted Local Businesses & Offers
            </h3>
            <p className="text-[11px] text-slate-500 font-medium">
              Verified partner promotions across services, shops & properties
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {ads.map((ad) => (
          <AppCard key={ad.id} className="flex flex-col justify-between h-full">
            <div className="space-y-3">
              <Link
                href={getAdvertiserDetailHref(ad)}
                onClick={() => trackClick(ad.id)}
                className="block relative aspect-video rounded-2xl overflow-hidden bg-slate-100 border border-amber-200/70 group cursor-pointer"
                aria-label={`View details for ${ad.entityName || ad.title}`}
              >
                <SmartImage
                  src={ad.posterImageUrl}
                  alt={ad.title}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                />
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#0F172A]/85 text-amber-300 text-[10px] font-black uppercase">
                  {ad.category}
                </span>
                {ad.specialOffers && (
                  <span className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-black flex items-center gap-1 shadow-sm">
                    <Tag className="w-3 h-3" />
                    {ad.specialOffers}
                  </span>
                )}
              </Link>

              <div>
                <p className="text-[11px] font-extrabold text-amber-700 uppercase tracking-wider truncate">
                  {ad.entityName}
                </p>
                <h4 className="text-sm font-black text-slate-900 line-clamp-1 mt-0.5">{ad.title}</h4>
                <p className="text-xs text-slate-600 line-clamp-2 mt-1 leading-snug">
                  {ad.shortDescription}
                </p>
                <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-2 font-semibold">
                  <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                  <span className="truncate">
                    {ad.areaLocality}, {ad.cityTown}, {ad.district}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-3 mt-3 border-t border-amber-200/60">
              <button
                type="button"
                onClick={() => {
                  trackClick(ad.id);
                  setSelectedAd(ad);
                }}
                className="px-3 py-2 rounded-full bg-white border border-amber-300 hover:bg-amber-50 text-slate-800 text-[11px] font-black flex items-center gap-1 transition-colors"
              >
                <Eye className="w-3.5 h-3.5 text-amber-600" />
                <span>View Details</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  trackClick(ad.id);
                  setEnquiryAd(ad);
                  setFeedback(null);
                }}
                className="flex-1 py-2 px-3 rounded-full bg-[#0F172A] hover:bg-[#1E293B] text-white text-[11px] font-black flex items-center justify-center gap-1.5 shadow-sm transition-all"
              >
                <Send className="w-3 h-3 text-amber-300" />
                <span>Enquire Now</span>
              </button>
            </div>
          </AppCard>
        ))}
      </div>

      {/* View Details Modal */}
      {selectedAd &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-xs overflow-y-auto p-4 sm:p-6 flex items-center justify-center">
            <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-6 border border-amber-200 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto my-auto">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black uppercase">
                  {selectedAd.category}
                </span>
                <h3 className="text-lg font-black text-slate-900 mt-1">{selectedAd.title}</h3>
                <p className="text-xs font-bold text-slate-500">{selectedAd.entityName}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAd(null)}
                className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="h-48 rounded-2xl overflow-hidden bg-slate-100">
              <SmartImage
                src={selectedAd.posterImageUrl}
                alt={selectedAd.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-2 text-xs text-slate-700">
              <p className="font-black text-slate-900">{selectedAd.headline}</p>
              <p className="leading-relaxed">{selectedAd.detailedDescription}</p>
              <p>
                <strong>Promoted Services / Products:</strong> {selectedAd.promotedItems}
              </p>
              <p>
                <strong>Location:</strong> {selectedAd.areaLocality}, {selectedAd.cityTown},{' '}
                {selectedAd.district}, {selectedAd.state}
              </p>
              {selectedAd.websiteOrSocialLink && (
                <a
                  href={selectedAd.websiteOrSocialLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-primary font-bold hover:underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Visit Website / Social</span>
                </a>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
              <a
                href={`tel:${selectedAd.contactPhone}`}
                onClick={() => trackClick(selectedAd.id)}
                className="px-4 py-2 rounded-full bg-emerald-600 text-white text-xs font-black flex items-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call Now</span>
              </a>
              <a
                href={`https://wa.me/91${selectedAd.whatsappNumber.replace(/\D/g, '').slice(-10)}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackClick(selectedAd.id)}
                className="px-4 py-2 rounded-full bg-[#25D366] text-white text-xs font-black flex items-center gap-1.5"
              >
                <WhatsAppIcon className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  const target = selectedAd;
                  setSelectedAd(null);
                  setEnquiryAd(target);
                }}
                className="flex-1 py-2 px-4 rounded-full bg-[#0F172A] text-amber-300 text-xs font-black flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Enquire Now</span>
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Enquiry / Lead Modal */}
      {enquiryAd &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-xs overflow-y-auto p-4 sm:p-6 flex items-center justify-center">
            <form
              onSubmit={handleEnquirySubmit}
              className="bg-white rounded-3xl max-w-md w-full p-5 sm:p-6 border border-amber-200 shadow-2xl space-y-4 my-auto"
            >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-700">
                  Direct Advertisement Enquiry
                </span>
                <h3 className="text-base font-black text-slate-900 mt-0.5">{enquiryAd.title}</h3>
                <p className="text-xs text-slate-500">{enquiryAd.entityName}</p>
              </div>
              <button
                type="button"
                onClick={() => setEnquiryAd(null)}
                className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {feedback && (
              <div
                className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${
                  feedback.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}
              >
                {feedback.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                <span>{feedback.text}</span>
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-extrabold text-slate-700 uppercase block mb-1">
                  Your Name *
                </label>
                <input
                  required
                  type="text"
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="text-[11px] font-extrabold text-slate-700 uppercase block mb-1">
                  Mobile Number *
                </label>
                <input
                  required
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="text-[11px] font-extrabold text-slate-700 uppercase block mb-1">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="text-[11px] font-extrabold text-slate-700 uppercase block mb-1">
                  Enquiry Message *
                </label>
                <textarea
                  required
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe what you need..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm outline-none focus:border-primary"
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-600 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentShared}
                  onChange={(e) => setConsentShared(e.target.checked)}
                  className="rounded accent-primary"
                />
                <span>I consent to share my contact details with {enquiryAd.entityName}.</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-full bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-black shadow-md disabled:opacity-60"
            >
              {submitting ? 'Sending Enquiry...' : 'Submit Enquiry'}
            </button>
          </form>
        </div>,
        document.body
      )}
    </div>
  );
};
