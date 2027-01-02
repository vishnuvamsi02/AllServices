'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { MembershipLeadsPanel } from '@/components/dashboard/MembershipLeadsPanel';
import { MembershipActivationBanner } from '@/components/dashboard/MembershipActivationBanner';
import { PromoteBusinessSection } from '@/components/dashboard/PromoteBusinessSection';
import { SpecialOffersBanner } from '@/components/offers/SpecialOffersBanner';
import { AppCard, AppCardChip } from '@/components/common/AppCard';
import { SmartImage } from '@/components/common/SmartImage';
import { WhatsAppIcon } from '@/components/common/WhatsAppIcon';
import { CustomSelect } from '@/components/common/CustomSelect';
import {
  Building2,
  Home,
  MapPin,
  Users,
  CheckCircle2,
  IndianRupee,
  LogIn,
  ShieldCheck,
  Star,
  Phone,
  Clock,
  Tag,
  ArrowRight,
  BedDouble,
} from 'lucide-react';

export default function PropertyOwnerDashboardPage() {
  const { isTelugu } = useLanguage();
  const { currentUser, isLoggedIn, role } = useAuth();
  const { properties, enquiries, updateEnquiryStatus, acceptBooking, rejectBooking } = useMarketplace();

  const isGuest = !isLoggedIn || role === 'guest';
  const [activeTab, setActiveTab] = useState<'leads' | 'properties' | 'promote' | 'membership'>('leads');

  const ownerProperties =
    currentUser?.id && currentUser.id !== 'prop_owner_1'
      ? properties.filter((p) => p.ownerId === currentUser.id)
      : properties.slice(0, 6);
  const propertyEnquiries = enquiries.filter(
    (e) =>
      (currentUser?.id && e.targetId === currentUser.id && e.targetType === 'property') ||
      ownerProperties.some((p) => p.id === e.targetId || (e.listingId && p.id === e.listingId))
  );
  const pendingPropertyEnquiries = propertyEnquiries.filter(
    (e) => e.status !== 'rejected' && e.status !== 'cancelled'
  );

  const stats = [
    {
      label: isTelugu ? 'యాక్టివ్ ఆస్తులు' : 'Active Listings',
      value: ownerProperties.length,
      icon: Building2,
      color: 'text-cyan-700',
      bg: 'bg-cyan-50',
    },
    {
      label: isTelugu ? 'కస్టమర్ ఎంక్వైరీలు' : 'Property Leads',
      value: propertyEnquiries.length,
      icon: Users,
      color: 'text-emerald-700',
      bg: 'bg-emerald-50',
    },
    {
      label: isTelugu ? 'బ్రోకరేజ్ / ఫీజు' : 'Platform Fee',
      value: '0% Fee',
      icon: IndianRupee,
      color: 'text-amber-700',
      bg: 'bg-amber-50',
    },
    {
      label: isTelugu ? 'ధృవీకరించబడిన స్థితి' : 'Owner Status',
      value: isTelugu ? 'యాక్టివ్' : 'Verified',
      icon: ShieldCheck,
      color: 'text-indigo-700',
      bg: 'bg-indigo-50',
    },
  ];

  return (
    <div className="bg-surface-bg pb-12 pt-4 sm:pt-6">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 space-y-6">
        {isGuest && (
          <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 font-bold">
                !
              </div>
              <div>
                <h4 className="text-sm font-black text-amber-950">
                  {isTelugu ? 'ఆస్తి యజమాని ప్రివ్యూ మోడ్' : 'Property Owner Preview Mode'}
                </h4>
                <p className="text-xs text-amber-800">
                  {isTelugu
                    ? 'మీ ఆస్తులు మరియు కస్టమర్ లీడ్‌లను నిర్వహించడానికి లాగిన్ అవ్వండి.'
                    : 'Log in as Property Owner to manage your direct property listings, leads, and membership.'}
                </p>
              </div>
            </div>
            <Link
              href="/auth/login?role=property_owner"
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 shrink-0"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{isTelugu ? 'లాగిన్ చేయండి' : 'Login as Property Owner'}</span>
            </Link>
          </div>
        )}

        {/* Dynamic Targeted Special Offers & Discounts */}
        <SpecialOffersBanner compact />

        {/* Property Owner Hero Header */}
        <MembershipActivationBanner
          role="property_owner"
          onActivateClick={() => setActiveTab('membership')}
        />
        <div className="bg-gradient-to-r from-cyan-800 via-sky-800 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-card">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/15 border-2 border-white/25 flex items-center justify-center shrink-0 shadow-md">
                <Building2 className="w-9 h-9 text-cyan-200" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-full bg-cyan-400/20 border border-cyan-300/30 text-cyan-100 text-[10px] font-black uppercase tracking-wider">
                    {isTelugu ? 'ఆస్తి యజమాని పోర్టల్' : 'Property Owner Portal'}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/30 text-emerald-200 text-[10px] font-black">
                    <ShieldCheck className="w-3 h-3" />
                    0% Fee Direct Listings
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-black mt-1.5">
                  {currentUser?.name || (isTelugu ? 'ఆస్తి యజమాని డాష్‌బోర్డ్' : 'M. Sambasiva Rao (Property Owner)')}
                </h1>
                <p className="text-xs sm:text-sm text-cyan-100/85 flex items-center gap-1.5 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                  <span>{currentUser?.villageName || 'Kaza'} Hub • Direct Rentals, Plots & Commercial Properties</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/properties"
                className="px-4 py-2.5 rounded-full bg-white text-slate-900 text-xs font-black hover:bg-cyan-50 transition-all flex items-center gap-1.5 shadow-sm"
              >
                <Home className="w-3.5 h-3.5 text-cyan-700" />
                <span>{isTelugu ? 'ఆస్తుల జాబితా చూడండి' : 'Browse Properties'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Stats Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {stats.map((st, idx) => {
            const Icon = st.icon;
            return (
              <AppCard key={idx} className="h-full">
                <div className="flex items-center gap-3">
                  <div className={`w-11 h-11 rounded-2xl ${st.bg} ${st.color} flex items-center justify-center shrink-0`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-lg sm:text-xl font-black text-slate-900 block leading-none">
                      {st.value}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500 block mt-1">{st.label}</span>
                  </div>
                </div>
              </AppCard>
            );
          })}
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: 'leads' as const, label: isTelugu ? 'కస్టమర్ లీడ్‌లు' : 'Customer Leads', icon: Users },
            { id: 'properties' as const, label: isTelugu ? 'నా ఆస్తులు' : 'My Properties', icon: Building2 },
            { id: 'promote' as const, label: isTelugu ? 'ప్రకటన పోస్ట్ (₹499)' : 'Promote Business / Ads', icon: Star },
            { id: 'membership' as const, label: isTelugu ? 'మెంబర్‌షిప్ & లీడ్స్' : 'Membership & Lead Pack', icon: Star },
          ].map((tab) => {
            const TabIcon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-black transition-all shrink-0 border ${
                  active
                    ? 'bg-[#0F172A] text-amber-300 border-[#0F172A] shadow-sm'
                    : 'bg-white text-slate-700 border-amber-200/80 hover:border-amber-300'
                }`}
              >
                <TabIcon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
          <Link
            href="/support"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-black transition-all shrink-0 border bg-white text-slate-700 border-slate-200 hover:border-primary hover:text-primary"
          >
            <Star className="w-3.5 h-3.5 text-emerald-600" />
            <span>{isTelugu ? 'సలహాలు & ఫిర్యాదులు' : 'Suggestions & Complaints'}</span>
          </Link>
        </div>

        {activeTab === 'membership' && (
          <MembershipLeadsPanel role="property_owner" />
        )}

        {activeTab === 'promote' && (
          <PromoteBusinessSection
            role="property_owner"
            defaultEntityName={currentUser?.name || 'M. Sambasiva Rao'}
            defaultPhone={currentUser?.phone || '9849890123'}
            defaultVillageId={currentUser?.villageId || 'v_kaza'}
          />
        )}

        {activeTab === 'leads' && (
          <div className="space-y-4">
            <AppCard>
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-amber-200/60">
                <div>
                  <h2 className="text-base font-black text-slate-900">
                    {isTelugu ? 'ఆస్తి ఎంక్వైరీలు & లీడ్‌లు' : 'Incoming Property Enquiries & Leads'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Track direct buyer and tenant enquiries with 0% fee.
                  </p>
                </div>
                <AppCardChip>
                  <Clock className="w-3.5 h-3.5 text-cyan-600" />
                  <span>{propertyEnquiries.length} Total</span>
                </AppCardChip>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mt-4">
                {pendingPropertyEnquiries.map((enq) => (
                  <div
                    key={enq.id}
                    className="p-4 rounded-2xl border border-amber-200/75 bg-white space-y-2.5 shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-black text-slate-900">{enq.customerName}</p>
                        <p className="text-[11px] font-bold text-slate-700 tabular-nums">{enq.customerPhone}</p>
                        <p className="text-[11px] font-semibold text-slate-500">
                          {enq.targetName} • {enq.location || enq.villageName} • {enq.createdAt}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className="px-2.5 py-0.5 rounded-full bg-cyan-50 text-cyan-800 border border-cyan-200 text-[10px] font-black uppercase">
                          {enq.status}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${
                            enq.interactionType === 'call'
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : enq.interactionType === 'whatsapp'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {enq.interactionType === 'call'
                            ? 'Call Lead'
                            : enq.interactionType === 'whatsapp'
                            ? 'WhatsApp Lead'
                            : 'Enquiry'}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs font-bold text-cyan-800">{enq.serviceRequested}</p>
                    <p className="text-xs text-slate-600 leading-snug">{enq.message}</p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <div className="flex items-center gap-1.5">
                        <a
                          href={`tel:${enq.customerPhone}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black"
                        >
                          <Phone className="w-3 h-3" />
                          <span>Call</span>
                        </a>
                        <a
                          href={`https://wa.me/91${enq.customerPhone}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#25D366] hover:bg-[#1fb857] text-white text-[11px] font-black"
                        >
                          <WhatsAppIcon className="w-3 h-3" />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {enq.status === 'new' && (
                          <>
                            <button
                              type="button"
                              onClick={() => acceptBooking(enq.id)}
                              className="px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black"
                            >
                              Accept
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm('Are you sure you want to reject this request?')) {
                                  rejectBooking(enq.id);
                                }
                              }}
                              className="px-3 py-1.5 rounded-full border border-rose-200 text-rose-600 hover:bg-rose-50 text-[11px] font-black"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        <CustomSelect
                          compact
                          value={enq.status}
                          onChange={(val) =>
                            updateEnquiryStatus(
                              enq.id,
                              val as 'new' | 'accepted' | 'in_progress' | 'completed'
                            )
                          }
                          ariaLabel="Enquiry Status"
                          className="min-w-[150px]"
                          options={[
                            { value: 'new', label: 'New' },
                            { value: 'accepted', label: 'Accepted' },
                            { value: 'in_progress', label: 'Site Visit Scheduled' },
                            { value: 'completed', label: 'Completed' },
                          ]}
                        />
                      </div>
                    </div>
                  </div>
                ))}
                {pendingPropertyEnquiries.length === 0 && (
                  <div className="col-span-full py-10 text-center text-xs font-semibold text-slate-400">
                    No property enquiries yet. Customers can contact you directly from the Properties section.
                  </div>
                )}
              </div>
            </AppCard>
          </div>
        )}

        {activeTab === 'properties' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ownerProperties.map((prop) => (
              <AppCard key={prop.id} className="h-full flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="relative h-40 rounded-2xl overflow-hidden bg-slate-100">
                    <SmartImage
                      src={prop.image || '/images/placeholder-property.jpg'}
                      alt={prop.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-[#0F172A]/85 text-amber-300 text-[10px] font-black uppercase">
                      {prop.propertyType} • {prop.listingType}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-900 line-clamp-1">{prop.title}</h3>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-cyan-600" />
                      <span>{prop.villageName} • {prop.size}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-3 mt-3 border-t border-amber-200/60">
                  <span className="text-sm font-black text-emerald-700">{prop.price}</span>
                  <Link
                    href={`/properties/${prop.id}`}
                    className="inline-flex items-center gap-1 text-xs font-black text-primary hover:underline"
                  >
                    <BedDouble className="w-3.5 h-3.5" />
                    <span>View Listing</span>
                  </Link>
                </div>
              </AppCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
