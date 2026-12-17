'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { WriteReviewModal } from '@/components/common/WriteReviewModal';
import { LanguageSelector } from '@/components/common/LanguageSelector';
import { CalendarMonthFilter } from '@/components/common/CalendarMonthFilter';
import { matchesCalendarMonth } from '@/utils/dateFilter';
import {
  Inbox,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Star,
  Clock,
  Phone,
  MessageCircle,
  ShieldCheck,
  ChevronRight,
  Receipt,
  Wrench,
  AlertCircle,
} from 'lucide-react';
import Link from 'next/link';

export default function OrdersPage() {
  const { t, isTelugu } = useLanguage();
  const { enquiries } = useMarketplace();

  const [reviewModalTarget, setReviewModalTarget] = useState<{ name: string; id: string } | null>(null);
  const [selectedMonthKey, setSelectedMonthKey] = useState<string>('all');

  // Filter enquiries by calendar month
  const filteredEnquiries = enquiries.filter((e) =>
    matchesCalendarMonth(selectedMonthKey, {
      dateStrings: [e.completedAt, e.bookingDate, e.createdAt],
    })
  );

  // Stats calculation
  const totalEnquiries = filteredEnquiries.length;
  const completedJobs = filteredEnquiries.filter((e) => e.status === 'completed').length;

  return (
    <div className="bg-surface-bg pb-12">
      {/* Mobile App Top Bar matching Scazo Screen 06 */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 py-3.5 flex items-center justify-between shadow-xs mb-4">
        <Link
          href="/"
          className="p-2 -ml-1 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors"
          title="Back to Home"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-lg font-black text-slate-900 tracking-tight">
          {t('ordersScreen.title')}
        </h1>
        <LanguageSelector compact />
      </div>

      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        
        {/* Tab Header & Calendar Month Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 mb-6">
          <button
            type="button"
            className="py-1.5 px-4 text-sm font-extrabold text-primary border-b-2 border-primary"
          >
            {t('ordersScreen.enquiriesTab')}
          </button>

          <CalendarMonthFilter
            value={selectedMonthKey}
            onChange={setSelectedMonthKey}
            isTelugu={isTelugu}
          />
        </div>

        {/* Gradient Statistic Counter Cards matching Screen 06 */}
        <div className="rounded-3xl bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500 text-white p-5 sm:p-6 shadow-md mb-6 grid grid-cols-2 gap-4 text-center">
          <div className="space-y-1">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center mx-auto text-white">
              <Inbox className="w-4 h-4" />
            </div>
            <span className="text-2xl sm:text-3xl font-black block">
              {totalEnquiries}
            </span>
            <span className="text-xs text-white/90 font-bold block">
              {t('ordersScreen.totalEnquiries')}
            </span>
          </div>

          <div className="space-y-1 border-l border-white/20">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center mx-auto text-white">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <span className="text-2xl sm:text-3xl font-black block">
              {completedJobs}
            </span>
            <span className="text-xs text-white/90 font-bold block">
              {isTelugu ? 'పూర్తయినవి' : 'Completed Services'}
            </span>
          </div>
        </div>

        {/* Bookings & Enquiries List */}
        {filteredEnquiries.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/90 shadow-card">
            <Inbox className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-600">
              {selectedMonthKey !== 'all'
                ? (isTelugu ? 'ఎంచుకున్న నెలలో బుకింగ్‌లు లేవు.' : 'No cases or bookings found in the selected month.')
                : t('ordersScreen.noEnquiries')}
            </p>
            {selectedMonthKey !== 'all' ? (
              <button
                type="button"
                onClick={() => setSelectedMonthKey('all')}
                className="mt-4 inline-block px-5 py-2.5 bg-primary text-white text-xs font-bold rounded-xl"
              >
                {isTelugu ? 'అన్ని నెలలు చూడండి' : 'Show All Months'}
              </button>
            ) : (
              <Link
                href="/services"
                className="mt-4 inline-block px-5 py-2.5 bg-primary text-white text-xs font-bold rounded-xl"
              >
                {isTelugu ? 'సేవలను అన్వేషించండి' : 'Browse Services'}
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredEnquiries.map((enq) => {
              const isCompleted = enq.status === 'completed';

              return (
                <div
                  key={enq.id}
                  className="bg-white rounded-3xl border border-slate-200/90 shadow-card hover:shadow-lg transition-all duration-300 overflow-hidden"
                >
                  {/* Top Header Strip */}
                  <div className={`px-5 py-3 border-b border-slate-100 flex items-center justify-between flex-wrap gap-2 ${
                    isCompleted ? 'bg-gradient-to-r from-emerald-50/80 via-white to-teal-50/50' : 'bg-gradient-to-r from-slate-50 via-white to-blue-50/40'
                  }`}>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-black text-slate-700 bg-white border border-slate-200 px-2.5 py-0.5 rounded-lg">
                        {enq.id}
                      </span>
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                        isCompleted ? 'bg-emerald-600 text-white' : 'bg-primary/10 text-primary'
                      }`}>
                        <Clock className="w-3 h-3" />
                        <span>{enq.status.replace('_', ' ').toUpperCase()}</span>
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 font-semibold">
                      {enq.createdAt}
                    </span>
                  </div>

                  <div className="p-5 space-y-3.5">
                    <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/60">
                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-primary to-indigo-700 text-white font-black text-base flex items-center justify-center shrink-0 shadow-xs">
                        {enq.targetName.charAt(0)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-black text-base sm:text-lg text-slate-900 tracking-tight truncate">
                          {enq.targetName}
                        </h3>
                        <p className="text-xs text-primary font-bold mt-0.5">
                          {enq.serviceRequested} • {enq.villageName}
                        </p>
                        <p className="text-xs text-slate-600 italic mt-1">
                          &ldquo;{enq.message}&rdquo;
                        </p>
                      </div>
                    </div>

                    {/* Completed Job Work Description & Amount */}
                    {isCompleted && (
                      <div className="p-3.5 bg-gradient-to-br from-emerald-50/90 to-white rounded-2xl border border-emerald-200/90 space-y-2 text-xs">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <span className="font-extrabold text-emerald-900 flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            <span>{isTelugu ? 'పని పూర్తయిన వివరాలు:' : 'Confirmed Completion:'}</span>
                          </span>
                          <span className="px-2.5 py-1 rounded-xl bg-emerald-600 text-white font-black text-xs tabular-nums shadow-2xs">
                            {isTelugu ? 'మొత్తం:' : 'Paid:'} {enq.amount || `₹${enq.amountCharged}`}
                          </span>
                        </div>
                        <p className="text-slate-700 font-medium leading-relaxed bg-white p-2.5 rounded-xl border border-emerald-100">
                          {enq.workDescription || (isTelugu ? 'పని సంతృప్తికరంగా పూర్తయింది.' : 'Job completed successfully.')}
                        </p>
                      </div>
                    )}

                    {/* Bottom Action Row */}
                    <div className="pt-2.5 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100">
                      <a
                        href={`tel:${enq.customerPhone}`}
                        className="btn-cta-glow px-3.5 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-extrabold rounded-xl shadow-xs inline-flex items-center gap-1.5"
                      >
                        <Phone className="w-3.5 h-3.5 fill-current" />
                        <span>{isTelugu ? 'కాల్ చేయండి' : 'Call Provider'}</span>
                      </a>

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
                          {isTelugu
                            ? 'పని పూర్తయిన తర్వాత సమీక్ష రాయవచ్చు'
                            : 'Review unlocks after completion'}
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
