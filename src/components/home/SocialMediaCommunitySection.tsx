'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { WhatsAppIcon } from '../common/WhatsAppIcon';
import {
  Sparkles,
  Gift,
  Tag,
  Bell,
  Users,
} from 'lucide-react';

export const SocialMediaCommunitySection: React.FC = () => {
  const { isTelugu } = useLanguage();

  // Ultra-concise mobile-friendly benefit tiles (no ellipsis truncation)
  const benefits = [
    {
      icon: Bell,
      titleEn: 'Live Alerts',
      titleTe: 'తాజా అప్‌డేట్స్',
      descEn: 'New local pros & updates.',
      descTe: 'కొత్త నిపుణులు & సేవలు.',
      cardBg: 'bg-gradient-to-br from-blue-50/90 to-white border-blue-200/80',
      iconBg: 'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-blue-500/25',
    },
    {
      icon: Tag,
      titleEn: 'Flash Deals',
      titleTe: 'ప్రత్యేక ఆఫర్లు',
      descEn: 'Member-only discount coupons.',
      descTe: 'సభ్యులకు ప్రత్యేక తగ్గింపులు.',
      cardBg: 'bg-gradient-to-br from-emerald-50/90 to-white border-emerald-200/80',
      iconBg: 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/25',
    },
    {
      icon: Gift,
      titleEn: 'Giveaways',
      titleTe: 'ఉచిత బహుమతులు',
      descEn: 'Win free washes & kits.',
      descTe: 'ఉచిత వాష్ & సర్వీస్ కిట్లు.',
      cardBg: 'bg-gradient-to-br from-amber-50/90 to-white border-amber-200/80',
      iconBg: 'bg-gradient-to-br from-amber-500 to-orange-500 shadow-amber-500/25',
    },
    {
      icon: Sparkles,
      titleEn: 'Care Reels',
      titleTe: 'త్వరిత చిట్కాలు',
      descEn: 'Quick 60s home care tips.',
      descTe: 'ఇంటి సంరక్షణపై 60s వీడియోలు.',
      cardBg: 'bg-gradient-to-br from-rose-50/90 to-white border-rose-200/80',
      iconBg: 'bg-gradient-to-br from-rose-500 to-pink-600 shadow-rose-500/25',
    },
  ];

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(
      'Follow A to Z Services for trusted local services & zero-brokerage properties across Andhra Pradesh: https://whatsapp.com/channel/atozservices-ap'
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  return (
    <section className="my-10 rounded-3xl bg-gradient-to-br from-indigo-50/70 via-white to-emerald-50/60 p-5 sm:p-7 border-2 border-indigo-100/90 shadow-lg relative overflow-hidden">
      <div className="absolute top-0 right-0 -mr-16 -mt-16 w-52 h-52 rounded-full bg-emerald-400/10 blur-3xl pointer-events-none" />

      {/* Compact Separated Header */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-slate-200/70 mb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-[10px] font-black uppercase tracking-wider mb-1.5">
            <Users className="w-3 h-3" />
            <span>{isTelugu ? 'కమ్యూనిటీ ప్రయోజనాలు' : 'Community Perks'}</span>
          </span>
          <h2 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight leading-snug">
            {isTelugu
              ? 'ఏ టు జెడ్ సర్వీసెస్ సోషల్ అప్‌డేట్స్ హబ్'
              : 'Why Join A to Z Services Community Updates'}
          </h2>
          <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
            {isTelugu
              ? 'తాజా అప్‌డేట్స్, ఆఫర్లు & సంరక్షణ చిట్కాలు.'
              : 'Local alerts, deals, giveaways & 60s tips.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleShareWhatsApp}
          data-tooltip="Share A to Z Services link via WhatsApp"
          className="btn-shimmer btn-cta-glow inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#25D366] hover:bg-[#1fb857] text-white font-black text-xs rounded-full shadow-sm shrink-0 self-start sm:self-auto"
        >
          <WhatsAppIcon className="w-4 h-4 text-white shrink-0" />
          <span>{isTelugu ? 'షేర్ చేయండి' : 'Share'}</span>
        </button>
      </div>

      {/* Responsive 2x2 / 4-Col Bento Feature Tiles (Zero Text Clipping on Mobile) */}
      <div className="relative z-10 grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3">
        {benefits.map((b, i) => {
          const Icon = b.icon;
          return (
            <div
              key={i}
              className={`p-3.5 sm:p-4 rounded-2xl border ${b.cardBg} shadow-2xs hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 flex items-center gap-3`}
            >
              <div className={`w-10 h-10 rounded-xl ${b.iconBg} text-white shadow-md flex items-center justify-center shrink-0`}>
                <Icon className="w-5 h-5 stroke-[2.2px]" />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-xs sm:text-sm font-black text-slate-900 leading-snug">
                  {isTelugu ? b.titleTe : b.titleEn}
                </h4>
                <p className="text-[11px] sm:text-xs text-slate-600 mt-0.5 leading-snug font-medium">
                  {isTelugu ? b.descTe : b.descEn}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
