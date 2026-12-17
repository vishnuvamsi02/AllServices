'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { useLocation } from '@/context/LocationContext';
import { useAuth } from '@/context/AuthContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { HomeMode } from '@/data/types';
import { ModeSwitcher } from './ModeSwitcher';
import { LocationPermissionModal } from '../common/LocationPermissionModal';
import { VehicleSelectorModal } from '../common/VehicleSelectorModal';
import { LanguageSelector } from '../common/LanguageSelector';
import { ColorfulRewardIcon } from '../common/ColorfulRewardIcon';
import {
  MapPin,
  Search,
  SlidersHorizontal,
  ChevronDown,
  LogIn,
  X,
  Car,
  Sparkles,
  LayoutGrid,
  Home,
} from 'lucide-react';
import Link from 'next/link';

interface HeroSectionProps {
  mode: HomeMode;
  onModeChange: (mode: HomeMode) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ mode }) => {
  const { isTelugu } = useLanguage();
  const { selectedVillage, selectedVillageId, setSelectedVillageId, villages } = useLocation();
  const { currentUser, isLoggedIn, role } = useAuth();
  const { activeVehicle } = useMarketplace();

  const [showLocationDialog, setShowLocationDialog] = useState(false);
  const [showVillagePicker, setShowVillagePicker] = useState(false);
  const [showVehicleModal, setShowVehicleModal] = useState(false);

  const displayName =
    selectedVillageId === 'all'
      ? isTelugu
        ? 'అన్ని స్థానిక ప్రాంతాలు'
        : 'All Local Areas'
      : selectedVillage
      ? isTelugu
        ? `1-123, ${selectedVillage.teluguName}`
        : `1-123, ${selectedVillage.name}`
      : isTelugu
      ? '1-123, చించినాడ'
      : '1-123, Chinchinaada';

  const customerName = currentUser?.name || 'Ravi Teja';
  const vehicleLabel = activeVehicle
    ? `${activeVehicle.make} ${activeVehicle.model}`
    : 'Hero Splendor Plus';

  return (
    <div className="relative bg-gradient-to-b from-[#EBF3FB] via-[#F4F8FC] to-surface-bg pt-3.5 pb-4 sm:pt-5 sm:pb-5 border-b border-slate-200/60 overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute top-0 right-0 -mr-24 -mt-24 w-96 h-96 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-24 -mb-24 w-96 h-96 rounded-full bg-secondary/10 blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Bar: Single-Line Space-Efficient Header */}
        <div className="flex items-center justify-between gap-2 sm:gap-3 mb-3">
          {/* Brand + Location */}
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <Link href="/" className="flex items-center gap-2 group shrink-0" title="A to Z Services Marketplace">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-primary to-indigo-800 flex items-center justify-center text-white font-black text-xs sm:text-sm tracking-tighter shadow-xs group-hover:scale-105 transition-transform">
                A2Z
              </div>
              <div className="hidden lg:block">
                <span className="font-extrabold text-base text-primary tracking-tight block leading-tight">
                  {isTelugu ? 'ఏ టు జెడ్ సర్వీసెస్' : 'A to Z Services'}
                </span>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  All-in-One Local Marketplace
                </span>
              </div>
            </Link>

            {/* Local Area Location Trigger */}
            <div className="relative min-w-0">
              <button
                type="button"
                onClick={() => setShowVillagePicker(!showVillagePicker)}
                className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl sm:rounded-full bg-white/95 hover:bg-white border border-slate-200/90 shadow-xs transition-all text-slate-800 text-xs sm:text-sm font-bold min-h-[36px] max-w-full group"
              >
                <MapPin className="w-3.5 h-3.5 text-primary fill-primary/10 shrink-0 group-hover:scale-110 transition-transform" />
                <span className="truncate max-w-[125px] xs:max-w-[160px] sm:max-w-xs">{displayName}</span>
                <ChevronDown className="w-3 h-3 text-slate-500 shrink-0" />
              </button>

              {/* Area Dropdown */}
              {showVillagePicker && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowVillagePicker(false)} />
                  <div className="absolute left-0 mt-2 w-72 sm:w-80 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="p-2 border-b border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        {isTelugu ? 'ప్రాంతం మార్చండి' : 'Change Local Area'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setShowVillagePicker(false);
                          setShowLocationDialog(true);
                        }}
                        className="text-[11px] font-bold text-primary hover:underline"
                      >
                        {isTelugu ? 'జియో లొకేషన్' : 'Detect GPS'}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedVillageId('all');
                        setShowVillagePicker(false);
                      }}
                      className={`w-full text-left p-2.5 rounded-xl text-xs font-bold transition-colors ${
                        selectedVillageId === 'all' ? 'bg-primary/10 text-primary' : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      {isTelugu ? 'అన్ని స్థానిక ప్రాంతాలు' : 'All Local Areas (Consolidated)'}
                    </button>

                    <div className="max-h-56 overflow-y-auto space-y-1 mt-1">
                      {villages.map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => {
                            setSelectedVillageId(v.id);
                            setShowVillagePicker(false);
                          }}
                          className={`w-full text-left p-2.5 rounded-xl text-xs font-semibold transition-colors ${
                            selectedVillageId === v.id ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <div className="font-bold text-slate-900">
                            {isTelugu ? v.teluguName : v.name}
                            <span className="text-[11px] font-normal text-slate-500 ml-1">({v.mandal}, {v.district})</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Desktop/Tablet Optional Saved Vehicle Pill */}
            {activeVehicle && (
              <button
                type="button"
                onClick={() => setShowVehicleModal(true)}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-slate-50 border border-slate-200/90 shadow-xs text-xs font-bold text-slate-800 transition-all group shrink-0"
                title="Manage Saved Vehicles for Auto Services"
              >
                <Car className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span className="truncate max-w-[140px]">{vehicleLabel}</span>
                <ChevronDown className="w-3 h-3 text-slate-400 group-hover:text-primary shrink-0" />
              </button>
            )}
          </div>

          {/* Right Action: Animated Rewards Icon (Customers Only) + Language + Auth */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {isLoggedIn && role === 'customer' && (
              <Link
                href="/rewards"
                data-tooltip="View your Monthly Free Rewards progress"
                className="animate-reward-pill flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-xl sm:rounded-full bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 border border-amber-300 text-amber-950 font-black text-[11px] sm:text-xs shadow-xs transition-transform hover:scale-105 min-h-[36px]"
              >
                <ColorfulRewardIcon className="w-5 h-5 shrink-0" animated />
                <span className="hidden sm:inline">Rewards</span>
              </Link>
            )}

            <LanguageSelector compact />

            {isLoggedIn && role !== 'guest' ? (
              <Link
                href={
                  role === 'provider'
                    ? '/dashboard/provider'
                    : role === 'business'
                    ? '/dashboard/business'
                    : role === 'village_admin'
                    ? '/dashboard/village-admin'
                    : role === 'super_admin'
                    ? '/dashboard/super-admin'
                    : '/dashboard/customer'
                }
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-full bg-white border border-slate-200/90 shadow-xs flex items-center justify-center text-primary font-black text-sm hover:scale-105 hover:border-primary transition-all shrink-0"
                title={`${currentUser?.name || 'Account'} (${role === 'village_admin' ? 'local admin' : role.replace('_', ' ')})`}
              >
                {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
              </Link>
            ) : (
              <Link
                href="/auth/login"
                className="btn-cta-glow flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:px-3.5 sm:py-1.5 rounded-xl sm:rounded-full bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-xs min-h-[36px] shrink-0"
                title="Login / Sign Up"
              >
                <LogIn className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" />
                <span className="hidden sm:inline">{isTelugu ? 'లాగిన్' : 'Login'}</span>
              </Link>
            )}
          </div>
        </div>

        {/* Compact Dark Navy Welcome Portal Card */}
        <div className="bg-gradient-to-r from-slate-900 via-primary to-slate-900 text-white rounded-3xl p-5 sm:p-6 shadow-card relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 rounded-full bg-white/5 blur-2xl pointer-events-none" />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-2">
                <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-white/20 text-white inline-block">
                  {isLoggedIn && role === 'customer'
                    ? isTelugu
                      ? 'ఏ టు జెడ్ సర్వీసెస్ కస్టమర్ పోర్టల్'
                      : 'A to Z Services Customer Portal'
                    : isTelugu
                    ? 'ఏ టు జెడ్ సర్వీసెస్ మార్కెట్‌ప్లేస్'
                    : 'A to Z Services Marketplace'}
                </span>
                <span className="px-3 py-1 rounded-full text-[11px] font-extrabold bg-amber-400 text-slate-950 inline-flex items-center gap-1.5 shadow-xs">
                  {mode === 'properties' ? <Home className="w-3.5 h-3.5 shrink-0" /> : <LayoutGrid className="w-3.5 h-3.5 shrink-0" />}
                  <span>
                    {mode === 'properties'
                      ? isTelugu
                        ? 'డైరెక్ట్ ఓనర్ ప్రాపర్టీలు • జీరో బ్రోకరేజ్'
                        : 'Direct Owner Properties • Zero Brokerage'
                      : isTelugu
                      ? '24+ గృహ, నిర్మాణ, ఈవెంట్ & వాహన సేవలు'
                      : '24+ Home, Event, Construction & Auto Services'}
                  </span>
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight text-white leading-tight truncate">
                {isTelugu ? `నమస్కారం, ${customerName}` : `Welcome, ${customerName}`}
              </h1>

              <p className="text-white/80 text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
                {isLoggedIn && role === 'customer'
                  ? isTelugu
                    ? 'ఇంటి రిపేర్లు, క్లీనింగ్, పురోహితులు, ప్రాపర్టీ అద్దెలు, మీ బుకింగ్‌లు మరియు నెలవారీ 10 సేవల రివార్డులను ఇక్కడ ట్రాక్ చేయండి.'
                    : 'Book trusted electricians, cleaners, painters, purohiths & mechanics, browse rentals, and earn 10-service monthly loyalty rewards.'
                  : isTelugu
                  ? 'మీ సమీపంలోని ధృవీకరించబడిన నిపుణులు, గృహ సేవలు మరియు బ్రోకరేజ్ లేని అద్దె ఇళ్లను సులభంగా కనుగొనండి.'
                  : 'Discover verified local professionals across 24 service categories and zero-brokerage local properties in one place.'}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:items-center gap-2.5 shrink-0">
              <Link
                href={mode === 'properties' ? '/properties' : '/categories'}
                data-tooltip={mode === 'properties' ? 'Browse all local properties' : 'Explore all 24 service categories'}
                className="btn-cta-glow px-4 py-2.5 bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                {mode === 'properties' ? (
                  <Home className="w-4 h-4 text-amber-300 shrink-0" />
                ) : (
                  <LayoutGrid className="w-4 h-4 text-amber-300 shrink-0" />
                )}
                <span>
                  {mode === 'properties'
                    ? isTelugu
                      ? 'ప్రాపర్టీలు చూడండి'
                      : 'All Properties'
                    : isTelugu
                    ? 'అన్ని కేటగిరీలు'
                    : 'All Categories'}
                </span>
              </Link>
              <Link
                href="/services"
                data-tooltip="Discover verified local experts nearby"
                className="btn-shimmer btn-cta-glow px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-md flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>{isTelugu ? 'సర్వీస్ బుక్ చేయి' : 'Book Service'}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Geolocation Permission Modal */}
      <LocationPermissionModal
        isOpen={showLocationDialog}
        onClose={() => setShowLocationDialog(false)}
      />

      {/* Vehicle Selector Modal */}
      <VehicleSelectorModal
        isOpen={showVehicleModal}
        onClose={() => setShowVehicleModal(false)}
      />
    </div>
  );
};

interface LaunchSearchSectionProps {
  mode: HomeMode;
  onModeChange: (mode: HomeMode) => void;
  searchQuery: string;
  onSearchChange: (val: string) => void;
}

export const LaunchSearchSection: React.FC<LaunchSearchSectionProps> = ({
  mode,
  onModeChange,
  searchQuery,
  onSearchChange,
}) => {
  const { isTelugu } = useLanguage();
  const router = useRouter();
  const [placeholderIndex, setPlaceholderIndex] = useState(0);

  const placeholders =
    mode === 'properties'
      ? [
          isTelugu ? 'అద్దె ఇళ్ళు (1BHK / 2BHK) వెతకండి...' : 'Search 1BHK / 2BHK House Rentals...',
          isTelugu ? 'పీజీ & హాస్టల్ గదులు వెతకండి...' : 'Search PG & Executive Hostels...',
          isTelugu ? 'ఆఫీస్, షాపు అద్దె & లీజు భూములు...' : 'Search Office Rentals, Shops & Leases...',
          isTelugu ? 'స్థలాలు, ప్లాట్లు & ఇళ్ల అమ్మకం...' : 'Search Verified Plots & Direct Owner Sale...',
        ]
      : [
          isTelugu ? 'ఇంటి శుభ్రత, వాటర్ ట్యాంక్ క్లీనింగ్ వెతకండి...' : 'Search House Cleaning & Water Tank Care...',
          isTelugu ? 'ఎలక్ట్రీషియన్, ప్లంబర్ & ఏసీ రిపేర్...' : 'Search Electricians, Plumbers & AC Repair...',
          isTelugu ? 'పెయింటింగ్, వడ్రంగి & నిర్మాణ సేవలు...' : 'Search Home Painters, Wood Works & Builders...',
          isTelugu ? 'పురోహితులు, కేటరింగ్ & ఫోటోగ్రాఫర్లు...' : 'Search Vedic Purohith, Catering & Photographers...',
          isTelugu ? 'ప్యాకర్స్, మూవర్స్ & క్యాబ్ ట్రావెల్స్...' : 'Search Packers & Movers, Car Drivers & Taxis...',
          isTelugu ? 'బైక్ & కార్ మెకానిక్ సర్వీసింగ్...' : 'Search Bike & Car Mechanics Near You...',
        ];

  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % placeholders.length);
    }, 3200);
    return () => clearInterval(interval);
  }, [placeholders.length]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'properties') {
      router.push(`/properties${searchQuery.trim() ? `?q=${encodeURIComponent(searchQuery.trim())}` : ''}`);
    } else {
      router.push(`/services${searchQuery.trim() ? `?q=${encodeURIComponent(searchQuery.trim())}` : ''}`);
    }
  };

  return (
    <section className="my-5 sm:my-6 bg-white/90 backdrop-blur-md rounded-3xl p-4 sm:p-6 border border-slate-200/90 shadow-card">
      {/* Dynamic Multi-Service Search Bar */}
      <form onSubmit={handleSearchSubmit} className="max-w-3xl mx-auto mb-4">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 sm:pl-4 flex items-center pointer-events-none text-primary">
              <Search className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.2px]" />
            </div>

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={placeholders[placeholderIndex]}
              className="w-full h-12 sm:h-14 pl-10 sm:pl-12 pr-10 text-xs sm:text-base text-slate-900 bg-slate-50/70 hover:bg-white focus:bg-white border-2 border-slate-200 focus:border-primary rounded-2xl shadow-xs focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all font-semibold"
            />

            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                title="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => router.push(mode === 'properties' ? '/properties' : '/categories')}
            className="btn-cta-glow h-12 sm:h-14 px-3 sm:px-4 rounded-2xl bg-white border-2 border-slate-200 hover:border-primary text-slate-700 hover:text-primary shadow-xs hover:shadow-sm flex items-center justify-center gap-1.5 shrink-0 transition-all group"
            title={isTelugu ? 'కేటగిరీలు' : 'Category Filter'}
          >
            <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
              <SlidersHorizontal className="w-4 h-4 stroke-[2.2px]" />
            </div>
            <span className="text-xs font-bold hidden md:inline">{isTelugu ? 'కేటగిరీలు' : 'Categories'}</span>
          </button>
        </div>
      </form>

      {/* Segmented Mode Switcher [Services] & [Properties] */}
      <ModeSwitcher mode={mode} onChange={onModeChange} />
    </section>
  );
};
