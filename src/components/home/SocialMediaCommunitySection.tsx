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
  Sparkles,
  Gift,
  Tag,
  Bell,
  Share2,
  Copy,
  ExternalLink,
  Users,
} from 'lucide-react';

export const SocialMediaCommunitySection: React.FC = () => {
  const { isTelugu } = useLanguage();
  const { showToast } = useMarketplace();
  const [copiedChannel, setCopiedChannel] = useState<string | null>(null);

  const channels = [
    {
      id: 'whatsapp',
      name: 'WhatsApp',
      teluguName: 'వాట్సాప్',
      members: '12.5k+ Members',
      icon: WhatsAppIcon,
      bgGradient: 'from-emerald-500 to-teal-600',
      link: 'https://whatsapp.com/channel/sevaseuto-autocare',
    },
    {
      id: 'youtube',
      name: 'YouTube',
      teluguName: 'యూట్యూబ్',
      members: '28k+ Subscribers',
      icon: Youtube,
      bgGradient: 'from-red-600 to-rose-600',
      link: 'https://youtube.com/@SevaSetuAutoCareAP',
    },
    {
      id: 'instagram',
      name: 'Instagram',
      teluguName: 'ఇన్‌స్టాగ్రామ్',
      members: '18.4k+ Followers',
      icon: Instagram,
      bgGradient: 'from-fuchsia-600 to-pink-500',
      link: 'https://instagram.com/sevaseuto_autocare',
    },
    {
      id: 'facebook',
      name: 'Facebook',
      teluguName: 'ఫేస్‌బుక్',
      members: '15.2k+ Members',
      icon: Facebook,
      bgGradient: 'from-blue-600 to-indigo-600',
      link: 'https://facebook.com/groups/sevaseuto.autocare.ap',
    },
    {
      id: 'telegram',
      name: 'Telegram',
      teluguName: 'టెలిగ్రామ్',
      members: '9.8k+ Members',
      icon: Send,
      bgGradient: 'from-sky-500 to-blue-600',
      link: 'https://t.me/sevaseuto_autocare_deals',
    },
  ];

  // Compact Bento Perks Redesign (Screenshot 3 Complete UI Upgrade)
  const benefits = [
    {
      icon: Bell,
      titleEn: 'Service Alerts',
      titleTe: 'తాజా అప్‌డేట్స్',
      descEn: 'New garages & mobile vans launched near you.',
      descTe: 'మీ మండలంలో కొత్త వర్క్‌షాప్ ప్రారంభ వివరాలు.',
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
      descEn: 'Monthly prizes: helmets, oil packs & wash kits.',
      descTe: 'హెల్మెట్లు, ఇంజిన్ ఆయిల్ & వాష్ కిట్ల బహుమతులు.',
      cardBg: 'bg-gradient-to-br from-amber-50/90 to-white border-amber-200/80',
      iconBg: 'bg-gradient-to-br from-amber-500 to-orange-500 shadow-amber-500/25',
    },
    {
      icon: Sparkles,
      titleEn: 'Care Reels & Tips',
      titleTe: 'వాహన సంరక్షణ రీల్స్',
      descEn: '60-sec tutorials for better mileage & battery life.',
      descTe: 'మైలేజ్ & బ్యాటరీ సంరక్షణపై 60-సెకన్ల వీడియోలు.',
      cardBg: 'bg-gradient-to-br from-rose-50/90 to-white border-rose-200/80',
      iconBg: 'bg-gradient-to-br from-rose-500 to-pink-600 shadow-rose-500/25',
    },
  ];

  const handleCopyLink = (channel: any) => {
    navigator.clipboard.writeText(channel.link);
    setCopiedChannel(channel.id);
    showToast('info', 'Link Copied', `${channel.name} link copied.`);
    setTimeout(() => setCopiedChannel(null), 2500);
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(
      'Follow SevaSetu AutoCare for trusted local mechanics across Andhra Pradesh: https://whatsapp.com/channel/sevaseuto-autocare'
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  return (
    <section className="my-12 rounded-3xl bg-gradient-to-br from-indigo-50/70 via-white to-emerald-50/60 p-5 sm:p-7 border-2 border-indigo-100/90 shadow-lg relative overflow-hidden">
      {/* Subtle Corner Accent */}
      <div className="absolute top-0 right-0 -mr-16 -mt-16 w-52 h-52 rounded-full bg-emerald-400/10 blur-3xl pointer-events-none" />

      {/* Compact Separated Header */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-slate-200/70 mb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-[10px] font-black uppercase tracking-wider mb-1.5">
            <Users className="w-3 h-3" />
            <span>{isTelugu ? 'అధికారిక కమ్యూనిటీ' : 'Official Social Network'}</span>
          </span>
          <h2 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight leading-snug">
            {isTelugu
              ? 'సేవాసేతు ఆటోకేర్ సోషల్ హబ్'
              : 'Connect with SevaSetu AutoCare'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isTelugu
              ? 'తాజా అప్‌డేట్స్, ఆఫర్లు & మెయింటెనెన్స్ టిప్స్ కోసం మా ఛానెల్స్‌లో చేరండి.'
              : 'Follow our official channels for flash garage alerts, care reels & giveaways.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleShareWhatsApp}
          data-tooltip="Share SevaSetu AutoCare link via WhatsApp"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#25D366] hover:bg-[#1fb857] text-white font-black text-xs rounded-xl shadow-sm transition-transform hover:scale-105 shrink-0 self-start sm:self-auto"
        >
          <WhatsAppIcon className="w-4 h-4 text-white shrink-0" />
          <span>{isTelugu ? 'వాట్సాప్‌లో షేర్ చేయండి' : 'Share on WhatsApp'}</span>
        </button>
      </div>

      {/* Compact Colorful 2x2 / 4-Col Bento Feature Tiles (Replaces Screenshot 3 Plain Tall Cards) */}
      <div className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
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

      {/* Compact 5-Channel Follow Row */}
      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {channels.map((ch) => {
          const Icon = ch.icon;
          const isCopied = copiedChannel === ch.id;

          return (
            <div
              key={ch.id}
              className="rounded-2xl p-3 border border-slate-200/90 bg-white hover:border-slate-300 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between gap-2.5"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${ch.bgGradient} text-white flex items-center justify-center shadow-xs shrink-0`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-xs font-black text-slate-900 truncate">
                    {isTelugu ? ch.teluguName : ch.name}
                  </h3>
                  <span className="text-[10px] font-bold text-slate-500 block truncate">
                    {ch.members}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <a
                  href={ch.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-tooltip={`Follow SevaSetu on ${ch.name}`}
                  className={`flex-1 py-1.5 px-2.5 rounded-xl text-[11px] font-black text-center flex items-center justify-center gap-1 bg-gradient-to-r ${ch.bgGradient} text-white hover:opacity-95 transition-opacity`}
                >
                  <span>{isTelugu ? 'చేరండి' : 'Follow'}</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
                <button
                  type="button"
                  onClick={() => handleCopyLink(ch)}
                  data-tooltip={isCopied ? 'Copied!' : `Copy ${ch.name} channel link`}
                  className={`p-1.5 rounded-xl border text-xs transition-colors shrink-0 ${
                    isCopied
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'
                  }`}
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
