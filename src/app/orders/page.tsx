'use client';

import React, { useState, useMemo } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { WriteReviewModal } from '@/components/common/WriteReviewModal';
import { LanguageSelector } from '@/components/common/LanguageSelector';
import { NotificationBell } from '@/components/common/NotificationBell';
import { CalendarMonthFilter } from '@/components/common/CalendarMonthFilter';
import { WhatsAppIcon } from '@/components/common/WhatsAppIcon';
import { matchesCalendarMonth } from '@/utils/dateFilter';
import {
  Inbox,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Star,
  Clock,
  Phone,
  ShieldCheck,
  Receipt,
  Wrench,
  MapPin,
  Sparkles,
  Check,
} from 'lucide-react';
import Link from 'next/link';

const LIFECYCLE_STEPS = [
  { key: 'new', labelEn: 'Requested', labelTe: 'అభ్యర్థన' },
  { key: 'accepted', labelEn: 'Accepted', labelTe: 'అంగీకారం' },
  { key: 'in_progress', labelEn: 'Ongoing', labelTe: 'నడుస్తోంది' },
  { key: 'completed', labelEn: 'Completed', labelTe: 'పూర్తయింది' },
];

const getStepIndex = (status: string) => {
  if (status === 'completed') return 3;
  if (status === 'in_progress') return 2;
  if (status === 'accepted' || status === 'contacted') return 1;
  return 0;
};

export default function OrdersPage() {
  const { t, isTelugu } = useLanguage();
  const { enquiries } = useMarketplace();

  const [reviewModalTarget, setReviewModalTarget] = useState<{ name: string; id: string } | null>(null);
  const [selectedMonthKey, setSelectedMonthKey] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed' | 'rejected'>('all');

  // Filter enquiries by calendar month + status filter
  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((e) => {
      const monthMatch = matchesCalendarMonth(selectedMonthKey, {
        dateStrings: [e.completedAt, e.bookingDate, e.createdAt],
      });
      if (!monthMatch) return false;
      if (statusFilter === 'completed') return e.status === 'completed';
      if (statusFilter === 'rejected') return e.status === 'rejected' || e.status === 'cancelled';
      if (statusFilter === 'active') return e.status !== 'completed' && e.status !== 'cancelled' && e.status !== 'rejected';
      return true;
    });
  }, [enquiries, selectedMonthKey, statusFilter]);

  const totalEnquiries = filteredEnquiries.length;
  const completedJobs = filteredEnquiries.filter((e) => e.status === 'completed').length;

  return (
    <div className="bg-surface-bg pb-16 min-h-screen">
      {/* Sticky App Header */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 py-3.5 flex items-center justify-between shadow-xs mb-5">
        <Link
          href="/"
          className="p-2 -ml-1 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors"
          title="Back to Home"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="text-center">
          <h1 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
            {isTelugu ? 'మీ బుకింగ్‌లు & ఆర్డర్లు' : 'My Bookings & Orders'}
          </h1>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            A to Z Services Tracker
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <NotificationBell compact />
          <LanguageSelector compact />
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-5">
        {/* Vibrant Summary Banner */}
        <div className="rounded-3xl bg-gradient-to-br from-[#0F172A] via-primary to-[#134E4A] text-white p-5 sm:p-6 shadow-xl border border-white/10 relative overflow-hidden">
          <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/10 blur-2xl pointer-events-none" />
          <div className="relative z-10 grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10">
              <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center mx-auto mb-1.5">
                <Inbox className="w-4 h-4 text-sky-300" />
              </div>
              <span className="text-2xl sm:text-3xl font-black block leading-none">{totalEnquiries}</span>
              <span className="text-[10px] sm:text-xs text-white/80 font-bold mt-1 block">
                {isTelugu ? 'మొత్తం బుకింగ్‌లు' : 'Total Orders'}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/25 flex items-center justify-center mx-auto mb-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-300" />
              </div>
              <span className="text-2xl sm:text-3xl font-black text-emerald-300 block leading-none">{completedJobs}</span>
              <span className="text-[10px] sm:text-xs text-white/80 font-bold mt-1 block">
                {isTelugu ? 'పూర్తయినవి' : 'Completed'}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10">
              <div className="w-8 h-8 rounded-xl bg-amber-400/25 flex items-center justify-center mx-auto mb-1.5">
                <Sparkles className="w-4 h-4 text-amber-300" />
              </div>
              <span className="text-2xl sm:text-3xl font-black text-amber-300 block leading-none">
                {Math.min(10, completedJobs)}/10
              </span>
              <span className="text-[10px] sm:text-xs text-white/80 font-bold mt-1 block">
                {isTelugu ? 'లాయల్టీ క్రెడిట్' : 'Loyalty Credit'}
              </span>
            </div>
          </div>
        </div>

        {/* Status Tabs + Calendar Month Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {([
              { id: 'all', en: 'All', te: 'అన్నీ' },
              { id: 'active', en: 'In Progress', te: 'ప్రస్తుతం' },
              { id: 'completed', en: 'Completed', te: 'పూర్తయినవి' },
              { id: 'rejected', en: 'Declined / Cancelled', te: 'రద్దయినవి' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all ${
                  statusFilter === tab.id
                    ? 'bg-primary text-white shadow-2xs'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {isTelugu ? tab.te : tab.en}
              </button>
            ))}
          </div>

          <CalendarMonthFilter
            value={selectedMonthKey}
            onChange={setSelectedMonthKey}
            isTelugu={isTelugu}
          />
        </div>

        {/* Bookings Cards List */}
        {filteredEnquiries.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/90 shadow-card">
            <Inbox className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-600">
              {selectedMonthKey !== 'all'
                ? (isTelugu ? 'ఎంచుకున్న నెలలో బుకింగ్‌లు లేవు.' : 'No bookings found in the selected month.')
                : t('ordersScreen.noEnquiries')}
            </p>
            {selectedMonthKey !== 'all' ? (
              <button
                type="button"
                onClick={() => setSelectedMonthKey('all')}
                className="btn-cta-glow mt-4 inline-block px-5 py-2.5 bg-primary text-white text-xs font-bold rounded-xl"
              >
                {isTelugu ? 'అన్ని నెలలు చూడండి' : 'Show All Months'}
              </button>
            ) : (
              <Link
                href="/services"
                className="btn-shimmer mt-4 inline-block px-5 py-2.5 bg-primary text-white text-xs font-bold rounded-xl"
              >
                {isTelugu ? 'సేవలను అన్వేషించండి' : 'Browse Services'}
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredEnquiries.map((enq) => {
              const isCompleted = enq.status === 'completed';
              const stepIdx = getStepIndex(enq.status);

              return (
                <div
                  key={enq.id}
                  className="card-interactive animate-fade-up bg-white rounded-3xl border border-slate-200/90 shadow-card hover:shadow-xl overflow-hidden"
                >
                  {/* Status Strip Header */}
                  <div
                    className={`px-4 sm:px-6 py-3.5 border-b border-slate-100 flex items-center justify-between flex-wrap gap-2 ${
                      isCompleted
                        ? 'bg-gradient-to-r from-emerald-50/90 via-white to-teal-50/60'
                        : 'bg-gradient-to-r from-blue-50/70 via-white to-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-[11px] font-black text-slate-800 bg-white border border-slate-200 px-2.5 py-1 rounded-lg shadow-2xs">
                        {enq.id}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black ${
                          isCompleted
                            ? 'bg-emerald-600 text-white'
                            : 'bg-primary/10 text-primary border border-primary/20'
                        }`}
                      >
                        {isCompleted ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                        <span>{enq.status.replace('_', ' ').toUpperCase()}</span>
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 font-bold inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      <span>{enq.createdAt}</span>
                    </span>
                  </div>

                  <div className="p-4 sm:p-6 space-y-4">
                    {/* Structured 2-Tile Info Block */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/60 flex items-start gap-3">
                        <div className="icon-3d-pedestal w-11 h-11 rounded-2xl bg-gradient-to-br from-primary to-indigo-700 text-white font-black text-base flex items-center justify-center shrink-0">
                          {enq.targetName.charAt(0)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                            {isTelugu ? 'సేవా నిపుణుడు' : 'Service Provider'}
                          </span>
                          <h3 className="font-black text-sm sm:text-base text-slate-900 tracking-tight truncate mt-0.5">
                            {enq.targetName}
                          </h3>
                          <p className="text-xs text-slate-500 font-semibold flex items-center gap-1 mt-0.5 truncate">
                            <MapPin className="w-3 h-3 text-primary shrink-0" />
                            <span>{enq.location || enq.villageName}</span>
                          </p>
                        </div>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-blue-50/50 border border-blue-100 flex items-start gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-blue-100 text-primary flex items-center justify-center shrink-0">
                          <Wrench className="w-5 h-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                            {isTelugu ? 'అభ్యర్థించిన సేవ' : 'Service Requested'}
                          </span>
                          <p className="text-xs sm:text-sm font-black text-primary mt-0.5 leading-snug">
                            {enq.serviceRequested}
                          </p>
                          <p className="text-[11px] text-slate-600 italic mt-0.5 line-clamp-2">
                            &ldquo;{enq.message}&rdquo;
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Visual 4-Step Order Progress Timeline */}
                    <div className="px-2 py-2.5 rounded-2xl bg-slate-50 border border-slate-100">
                      <div className="grid grid-cols-4 gap-1 relative">
                        {LIFECYCLE_STEPS.map((st, idx) => {
                          const done = idx <= stepIdx;
                          return (
                            <div key={st.key} className="flex flex-col items-center text-center gap-1">
                              <div
                                className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black transition-all ${
                                  done
                                    ? isCompleted
                                      ? 'bg-emerald-600 text-white shadow-xs'
                                      : 'bg-primary text-white shadow-xs'
                                    : 'bg-slate-200 text-slate-500'
                                }`}
                              >
                                {done ? <Check className="w-3.5 h-3.5 stroke-[3px]" /> : idx + 1}
                              </div>
                              <span
                                className={`text-[10px] font-bold leading-tight ${
                                  done ? 'text-slate-900' : 'text-slate-400'
                                }`}
                              >
                                {isTelugu ? st.labelTe : st.labelEn}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Completed Job Receipt Summary */}
                    {isCompleted && (
                      <div className="p-4 bg-gradient-to-br from-emerald-50/95 via-white to-teal-50/60 rounded-2xl border border-emerald-200/90 space-y-2.5 text-xs">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <span className="font-black text-emerald-900 flex items-center gap-1.5 uppercase tracking-wide text-[11px]">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            <span>{isTelugu ? 'పని పూర్తయిన ధృవీకరణ:' : 'Verified Completion Receipt:'}</span>
                          </span>
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-emerald-600 text-white font-black text-xs tabular-nums shadow-2xs">
                            <Receipt className="w-3.5 h-3.5 shrink-0" />
                            <span>{isTelugu ? 'మొత్తం:' : 'Paid:'} {enq.amount || `₹${enq.amountCharged}`}</span>
                          </span>
                        </div>
                        <p className="text-slate-700 font-medium leading-relaxed bg-white p-3 rounded-xl border border-emerald-100">
                          {enq.workDescription || (isTelugu ? 'పని సంతృప్తికరంగా పూర్తయింది.' : 'Job completed successfully.')}
                        </p>
                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span>{enq.completedAt ? `${isTelugu ? 'తేదీ:' : 'Completed:'} ${enq.completedAt}` : ''}</span>
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-black">
                            <ShieldCheck className="w-3 h-3" />
                            <span>Monthly Loyalty (+1)</span>
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Clean Responsive Footer Actions */}
                    <div className="pt-3 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100">
                      <div className="flex items-center gap-2">
                        <a
                          href={`tel:${enq.customerPhone}`}
                          className="btn-cta-glow px-4 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-extrabold rounded-xl shadow-xs inline-flex items-center gap-1.5"
                        >
                          <Phone className="w-3.5 h-3.5 fill-current" />
                          <span>{isTelugu ? 'కాల్ చేయండి' : 'Call Provider'}</span>
                        </a>

                        <a
                          href={`https://wa.me/91${enq.customerPhone}?text=${encodeURIComponent(
                            `Hello ${enq.targetName}, following up on booking ${enq.id} (${enq.serviceRequested}) via A to Z Services.`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-cta-glow px-3.5 py-2 bg-[#25D366] hover:bg-[#1fb857] text-white text-xs font-extrabold rounded-xl shadow-xs inline-flex items-center gap-1.5"
                        >
                          <WhatsAppIcon className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>
                      </div>

                      {isCompleted ? (
                        enq.reviewSubmitted ? (
                          <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-800 bg-amber-50 px-3.5 py-2 rounded-xl border border-amber-200">
                            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                            <span>{isTelugu ? `మీరు ${enq.rating}★ సమీక్ష ఇచ్చారు` : `Reviewed (${enq.rating}★)`}</span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setReviewModalTarget({ name: enq.targetName, id: enq.id })}
                            className="btn-shimmer btn-cta-glow px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold rounded-xl shadow-xs flex items-center gap-1.5"
                          >
                            <Star className="w-3.5 h-3.5 fill-current" />
                            <span>{t('ordersScreen.writeReview')}</span>
                          </button>
                        )
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">
                          {isTelugu ? 'పని పూర్తయిన తర్వాత సమీక్ష రాయవచ్చు' : 'Review unlocks after completion'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Write Review Modal */}
      {reviewModalTarget && (
        <WriteReviewModal
          isOpen={true}
          onClose={() => setReviewModalTarget(null)}
          targetName={reviewModalTarget.name}
          enquiryId={reviewModalTarget.id}
        />
      )}
    </div>
  );
}
