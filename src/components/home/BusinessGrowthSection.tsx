'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { SmartImage } from '../common/SmartImage';
import Link from 'next/link';
import {
  TrendingUp,
  Store,
  Users,
  IndianRupee,
  Star,
  Quote,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Award,
  ShieldCheck,
  MapPin,
  Briefcase,
} from 'lucide-react';

interface PartnerStory {
  id: string;
  name: string;
  teluguName: string;
  owner: string;
  category: string;
  segment: 'repairs' | 'retail' | 'home';
  location: string;
  avatar: string;
  beforeStat: string;
  afterStat: string;
  growthMetric: string;
  secondaryMetric: string;
  quoteEn: string;
  quoteTe: string;
  accentGradient: string;
  badgeClass: string;
}

const PARTNER_STORIES: PartnerStory[] = [
  {
    id: 'story_1',
    name: 'Babu Rao Multi-Service Hub',
    teluguName: 'బాబు రావు మల్టీ-సర్వీస్ హబ్',
    owner: 'N. Babu Rao • Lead Technician',
    category: 'Auto & Field Repairs',
    segment: 'repairs',
    location: 'Kaza & Nearby Towns',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300',
    beforeStat: '12 jobs/mo',
    afterStat: '41 jobs/mo',
    growthMetric: '+3.4x Monthly Bookings',
    secondaryMetric: '₹0 Commission',
    quoteEn:
      'Customers used to find me only by word-of-mouth on one street. With A to Z Services, verified homeowners and commuters from 6 nearby towns book me every day.',
    quoteTe:
      'ఏ టు జెడ్ సర్వీసెస్ లో చేరిన తర్వాత రోజువారీ బుకింగ్‌లు 3.4 రెట్లు పెరిగాయి. ఎలాంటి కమీషన్ లేకుండా 100% ఆదాయం నాకే వస్తోంది.',
    accentGradient: 'from-blue-600 to-indigo-700',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  {
    id: 'story_2',
    name: 'Sri Vijaya Agro & Hardware Store',
    teluguName: 'శ్రీ విజయ ఆగ్రో & హార్డ్‌వేర్ స్టోర్',
    owner: 'M. Krishna Murthy • Proprietor',
    category: 'Local Retail Shop',
    segment: 'retail',
    location: 'Chinchinaada Hub',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=300',
    beforeStat: '45 calls/mo',
    afterStat: '180+ calls/mo',
    growthMetric: '+180 Store Enquiries',
    secondaryMetric: '4.9 ★ Verified Shop',
    quoteEn:
      'Sharing our seasonal poster ad on the home feed brought 180+ direct WhatsApp enquiries within three weeks. Both store walk-ins and home deliveries doubled.',
    quoteTe:
      'మా దుకాణం పోస్టర్ ప్రకటన ద్వారా కేవలం మూడు వారాల్లోనే 180+ కొత్త కస్టమర్ల నుండి విచారణలు వచ్చాయి.',
    accentGradient: 'from-emerald-600 to-teal-700',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    id: 'story_3',
    name: 'Godavari Cooling & Home Care Team',
    teluguName: 'గోదావరి కూలింగ్ & హోమ్ కేర్ టీమ్',
    owner: 'S. Ramesh Naidu • AC & Appliance Tech',
    category: 'AC, RO & Electrical',
    segment: 'home',
    location: 'Palakollu & Bhimavaram',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=300',
    beforeStat: '38% repeat',
    afterStat: '92% repeat',
    growthMetric: '92% Repeat Customers',
    secondaryMetric: 'Rewards Partner',
    quoteEn:
      'Transparent starting prices plus 10-service monthly loyalty rewards encourage families to book verified professionals directly instead of risky unverified contacts.',
    quoteTe:
      'స్పష్టమైన ప్రారంభ ధరలు మరియు నెలవారీ 10 సేవల లాయల్టీ ప్రోగ్రామ్ వల్ల కస్టమర్లు మళ్లీ మళ్లీ మమ్మల్నే బుక్ చేసుకుంటున్నారు.',
    accentGradient: 'from-amber-500 to-orange-600',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
];

export const BusinessGrowthSection: React.FC = () => {
  const { isTelugu } = useLanguage();
  const [segmentFilter, setSegmentFilter] = useState<'all' | 'repairs' | 'retail' | 'home'>('all');
  const [allStories, setAllStories] = useState<PartnerStory[]>(PARTNER_STORIES);
  const [showAllStories, setShowAllStories] = useState(false);
  const [loadingStories, setLoadingStories] = useState(false);
  const [highlightedId, setHighlightedId] = useState<string>(PARTNER_STORIES[0].id);

  useEffect(() => {
    let active = true;
    const loadStories = async () => {
      setLoadingStories(true);
      try {
        const res = await fetch('/api/success-stories?all=true', { cache: 'no-store' });
        const data = await res.json();
        if (active && res.ok && Array.isArray(data.items) && data.items.length > 0) {
          setAllStories(data.items);
          setHighlightedId(data.items[0].id);
        }
      } catch {
        // graceful fallback
      } finally {
        if (active) setLoadingStories(false);
      }
    };
    void loadStories();
    return () => {
      active = false;
    };
  }, []);

  const filteredStories = useMemo(() => {
    if (segmentFilter === 'all') return allStories;
    return allStories.filter((s) => s.segment === segmentFilter);
  }, [allStories, segmentFilter]);

  const visibleStories = useMemo(() => {
    return showAllStories ? filteredStories : filteredStories.slice(0, 3);
  }, [filteredStories, showAllStories]);

  const hasMoreStories = filteredStories.length > 3;

  const stats = [
    {
      icon: Store,
      value: '2,400+',
      sub: '+320 joined this quarter',
      labelEn: 'Verified Local Pros & Shops',
      labelTe: 'ధృవీకరించిన స్థానిక వ్యాపారాలు',
      gradient: 'from-emerald-500 to-teal-600',
      tint: 'from-emerald-50/95 via-white to-teal-50/40 border-emerald-200/80',
    },
    {
      icon: TrendingUp,
      value: '3.4x',
      sub: 'Within first 60 days',
      labelEn: 'Avg. Booking Growth',
      labelTe: 'సగటు బుకింగ్ వృద్ధి',
      gradient: 'from-blue-600 to-indigo-600',
      tint: 'from-blue-50/95 via-white to-indigo-50/40 border-blue-200/80',
    },
    {
      icon: IndianRupee,
      value: '₹0',
      sub: '100% kept by partner',
      labelEn: 'Platform Brokerage',
      labelTe: 'మధ్యవర్తి కమీషన్ లేదు',
      gradient: 'from-amber-500 to-orange-600',
      tint: 'from-amber-50/95 via-white to-orange-50/40 border-amber-200/80',
    },
    {
      icon: Users,
      value: '98.4%',
      sub: '48,500+ monthly calls',
      labelEn: 'Customer Satisfaction',
      labelTe: 'కస్టమర్ సంతృప్తి రేటింగ్',
      gradient: 'from-purple-600 to-fuchsia-600',
      tint: 'from-purple-50/95 via-white to-fuchsia-50/40 border-purple-200/80',
    },
  ];

  const filterOptions = [
    { id: 'all', labelEn: 'All Stories', labelTe: 'అన్ని కథనాలు' },
    { id: 'repairs', labelEn: 'Repairs & Pros', labelTe: 'రిపేర్ నిపుణులు' },
    { id: 'retail', labelEn: 'Local Shops', labelTe: 'స్థానిక దుకాణాలు' },
    { id: 'home', labelEn: 'Home & AC Care', labelTe: 'హోమ్ & ఏసీ' },
  ] as const;

  return (
    <section className="my-8 sm:my-10 bg-white rounded-3xl p-4 sm:p-8 border border-slate-200/90 shadow-card relative overflow-hidden">
      <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-primary/5 blur-3xl pointer-events-none" />

      {/* Section Header + Trust Highlights */}
      <div className="relative z-10 pb-6 border-b border-slate-100 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-black uppercase tracking-wider">
            <Award className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>{isTelugu ? 'ధృవీకరించబడిన వ్యాపార వృద్ధి & నమ్మకం' : 'Verified Business Growth & Partner Proof'}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-slate-600">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200/80">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>{isTelugu ? 'ఆధార్ & నైపుణ్య తనిఖీ' : 'Aadhaar & Trade Verified'}</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-900">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>4.9 / 5 Avg Rating</span>
            </span>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight leading-snug">
              {isTelugu
                ? 'ఏ టు జెడ్ సర్వీసెస్‌తో స్థానిక వ్యాపారాలు & నిపుణులు ఎలా ఎదిగారు'
                : 'Trusted by Local Pros & Shops Scaling Faster on A2Z'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
              {isTelugu
                ? 'మధ్యవర్తులు లేని నేరుగా కస్టమర్ కాల్స్, స్పష్టమైన ధరలు మరియు నమ్మకమైన స్థానిక గుర్తింపుతో వేలాది కుటుంబాల ఆదరణ పొందుతున్నారు.'
                : 'Real stories from verified mechanics, home service teams, and neighborhood shops earning more through transparent pricing and zero-commission direct leads.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/services"
              className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold transition-colors whitespace-nowrap"
            >
              {isTelugu ? 'నిపుణులను చూడండి' : 'Browse Verified Pros'}
            </Link>
            <Link
              href="/auth/register?role=business"
              className="btn-shimmer btn-cta-glow inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-black shadow-md whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{isTelugu ? 'మీ వ్యాపారాన్ని చేర్చండి' : 'Join as a Partner'}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Growth Impact Counter Cards */}
      <div className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 my-6">
        {stats.map((st, idx) => {
          const Icon = st.icon;
          return (
            <div
              key={idx}
              className={`card-interactive p-3.5 sm:p-4 rounded-2xl border bg-gradient-to-br ${st.tint} flex flex-col justify-between gap-2.5`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className={`icon-3d-pedestal w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br ${st.gradient} text-white flex items-center justify-center shrink-0`}>
                  <Icon className="w-5 h-5 stroke-[2.3px]" />
                </div>
                <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full">
                  Live
                </span>
              </div>
              <div>
                <span className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight block leading-none">
                  {st.value}
                </span>
                <span className="text-xs font-extrabold text-slate-700 mt-1 block truncate">
                  {isTelugu ? st.labelTe : st.labelEn}
                </span>
                <span className="text-[10px] font-semibold text-slate-400 block mt-0.5 truncate">
                  {st.sub}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Story Filter Strip */}
      <div className="relative z-10 flex items-center justify-between flex-wrap gap-2 mb-4">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {filterOptions.map((opt) => {
            const active = segmentFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSegmentFilter(opt.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap border transition-all shrink-0 ${
                  active
                    ? 'bg-primary text-white border-primary shadow-xs'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {isTelugu ? opt.labelTe : opt.labelEn}
              </button>
            );
          })}
        </div>
        <span className="text-[11px] font-bold text-slate-400">
          {isTelugu ? 'అన్ని కథనాలు ధృవీకరించబడినవి' : 'All case metrics verified from platform bookings'}
        </span>
      </div>

      {/* Partner Testimonial Story Cards */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        {visibleStories.map((story) => {
          const isActive = highlightedId === story.id;
          return (
            <div
              key={story.id}
              onClick={() => setHighlightedId(story.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setHighlightedId(story.id)}
              className={`card-interactive cursor-pointer rounded-3xl p-5 border flex flex-col justify-between gap-4 relative overflow-hidden ${
                isActive
                  ? 'bg-gradient-to-br from-slate-50/90 via-white to-blue-50/50 border-primary/40 shadow-lg ring-2 ring-primary/10'
                  : 'bg-slate-50/60 border-slate-200/80 hover:border-slate-300 shadow-xs'
              }`}
            >
              <div className={`absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r ${story.accentGradient}`} />

              <div className="space-y-3">
                {/* Partner Category & Highlight Metric */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black border ${story.badgeClass}`}>
                    <TrendingUp className="w-3 h-3 shrink-0" />
                    <span>{story.growthMetric}</span>
                  </span>
                  <Quote className="w-5 h-5 text-slate-300 shrink-0" />
                </div>

                {/* Before -> After Growth Meter */}
                <div className="p-2.5 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-between gap-2 text-xs shadow-2xs">
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Before</span>
                    <span className="font-bold text-slate-600">{story.beforeStat}</span>
                  </div>
                  <div className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black shrink-0">
                    → After A2Z
                  </div>
                  <div className="text-right min-w-0">
                    <span className="text-[10px] font-bold text-emerald-600 uppercase block">With A2Z</span>
                    <span className="font-black text-emerald-700">{story.afterStat}</span>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
                  &ldquo;{isTelugu ? story.quoteTe : story.quoteEn}&rdquo;
                </p>
              </div>

              <div className="pt-3.5 border-t border-slate-200/70 flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <SmartImage
                    src={story.avatar}
                    alt={story.name}
                    className="w-11 h-11 rounded-2xl object-cover border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0">
                    <h4 className="text-xs sm:text-sm font-black text-slate-900 truncate">
                      {isTelugu ? story.teluguName : story.name}
                    </h4>
                    <p className="text-[10px] sm:text-[11px] text-slate-500 font-semibold truncate flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-primary shrink-0" />
                      <span className="truncate">{story.owner} • {story.location}</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-end shrink-0">
                  <div className="flex items-center gap-0.5 text-amber-500 bg-amber-50 px-1.5 py-0.5 rounded-md border border-amber-200/80">
                    <Star className="w-3 h-3 fill-current" />
                    <span className="text-[11px] font-black text-slate-900">4.9</span>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 inline-flex items-center gap-0.5 mt-1">
                    <CheckCircle2 className="w-2.5 h-2.5" />
                    <span>{story.secondaryMetric}</span>
                  </span>
                </div>
              </div>
            </div>
          );
        })}
        {!loadingStories && visibleStories.length === 0 && (
          <div className="col-span-full py-10 text-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70">
            <p className="text-sm font-bold text-slate-600">
              {isTelugu ? 'ఈ విభాగంలో ప్రస్తుతం మరిన్ని కథనాలు లేవు.' : 'No additional success stories available in this category yet.'}
            </p>
          </div>
        )}
      </div>

      {/* View All / Show Less Placed Immediately After Last Visible Card */}
      <div className="relative z-10 mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
        {hasMoreStories ? (
          <button
            type="button"
            onClick={() => setShowAllStories((prev) => !prev)}
            className="btn-shimmer btn-cta-glow group inline-flex items-center gap-2 text-xs sm:text-sm font-black text-white px-6 py-3 rounded-2xl bg-gradient-to-r from-primary to-indigo-600 shadow-md"
          >
            <span>
              {showAllStories
                ? isTelugu
                  ? 'తక్కువ కథనాలు చూపించు'
                  : 'Show Less Stories'
                : isTelugu
                ? `అన్ని కథనాలు చూడండి (${filteredStories.length})`
                : `View All Success Stories (${filteredStories.length})`}
            </span>
            <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
              <ArrowRight className={`w-3.5 h-3.5 transition-transform ${showAllStories ? '-rotate-90' : ''}`} />
            </span>
          </button>
        ) : (
          <p className="text-xs font-semibold text-slate-400">
            {isTelugu ? 'ప్రస్తుతం అందుబాటులో ఉన్న అన్ని కథనాలు చూపబడుతున్నాయి.' : 'Showing all verified success stories available.'}
          </p>
        )}
      </div>
    </section>
  );
};
