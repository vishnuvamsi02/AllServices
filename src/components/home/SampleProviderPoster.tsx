'use client';

import React from 'react';
import {
  Zap,
  ShieldCheck,
  MapPin,
  Wrench,
  Lightbulb,
  Fan,
} from 'lucide-react';

export const SampleProviderPoster: React.FC = () => {
  return (
    <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#0B1F44] via-[#12396E] to-[#1D4E89] text-white select-none">
      {/* Subtle Ambient Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-amber-400/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-sky-400/15 blur-3xl"
      />

      {/* Subtle Decorative Grid Lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      {/* Main Layout */}
      <div className="relative z-10 flex h-full w-full items-center justify-between gap-4 px-4 py-3.5 pb-12 sm:px-10 sm:py-6 md:px-14">
        {/* LEFT: Provider Ad Content */}
        <div className="flex max-w-xl flex-col items-start text-left">
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/40 bg-amber-400/15 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[9px] sm:text-xs font-black uppercase tracking-wider text-amber-200">
            <ShieldCheck className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-amber-300 shrink-0" />
            <span>Sample Ad Preview</span>
          </span>

          <h3 className="mt-2 sm:mt-2.5 text-lg sm:text-2xl md:text-3xl font-black uppercase leading-[1.06] tracking-tight drop-shadow-sm pr-12 sm:pr-0">
            Sri Sai <span className="text-amber-300">Electrical</span> Works
          </h3>

          <p className="mt-1 sm:mt-2 text-[10.5px] sm:text-sm font-medium text-sky-100/90 max-w-md line-clamp-2 sm:line-clamp-none">
            Fast, safe &amp; reliable home electrical services for homes and shops.
          </p>

          {/* 3 Clean Service Chips */}
          <div className="mt-2 sm:mt-3.5 flex flex-wrap items-center gap-1.5 sm:gap-2">
            {[
              { icon: Lightbulb, label: 'House Wiring' },
              { icon: Fan, label: 'Fan & Inverter' },
              { icon: Wrench, label: 'Motor & MCB' },
            ].map(({ icon: Icon, label }) => (
              <span
                key={label}
                className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2 py-0.5 sm:px-3 sm:py-1 text-[9px] sm:text-xs font-bold text-white backdrop-blur-xs"
              >
                <Icon className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-amber-300 shrink-0" />
                <span>{label}</span>
              </span>
            ))}
          </div>

          <span className="mt-1.5 sm:mt-3 inline-flex items-center gap-1 text-[9.5px] sm:text-xs font-bold text-amber-200/95">
            <MapPin className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-amber-300 shrink-0" />
            <span>Serving Local Homes &amp; Shops</span>
          </span>
        </div>

        {/* RIGHT: Bold Clean Hero Graphic */}
        <div className="relative hidden sm:flex items-center justify-center shrink-0 pr-2 md:pr-6">
          <div className="relative flex h-36 w-36 md:h-48 md:w-48 lg:h-56 lg:w-56 items-center justify-center rounded-full border border-amber-300/30 bg-gradient-to-br from-amber-400/20 to-amber-500/5 shadow-inner">
            <div className="flex h-24 w-24 md:h-32 md:w-32 lg:h-36 lg:w-36 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-orange-500 shadow-[0_20px_50px_-10px_rgba(245,158,11,0.65)]">
              <Zap className="h-12 w-12 md:h-16 md:w-16 lg:h-20 lg:w-20 fill-[#0B1F44] text-[#0B1F44]" strokeWidth={1.6} />
            </div>
            {/* Orbiting micro icon pills */}
            <div
              aria-hidden="true"
              className="absolute -left-2 top-5 flex h-9 w-9 md:h-10 md:w-10 items-center justify-center rounded-2xl border border-white/25 bg-white/15 text-amber-200 shadow-lg backdrop-blur-md"
            >
              <Lightbulb className="h-4 w-4 md:h-5 md:w-5" />
            </div>
            <div
              aria-hidden="true"
              className="absolute -right-2 top-1/2 -translate-y-1/2 flex h-9 w-9 md:h-10 md:w-10 items-center justify-center rounded-2xl border border-white/25 bg-white/15 text-sky-200 shadow-lg backdrop-blur-md"
            >
              <Wrench className="h-4 w-4 md:h-5 md:w-5" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
