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

  // Compact Bento Perks Showcase
  const benefits = [
    {
      icon: Bell,
      titleEn: 'Service Alerts',
      titleTe: 'తాజా అప్‌డేట్స్',
      descEn: 'New home, event & repair pros launched near you.',
      descTe: 'మీ మండలంలో కొత్త సేవా నిపుణుల ప్రారంభ వివరాలు.',
      cardBg: 'bg-gradient-to-br from-blue-50/90 to-white border-blue-200/80',
      iconBg: 'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-blue-500/25',
    },
    {
      icon: Tag,
      titleEn: 'Flash Discounts',
      titleTe: 'ప్రత్యేక ఆఫర్లు',
      descEn: 'Subscriber-only seasonal promo deals & savings.',
      descTe: 'సోషల్ మీడియా ఫాలోయర్లకు ప్రత్యేక తగ్గింపులు.',
      cardBg: 'bg-gradient-to-br from-emerald-50/90 to-white border-emerald-200/80',
      iconBg: 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/25',
    },
    {
      icon: Gift,
      titleEn: 'Member Giveaways',
      titleTe: 'నెలవారీ బహుమతులు',
      descEn: 'Monthly prizes: AC cleans, service kits & washes.',
      descTe: 'ఏసీ క్లీనింగ్, సర్వీస్ కిట్లు & హోమ్ వాష్ బహుమతులు.',
      cardBg: 'bg-gradient-to-br from-amber-50/90 to-white border-amber-200/80',
      iconBg: 'bg-gradient-to-br from-amber-500 to-orange-500 shadow-amber-500/25',
    },
    {
      icon: Sparkles,
      titleEn: 'Care Reels & Tips',
      titleTe: 'హోమ్ & కేర్ రీల్స్',
      descEn: '60-sec tutorials for appliance care, Vastu & upkeep.',
      descTe: 'ఇంటి సంరక్షణ, ఏసీ & అప్లయెన్సెస్ చిట్కాల వీడియోలు.',
      cardBg: 'bg-gradient-to-br from-rose-50/90 to-white border-rose-200/80',
      iconBg: 'bg-gradient-to-br from-rose-500 to-pink-600 shadow-rose-500/25',
    },
  ];

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(
      'Follow SevaSetu for trusted local services & zero-brokerage properties across Andhra Pradesh: https://whatsapp.com/channel/sevasetu'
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
              ? 'సేవాసేతు సోషల్ అప్‌డేట్స్ హబ్'
              : 'Why Join SevaSetu Community Updates'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isTelugu
              ? 'తాజా అప్‌డేట్స్, ప్రత్యేక ఆఫర్లు & ఇంటి సంరక్షణ చిట్కాలు.'
              : 'Instant local service alerts, member discounts, giveaways & quick care reels.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleShareWhatsApp}
          data-tooltip="Share SevaSetu link via WhatsApp"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#25D366] hover:bg-[#1fb857] text-white font-black text-xs rounded-xl shadow-sm transition-transform hover:scale-105 shrink-0 self-start sm:self-auto"
        >
          <WhatsAppIcon className="w-4 h-4 text-white shrink-0" />
          <span>{isTelugu ? 'వాట్సాప్‌లో షేర్ చేయండి' : 'Share on WhatsApp'}</span>
        </button>
      </div>

      {/* Compact Colorful 2x2 / 4-Col Bento Feature Tiles */}
      <div className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-3">
        {benefits.map((b, i) => {
          const Icon = b.icon;
          return (
            <div
              key={i}
              className={`p-3.5 sm:p-4 rounded-2xl border ${b.cardBg} shadow-2xs hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 flex items-start gap-3`}
            >
              <div className={`w-10 h-10 rounded-xl ${b.iconBg} text-white shadow-md flex items-center justify-center shrink-0`}>
                <Icon className="w-5 h-5 stroke-[2.2px]" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs sm:text-sm font-black text-slate-900 leading-tight">
                  {isTelugu ? b.titleTe : b.titleEn}
                </h4>
                <p className="text-[11px] text-slate-600 mt-1 leading-snug line-clamp-2">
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
