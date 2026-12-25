'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { LanguageSelector } from '@/components/common/LanguageSelector';
import { AppCard } from '@/components/common/AppCard';
import { UserRole } from '@/data/types';
import { MOCK_VILLAGES } from '@/data/mockData';
import {
  Phone,
  Lock,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  UserCheck,
  Wrench,
  Store,
  Landmark,
  Crown,
  AlertCircle,
  MapPin,
  Building,
  Eye,
  EyeOff,
  Mail,
  User,
  CheckCircle2,
  Loader2,
} from 'lucide-react';

interface RoleMeta {
  value: Exclude<UserRole, 'guest'>;
  labelEn: string;
  labelTe: string;
  descEn: string;
  descTe: string;
  icon: React.FC<{ className?: string }>;
  gradient: string;
  badgeBg: string;
}

const ROLE_CARDS: RoleMeta[] = [
  {
    value: 'customer',
    labelEn: 'Customer',
    labelTe: 'కస్టమర్',
    descEn: 'Book services & earn rewards',
    descTe: 'సేవలు బుక్ చేసి రివార్డులు పొందండి',
    icon: UserCheck,
    gradient: 'from-blue-500 to-indigo-600',
    badgeBg: 'bg-blue-50 text-blue-800 border-blue-200',
  },
  {
    value: 'provider',
    labelEn: 'Service Provider',
    labelTe: 'సేవా నిపుణుడు',
    descEn: 'Manage jobs, leads & ₹499 ads',
    descTe: 'పనులు, లీడ్స్ & ₹499 ప్రకటనలు',
    icon: Wrench,
    gradient: 'from-emerald-500 to-teal-600',
    badgeBg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  {
    value: 'business',
    labelEn: 'Local Business',
    labelTe: 'వ్యాపారి',
    descEn: 'Storefront, orders & leads',
    descTe: 'దుకాణం, ఆర్డర్లు & లీడ్స్',
    icon: Store,
    gradient: 'from-violet-500 to-purple-600',
    badgeBg: 'bg-violet-50 text-violet-800 border-violet-200',
  },
  {
    value: 'property_owner',
    labelEn: 'Property Owner',
    labelTe: 'ఆస్తి యజమాని',
    descEn: 'Direct listings • 0% fee',
    descTe: 'నేరుగా ఆస్తి ప్రకటనలు • 0% ఫీజు',
    icon: Building,
    gradient: 'from-cyan-500 to-sky-600',
    badgeBg: 'bg-cyan-50 text-cyan-800 border-cyan-200',
  },
  {
    value: 'village_admin',
    labelEn: 'Local Admin',
    labelTe: 'లోకల్ అడ్మిన్',
    descEn: 'Hub approvals & moderation',
    descTe: 'లోకల్ హబ్ ఆమోదాలు & పర్యవేక్షణ',
    icon: Landmark,
    gradient: 'from-indigo-600 to-blue-800',
    badgeBg: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  },
  {
    value: 'super_admin',
    labelEn: 'Super Admin',
    labelTe: 'సూపర్ అడ్మిన్',
    descEn: 'State console & analytics',
    descTe: 'స్టేట్ కంట్రోల్ & విశ్లేషణలు',
    icon: Crown,
    gradient: 'from-slate-800 to-slate-950',
    badgeBg: 'bg-slate-100 text-slate-900 border-slate-300',
  },
];

function LoginForm() {
  const { isTelugu } = useLanguage();
  const { loginWithServer, adminLoginWithServer, requestPasswordRecovery, switchRole } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  // Swapped Steps: Step 1 = Sign In (Name, Email, Phone, Password), Step 2 = Choose Role
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedRole, setSelectedRole] = useState<Exclude<UserRole, 'guest'>>('customer');
  const [rememberMe, setRememberMe] = useState(true);
  const [showSecret, setShowSecret] = useState(false);

  // Development/testing default credentials (strictly disabled in production)
  const isDevDefaults = process.env.NODE_ENV !== 'production';

  // Step 1 Sign In credentials
  const [fullName, setFullName] = useState(isDevDefaults ? 'K. Srinivasa Rao' : '');
  const [email, setEmail] = useState(isDevDefaults ? 'customer.demo@a2zservices.in' : '');
  const [phone, setPhone] = useState(isDevDefaults ? '9848111222' : '');
  const [password, setPassword] = useState(isDevDefaults ? '4321' : '');

  // Step 2 Role-specific extras
  const [selectedVillage, setSelectedVillage] = useState('v_kaza');
  const [villageCode, setVillageCode] = useState('AP-WG-CH01');
  const [confirmedPanchayatAuth, setConfirmedPanchayatAuth] = useState(true);
  const [totpToken, setTotpToken] = useState('849201');

  // Recovery state
  const [recoveryOpen, setRecoveryOpen] = useState(false);
  const [recoveryTarget, setRecoveryTarget] = useState('');
  const [recoveryMsg, setRecoveryMsg] = useState('');

  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const roleParam = searchParams.get('role');
    if (
      roleParam &&
      ['customer', 'provider', 'business', 'property_owner', 'village_admin', 'super_admin'].includes(roleParam)
    ) {
      setSelectedRole(roleParam as Exclude<UserRole, 'guest'>);
    }
  }, [searchParams]);

  const activeRoleMeta = ROLE_CARDS.find((r) => r.value === selectedRole) || ROLE_CARDS[0];
  const ActiveRoleIcon = activeRoleMeta.icon;

  // Step 1 validation -> advance to Step 2 (Choose Role)
  const handleStep1Continue = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (fullName.trim().length < 2) {
      setError(isTelugu ? 'దయచేసి మీ పూర్తి పేరు నమోదు చేయండి' : 'Please enter your full name (at least 2 characters).');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(isTelugu ? 'దయచేసి సరైన ఇమెయిల్ చిరునామా ఇవ్వండి' : 'Please enter a valid email address.');
      return;
    }
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setError(isTelugu ? 'దయచేసి సరైన 10 అంకెల మొబైల్ నంబర్ ఇవ్వండి' : 'Please enter a valid 10-digit mobile number.');
      return;
    }
    if (password.trim().length < 4) {
      setError(isTelugu ? 'దయచేసి పాస్‌వర్డ్ లేదా పిన్ నమోదు చేయండి' : 'Please enter your password or PIN (min 4 characters).');
      return;
    }

    setStep(2);
  };

  const getSafeRedirect = (fallback: string) => {
    const raw = searchParams.get('redirect');
    if (raw && raw.startsWith('/') && !raw.startsWith('//') && !raw.startsWith('/auth/login')) {
      return raw;
    }
    return fallback;
  };

  // Step 2 final sign-in for chosen role
  const handleRoleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const cleanPhone = phone.replace(/\D/g, '').slice(-10);

    try {
      if (selectedRole === 'village_admin') {
        if (!villageCode.trim()) {
          setError(isTelugu ? 'దయచేసి లోకల్ కోడ్ నమోదు చేయండి' : 'Please enter your Local Jurisdiction Code.');
          return;
        }
        const resolvedVillageId = villageCode.toUpperCase().includes('KZ') ? 'v_kaza' : 'v_chinchinaada';
        const res = await adminLoginWithServer('village_admin', {
          villageId: resolvedVillageId,
          phoneOrEmail: cleanPhone,
          passkeyOrPin: password,
        });
        if (!res.success) {
          setError(res.error || 'Local Admin authorization failed.');
          return;
        }
        router.replace(getSafeRedirect('/dashboard/village-admin'));
        return;
      }

      if (selectedRole === 'super_admin') {
        const res = await adminLoginWithServer('super_admin', {
          phoneOrEmail: email.trim(),
          passkeyOrPin: password,
          totpToken,
        });
        if (!res.success) {
          setError(res.error || 'Super Admin authorization failed.');
          return;
        }
        router.replace(getSafeRedirect('/dashboard/super-admin'));
        return;
      }

      const res = await loginWithServer({
        phoneOrEmail: cleanPhone || email.trim(),
        passwordOrPin: password,
        role: selectedRole,
        villageId: selectedVillage,
        mode: 'password',
      });
      if (!res.success) {
        setError(res.error || 'Sign in failed. Please check your credentials.');
        return;
      }

      const routeMap: Record<Exclude<UserRole, 'guest' | 'village_admin' | 'super_admin'>, string> = {
        customer: '/dashboard/customer',
        provider: '/dashboard/provider',
        business: '/dashboard/business',
        property_owner: '/dashboard/property-owner',
      };
      router.replace(getSafeRedirect(routeMap[selectedRole]));
    } finally {
      setIsLoading(false);
    }
  };

  const handleRecoverySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryMsg('');
    const res = await requestPasswordRecovery(recoveryTarget);
    if (res.success) {
      setRecoveryMsg(res.message || 'Recovery request submitted.');
    } else {
      setRecoveryMsg(res.error || 'Unable to send recovery link.');
    }
  };

  const handleQuickDemo = () => {
    const routeMap: Record<Exclude<UserRole, 'guest'>, string> = {
      customer: '/dashboard/customer',
      provider: '/dashboard/provider',
      business: '/dashboard/business',
      property_owner: '/dashboard/property-owner',
      village_admin: '/dashboard/village-admin',
      super_admin: '/dashboard/super-admin',
    };
    switchRole(selectedRole);
    router.push(routeMap[selectedRole]);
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

          {/* Swapped 2-Step Stepper: 1. Sign In -> 2. Choose Role */}
          <div className="flex items-center justify-between gap-2 py-3.5 border-b border-amber-200/50">
            <button
              type="button"
              onClick={() => {
                setStep(1);
                setError('');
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
              <span>{isTelugu ? 'లాగిన్ వివరాలు' : 'Sign In'}</span>
            </button>

            <ArrowRight className="w-4 h-4 text-slate-300 shrink-0" />

            <button
              type="button"
              onClick={() => {
                if (fullName.trim().length >= 2 && email.includes('@') && phone.replace(/\D/g, '').length >= 10 && password.trim().length >= 4) {
                  setStep(2);
                  setError('');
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

          {error && (
            <div className="mt-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {/* ========================================================= */}
          {/* STEP 1: SIGN IN (NAME, EMAIL, PHONE, PASSWORD)            */}
          {/* ========================================================= */}
          {step === 1 && (
            <form onSubmit={handleStep1Continue} className="pt-5 space-y-4">
              <div className="space-y-1">
                <span className="px-3 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black uppercase tracking-wider border border-amber-200">
                  {isTelugu ? 'దశ 1 / 2' : 'Step 1 of 2'}
                </span>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 pt-1">
                  {isTelugu ? 'మీ ఖాతాలోకి సైన్ ఇన్ అవ్వండి' : 'Sign In to Your Account'}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500">
                  {isTelugu
                    ? 'మీ పేరు, ఇమెయిల్, మొబైల్ నంబర్ మరియు పాస్‌వర్డ్ నమోదు చేయండి.'
                    : 'Enter your name, email, mobile number, and password to continue.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                    {isTelugu ? 'పూర్తి పేరు *' : 'Full Name *'}
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      required
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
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
                    {isTelugu ? 'మొబైల్ నంబర్ *' : 'Mobile Number *'}
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      required
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                    {isTelugu ? 'పాస్‌వర్డ్ / పిన్ *' : 'Password / PIN *'}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      required
                      type={showSecret ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password or PIN"
                      className="w-full pl-10 pr-10 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecret((s) => !s)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-slate-700"
                      aria-label={showSecret ? 'Hide password' : 'Show password'}
                    >
                      {showSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Remember me & Forgot password */}
              <div className="flex items-center justify-between gap-2 text-xs">
                <label className="flex items-center gap-2 text-slate-600 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded accent-primary"
                  />
                  <span>{isTelugu ? 'నన్ను గుర్తుంచుకో' : 'Remember me'}</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setRecoveryOpen((v) => !v);
                    setRecoveryMsg('');
                  }}
                  className="font-bold text-primary hover:underline"
                >
                  {isTelugu ? 'పాస్‌వర్డ్ మర్చిపోయారా?' : 'Forgot password?'}
                </button>
              </div>

              <button
                type="submit"
                className="btn-shimmer btn-cta-glow w-full py-3.5 rounded-full bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-black shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <span>{isTelugu ? 'కొనసాగించండి — పాత్ర ఎంచుకోండి' : 'Continue to Choose Role'}</span>
                <ArrowRight className="w-4 h-4 text-amber-300" />
              </button>

              {recoveryOpen && (
                <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2.5">
                  <span className="text-[11px] font-black text-slate-800 uppercase tracking-wider block">
                    {isTelugu ? 'ఖాతా రికవరీ' : 'Password / Account Recovery'}
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={recoveryTarget}
                      onChange={(e) => setRecoveryTarget(e.target.value)}
                      placeholder={isTelugu ? 'ఇమెయిల్ లేదా మొబైల్' : 'Registered email or 10-digit phone'}
                      className="flex-1 px-3 py-2 rounded-xl bg-white border border-amber-200 text-xs font-semibold outline-none focus:border-primary"
                    />
                    <button
                      type="button"
                      onClick={handleRecoverySubmit}
                      className="px-4 py-2 rounded-xl bg-[#0F172A] text-amber-300 text-xs font-black shrink-0"
                    >
                      {isTelugu ? 'పంపు' : 'Recover'}
                    </button>
                  </div>
                  {recoveryMsg && (
                    <p className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-200">
                      {recoveryMsg}
                    </p>
                  )}
                </div>
              )}

              <div className="pt-4 border-t border-amber-200/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600">
                <span>
                  {isTelugu ? 'ఖాతా లేదా?' : "Don't have an account?"}{' '}
                  <Link href={`/auth/register?role=${selectedRole}`} className="font-black text-primary hover:underline">
                    {isTelugu ? 'సైన్ అప్ చేయండి' : 'Create Account'}
                  </Link>
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {isTelugu ? 'సురక్షిత లాగిన్' : 'Encrypted Session Auth'}
                </span>
              </div>
            </form>
          )}

          {/* ========================================================= */}
          {/* STEP 2: CHOOSE ROLE & COMPLETE SIGN IN                    */}
          {/* ========================================================= */}
          {step === 2 && (
            <form onSubmit={handleRoleSubmit} className="pt-5 space-y-5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setError('');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-amber-300 text-xs font-bold text-slate-700 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{isTelugu ? 'వివరాలు మార్చండి' : 'Edit Details'}</span>
                </button>

                <span className="px-3 py-1 rounded-full bg-white border border-amber-200 text-[11px] font-bold text-slate-700 truncate max-w-[260px]">
                  {fullName} • {email}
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

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {ROLE_CARDS.map((r) => {
                  const Icon = r.icon;
                  const isSel = selectedRole === r.value;
                  return (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => {
                        setSelectedRole(r.value);
                        setError('');
                      }}
                      className={`group p-3 sm:p-3.5 rounded-2xl border-2 text-left transition-all duration-200 flex flex-col gap-2 active:scale-[0.98] ${
                        isSel
                          ? 'bg-amber-50/80 border-amber-400 ring-2 ring-amber-300/60 shadow-md scale-[1.01]'
                          : 'bg-white border-slate-200/90 hover:border-amber-300 hover:shadow-xs'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div
                          className={`w-9 h-9 rounded-xl bg-gradient-to-br ${r.gradient} text-white flex items-center justify-center shadow-xs`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        {isSel && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                      </div>
                      <div>
                        <span className="text-xs font-black text-slate-900 block leading-tight">
                          {isTelugu ? r.labelTe : r.labelEn}
                        </span>
                        <span className="text-[10px] text-slate-500 font-medium block mt-0.5 leading-snug">
                          {isTelugu ? r.descTe : r.descEn}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Optional Role-Specific Field */}
              {selectedRole !== 'village_admin' && selectedRole !== 'super_admin' && (
                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                    {isTelugu ? 'స్థానిక హబ్' : 'Local Hub'}
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <select
                      value={selectedVillage}
                      onChange={(e) => setSelectedVillage(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:border-primary outline-none font-semibold"
                    >
                      {MOCK_VILLAGES.map((v) => (
                        <option key={v.id} value={v.id}>
                          {isTelugu ? v.teluguName : v.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {selectedRole === 'village_admin' && (
                <div className="space-y-3 bg-white p-3.5 rounded-2xl border border-amber-200/80">
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                      {isTelugu ? 'లోకల్ కోడ్ *' : 'Local Jurisdiction Code *'}
                    </label>
                    <input
                      required
                      type="text"
                      value={villageCode}
                      onChange={(e) => setVillageCode(e.target.value.toUpperCase())}
                      placeholder="AP-WG-CH01"
                      className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold uppercase outline-none focus:border-primary"
                    />
                  </div>
                  <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={confirmedPanchayatAuth}
                      onChange={(e) => setConfirmedPanchayatAuth(e.target.checked)}
                      className="mt-0.5 accent-primary"
                    />
                    <span>I confirm I am an authorized Local Administrator.</span>
                  </label>
                </div>
              )}

              {selectedRole === 'super_admin' && (
                <div className="bg-white p-3.5 rounded-2xl border border-amber-200/80">
                  <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                    {isTelugu ? '2FA సెక్యూరిటీ టోకెన్ *' : '6-Digit 2FA Security Token *'}
                  </label>
                  <input
                    required
                    type="text"
                    maxLength={6}
                    value={totpToken}
                    onChange={(e) => setTotpToken(e.target.value)}
                    placeholder="849201"
                    className="w-full px-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl font-mono text-center tracking-widest outline-none focus:border-primary"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || (selectedRole === 'village_admin' && !confirmedPanchayatAuth)}
                className="btn-shimmer btn-cta-glow w-full py-3.5 rounded-full bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-black shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                    <span>{isTelugu ? 'ధృవీకరిస్తోంది...' : 'Signing In...'}</span>
                  </>
                ) : (
                  <>
                    <ActiveRoleIcon className="w-4 h-4 text-amber-300" />
                    <span>
                      {isTelugu
                        ? `${activeRoleMeta.labelTe} గా సైన్ ఇన్ అవ్వండి`
                        : `Sign In as ${activeRoleMeta.labelEn}`}
                    </span>
                    <ArrowRight className="w-4 h-4 text-amber-300" />
                  </>
                )}
              </button>

              <div className="pt-3 border-t border-amber-200/60 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-600">
                  {isTelugu ? 'ఖాతా లేదా?' : "Don't have an account?"}{' '}
                  <Link href={`/auth/register?role=${selectedRole}`} className="font-black text-primary hover:underline">
                    Create Account
                  </Link>
                </span>
                <button
                  type="button"
                  onClick={handleQuickDemo}
                  className="px-3 py-1.5 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-900 text-[11px] font-black transition-colors"
                >
                  {isTelugu ? 'డెమో యాక్సెస్' : `Quick ${activeRoleMeta.labelEn} Demo`}
                </button>
              </div>
            </form>
          )}
        </AppCard>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm font-bold text-slate-500">
          Loading A to Z Services Sign In...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
