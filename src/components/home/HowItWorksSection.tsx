'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import {
  Search,
  UserCheck,
  Gift,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  PhoneCall,
} from 'lucide-react';

export const HowItWorksSection: React.FC = () => {
  const { isTelugu } = useLanguage();
  const [activeStep, setActiveStep] = useState<number>(0);

  const steps = [
    {
      num: '01',
      titleEn: 'Pick Any Service or Property',
      titleTe: 'సేవ లేదా ప్రాపర్టీ ఎంచుకోండి',
      descEn: 'Choose from 24 local categories—cleaners, electricians, plumbers, painters, purohiths & rentals.',
      descTe: '24 రకాల గృహ, ఈవెంట్, నిర్మాణ & వాహన సేవలు లేదా అద్దె ఇళ్లను ఎంచుకోండి.',
      tagEn: '24+ Categories',
      tagTe: '24+ విభాగాలు',
      href: '/categories',
      ctaEn: 'Browse Categories',
      ctaTe: 'కేటగిరీలు చూడండి',
      icon: Search,
      gradient: 'from-blue-600 to-indigo-600',
      tint: 'from-blue-50/90 via-white to-indigo-50/70 border-blue-200',
      ring: 'ring-blue-500/20',
    },
    {
      num: '02',
      titleEn: 'Connect with Verified Pros',
      titleTe: 'ధృవీకరించిన నిపుణులను ఎంచుకోండి',
      descEn: 'Check ratings, local experience & neighborhood reviews. Call or book directly with zero middleman fees.',
      descTe: 'రేటింగ్స్ & అనుభవం చూసి ఎలాంటి కమిషన్ లేకుండా నేరుగా బుక్ చేయండి.',
      tagEn: '0% Brokerage',
      tagTe: '0% కమిషన్',
      href: '/services',
      ctaEn: 'Find Local Experts',
      ctaTe: 'నిపుణులను చూడండి',
      icon: UserCheck,
      gradient: 'from-emerald-500 to-teal-600',
      tint: 'from-emerald-50/90 via-white to-teal-50/70 border-emerald-200',
      ring: 'ring-emerald-500/20',
    },
    {
      num: '03',
      titleEn: 'Complete & Unlock Rewards',
      titleTe: 'పూర్తి చేసి రివార్డ్ పొందండి',
      descEn: 'Track job completion live, post verified feedback & unlock a FREE monthly reward every 10 services!',
      descTe: 'పని పూర్తయిన తర్వాత నెలలో 10 సేవలపై 1 ఉచిత రివార్డును గెలుచుకోండి!',
      tagEn: '10 Services = 1 Free',
      tagTe: '10 సేవలు = 1 ఉచితం',
      href: '/services',
      ctaEn: 'Book Service Now',
      ctaTe: 'ఇప్పుడే బుక్ చేయండి',
      icon: Gift,
      gradient: 'from-amber-500 to-orange-600',
      tint: 'from-amber-50/90 via-white to-orange-50/70 border-amber-200',
      ring: 'ring-amber-500/20',
    },
  ];

  const currentStep = steps[activeStep];

  return (
    <section className="my-8 sm:my-10 rounded-3xl bg-gradient-to-br from-white via-slate-50 to-indigo-50/40 p-5 sm:p-9 border border-slate-200/90 shadow-card relative overflow-hidden">
      {/* Subtle Ambient Orbs */}
      <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Top Centered Header */}
        <div className="text-center max-w-2xl mx-auto mb-7 sm:mb-9">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-[11px] font-black uppercase tracking-wider mb-2.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
            <span>{isTelugu ? '3 సులభ దశలు' : '3 Simple Steps'}</span>
          </div>

          <h2 className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {isTelugu ? 'ఏ టు జెడ్ సర్వీసెస్ ఎలా పనిచేస్తుంది?' : 'How A to Z Services Works'}
          </h2>

          <p className="mt-1.5 text-xs sm:text-sm text-slate-600">
            {isTelugu
              ? 'మీ అవసరమైన సేవను క్షణాల్లో పొందడానికి సులభమైన విధానం'
              : 'From discovery to doorstep completion and monthly rewards — tap any step to preview.'}
          </p>
        </div>

        {/* Interactive 3-Step Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 relative">
          {/* Desktop Gradient Connector Beam */}
          <div className="hidden md:block absolute top-14 left-[18%] right-[18%] h-1 rounded-full bg-gradient-to-r from-blue-200 via-emerald-200 to-amber-200 z-0" />

          {steps.map((step, idx) => {
            const Icon = step.icon;
            const isSelected = activeStep === idx;

            return (
              <div
                key={step.num}
                role="button"
                tabIndex={0}
                onClick={() => setActiveStep(idx)}
                onKeyDown={(e) => e.key === 'Enter' && setActiveStep(idx)}
                className={`relative z-10 cursor-pointer rounded-3xl p-5 sm:p-6 border bg-gradient-to-br transition-all duration-300 flex flex-col justify-between text-left group ${
                  step.tint
                } ${
                  isSelected
                    ? `shadow-xl -translate-y-1 ring-4 ${step.ring}`
                    : 'shadow-xs hover:shadow-lg hover:-translate-y-0.5'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div
                      className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${step.gradient} text-white flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 ${
                        isSelected ? 'scale-105' : ''
                      }`}
                    >
                      <Icon className="w-7 h-7 stroke-[2.2px]" />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-white/95 text-slate-700 border border-slate-200/80 shadow-2xs">
                        {isTelugu ? step.tagTe : step.tagEn}
                      </span>
                      <span
                        className={`w-8 h-8 rounded-full font-black text-xs flex items-center justify-center transition-colors ${
                          isSelected
                            ? `bg-gradient-to-br ${step.gradient} text-white shadow-sm`
                            : 'bg-slate-900 text-white'
                        }`}
                      >
                        {step.num}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight leading-snug">
                    {isTelugu ? step.titleTe : step.titleEn}
                  </h3>

                  <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                    {isTelugu ? step.descTe : step.descEn}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{isSelected ? (isTelugu ? 'ఎంచుకున్న దశ' : 'Active Step') : (isTelugu ? 'వివరాలు చూడండి' : 'Tap to Highlight')}</span>
                  </span>

                  <Link
                    href={step.href}
                    onClick={(e) => e.stopPropagation()}
                    className={`btn-cta-glow inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-black bg-gradient-to-r ${step.gradient} text-white shadow-xs`}
                  >
                    <span>{isTelugu ? step.ctaTe : step.ctaEn}</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Quick Action Card (Redesigned Screenshot 5 Card) */}
        <div className="mt-7 relative overflow-hidden p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-[#0B1736] via-[#132954] to-[#0F2C3E] text-white border border-indigo-400/25 shadow-xl">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-400 via-emerald-400 to-sky-400 opacity-90" />
          <div className="absolute -right-10 -bottom-10 w-44 h-44 rounded-full bg-amber-400/10 blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-5">
            <div className="flex items-start sm:items-center gap-3.5 text-left min-w-0">
              <div className="icon-3d-pedestal w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center shrink-0">
                <PhoneCall className="w-6 h-6 stroke-[2.4px]" />
              </div>

              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/35 text-emerald-300 text-[10px] font-black uppercase tracking-wider">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>{isTelugu ? 'నేరుగా సంప్రదించండి • 0% ఫీజు' : 'Direct Connect • 0% Fee'}</span>
                  </span>
                </div>
                <h4 className="text-base sm:text-lg font-black text-white tracking-tight leading-snug">
                  {isTelugu ? currentStep.titleTe : currentStep.titleEn}
                </h4>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {isTelugu
                    ? 'ధృవీకరించబడిన స్థానిక నిపుణులు & ఆస్తులతో నేరుగా కాల్ లేదా వాట్సాప్‌లో మాట్లాడండి.'
                    : 'Connect directly with verified local experts across 24 categories — zero middlemen.'}
                </p>
              </div>
            </div>

            <Link
              href="/services"
              className="btn-shimmer btn-cta-glow w-full md:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs sm:text-sm shadow-lg shadow-amber-500/20 shrink-0 whitespace-nowrap"
            >
              <span>{isTelugu ? 'ఇప్పుడే బుక్ చేయండి' : 'Start Booking Now'}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
