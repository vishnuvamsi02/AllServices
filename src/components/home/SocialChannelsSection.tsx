'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { WhatsAppIcon } from '../common/WhatsAppIcon';
import {
  Youtube,
  Instagram,
  Facebook,
  Send,
  Copy,
  ExternalLink,
  Share2,
  Check,
} from 'lucide-react';

export const SocialChannelsSection: React.FC = () => {
  const { isTelugu } = useLanguage();
  const { showToast } = useMarketplace();
  const [copiedChannel, setCopiedChannel] = useState<string | null>(null);

  const channels = [
    {
      id: 'whatsapp',
      name: 'WhatsApp Community',
      teluguName: 'వాట్సాప్ అధికారిక కమ్యూనిటీ',
      tag: 'Fastest Updates',
      badgeBg: 'bg-emerald-100 text-emerald-900 border-emerald-200',
      icon: WhatsAppIcon,
      bgGradient: 'from-emerald-500 to-teal-600',
      cardTint: 'from-emerald-50/50 via-white to-white border-emerald-200/70 hover:border-emerald-400',
      link: 'https://whatsapp.com/channel/sevaseuto-autocare',
      perk: isTelugu
        ? 'క్షణాల్లో హైవే సహాయం, ఫ్లాష్ ఆఫర్లు & అపాయింట్‌మెంట్ అప్‌డేట్స్'
        : 'Instant emergency assistance, flash offers & priority workshop updates',
    },
    {
      id: 'youtube',
      name: 'YouTube Channel',
      teluguName: 'యూట్యూబ్ ఛానల్',
      tag: 'Video Guides',
      badgeBg: 'bg-rose-100 text-rose-900 border-rose-200',
      icon: Youtube,
      bgGradient: 'from-red-600 to-rose-600',
      cardTint: 'from-rose-50/50 via-white to-white border-rose-200/70 hover:border-rose-400',
      link: 'https://youtube.com/@SevaSetuAutoCareAP',
      perk: isTelugu
        ? 'నిపుణుల బైక్ & కార్ మెయింటెనెన్స్ టిప్స్, ఇంజిన్ ఆయిల్ నాణ్యత పరీక్షలు'
        : 'DIY vehicle maintenance tutorials, engine oil tests & garage spotlights',
    },
    {
      id: 'instagram',
      name: 'Instagram',
      teluguName: 'ఇన్‌స్టాగ్రామ్',
      tag: 'Giveaways & Reels',
      badgeBg: 'bg-pink-100 text-pink-900 border-pink-200',
      icon: Instagram,
      bgGradient: 'from-fuchsia-600 to-pink-500',
      cardTint: 'from-pink-50/50 via-white to-white border-pink-200/70 hover:border-pink-400',
      link: 'https://instagram.com/sevaseuto_autocare',
      perk: isTelugu
        ? 'ఉచిత రివార్డుల విజేతల జాబితా, బైక్/కార్ మేకోవర్ రీల్స్ & వారపు పోటీలు'
        : 'Monthly reward winner announcements, vehicle makeover reels & quizzes',
    },
    {
      id: 'facebook',
      name: 'Facebook Group',
      teluguName: 'ఫేస్‌బుక్ గ్రూప్',
      tag: 'Owners Club',
      badgeBg: 'bg-blue-100 text-blue-900 border-blue-200',
      icon: Facebook,
      bgGradient: 'from-blue-600 to-indigo-600',
      cardTint: 'from-blue-50/50 via-white to-white border-blue-200/70 hover:border-blue-400',
      link: 'https://facebook.com/groups/sevaseuto.autocare.ap',
      perk: isTelugu
        ? 'ఆంధ్రప్రదేశ్ వాహనదారుల చర్చలు, మెకానిక్ సిఫార్సులు & అనుభవాలు'
        : 'AP vehicle owners forum, local mechanic recommendations & questions',
    },
    {
      id: 'telegram',
      name: 'Telegram Channel',
      teluguName: 'టెలిగ్రామ్ ఛానల్',
      tag: 'Promo Coupons',
      badgeBg: 'bg-sky-100 text-sky-900 border-sky-200',
      icon: Send,
      bgGradient: 'from-sky-500 to-blue-600',
      cardTint: 'from-sky-50/50 via-white to-white border-sky-200/70 hover:border-sky-400',
      link: 'https://t.me/sevaseuto_autocare_deals',
      perk: isTelugu
        ? 'ప్రత్యేక డిస్కౌంట్ ప్రోమో కోడ్‌లు & కొత్త సేవల ప్రకటనలు'
        : 'Daily discount promo coupons, festival offers & emergency hotline numbers',
    },
  ];

  const handleCopyLink = (channel: (typeof channels)[number]) => {
    navigator.clipboard.writeText(channel.link);
    setCopiedChannel(channel.id);
    showToast('info', 'Link Copied', `${channel.name} link copied to clipboard.`);
    setTimeout(() => setCopiedChannel(null), 2500);
  };

  return (
    <section className="my-10 bg-white rounded-3xl p-5 sm:p-8 border border-slate-200/90 shadow-card relative overflow-hidden">
      <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 rounded-full bg-primary/5 blur-3xl pointer-events-none" />

      {/* Section Header */}
      <div className="relative z-10 pb-4 border-b border-slate-100 mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-black uppercase tracking-wider mb-1.5">
            <Share2 className="w-3 h-3" />
            <span>{isTelugu ? 'అధికారిక సోషల్ ఛానెల్స్' : 'Official Social Channels'}</span>
          </span>
          <h2 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight leading-snug">
            {isTelugu ? 'మీకు నచ్చిన వేదికపై మమ్మల్ని అనుసరించండి' : 'Follow Our Channels Across Every Platform'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {isTelugu
              ? 'తాజా సేవా వివరాలు, ఆఫర్లు & గైడ్స్ కోసం మీకు నచ్చిన ఛానెల్‌లో చేరండి.'
              : 'Choose your preferred channel for instant garage alerts, deals & maintenance guides.'}
          </p>
        </div>
      </div>

      {/* 5 Social Channel Cards with Descriptive Sub-lines & No Counts */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
        {channels.map((ch) => {
          const Icon = ch.icon;
          const isCopied = copiedChannel === ch.id;

          return (
            <div
              key={ch.id}
              className={`rounded-3xl p-4 sm:p-5 border bg-gradient-to-br ${ch.cardTint} shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between gap-4 hover:-translate-y-0.5`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div
                    className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${ch.bgGradient} text-white flex items-center justify-center shadow-md shrink-0`}
                  >
                    <Icon className="w-5 h-5 stroke-[2.2px]" />
                  </div>
                  <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border whitespace-nowrap ${ch.badgeBg}`}>
                    {ch.tag}
                  </span>
                </div>

                <h3 className="text-sm sm:text-base font-black text-slate-900 leading-snug">
                  {isTelugu ? ch.teluguName : ch.name}
                </h3>

                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed font-medium">
                  {ch.perk}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                <a
                  href={ch.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-tooltip={`Follow SevaSetu AutoCare on ${ch.name}`}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-black text-center flex items-center justify-center gap-1.5 bg-gradient-to-r ${ch.bgGradient} text-white hover:opacity-95 transition-opacity shadow-xs`}
                >
                  <span>{isTelugu ? 'చేరండి' : 'Follow'}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>

                <button
                  type="button"
                  onClick={() => handleCopyLink(ch)}
                  data-tooltip={isCopied ? 'Link copied!' : `Copy ${ch.name} invite link`}
                  className={`p-2 rounded-xl border transition-colors shrink-0 ${
                    isCopied
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'
                  }`}
                >
                  {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
