'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { SmartImage } from '../common/SmartImage';
import { CategoryServiceIcon } from '../common/CategoryServiceIcon';
import Link from 'next/link';
import {
  ArrowRight,
  ShieldCheck,
  Zap,
  CheckCircle2,
} from 'lucide-react';

interface ServiceItemData {
  id: string;
  titleEn: string;
  titleTe: string;
  image: string;
  catSlug: string;
  serviceNote: string;
  highlightTag: string;
  badge: string;
  badgeColor: string;
  iconName: string;
  iconBg: string;
  cardTint: string;
  ctaGradient: string;
}

export const ExploreServicesSection: React.FC = () => {
  const { isTelugu } = useLanguage();
  const [activeTab, setActiveTab] = useState<'home_service' | 'home_repairs' | 'events' | 'builders'>('home_service');

  const tabs = [
    {
      key: 'home_service',
      labelEn: 'Home Service',
      labelTe: 'హోమ్ సర్వీసులు',
      tooltip: 'Filter house cleaning, shifting & pest control services',
      iconName: 'Sparkles',
      selectedClass: 'bg-gradient-to-br from-emerald-600 to-teal-600 text-white border-emerald-500 shadow-lg shadow-emerald-600/25',
      unselectedClass: 'bg-gradient-to-br from-emerald-50/90 to-white border-emerald-200/80 text-slate-800 hover:border-emerald-400',
      unselectedIconBg: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/25 ring-2 ring-emerald-100',
    },
    {
      key: 'home_repairs',
      labelEn: 'Home Repairs',
      labelTe: 'ఇంటి రిపేర్లు',
      tooltip: 'Filter electricians, plumbers, AC, fridge & RO repairs',
      iconName: 'Zap',
      selectedClass: 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white border-blue-500 shadow-lg shadow-blue-600/25',
      unselectedClass: 'bg-gradient-to-br from-blue-50/90 to-white border-blue-200/80 text-slate-800 hover:border-blue-400',
      unselectedIconBg: 'bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-md shadow-amber-500/25 ring-2 ring-amber-100',
    },
    {
      key: 'events',
      labelEn: 'Events & Pujas',
      labelTe: 'వేడుకలు & పూజలు',
      tooltip: 'Filter vedic purohiths, catering, makeup & photographers',
      iconName: 'Sun',
      selectedClass: 'bg-gradient-to-br from-amber-500 to-orange-600 text-white border-amber-500 shadow-lg shadow-amber-500/25',
      unselectedClass: 'bg-gradient-to-br from-amber-50/90 to-white border-amber-200/80 text-slate-800 hover:border-amber-400',
      unselectedIconBg: 'bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-md shadow-amber-500/25 ring-2 ring-amber-100',
    },
    {
      key: 'builders',
      labelEn: 'Builders & Work',
      labelTe: 'నిర్మాణం & పెయింటింగ్',
      tooltip: 'View builders, home painters, carpenters & renovation crews',
      iconName: 'HardHat',
      selectedClass: 'bg-gradient-to-br from-purple-600 to-pink-600 text-white border-purple-500 shadow-lg shadow-purple-600/25',
      unselectedClass: 'bg-gradient-to-br from-purple-50/90 to-white border-purple-200/80 text-slate-800 hover:border-purple-400',
      unselectedIconBg: 'bg-gradient-to-br from-yellow-500 to-amber-600 text-white shadow-md shadow-yellow-500/25 ring-2 ring-yellow-100',
    },
  ];

  const servicesData: Record<string, ServiceItemData[]> = {
    home_service: [
      {
        id: 'es1',
        titleEn: 'Full Home Deep Cleaning & Sanitization',
        titleTe: 'పూర్తి ఇంటి డీప్ క్లీనింగ్ & శానిటైజేషన్',
        image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&q=80&w=600',
        catSlug: 'house-cleaning',
        serviceNote: 'Floor scrubbing, kitchen degreasing & bathroom descaling',
        highlightTag: 'Eco-Safe Clean',
        badge: 'Most Booked',
        badgeColor: 'bg-emerald-600 text-white',
        iconName: 'Sparkles',
        iconBg: 'from-emerald-500 to-teal-600',
        cardTint: 'from-emerald-50/70 via-white to-teal-50/40 border-emerald-200/80 hover:border-emerald-400',
        ctaGradient: 'from-emerald-600 to-teal-600',
      },
      {
        id: 'es2',
        titleEn: 'Overhead Water Tank Wash & Bathroom Care',
        titleTe: 'వాటర్ ట్యాంక్ వాష్ & బాత్రూమ్ శానిటైజేషన్',
        image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=600',
        catSlug: 'house-cleaning',
        serviceNote: 'Mechanized 6-stage sludge removal & UV rinse',
        highlightTag: 'Hygienic Care',
        badge: 'Loyalty +1',
        badgeColor: 'bg-amber-500 text-slate-950',
        iconName: 'Home',
        iconBg: 'from-teal-500 to-cyan-600',
        cardTint: 'from-teal-50/70 via-white to-cyan-50/40 border-teal-200/80 hover:border-teal-400',
        ctaGradient: 'from-teal-600 to-cyan-600',
      },
      {
        id: 'es3',
        titleEn: 'Packers, Movers & Safe Pest Protection',
        titleTe: 'ప్యాకర్స్ & మూవర్స్ / పెస్ట్ కంట్రోల్',
        image: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&q=80&w=600',
        catSlug: 'packers-movers',
        serviceNote: 'Safe home shifting crew & odorless pest shields',
        highlightTag: 'Verified Teams',
        badge: 'Doorstep Assist',
        badgeColor: 'bg-blue-600 text-white',
        iconName: 'Truck',
        iconBg: 'from-blue-500 to-indigo-600',
        cardTint: 'from-blue-50/70 via-white to-indigo-50/40 border-blue-200/80 hover:border-blue-400',
        ctaGradient: 'from-blue-600 to-indigo-600',
      },
    ],
    home_repairs: [
      {
        id: 'es4',
        titleEn: 'Licensed Electricians & Inverter Setup',
        titleTe: 'ఎలక్ట్రీషియన్, వైరింగ్ & ఇన్వర్టర్ ఫిట్టింగ్',
        image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=600',
        catSlug: 'electricians',
        serviceNote: 'MCB board fault fixes, fans, geysers & agri motors',
        highlightTag: 'Certified Wireman',
        badge: 'Fast Dispatch',
        badgeColor: 'bg-amber-600 text-white',
        iconName: 'Zap',
        iconBg: 'from-amber-500 to-orange-600',
        cardTint: 'from-amber-50/70 via-white to-orange-50/40 border-amber-200/80 hover:border-amber-400',
        ctaGradient: 'from-amber-500 to-orange-600',
      },
      {
        id: 'es5',
        titleEn: 'Plumbing Leaks, Taps & Sanitary Fittings',
        titleTe: 'ప్లంబింగ్, కుళాయి రిపేర్లు & పైపుల లీకేజీ',
        image: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&q=80&w=600',
        catSlug: 'plumbers',
        serviceNote: 'CPVC pipe repairs, western commode & pump installation',
        highlightTag: 'Leak Proof Work',
        badge: 'Daily Essential',
        badgeColor: 'bg-sky-600 text-white',
        iconName: 'Droplets',
        iconBg: 'from-sky-500 to-blue-600',
        cardTint: 'from-sky-50/70 via-white to-blue-50/40 border-sky-200/80 hover:border-sky-400',
        ctaGradient: 'from-sky-600 to-blue-600',
      },
      {
        id: 'es6',
        titleEn: 'Split AC Jet Foam Service, RO & Fridge Care',
        titleTe: 'ఏసీ జెట్ సర్వీసింగ్, ఫ్రిజ్ & ఆర్.ఓ రిపేర్',
        image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&q=80&w=600',
        catSlug: 'ac-repair',
        serviceNote: 'All appliance brands serviced neatly at your home',
        highlightTag: 'Genuine Spares',
        badge: 'Summer Ready',
        badgeColor: 'bg-cyan-600 text-white',
        iconName: 'Snowflake',
        iconBg: 'from-cyan-500 to-sky-600',
        cardTint: 'from-cyan-50/70 via-white to-teal-50/40 border-cyan-200/80 hover:border-cyan-400',
        ctaGradient: 'from-cyan-600 to-teal-600',
      },
    ],
    events: [
      {
        id: 'es7',
        titleEn: 'Vedic Purohith for Pujas & Grihapravesam',
        titleTe: 'గృహప్రవేశం, వ్రతాలు & శుభకార్యాలకు పురోహితులు',
        image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=600',
        catSlug: 'purohith',
        serviceNote: 'Satyanarayana Vratham, homams & wedding muhurtham',
        highlightTag: 'Vedic Scholars',
        badge: 'Trusted Pandits',
        badgeColor: 'bg-amber-600 text-white',
        iconName: 'Sun',
        iconBg: 'from-amber-500 to-orange-600',
        cardTint: 'from-amber-50/70 via-white to-orange-50/40 border-amber-200/80 hover:border-amber-400',
        ctaGradient: 'from-amber-500 to-orange-600',
      },
      {
        id: 'es8',
        titleEn: 'Traditional Event Catering & Master Cooks',
        titleTe: 'వివాహాలు & ఫంక్షన్లకు కేటరింగ్ & వంట మాస్టర్లు',
        image: 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&q=80&w=600',
        catSlug: 'catering',
        serviceNote: 'Authentic Andhra vegetarian & non-veg function menus',
        highlightTag: 'Hygienic Kitchen',
        badge: 'Event Favorite',
        badgeColor: 'bg-orange-600 text-white',
        iconName: 'Utensils',
        iconBg: 'from-orange-500 to-amber-600',
        cardTint: 'from-orange-50/70 via-white to-red-50/40 border-orange-200/80 hover:border-orange-400',
        ctaGradient: 'from-orange-600 to-red-600',
      },
      {
        id: 'es9',
        titleEn: 'Candid Photography, Drone & Bridal Styling',
        titleTe: 'క్యాండిడ్ ఫోటోగ్రఫీ, డ్రోన్ & బ్రైడల్ మేకప్',
        image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=600',
        catSlug: 'photographers',
        serviceNote: '4K event shoots, traditional portraits & doorstep salon',
        highlightTag: '4K Event Team',
        badge: 'Wedding & Party',
        badgeColor: 'bg-purple-600 text-white',
        iconName: 'Camera',
        iconBg: 'from-purple-500 to-fuchsia-600',
        cardTint: 'from-purple-50/70 via-white to-fuchsia-50/40 border-purple-200/80 hover:border-purple-400',
        ctaGradient: 'from-purple-600 to-fuchsia-600',
      },
    ],
    builders: [
      {
        id: 'es10',
        titleEn: 'Interior, Exterior Painting & Waterproofing',
        titleTe: 'ఇంటి లోపల & బయట పెయింటింగ్ / వాటర్‌ప్రూఫింగ్',
        image: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&q=80&w=600',
        catSlug: 'painters',
        serviceNote: 'Wall putty, royal texture finishes & damp-proof terrace',
        highlightTag: 'Spotless Finish',
        badge: 'Popular Upgrade',
        badgeColor: 'bg-pink-600 text-white',
        iconName: 'Paintbrush',
        iconBg: 'from-pink-500 to-fuchsia-600',
        cardTint: 'from-pink-50/70 via-white to-fuchsia-50/40 border-pink-200/80 hover:border-pink-400',
        ctaGradient: 'from-pink-600 to-fuchsia-600',
      },
      {
        id: 'es11',
        titleEn: 'Carpentry, Teakwood Doors & Furniture Work',
        titleTe: 'వడ్రంగి, టేకు తలుపులు & మోడ్యులర్ ఫర్నిచర్',
        image: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&q=80&w=600',
        catSlug: 'wood-works',
        serviceNote: 'Custom cupboards, main door lock repairs & mesh work',
        highlightTag: 'Precision Craft',
        badge: 'Skilled Artisan',
        badgeColor: 'bg-amber-700 text-white',
        iconName: 'Hammer',
        iconBg: 'from-amber-600 to-yellow-600',
        cardTint: 'from-amber-50/70 via-white to-orange-50/40 border-amber-200/80 hover:border-amber-400',
        ctaGradient: 'from-amber-600 to-orange-700',
      },
      {
        id: 'es12',
        titleEn: 'Civil Builders, Tile Laying & Bike/Car Care',
        titleTe: 'నిర్మాణ కాంట్రాక్టర్లు, టైల్స్ & వాహన సేవలు',
        image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=600',
        catSlug: 'builders-contractors',
        serviceNote: 'Renovations, compound walls, welding & roadside mechanics',
        highlightTag: 'End-to-End Care',
        badge: 'Verified Contractor',
        badgeColor: 'bg-indigo-600 text-white',
        iconName: 'HardHat',
        iconBg: 'from-yellow-500 to-amber-600',
        cardTint: 'from-indigo-50/70 via-white to-blue-50/40 border-indigo-200/80 hover:border-indigo-400',
        ctaGradient: 'from-indigo-600 to-blue-700',
      },
    ],
  };

  const activeServices = servicesData[activeTab] || servicesData.home_service;

  return (
    <section className="bg-white rounded-3xl p-4 sm:p-8 border border-slate-200/90 shadow-card my-6 sm:my-8">
      
      {/* Mobile-First Header */}
      <div className="pb-4 border-b border-slate-100 mb-5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span
            data-tooltip="All professionals & service teams are locally verified"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-800 border border-emerald-200/80 whitespace-nowrap"
          >
            <ShieldCheck className="w-3 h-3 text-emerald-600 shrink-0" />
            <span>{isTelugu ? 'ధృవీకరించిన ఏ టు జెడ్' : 'Verified A to Z'}</span>
          </span>
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-bold bg-slate-100 text-slate-600 whitespace-nowrap shrink-0">
            Doorstep & On-Site
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight leading-snug">
              {isTelugu ? 'జనాదరణ పొందిన స్థానిక సేవలు' : 'Popular Home & Local Services'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-relaxed">
              {isTelugu
                ? 'ధృవీకరించబడిన నిపుణులు • ఇంటి వద్దకే సేవలు • ప్రతి బుకింగ్‌పై పూర్తి భరోసా'
                : 'Verified local experts for home repairs, cleaning, events, construction & vehicles'}
            </p>
          </div>

          <Link
            href="/services"
            data-tooltip="Browse the complete directory of verified local professionals"
            className="btn-shimmer btn-cta-glow group inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-black shadow-md hover:shadow-lg whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span>{isTelugu ? 'అన్ని సేవలు చూడండి' : 'Explore All Services'}</span>
            <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
              <ArrowRight className="w-3 h-3 shrink-0" />
            </span>
          </Link>
        </div>
      </div>

      {/* 4 Colorful Interactive Category Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mb-6">
        {tabs.map((tab) => {
          const isSelected = activeTab === tab.key;

          return (
            <button
              key={tab.key}
              type="button"
              data-tooltip={tab.tooltip}
              onClick={() => setActiveTab(tab.key as any)}
              className={`p-3 sm:p-4 rounded-2xl border transition-all duration-200 flex flex-col items-center text-center group active:scale-[0.97] ${
                isSelected ? `${tab.selectedClass} scale-[1.01]` : tab.unselectedClass
              }`}
            >
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-2 transition-transform group-hover:scale-110 ${
                  isSelected
                    ? 'bg-white/20 text-white ring-2 ring-white/40'
                    : tab.unselectedIconBg
                }`}
              >
                <CategoryServiceIcon iconName={tab.iconName} className="w-6 h-6" />
              </div>
              <span className="text-xs sm:text-sm font-black leading-snug">
                {isTelugu ? tab.labelTe : tab.labelEn}
              </span>
            </button>
          );
        })}
      </div>

      {/* 3 Colorful Visual Service Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {activeServices.map((item) => {
          return (
            <Link
              key={item.id}
              href={`/services?cat=${item.catSlug}`}
              data-tooltip={`View providers & book ${item.titleEn}`}
              className={`group rounded-3xl overflow-hidden border bg-gradient-to-br ${item.cardTint} shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between active:scale-[0.99]`}
            >
              <div>
                <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                  <SmartImage
                    src={item.image}
                    alt={item.titleEn}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-black/20 pointer-events-none" />

                  {/* Top Left Status Pill */}
                  <div
                    className={`absolute top-3 left-3 ${item.badgeColor} px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-md flex items-center gap-1`}
                  >
                    <Zap className="w-3 h-3 shrink-0" />
                    <span>{item.badge}</span>
                  </div>

                  {/* Top Right Colorful Category Icon Squircle */}
                  <div
                    className={`absolute top-3 right-3 w-11 h-11 rounded-2xl bg-gradient-to-br ${item.iconBg} text-white shadow-lg flex items-center justify-center ring-2 ring-white/80 group-hover:scale-110 transition-transform`}
                  >
                    <CategoryServiceIcon iconName={item.iconName} className="w-6 h-6" />
                  </div>

                  {/* Bottom Left Highlight Tag Chip (No Pricing) */}
                  <div className="absolute bottom-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/95 backdrop-blur-md text-slate-900 text-[11px] font-black shadow-md">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{item.highlightTag}</span>
                  </div>
                </div>

                <div className="p-4 sm:p-5">
                  <h3 className="text-base font-black text-slate-900 tracking-tight group-hover:text-primary transition-colors leading-snug">
                    {isTelugu ? item.titleTe : item.titleEn}
                  </h3>
                  <p className="text-xs text-slate-600 font-semibold mt-1.5 leading-relaxed">
                    {item.serviceNote}
                  </p>
                </div>
              </div>

              <div className="px-4 pb-4 sm:px-5 sm:pb-5">
                <div
                  className={`btn-shimmer w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r ${item.ctaGradient} text-white flex items-center justify-between text-xs font-black shadow-sm group-hover:shadow-lg transition-all`}
                >
                  <span>{isTelugu ? 'వివరాలు & బుకింగ్' : 'View Details & Book'}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

    </section>
  );
};
