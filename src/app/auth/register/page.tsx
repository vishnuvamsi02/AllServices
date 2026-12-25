'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { useLocation } from '@/context/LocationContext';
import { LanguageSelector } from '@/components/common/LanguageSelector';
import { AppCard } from '@/components/common/AppCard';
import { UserRole } from '@/data/types';
import { MOCK_CATEGORIES, MOCK_PROPERTY_CATEGORIES } from '@/data/mockData';
import {
  Phone,
  User,
  Lock,
  Mail,
  MapPin,
  Building,
  Store,
  Wrench,
  UserCheck,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  AlertCircle,
  ShieldCheck,
  Loader2,
} from 'lucide-react';

interface RegisterRoleMeta {
  key: 'customer' | 'provider' | 'business' | 'property_owner';
  labelEn: string;
  labelTe: string;
  descEn: string;
  descTe: string;
  icon: React.FC<{ className?: string }>;
  gradient: string;
}

const REGISTER_ROLES: RegisterRoleMeta[] = [
  {
    key: 'customer',
    labelEn: 'Customer',
    labelTe: 'వినియోగదారుడు',
    descEn: 'Book services & earn rewards',
    descTe: 'సేవలు బుక్ చేసి రివార్డులు పొందండి',
    icon: UserCheck,
    gradient: 'from-blue-500 to-indigo-600',
  },
  {
    key: 'provider',
    labelEn: 'Service Provider',
    labelTe: 'సేవా నిపుణుడు',
    descEn: 'Offer skills & get leads',
    descTe: 'మీ నైపుణ్యంతో కస్టమర్లను పొందండి',
    icon: Wrench,
    gradient: 'from-emerald-500 to-teal-600',
  },
  {
    key: 'business',
    labelEn: 'Local Business',
    labelTe: 'వ్యాపార యజమాని',
    descEn: 'List shop & receive orders',
    descTe: 'మీ దుకాణం & ఆర్డర్లను పెంచుకోండి',
    icon: Store,
    gradient: 'from-violet-500 to-purple-600',
  },
  {
    key: 'property_owner',
    labelEn: 'Property Owner',
    labelTe: 'ఆస్తి యజమాని',
    descEn: 'Direct listings • 0% fee',
    descTe: 'నేరుగా ఆస్తి ప్రకటనలు • 0% ఫీజు',
    icon: Building,
    gradient: 'from-cyan-500 to-sky-600',
  },
];

function RegisterContent() {
  const { t, isTelugu } = useLanguage();
  const { registerAccount } = useAuth();
  const { villages } = useLocation();
  const router = useRouter();
  const searchParams = useSearchParams();

  const rawRole = searchParams?.get('role') as UserRole | null;
  const initialRole: RegisterRoleMeta['key'] =
    rawRole === 'provider' || rawRole === 'business' || rawRole === 'property_owner'
      ? rawRole
      : 'customer';

  const [step, setStep] = useState<1 | 2>(1);
  const [activeRole, setActiveRole] = useState<RegisterRoleMeta['key']>(initialRole);
  const [showPassword, setShowPassword] = useState(false);

  // Step 1 fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [callingCode, setCallingCode] = useState('+91');
  const [phone, setPhone] = useState('');
  const [whatsappSameAsCalling, setWhatsappSameAsCalling] = useState(true);
  const [whatsappCode, setWhatsappCode] = useState('+91');
  const [whatsapp, setWhatsapp] = useState('');
  const [villageId, setVillageId] = useState('v_kaza');
  const [password, setPassword] = useState('');

  // Step 2 role-specific fields
  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState(MOCK_CATEGORIES[0]?.name || 'Electricians');

  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const activeRoleMeta = REGISTER_ROLES.find((r) => r.key === activeRole) || REGISTER_ROLES[0];
  const ActiveRoleIcon = activeRoleMeta.icon;

  const handleStep1Continue = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (name.trim().length < 2) {
      setErrorMsg(isTelugu ? 'దయచేసి మీ పూర్తి పేరు నమోదు చేయండి' : 'Please enter your full name (at least 2 characters).');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg(isTelugu ? 'దయచేసి సరైన ఇమెయిల్ చిరునామా ఇవ్వండి' : 'Please enter a valid email address.');
      return;
    }
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setErrorMsg(isTelugu ? 'దయచేసి సరైన 10 అంకెల మొబైల్ నంబర్ ఇవ్వండి' : 'Please enter a valid 10-digit calling mobile number.');
      return;
    }
    if (!whatsappSameAsCalling && whatsapp.replace(/\D/g, '').length < 10) {
      setErrorMsg(isTelugu ? 'దయచేసి సరైన 10 అంకెల వాట్సాప్ నంబర్ ఇవ్వండి' : 'Please enter a valid 10-digit WhatsApp number.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg(isTelugu ? 'పాస్‌వర్డ్ కనీసం 6 అక్షరాలు ఉండాలి' : 'Password must be at least 6 characters.');
      return;
    }

    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if ((activeRole === 'business' || activeRole === 'provider') && businessName.trim().length < 2) {
      setErrorMsg(
        activeRole === 'business'
          ? 'Please enter your Shop / Business Name.'
          : 'Please enter your Workshop / Brand Name.'
      );
      return;
    }

    setIsSubmitting(true);

    const cleanCall = phone.replace(/\D/g, '').slice(-10);
    const cleanWa = whatsappSameAsCalling ? cleanCall : whatsapp.replace(/\D/g, '').slice(-10);

    const res = await registerAccount({
      fullName: name.trim(),
      email: email.trim(),
      phone: cleanCall,
      callingCountryCode: callingCode,
      whatsapp: cleanWa,
      whatsappCountryCode: whatsappSameAsCalling ? callingCode : whatsappCode,
      whatsappSameAsCalling,
      password,
      role: activeRole,
      villageId,
      businessName:
        activeRole === 'business' || activeRole === 'provider' ? businessName.trim() : undefined,
      category: activeRole !== 'customer' ? category : undefined,
    });

    setIsSubmitting(false);
    if (!res.success) {
      setErrorMsg(res.error || 'Registration failed. Please check details.');
      return;
    }

    setIsDone(true);
    setTimeout(() => {
      if (activeRole === 'provider') router.push('/dashboard/provider');
      else if (activeRole === 'business') router.push('/dashboard/business');
      else if (activeRole === 'property_owner') router.push('/dashboard/property-owner');
      else router.push('/dashboard/customer');
    }, 900);
  };

  return (
    <div className="bg-surface-bg min-h-[calc(100vh-4rem)] py-5 sm:py-8 px-4 flex flex-col items-center justify-center">
      <div className="w-full max-w-2xl mx-auto">
        <AppCard hoverable={false}>
          {/* Brand Header + Language Switcher */}
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-amber-200/60">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#0F172A] to-[#174A7E] text-amber-300 flex items-center justify-center font-black text-xs tracking-tighter shadow-sm group-hover:scale-105 transition-transform">
                A2Z
              </div>
              <div>
                <span className="font-black text-base text-slate-900 block leading-tight">
                  A to Z Services
                </span>
                <span className="text-[11px] font-semibold text-slate-500 block">
                  {isTelugu ? 'స్థానిక సేవల & వ్యాపార వేదిక' : 'Local Services & Marketplace'}
                </span>
              </div>
            </Link>
            <LanguageSelector />
          </div>

          {/* 2-Step Stepper: 1. Account Details -> 2. Choose Role */}
          <div className="flex items-center justify-between gap-2 py-3.5 border-b border-amber-200/50">
            <button
              type="button"
              onClick={() => {
                setStep(1);
                setErrorMsg('');
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-2xl text-xs font-black transition-all ${
                step === 1
                  ? 'bg-[#0F172A] text-amber-300 shadow-xs'
                  : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center text-[10px]">
                {step === 2 ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : '1'}
              </span>
              <span>{isTelugu ? 'ఖాతా వివరాలు' : 'Account Details'}</span>
            </button>

            <ArrowRight className="w-4 h-4 text-slate-300 shrink-0" />

            <button
              type="button"
              onClick={() => {
                if (
                  name.trim().length >= 2 &&
                  email.includes('@') &&
                  phone.replace(/\D/g, '').length >= 10 &&
                  password.length >= 6
                ) {
                  setStep(2);
                  setErrorMsg('');
                }
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-2xl text-xs font-black transition-all ${
                step === 2
                  ? 'bg-[#0F172A] text-amber-300 shadow-xs'
                  : 'bg-slate-100 text-slate-500'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center text-[10px]">
                2
              </span>
              <span>{isTelugu ? 'పాత్ర ఎంచుకోండి' : 'Choose Role'}</span>
            </button>
          </div>

          {errorMsg && (
            <div className="mt-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {isDone ? (
            <div className="py-10 text-center space-y-3">
              <div className="w-16 h-16 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-xs">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h3 className="text-xl font-black text-slate-900">
                {isTelugu ? 'నమోదు పూర్తయింది!' : 'Account Created Successfully!'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500">
                {isTelugu ? 'మీ డాష్‌బోర్డ్‌కు తీసుకెళ్తున్నాము...' : 'Redirecting to your dashboard...'}
              </p>
            </div>
          ) : step === 1 ? (
            /* ========================================================= */
            /* STEP 1: ACCOUNT DETAILS                                   */
            /* ========================================================= */
            <form onSubmit={handleStep1Continue} className="pt-5 space-y-4">
              <div className="space-y-1">
                <span className="px-3 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black uppercase tracking-wider border border-amber-200">
                  {isTelugu ? 'దశ 1 / 2' : 'Step 1 of 2'}
                </span>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 pt-1">
                  {t('auth.registerTitle')}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500">
                  {isTelugu
                    ? 'మీ పేరు, ఇమెయిల్, మొబైల్ నంబర్ మరియు పాస్‌వర్డ్ నమోదు చేయండి.'
                    : 'Enter your name, email, mobile number, and password to get started.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                    {t('auth.fullName')} *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      required
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={isTelugu ? 'మీ పూర్తి పేరు' : 'Enter full name'}
                      className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                    {isTelugu ? 'ఇమెయిల్ చిరునామా *' : 'Email Address *'}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                    {isTelugu ? 'కాలింగ్ మొబైల్ నంబర్ *' : 'Calling Number *'}
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={callingCode}
                      onChange={(e) => setCallingCode(e.target.value)}
                      className="px-2.5 py-2.5 text-xs font-bold bg-white border border-slate-200 rounded-xl outline-none focus:border-primary"
                    >
                      <option value="+91">+91</option>
                      <option value="+1">+1</option>
                      <option value="+971">+971</option>
                    </select>
                    <div className="relative flex-1">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        required
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="10-digit calling number"
                        className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-2 p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800">
                      {isTelugu
                        ? 'మీ వాట్సాప్ నంబర్ కాలింగ్ నంబర్ లాగే ఉందా?'
                        : 'Is your WhatsApp number the same as your calling number?'}
                    </span>
                    <div className="inline-flex rounded-lg bg-white border border-slate-200 p-0.5 text-xs font-bold">
                      <button
                        type="button"
                        onClick={() => setWhatsappSameAsCalling(true)}
                        className={`px-3 py-1 rounded-md transition-colors ${
                          whatsappSameAsCalling ? 'bg-emerald-600 text-white' : 'text-slate-600'
                        }`}
                      >
                        Yes
                      </button>
                      <button
                        type="button"
                        onClick={() => setWhatsappSameAsCalling(false)}
                        className={`px-3 py-1 rounded-md transition-colors ${
                          !whatsappSameAsCalling ? 'bg-slate-900 text-white' : 'text-slate-600'
                        }`}
                      >
                        No
                      </button>
                    </div>
                  </div>
                  {!whatsappSameAsCalling && (
                    <div className="flex gap-2">
                      <select
                        value={whatsappCode}
                        onChange={(e) => setWhatsappCode(e.target.value)}
                        className="px-2.5 py-2.5 text-xs font-bold bg-white border border-slate-200 rounded-xl outline-none focus:border-primary"
                      >
                        <option value="+91">+91</option>
                        <option value="+1">+1</option>
                        <option value="+971">+971</option>
                      </select>
                      <input
                        required
                        type="tel"
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        placeholder="Separate 10-digit WhatsApp number"
                        className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:border-primary outline-none"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                    {t('auth.password')} *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      required
                      minLength={6}
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className="w-full pl-10 pr-10 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-slate-700"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                    {isTelugu ? 'స్థానిక హబ్ *' : 'Local Hub *'}
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <select
                      value={villageId}
                      onChange={(e) => setVillageId(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:border-primary outline-none font-semibold"
                    >
                      {villages.map((v) => (
                        <option key={v.id} value={v.id}>
                          {isTelugu ? v.teluguName : v.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="btn-shimmer btn-cta-glow w-full py-3.5 rounded-full bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-black shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <span>{isTelugu ? 'కొనసాగించండి — పాత్ర ఎంచుకోండి' : 'Continue to Choose Role'}</span>
                <ArrowRight className="w-4 h-4 text-amber-300" />
              </button>

              <div className="pt-4 border-t border-amber-200/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600">
                <span>
                  {t('auth.alreadyHaveAccount')}{' '}
                  <Link href="/auth/login" className="font-black text-primary hover:underline">
                    {t('nav.login')}
                  </Link>
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {isTelugu ? 'సురక్షిత నమోదు' : 'Encrypted Registration'}
                </span>
              </div>
            </form>
          ) : (
            /* ========================================================= */
            /* STEP 2: CHOOSE ROLE & COMPLETE REGISTRATION               */
            /* ========================================================= */
            <form onSubmit={handleSubmit} className="pt-5 space-y-5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setErrorMsg('');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-amber-300 text-xs font-bold text-slate-700 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{isTelugu ? 'వివరాలు మార్చండి' : 'Edit Details'}</span>
                </button>

                <span className="px-3 py-1 rounded-full bg-white border border-amber-200 text-[11px] font-bold text-slate-700 truncate max-w-[260px]">
                  {name} • {email}
                </span>
              </div>

              <div className="space-y-1">
                <span className="px-3 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black uppercase tracking-wider border border-amber-200">
                  {isTelugu ? 'దశ 2 / 2' : 'Step 2 of 2'}
                </span>
                <h2 className="text-lg sm:text-xl font-black text-slate-900 pt-1">
                  {isTelugu ? 'మీ ఖాతా పాత్రను ఎంచుకోండి' : 'Choose Your Account Role'}
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {REGISTER_ROLES.map((r) => {
                  const Icon = r.icon;
                  const isSel = activeRole === r.key;
                  return (
                    <button
                      key={r.key}
                      type="button"
                      onClick={() => {
                        setActiveRole(r.key);
                        setErrorMsg('');
                        if (r.key === 'property_owner') {
                          setCategory(MOCK_PROPERTY_CATEGORIES[0]?.titleEn || 'Houses / Flats for Rent');
                        } else {
                          setCategory(MOCK_CATEGORIES[0]?.name || 'Electricians');
                        }
                      }}
                      className={`group p-3.5 rounded-2xl border-2 text-left transition-all duration-200 flex flex-col gap-2 active:scale-[0.98] ${
                        isSel
                          ? 'bg-amber-50/80 border-amber-400 ring-2 ring-amber-300/60 shadow-md scale-[1.01]'
                          : 'bg-white border-slate-200/90 hover:border-amber-300 hover:shadow-xs'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div
                          className={`w-10 h-10 rounded-xl bg-gradient-to-br ${r.gradient} text-white flex items-center justify-center shadow-xs`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        {isSel && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                      </div>
                      <div>
                        <span className="text-xs sm:text-sm font-black text-slate-900 block leading-tight">
                          {isTelugu ? r.labelTe : r.labelEn}
                        </span>
                        <span className="text-[10px] sm:text-[11px] text-slate-500 font-medium block mt-0.5 leading-snug">
                          {isTelugu ? r.descTe : r.descEn}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {(activeRole === 'provider' || activeRole === 'business') && (
                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                    {activeRole === 'business'
                      ? isTelugu
                        ? 'దుకాణం / వ్యాపారం పేరు *'
                        : 'Shop / Business Name *'
                      : isTelugu
                      ? 'వర్క్‌షాప్ / బ్రాండ్ పేరు *'
                      : 'Workshop / Brand Name *'}
                  </label>
                  <div className="relative">
                    <Store className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      required
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder={
                        activeRole === 'business' ? 'e.g. Sri Lakshmi Hardware' : 'e.g. Raju Electrical Care'
                      }
                      className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:border-primary outline-none"
                    />
                  </div>
                </div>
              )}

              {activeRole !== 'customer' && (
                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                    {isTelugu ? 'విభాగం *' : 'Category *'}
                  </label>
                  <select
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:border-primary outline-none font-semibold"
                  >
                    {activeRole === 'property_owner'
                      ? MOCK_PROPERTY_CATEGORIES.map((p) => (
                          <option key={p.id} value={p.titleEn}>
                            {isTelugu ? p.titleTe : p.titleEn}
                          </option>
                        ))
                      : MOCK_CATEGORIES.map((c) => (
                          <option key={c.id} value={c.name}>
                            {isTelugu ? c.teluguName : c.name}
                          </option>
                        ))}
                  </select>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-shimmer btn-cta-glow w-full py-3.5 rounded-full bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-black shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                    <span>{isTelugu ? 'ఖాతా సృష్టిస్తోంది...' : 'Creating Account...'}</span>
                  </>
                ) : (
                  <>
                    <ActiveRoleIcon className="w-4 h-4 text-amber-300" />
                    <span>
                      {isTelugu
                        ? `${activeRoleMeta.labelTe} ఖాతా సృష్టించండి`
                        : `Create ${activeRoleMeta.labelEn} Account`}
                    </span>
                    <ArrowRight className="w-4 h-4 text-amber-300" />
                  </>
                )}
              </button>

              <div className="pt-3 border-t border-amber-200/60 text-center text-xs text-slate-600">
                <span>{t('auth.alreadyHaveAccount')} </span>
                <Link href="/auth/login" className="font-black text-primary hover:underline">
                  {t('nav.login')}
                </Link>
              </div>
            </form>
          )}
        </AppCard>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-sm font-bold text-slate-500">
          Loading A to Z Services Registration...
        </div>
      }
    >
      <RegisterContent />
    </Suspense>
  );
}
