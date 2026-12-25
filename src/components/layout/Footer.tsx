'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { WhatsAppIcon } from '../common/WhatsAppIcon';
import { Youtube, Instagram, Facebook, Send } from 'lucide-react';

export const Footer: React.FC = () => {
  const { isTelugu } = useLanguage();
  const pathname = usePathname();

  if (pathname?.startsWith('/auth') || pathname?.startsWith('/admin/login')) {
    return null;
  }

  const socialIcons = [
    {
      id: 'whatsapp',
      href: 'https://whatsapp.com/channel/atozservices-ap',
      label: 'WhatsApp',
      bg: 'bg-[#25D366] hover:bg-[#1fb857]',
      icon: WhatsAppIcon,
    },
    {
      id: 'youtube',
      href: 'https://youtube.com/@AtoZServicesAP',
      label: 'YouTube',
      bg: 'bg-gradient-to-br from-red-600 to-rose-600',
      icon: Youtube,
    },
    {
      id: 'instagram',
      href: 'https://instagram.com/atozservices_ap',
      label: 'Instagram',
      bg: 'bg-gradient-to-br from-fuchsia-600 to-pink-500',
      icon: Instagram,
    },
    {
      id: 'facebook',
      href: 'https://facebook.com/groups/atozservices.ap',
      label: 'Facebook',
      bg: 'bg-gradient-to-br from-blue-600 to-indigo-600',
      icon: Facebook,
    },
    {
      id: 'telegram',
      href: 'https://t.me/atozservices_deals',
      label: 'Telegram',
      bg: 'bg-gradient-to-br from-sky-500 to-blue-600',
      icon: Send,
    },
  ];

  return (
    <footer
      className="w-full mt-6 sm:mt-8 px-4 pb-20 sm:pb-8"
      style={{ paddingBottom: 'calc(5rem + env(safe-area-inset-bottom, 0px))' }}
    >
      <div className="max-w-3xl mx-auto rounded-3xl bg-slate-900 text-slate-300 px-5 py-5 sm:px-7 sm:py-6 text-center space-y-3.5 shadow-xl border border-slate-800/90 relative overflow-hidden">
        
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 -mr-14 -mt-14 w-36 h-36 rounded-full bg-primary/20 blur-2xl pointer-events-none" />

        {/* Compact Brand Identity */}
        <div className="relative z-10 flex items-center justify-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary via-indigo-600 to-indigo-800 text-white flex items-center justify-center font-black text-[11px] tracking-tighter shadow-sm border border-white/20">
            A2Z
          </div>
          <span className="font-black text-base sm:text-lg text-white tracking-tight">
            {isTelugu ? 'ఏ టు జెడ్ సర్వీసెస్' : 'A to Z Services'}
          </span>
          <span className="text-[11px] font-bold text-amber-300 bg-amber-400/10 border border-amber-400/20 px-2 py-0.5 rounded-full">
            {isTelugu ? 'ఆల్-ఇన్-వన్ సేవలు' : 'All-in-One Services'}
          </span>
        </div>

        <p className="relative z-10 text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
          {isTelugu
            ? 'మీ ప్రాంతంలో నమ్మకమైన నిపుణులు & బ్రోకరేజ్ లేని ఆస్తులు — నేరుగా ఒకే చోట.'
            : 'Trusted local experts & 0% fee properties across Andhra Pradesh.'}
        </p>

        {/* Social Media Icons Only (No Platform Names) */}
        <div className="relative z-10 flex items-center justify-center gap-3 pt-0.5">
          {socialIcons.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.id}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.label}
                data-tooltip={`Follow on ${item.label}`}
                className={`w-9 h-9 rounded-full ${item.bg} text-white flex items-center justify-center shadow-md hover:scale-110 active:scale-95 transition-transform`}
              >
                <Icon className="w-4 h-4 stroke-[2.2px]" />
              </a>
            );
          })}
        </div>

        <div className="relative z-10 text-[11px] text-slate-500 pt-2.5 border-t border-slate-800/70">
          © {new Date().getFullYear()} A to Z Services • Andhra Pradesh
        </div>

      </div>
    </footer>
  );
};
