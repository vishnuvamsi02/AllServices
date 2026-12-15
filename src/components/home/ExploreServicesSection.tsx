'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { SmartImage } from '../common/SmartImage';
import Link from 'next/link';
import {
  Bike,
  Car,
  Sparkles,
  Truck,
  ArrowRight,
  ShieldCheck,
  Wrench,
  Droplets,
  Snowflake,
  Disc,
  BatteryCharging,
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
  icon: any;
  iconBg: string;
  cardTint: string;
  ctaGradient: string;
}

export const ExploreServicesSection: React.FC = () => {
  const { isTelugu } = useLanguage();
  const [activeTab, setActiveTab] = useState<'two_wheeler' | 'four_wheeler' | 'wash_detail' | 'breakdown'>('two_wheeler');

  const tabs = [
    {
      key: 'two_wheeler',
      labelEn: 'Two-Wheeler Care',
      labelTe: 'టూ-వీలర్ సర్వీసింగ్',
      tooltip: 'Filter popular bike & scooter maintenance services',
      icon: Bike,
      selectedClass: 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white border-blue-500 shadow-lg shadow-blue-600/25',
      unselectedClass: 'bg-gradient-to-br from-blue-50/90 to-white border-blue-200/80 text-slate-800 hover:border-blue-400',
      unselectedIconBg: 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/25',
    },
    {
      key: 'four_wheeler',
      labelEn: 'Four-Wheeler Care',
      labelTe: 'కార్ మెయింటెనెన్స్',
      tooltip: 'Filter popular car periodic service, AC & alignment packages',
      icon: Car,
      selectedClass: 'bg-gradient-to-br from-indigo-600 to-purple-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/25',
      unselectedClass: 'bg-gradient-to-br from-indigo-50/90 to-white border-indigo-200/80 text-slate-800 hover:border-indigo-400',
      unselectedIconBg: 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-md shadow-indigo-500/25',
    },
    {
      key: 'wash_detail',
      labelEn: 'Washing & Spa',
      labelTe: 'వాటర్ వాష్ & స్పా',
      tooltip: 'Filter foam washing, detailing, and interior spa options',
      icon: Sparkles,
      selectedClass: 'bg-gradient-to-br from-emerald-600 to-teal-600 text-white border-emerald-500 shadow-lg shadow-emerald-600/25',
      unselectedClass: 'bg-gradient-to-br from-emerald-50/90 to-white border-emerald-200/80 text-slate-800 hover:border-emerald-400',
      unselectedIconBg: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/25',
    },
    {
      key: 'breakdown',
      labelEn: '24/7 Rescue',
      labelTe: '24/7 ఎమర్జెన్సీ టోయింగ్',
      tooltip: 'View emergency towing, jumpstart, and spot tyre rescue',
      icon: Truck,
      selectedClass: 'bg-gradient-to-br from-rose-600 to-orange-600 text-white border-rose-500 shadow-lg shadow-rose-600/25',
      unselectedClass: 'bg-gradient-to-br from-rose-50/90 to-white border-rose-200/80 text-slate-800 hover:border-rose-400',
      unselectedIconBg: 'bg-gradient-to-br from-rose-500 to-orange-600 text-white shadow-md shadow-rose-500/25',
    },
  ];

  const servicesData: Record<string, ServiceItemData[]> = {
    two_wheeler: [
      {
        id: 'es1',
        titleEn: 'Comprehensive Bike Periodic Service',
        titleTe: 'కంప్లీట్ బైక్ పీరియాడిక్ సర్వీసింగ్',
        image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&q=80&w=600',
        catSlug: 'bike-servicing',
        serviceNote: 'Includes 18-point safety & tuning inspection',
        highlightTag: '18-Point Check',
        badge: 'Top Booked',
        badgeColor: 'bg-blue-600 text-white',
        icon: Bike,
        iconBg: 'from-blue-500 to-indigo-600',
        cardTint: 'from-blue-50/70 via-white to-indigo-50/40 border-blue-200/80 hover:border-blue-400',
        ctaGradient: 'from-blue-600 to-indigo-600',
      },
      {
        id: 'es2',
        titleEn: 'Genuine Engine Oil Replacement',
        titleTe: 'జెన్యూన్ ఇంజిన్ ఆయిల్ చేంజ్ (Castrol/Motul)',
        image: 'https://images.unsplash.com/photo-1625047509248-ec889cbff17f?auto=format&fit=crop&q=80&w=600',
        catSlug: 'engine-oil-change',
        serviceNote: 'Sealed brand oil pack + filter cleaning',
        highlightTag: 'Sealed Pack Oil',
        badge: 'Loyalty +1',
        badgeColor: 'bg-amber-500 text-slate-950',
        icon: Droplets,
        iconBg: 'from-amber-500 to-orange-600',
        cardTint: 'from-amber-50/70 via-white to-orange-50/40 border-amber-200/80 hover:border-amber-400',
        ctaGradient: 'from-amber-500 to-orange-600',
      },
      {
        id: 'es3',
        titleEn: 'Disc Brake Pad Replacement & Tuning',
        titleTe: 'డిస్క్ బ్రేక్ ప్యాడ్లు & లీవర్ ట్యూనింగ్',
        image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&q=80&w=600',
        catSlug: 'brake-services',
        serviceNote: 'Front & Rear caliper setup + hydraulic bleed',
        highlightTag: 'Verified Spares',
        badge: 'Safety Critical',
        badgeColor: 'bg-rose-600 text-white',
        icon: Disc,
        iconBg: 'from-rose-500 to-red-600',
        cardTint: 'from-rose-50/70 via-white to-red-50/40 border-rose-200/80 hover:border-rose-400',
        ctaGradient: 'from-rose-600 to-red-600',
      },
    ],
    four_wheeler: [
      {
        id: 'es4',
        titleEn: 'Car Periodic Maintenance & Diagnostics',
        titleTe: 'కార్ పీరియాడిక్ సర్వీస్ & ఇంజిన్ చెకప్',
        image: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&q=80&w=600',
        catSlug: 'car-servicing',
        serviceNote: 'Tailored service for Hatchback, Sedan & SUV',
        highlightTag: 'OBD Diagnostics',
        badge: 'Best Value',
        badgeColor: 'bg-indigo-600 text-white',
        icon: Car,
        iconBg: 'from-indigo-500 to-purple-600',
        cardTint: 'from-indigo-50/70 via-white to-purple-50/40 border-indigo-200/80 hover:border-indigo-400',
        ctaGradient: 'from-indigo-600 to-purple-600',
      },
      {
        id: 'es5',
        titleEn: 'Car AC Antibacterial Foam Clean & Gas',
        titleTe: 'కార్ ఏసీ ఎవాపరేటర్ ఫోమ్ క్లీనింగ్ & గ్యాస్',
        image: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&q=80&w=600',
        catSlug: 'ac-cleaning',
        serviceNote: 'Deep cabin disinfection & cooling coil test',
        highlightTag: 'Cabin Sanitized',
        badge: 'Cooling Guarantee',
        badgeColor: 'bg-cyan-600 text-white',
        icon: Snowflake,
        iconBg: 'from-cyan-500 to-sky-600',
        cardTint: 'from-cyan-50/70 via-white to-sky-50/40 border-cyan-200/80 hover:border-cyan-400',
        ctaGradient: 'from-cyan-600 to-sky-600',
      },
      {
        id: 'es6',
        titleEn: '3D Wheel Alignment & Balancing',
        titleTe: '3D వీల్ అలైన్‌మెంట్ & టైర్ బ్యాలెన్సింగ్',
        image: 'https://images.unsplash.com/photo-1578844251758-2f71da64c96f?auto=format&fit=crop&q=80&w=600',
        catSlug: 'tyre-services',
        serviceNote: 'Laser sensor computer calibration setup',
        highlightTag: 'Laser Precision',
        badge: 'Fuel Saver',
        badgeColor: 'bg-emerald-600 text-white',
        icon: Wrench,
        iconBg: 'from-emerald-500 to-teal-600',
        cardTint: 'from-emerald-50/70 via-white to-teal-50/40 border-emerald-200/80 hover:border-emerald-400',
        ctaGradient: 'from-emerald-600 to-teal-600',
      },
    ],
    wash_detail: [
      {
        id: 'es7',
        titleEn: 'High-Pressure Snow Foam Wash',
        titleTe: 'హై-ప్రెజర్ స్నో ఫోమ్ బాత్ & వాటర్ వాష్',
        image: 'https://images.unsplash.com/photo-1601362840469-51e4d8d58785?auto=format&fit=crop&q=80&w=600',
        catSlug: 'water-wash',
        serviceNote: 'Gentle snow foam wash for bikes & cars',
        highlightTag: 'Scratch-Free Foam',
        badge: 'Popular',
        badgeColor: 'bg-emerald-600 text-white',
        icon: Sparkles,
        iconBg: 'from-emerald-500 to-teal-600',
        cardTint: 'from-emerald-50/70 via-white to-teal-50/40 border-emerald-200/80 hover:border-emerald-400',
        ctaGradient: 'from-emerald-600 to-teal-600',
      },
      {
        id: 'es8',
        titleEn: 'Teflon Coating & Paint Glaze',
        titleTe: 'టెఫ్లాన్ కోటింగ్ & స్క్రాచ్ రిమూవల్ పాలిష్',
        image: 'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&q=80&w=600',
        catSlug: 'denting-painting',
        serviceNote: 'UV mirror protection & swirl mark removal',
        highlightTag: 'UV Gloss Coat',
        badge: 'Showroom Gloss',
        badgeColor: 'bg-pink-600 text-white',
        icon: Sparkles,
        iconBg: 'from-pink-500 to-fuchsia-600',
        cardTint: 'from-pink-50/70 via-white to-fuchsia-50/40 border-pink-200/80 hover:border-pink-400',
        ctaGradient: 'from-pink-600 to-fuchsia-600',
      },
      {
        id: 'es9',
        titleEn: 'Deep Interior Vacuum & Seat Shampoo',
        titleTe: 'డీప్ ఇంటీరియర్ వాక్యూమ్ & సీట్ షాంపూ',
        image: 'https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?auto=format&fit=crop&q=80&w=600',
        catSlug: 'car-servicing',
        serviceNote: 'Complete dust, odour & fabric stain care',
        highlightTag: 'Deep Cabin Spa',
        badge: 'Hygienic',
        badgeColor: 'bg-cyan-600 text-white',
        icon: Car,
        iconBg: 'from-cyan-500 to-blue-600',
        cardTint: 'from-cyan-50/70 via-white to-blue-50/40 border-cyan-200/80 hover:border-cyan-400',
        ctaGradient: 'from-cyan-600 to-blue-600',
      },
    ],
    breakdown: [
      {
        id: 'es10',
        titleEn: '24/7 Highway Flatbed Towing Assistance',
        titleTe: '24/7 హైవే ఫ్లాట్‌బెడ్ రెస్క్యూ & టోయింగ్',
        image: 'https://images.unsplash.com/photo-1632823469850-2f77dd9c7f93?auto=format&fit=crop&q=80&w=600',
        catSlug: 'emergency-assistance',
        serviceNote: 'Rapid dispatch across mandal highways',
        highlightTag: 'Highway Rescue',
        badge: '24/7 Emergency',
        badgeColor: 'bg-rose-600 text-white',
        icon: Truck,
        iconBg: 'from-rose-600 to-orange-600',
        cardTint: 'from-rose-50/70 via-white to-orange-50/40 border-rose-200/80 hover:border-rose-400',
        ctaGradient: 'from-rose-600 to-orange-600',
      },
      {
        id: 'es11',
        titleEn: 'Battery Jumpstart & Replacement at Spot',
        titleTe: 'స్పాట్ బ్యాటరీ జంప్‌స్టార్ట్ & ఎక్స్‌ఛేంజ్',
        image: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&q=80&w=600',
        catSlug: 'battery-replacement',
        serviceNote: 'Exide & Amaron units delivered to spot',
        highlightTag: 'Spot Jumpstart',
        badge: 'Fast Assist',
        badgeColor: 'bg-amber-500 text-slate-950',
        icon: BatteryCharging,
        iconBg: 'from-yellow-500 to-amber-600',
        cardTint: 'from-yellow-50/70 via-white to-amber-50/40 border-yellow-200/80 hover:border-yellow-400',
        ctaGradient: 'from-amber-500 to-orange-600',
      },
      {
        id: 'es12',
        titleEn: 'Tubeless Puncture & Tyre Replacement',
        titleTe: 'ట్యూబ్‌లెస్ పంక్చర్ రిపేర్ & ఎయిర్ ఫిల్',
        image: 'https://images.unsplash.com/photo-1578844251758-2f71da64c96f?auto=format&fit=crop&q=80&w=600',
        catSlug: 'tyre-services',
        serviceNote: 'Doorstep mobile puncture fix + air check',
        highlightTag: 'Doorstep Fix',
        badge: 'At Your Location',
        badgeColor: 'bg-orange-600 text-white',
        icon: Disc,
        iconBg: 'from-orange-500 to-red-600',
        cardTint: 'from-orange-50/70 via-white to-red-50/40 border-orange-200/80 hover:border-orange-400',
        ctaGradient: 'from-orange-600 to-red-600',
      },
    ],
  };

  const activeServices = servicesData[activeTab] || servicesData.two_wheeler;

  return (
    <section className="bg-white rounded-3xl p-4 sm:p-8 border border-slate-200/90 shadow-card my-6 sm:my-8">
      
      {/* Mobile-First Header */}
      <div className="pb-4 border-b border-slate-100 mb-5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span
            data-tooltip="All workshops & mechanics are village-verified"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-800 border border-emerald-200/80 whitespace-nowrap"
          >
            <ShieldCheck className="w-3 h-3 text-emerald-600 shrink-0" />
            <span>{isTelugu ? 'ధృవీకరించిన ఆటోకేర్' : 'Verified AutoCare'}</span>
          </span>
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-bold bg-slate-100 text-slate-600 whitespace-nowrap shrink-0">
            Doorstep & Workshop
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight leading-snug">
              {isTelugu ? 'జనాదరణ పొందిన వాహన సేవలు' : 'Popular Vehicle Maintenance Services'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-relaxed">
              {isTelugu
                ? 'ధృవీకరించబడిన మెకానిక్‌లు • విశ్వసనీయ సేవలు • ప్రతి బుకింగ్‌పై పూర్తి శ్రద్ధ'
                : 'Verified local mechanics, genuine spares, and dependable vehicle care at your doorstep'}
            </p>
          </div>

          <Link
            href="/services"
            data-tooltip="Browse the complete directory of verified local mechanics"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary/10 hover:bg-primary text-primary hover:text-white text-xs font-black transition-all whitespace-nowrap shrink-0 self-start sm:self-auto shadow-2xs"
          >
            <span>{isTelugu ? 'అన్ని సేవలు చూడండి' : 'Explore All Services'}</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </Link>
        </div>
      </div>

      {/* 4 Colorful Interactive Category Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mb-6">
        {tabs.map((tab) => {
          const Icon = tab.icon;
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
                className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-2 transition-transform group-hover:scale-110 ${
                  isSelected
                    ? 'bg-white/25 text-white ring-2 ring-white/40'
                    : tab.unselectedIconBg
                }`}
              >
                <Icon className="w-5 h-5 stroke-[2.3px]" />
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
          const ServiceIcon = item.icon;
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
                    className={`absolute top-3 right-3 w-10 h-10 rounded-2xl bg-gradient-to-br ${item.iconBg} text-white shadow-lg flex items-center justify-center ring-2 ring-white/70 group-hover:scale-110 transition-transform`}
                  >
                    <ServiceIcon className="w-5 h-5 stroke-[2.2px]" />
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
                  className={`w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r ${item.ctaGradient} text-white flex items-center justify-between text-xs font-black shadow-sm group-hover:shadow-md transition-all`}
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
