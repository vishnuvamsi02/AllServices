'use client';

import React from 'react';
import {
  Store,
  Eye,
  TrendingUp,
  Megaphone,
  MapPin,
  Sparkles,
  Wrench,
  Paintbrush,
  Star,
  Zap,
  Phone,
  BadgeCheck,
} from 'lucide-react';

interface DefaultPromoBannerProps {
  /** Slide counter text, e.g. "1 / 2" — optional */
  counterLabel?: string;
  /** Compact mode for narrower containers */
  compact?: boolean;
}

const HIGHLIGHTS = [
  {
    icon: Store,
    label: 'Your Business',
    circleClass: 'from-emerald-400 to-emerald-600 shadow-emerald-500/40 ring-emerald-300/40',
  },
  {
    icon: Eye,
    label: 'More Visibility',
    circleClass: 'from-violet-400 to-purple-600 shadow-purple-500/40 ring-violet-300/40',
  },
  {
    icon: TrendingUp,
    label: 'More Opportunities',
    circleClass: 'from-amber-400 to-orange-500 shadow-orange-500/40 ring-amber-300/40',
  },
] as const;

export const DefaultPromoBanner: React.FC<DefaultPromoBannerProps> = ({
  counterLabel,
  compact = false,
}) => {
  return (
    <div
      className={`relative w-full h-full overflow-hidden rounded-3xl bg-gradient-to-br from-[#0A204C] via-[#125491] to-[#3B9EB3] text-white select-none ${
        compact
          ? 'px-4 py-4 sm:px-7 sm:py-6 aspect-[16/10] sm:aspect-video'
          : 'px-4 py-3.5 sm:px-8 sm:py-5'
      } flex items-center`}
    >
      {/* Subtle Decorative Background Elements */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-sky-400/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 right-10 h-72 w-72 rounded-full bg-amber-300/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-6 top-6 grid grid-cols-5 gap-2 opacity-20"
      >
        {Array.from({ length: 20 }).map((_, i) => (
          <span key={i} className="h-1 w-1 rounded-full bg-white" />
        ))}
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-5 left-8 hidden sm:grid grid-cols-4 gap-2 opacity-15"
      >
        {Array.from({ length: 12 }).map((_, i) => (
          <span key={i} className="h-1 w-1 rounded-full bg-white" />
        ))}
      </div>

      {/* Slide Counter Pill */}
      {counterLabel && (
        <span className="absolute right-3.5 top-3.5 z-20 inline-flex items-center justify-center rounded-full border border-white/20 bg-black/40 px-2.5 py-1 text-[11px] font-black text-white backdrop-blur-md tabular-nums">
          {counterLabel}
        </span>
      )}

      <div className="relative z-10 grid w-full grid-cols-1 items-center gap-4 md:grid-cols-[1.45fr_0.9fr] md:gap-6">
        {/* LEFT: Headline, Subtitle, 3 Highlight Badges & CTA */}
        <div className="flex flex-col items-start text-left">
          <h3
            className={`font-black uppercase leading-[1.06] tracking-tight drop-shadow-sm pr-12 sm:pr-0 ${
              compact
                ? 'text-base sm:text-3xl'
                : 'text-base sm:text-3xl'
            }`}
          >
            <span className="text-white">Promote Your </span>
            <span className="text-amber-300">Business!</span>
          </h3>

          <p className="mt-1 sm:mt-2 max-w-xl text-[10px] sm:text-sm font-medium leading-snug text-sky-100/95 pr-10 sm:pr-0 line-clamp-2 sm:line-clamp-none">
            Give your business the visibility it deserves. Showcase your services, reach more customers, and grow your business with us.
          </p>

          {/* 3 Prominent Colorful Circular Highlight Badges */}
          <div className="mt-2.5 sm:mt-4 flex items-start gap-3 sm:gap-5">
            {HIGHLIGHTS.map(({ icon: Icon, label, circleClass }) => (
              <div
                key={label}
                className="flex flex-col items-center text-center group/badge"
              >
                <div
                  className={`flex h-8 w-8 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-gradient-to-br ${circleClass} text-white shadow-md ring-2 sm:ring-4 transition-transform duration-300 group-hover/badge:scale-110`}
                >
                  <Icon className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={2.2} />
                </div>
                <span className="mt-1 max-w-[68px] sm:max-w-[82px] text-[8.5px] sm:text-[10.5px] font-extrabold leading-tight text-white drop-shadow-sm">
                  {label}
                </span>
              </div>
            ))}
          </div>

          {/* CTA Pill Button */}
          <div className="mt-2.5 sm:mt-4 inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 px-3.5 py-1.5 sm:px-5 sm:py-2.5 text-[10px] sm:text-xs font-black uppercase tracking-wide text-[#0F172A] shadow-lg shadow-amber-500/30 transition-all duration-300 group-hover:scale-[1.03] group-hover:shadow-amber-400/50">
            <Megaphone className="h-3 w-3 sm:h-4 sm:w-4 shrink-0" strokeWidth={2.5} />
            <span>Post Your Ad Now!</span>
          </div>
        </div>

        {/* RIGHT: True-Proportion Tall Upright Smartphone (9:19.5) */}
        <div className="relative hidden md:flex items-center justify-center">
          {/* Soft subtle glow behind phone */}
          <div
            aria-hidden="true"
            className="absolute h-64 w-44 rounded-full bg-sky-300/20 blur-3xl"
          />

          {/* Authentic tall smartphone ratio: ~158 x 334 (9:19) */}
          <div className="relative z-10 w-[158px] aspect-[9/19] rounded-[28px] bg-slate-900 p-[4px] shadow-[0_24px_50px_-14px_rgba(4,16,42,0.72),0_0_0_1px_rgba(255,255,255,0.2)] transition-transform duration-500 ease-out group-hover:-translate-y-1">
            {/* Side buttons */}
            <span aria-hidden="true" className="absolute -left-[2px] top-14 h-5 w-[2px] rounded-l bg-slate-600" />
            <span aria-hidden="true" className="absolute -left-[2px] top-22 h-8 w-[2px] rounded-l bg-slate-600" />
            <span aria-hidden="true" className="absolute -right-[2px] top-20 h-10 w-[2px] rounded-r bg-slate-600" />

            {/* Clean Inner Screen */}
            <div className="flex h-full w-full flex-col justify-between rounded-[24px] bg-white px-2.5 pt-2 pb-2 text-slate-900">
              {/* Top: Dynamic Island + Minimal Header */}
              <div>
                <div className="mx-auto mb-2.5 h-3 w-12 rounded-full bg-slate-900" />

                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <span className="flex h-4 w-4 items-center justify-center rounded bg-[#0F2B5C] text-[6px] font-black text-amber-300">
                      A2Z
                    </span>
                    <span className="text-[7.5px] font-bold text-slate-700">Services</span>
                  </div>
                  <MapPin className="h-2.5 w-2.5 text-sky-600" />
                </div>

                {/* Clean Ad Poster Showcase */}
                <div className="rounded-xl bg-gradient-to-br from-[#0B2559] via-[#13548F] to-[#0D9488] p-2.5 text-white">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-amber-400/25 px-1.5 py-0.5 text-[5.5px] font-black uppercase tracking-wider text-amber-200">
                      Ad
                    </span>
                    <Star className="h-2.5 w-2.5 fill-amber-300 text-amber-300" />
                  </div>
                  <p className="mt-1.5 text-[9.5px] font-black leading-tight">
                    Promote Your Business
                  </p>
                  <p className="mt-0.5 text-[6.5px] leading-snug text-sky-100/90">
                    Visible to local customers
                  </p>
                  <div className="mt-2 flex items-center gap-1">
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500 px-1.5 py-0.5 text-[6px] font-black text-white">
                      <Phone className="h-2 w-2 fill-current" />
                      Call
                    </span>
                    <span className="rounded-full bg-white px-1.5 py-0.5 text-[6px] font-black text-slate-900">
                      Enquire
                    </span>
                  </div>
                </div>

                {/* Minimal Category Grid */}
                <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                  {[
                    { icon: Zap, label: 'Electric', tint: 'bg-amber-50 text-amber-600' },
                    { icon: Sparkles, label: 'Clean', tint: 'bg-teal-50 text-teal-600' },
                    { icon: Wrench, label: 'Repair', tint: 'bg-sky-50 text-sky-600' },
                    { icon: Paintbrush, label: 'Paint', tint: 'bg-rose-50 text-rose-500' },
                  ].map(({ icon: CardIcon, label, tint }) => (
                    <div
                      key={label}
                      className="flex flex-col items-center rounded-lg border border-slate-100 bg-slate-50/80 py-1.5"
                    >
                      <div className={`flex h-5 w-5 items-center justify-center rounded-md ${tint}`}>
                        <CardIcon className="h-3 w-3" strokeWidth={2.2} />
                      </div>
                      <span className="mt-0.5 text-[6.5px] font-bold text-slate-600">{label}</span>
                    </div>
                  ))}
                </div>

                {/* Subtle Verified Badge Row */}
                <div className="mt-2 flex items-center justify-center gap-1 rounded-lg bg-emerald-50 py-1 text-[6.5px] font-bold text-emerald-700">
                  <BadgeCheck className="h-2.5 w-2.5" />
                  <span>Verified Listing</span>
                </div>
              </div>

              {/* Bottom Home Indicator */}
              <div className="mx-auto mt-1.5 h-1 w-12 rounded-full bg-slate-300" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
