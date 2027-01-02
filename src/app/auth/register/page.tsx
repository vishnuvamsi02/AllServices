'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { LanguageSelector } from '@/components/common/LanguageSelector';
import { AppCard } from '@/components/common/AppCard';
import { UserRole } from '@/data/types';
import {
  Phone,
  User,
  Lock,
  Mail,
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
  Tag,
  X,
  RefreshCw,
  Clock,
} from 'lucide-react';

interface RegisterRoleMeta {
  key: 'customer' | 'provider';
  labelEn: string;
  labelTe: string;
  descEn: string;
  descTe: string;
  bulletsEn: string[];
  icon: React.FC<{ className?: string }>;
  gradient: string;
}

const REGISTER_ROLES: RegisterRoleMeta[] = [
  {
    key: 'customer',
    labelEn: 'Customer',
    labelTe: 'వినియోగదారుడు',
    descEn: 'Earn loyalty points, claim rewards & discover providers',
    descTe: 'పాయింట్లు సంపాదించి రివార్డులు పొందండి',
    bulletsEn: [
      'Earn loyalty points & claim rewards',
      'Redeem unique reward coupon codes',
      'Discover & contact registered providers',
    ],
    icon: UserCheck,
    gradient: 'from-blue-500 to-indigo-600',
  },
  {
    key: 'provider',
    labelEn: 'Provider',
    labelTe: 'సేవా నిపుణుడు / వ్యాపారం',
    descEn: 'Register business or services & manage reward redemptions',
    descTe: 'మీ వ్యాపారం & సేవలను నమోదు చేయండి',
    bulletsEn: [
      'Register business or service profile',
      'Connect directly with customers',
      'Redeem authorized customer reward codes',
    ],
    icon: Wrench,
    gradient: 'from-emerald-500 to-teal-600',
  },
];

function RegisterContent() {
  const { t, isTelugu } = useLanguage();
  const { updateSessionUser } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const rawRole = searchParams?.get('role') as UserRole | null;
  const initialRole: RegisterRoleMeta['key'] =
    rawRole === 'provider' ? 'provider' : 'customer';

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [activeRole, setActiveRole] = useState<RegisterRoleMeta['key']>(initialRole);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Essential account creation fields + optional coupon code
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [couponChecking, setCouponChecking] = useState(false);
  const [couponState, setCouponState] = useState<{
    status: 'idle' | 'valid' | 'invalid';
    message?: string;
    code?: string;
  }>({ status: 'idle' });

  // Step 3: Email OTP Verification State
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [maskedEmail, setMaskedEmail] = useState('');
  const [otpMessage, setOtpMessage] = useState('');
  const [otpExpiresAt, setOtpExpiresAt] = useState<number | null>(null);
  const [otpSecondsLeft, setOtpSecondsLeft] = useState(600);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resending, setResending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [deliveryMode, setDeliveryMode] = useState<'resend' | 'dev_console'>('resend');
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (step !== 3) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      if (otpExpiresAt) {
        const left = Math.max(0, Math.ceil((otpExpiresAt - Date.now()) / 1000));
        setOtpSecondsLeft(left);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [step, otpExpiresAt]);

  const formatMmSs = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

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
      setErrorMsg(isTelugu ? 'దయచేసి సరైన 10 అంకెల మొబైల్ నంబర్ ఇవ్వండి' : 'Please enter a valid 10-digit mobile number.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg(isTelugu ? 'పాస్‌వర్డ్ కనీసం 6 అక్షరాలు ఉండాలి' : 'Password must be at least 6 characters.');
      return;
    }
    if (confirmPassword !== password) {
      setErrorMsg(isTelugu ? 'పాస్‌వర్డ్ మరియు నిర్ధారణ పాస్‌వర్డ్ సరిపోలడం లేదు.' : 'Password and confirm password do not match.');
      return;
    }

    setStep(2);
  };

  const handleValidateCoupon = async (overrideCode?: string) => {
    const code = (overrideCode ?? couponCode).trim().toUpperCase();
    if (!code) {
      setCouponState({ status: 'idle' });
      return true;
    }
    setCouponChecking(true);
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, role: activeRole }),
      });
      const data = await res.json();
      if (!res.ok || !data.valid) {
        const exactError = data.error === 'Coupon Is Expired' ? 'Coupon Is Expired' : 'Coupon Is Invalid';
        setCouponState({
          status: 'invalid',
          message: exactError,
        });
        return false;
      }
      setCouponCode(data.code || code);
      setCouponState({
        status: 'valid',
        code: data.code || code,
        message: 'Coupon Applied Successfully',
      });
      return true;
    } catch {
      setCouponState({
        status: 'invalid',
        message: 'Coupon Is Invalid',
      });
      return false;
    } finally {
      setCouponChecking(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (confirmPassword !== password) {
      setErrorMsg(isTelugu ? 'పాస్‌వర్డ్ మరియు నిర్ధారణ పాస్‌వర్డ్ సరిపోలడం లేదు.' : 'Password and confirm password do not match.');
      setStep(1);
      return;
    }
    const cleanCoupon = couponCode.trim().toUpperCase();
    if (cleanCoupon) {
      const valid = await handleValidateCoupon(cleanCoupon);
      if (!valid) {
        setErrorMsg('Please remove or fix the invalid coupon code before continuing.');
        return;
      }
    }
    setIsSubmitting(true);

    const cleanCall = phone.replace(/\D/g, '').slice(-10);

    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: name.trim(),
          email: email.trim().toLowerCase(),
          phone: cleanCall,
          password,
          confirmPassword,
          role: activeRole,
          villageId: 'v_kaza',
          ...(cleanCoupon ? { couponCode: cleanCoupon } : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not send verification email. Please check your details.');
        return;
      }

      setMaskedEmail(data.maskedEmail || email.trim().toLowerCase());
      setOtpMessage(data.message || 'Verification code sent to your email.');
      setDeliveryMode(data.deliveryMode === 'dev_console' ? 'dev_console' : 'resend');
      setOtpDigits(['', '', '', '', '', '']);
      setOtpExpiresAt(Date.now() + Number(data.expiresInSeconds || 600) * 1000);
      setOtpSecondsLeft(Number(data.expiresInSeconds || 600));
      setResendCooldown(Number(data.cooldownSeconds || 60));
      setStep(3);
      setTimeout(() => otpRefs.current[0]?.focus(), 120);
    } catch {
      setErrorMsg('Network error while sending verification email. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    const digitsOnly = value.replace(/\D/g, '');
    if (!digitsOnly) {
      setOtpDigits((prev) => {
        const next = [...prev];
        next[index] = '';
        return next;
      });
      return;
    }

    if (digitsOnly.length > 1) {
      const sliced = digitsOnly.slice(0, 6).split('');
      const next = ['', '', '', '', '', ''];
      sliced.forEach((d, i) => {
        next[i] = d;
      });
      setOtpDigits(next);
      const focusIdx = Math.min(5, sliced.length);
      otpRefs.current[focusIdx]?.focus();
      return;
    }

    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = digitsOnly;
      return next;
    });
    if (index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otpDigits.join('');
    if (code.length !== 6) {
      setErrorMsg('Please enter all 6 digits of your verification code.');
      return;
    }
    setVerifying(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), otp: code }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.user) {
        setErrorMsg(data?.error || 'Invalid or expired verification code.');
        return;
      }

      updateSessionUser(data.user);
      setOtpMessage('Email verified successfully! Activating your account...');
      setIsDone(true);
      setTimeout(() => {
        if (data.user.role === 'provider') router.push('/dashboard/provider');
        else router.push('/dashboard/customer');
      }, 900);
    } catch {
      setErrorMsg('Network error while verifying code. Please try again.');
    } finally {
      setVerifying(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || resending) return;
    setResending(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/auth/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data?.error || 'Unable to resend verification code.');
        if (data?.retryAfterSeconds) setResendCooldown(Number(data.retryAfterSeconds));
        return;
      }
      setOtpDigits(['', '', '', '', '', '']);
      setOtpExpiresAt(Date.now() + Number(data.expiresInSeconds || 600) * 1000);
      setOtpSecondsLeft(Number(data.expiresInSeconds || 600));
      setResendCooldown(Number(data.cooldownSeconds || 60));
      setOtpMessage(data.message || 'A new verification code has been sent to your email.');
      setTimeout(() => otpRefs.current[0]?.focus(), 80);
    } catch {
      setErrorMsg('Network error while resending code.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="bg-surface-bg min-h-[calc(100vh-4rem)] py-5 sm:py-8 px-2.5 sm:px-4 flex flex-col items-center justify-center">
      <div className="w-full max-w-2xl mx-auto min-w-0">
        <AppCard hoverable={false}>
          {/* Brand Header + Language Switcher */}
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-amber-200/60 min-w-0">
            <Link href="/" className="flex items-center gap-2 group min-w-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-2xl bg-gradient-to-br from-[#0F172A] to-[#174A7E] text-amber-300 flex items-center justify-center font-black text-xs tracking-tighter shadow-sm group-hover:scale-105 transition-transform">
                A2Z
              </div>
              <div className="min-w-0">
                <span className="font-black text-sm sm:text-base text-slate-900 block leading-tight truncate">
                  A to Z Services
                </span>
                <span className="text-[10px] sm:text-[11px] font-semibold text-slate-500 block truncate">
                  {isTelugu ? 'స్థానిక సేవల & వ్యాపార వేదిక' : 'Local Services & Marketplace'}
                </span>
              </div>
            </Link>
            <div className="shrink-0">
              <LanguageSelector compact />
            </div>
          </div>

          {/* 3-Step Stepper: 1. Details -> 2. Role -> 3. Verify Email */}
          <div className="flex items-center justify-between gap-1.5 sm:gap-2 py-3.5 border-b border-amber-200/50">
            <button
              type="button"
              onClick={() => {
                setStep(1);
                setErrorMsg('');
              }}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-2xl text-[11px] sm:text-xs font-black transition-all min-w-0 ${
                step === 1
                  ? 'bg-[#0F172A] text-amber-300 shadow-xs'
                  : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              }`}
            >
              <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-white/15 flex items-center justify-center text-[10px] shrink-0">
                {step > 1 ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : '1'}
              </span>
              <span className="truncate">{isTelugu ? 'వివరాలు' : 'Details'}</span>
            </button>

            <ArrowRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />

            <button
              type="button"
              onClick={() => {
                if (
                  name.trim().length >= 2 &&
                  email.includes('@') &&
                  phone.replace(/\D/g, '').length >= 10 &&
                  password.length >= 6 &&
                  confirmPassword === password
                ) {
                  setStep(2);
                  setErrorMsg('');
                }
              }}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-2xl text-[11px] sm:text-xs font-black transition-all min-w-0 ${
                step === 2
                  ? 'bg-[#0F172A] text-amber-300 shadow-xs'
                  : step > 2
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-slate-100 text-slate-500'
              }`}
            >
              <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-white/15 flex items-center justify-center text-[10px] shrink-0">
                {step > 2 ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : '2'}
              </span>
              <span className="truncate">{isTelugu ? 'పాత్ర' : 'Role'}</span>
            </button>

            <ArrowRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />

            <div
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-2xl text-[11px] sm:text-xs font-black transition-all min-w-0 ${
                step === 3
                  ? 'bg-[#0F172A] text-amber-300 shadow-xs'
                  : 'bg-slate-100 text-slate-500'
              }`}
            >
              <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-white/15 flex items-center justify-center text-[10px] shrink-0">
                {isDone ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : '3'}
              </span>
              <span className="truncate">{isTelugu ? 'ధృవీకరణ' : 'Verify'}</span>
            </div>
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
                    {isTelugu ? 'పాస్‌వర్డ్ నిర్ధారించండి *' : 'Confirm Password *'}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      required
                      minLength={6}
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder={isTelugu ? 'పాస్‌వర్డ్‌ను మళ్ళీ నమోదు చేయండి' : 'Re-enter your password'}
                      className="w-full pl-10 pr-10 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((s) => !s)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-slate-700"
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="sm:col-span-2 pt-1">
                  <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                    {isTelugu ? 'కూపన్ కోడ్ (ఐచ్ఛికం)' : 'Enter Coupon Code (Optional)'}
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2 min-w-0">
                    <div className="relative flex-1 min-w-0">
                      <Tag className="w-4 h-4 text-amber-500 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => {
                          setCouponCode(e.target.value.toUpperCase());
                          if (couponState.status !== 'idle') setCouponState({ status: 'idle' });
                        }}
                        placeholder="Enter your coupon code."
                        maxLength={40}
                        className="w-full min-w-0 pl-10 pr-8 py-2.5 text-sm font-mono uppercase bg-white border border-slate-200 rounded-xl focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none transition-all"
                      />
                      {couponCode && (
                        <button
                          type="button"
                          onClick={() => {
                            setCouponCode('');
                            setCouponState({ status: 'idle' });
                          }}
                          aria-label="Clear coupon code"
                          className="absolute right-2.5 top-3 text-slate-400 hover:text-slate-700"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={couponChecking || !couponCode.trim()}
                      onClick={() => void handleValidateCoupon()}
                      className="px-4 py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 text-xs font-black transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-1.5 shrink-0"
                    >
                      {couponChecking ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                      <span>{isTelugu ? 'తనిఖీ' : 'Apply'}</span>
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Have a coupon code? Enter it here to unlock your special offer.
                  </p>
                  {couponState.status === 'valid' && (
                    <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{couponState.message}</span>
                    </p>
                  )}
                  {couponState.status === 'invalid' && (
                    <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-lg">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{couponState.message}</span>
                    </p>
                  )}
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
          ) : step === 2 ? (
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                      }}
                      className={`group p-4 rounded-2xl border-2 text-left transition-all duration-200 flex flex-col gap-2.5 active:scale-[0.98] ${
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
                        <span className="text-sm font-black text-slate-900 block leading-tight">
                          {isTelugu ? r.labelTe : r.labelEn}
                        </span>
                        <span className="text-[11px] text-slate-500 font-medium block mt-0.5 leading-snug">
                          {isTelugu ? r.descTe : r.descEn}
                        </span>
                        <ul className="mt-2 space-y-1">
                          {r.bulletsEn.map((b) => (
                            <li key={b} className="flex items-center gap-1.5 text-[11px] text-slate-600 font-medium">
                              <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </button>
                  );
                })}
              </div>

              {activeRole !== 'customer' && (
                <p className="text-xs text-slate-500 bg-amber-50/70 border border-amber-200/70 rounded-xl px-3.5 py-2.5">
                  {isTelugu
                    ? 'మీరు లాగిన్ అయిన తర్వాత ప్రొఫైల్ విభాగంలో మీ వ్యాపారం, సేవలు మరియు ప్రాంత వివరాలను పూర్తి చేయవచ్చు.'
                    : 'You can add your business, service, or property details in your Profile settings after creating your account.'}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-shimmer btn-cta-glow w-full py-3.5 rounded-full bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-black shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                    <span>{isTelugu ? 'కోడ్ పంపుతున్నాము...' : 'Sending Verification Code...'}</span>
                  </>
                ) : (
                  <>
                    <Mail className="w-4 h-4 text-amber-300" />
                    <span>
                      {isTelugu ? 'ఇమెయిల్ ధృవీకరణ కోడ్ పంపండి' : 'Send Verification Code'}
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
          ) : (
            /* ========================================================= */
            /* STEP 3: EMAIL OTP VERIFICATION SCREEN                     */
            /* ========================================================= */
            <form onSubmit={handleVerifyOtp} className="pt-5 space-y-5">
              <div className="text-center space-y-2">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-indigo-800 text-amber-300 flex items-center justify-center mx-auto shadow-md">
                  <Mail className="w-7 h-7" />
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {isTelugu ? 'మీ ఇమెయిల్‌ను ధృవీకరించండి' : 'Verify Your Email Address'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                  {isTelugu
                    ? `మేము 6 అంకెల ధృవీకరణ కోడ్‌ను ${maskedEmail || email} కు పంపాము.`
                    : 'We sent a 6-digit verification code to '}
                  {!isTelugu && (
                    <span className="font-bold text-slate-900 break-all">{maskedEmail || email}</span>
                  )}
                </p>
              </div>

              {otpMessage && (
                <div
                  className={`p-3 rounded-2xl text-xs font-bold flex items-start gap-2 border ${
                    deliveryMode === 'dev_console'
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{otpMessage}</span>
                </div>
              )}

              {/* 6 Individual Responsive OTP Input Boxes */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-center gap-1.5 sm:gap-2.5">
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        otpRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                      maxLength={6}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      aria-label={`Verification digit ${idx + 1}`}
                      className="flex-1 max-w-[50px] h-12 sm:h-14 text-center font-mono text-xl sm:text-2xl font-black text-slate-900 bg-white border-2 border-slate-200 rounded-xl focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    />
                  ))}
                </div>

                <div className="flex items-center justify-center gap-1.5 text-xs font-bold">
                  <Clock className={`w-3.5 h-3.5 ${otpSecondsLeft > 60 ? 'text-amber-600' : 'text-rose-600'}`} />
                  <span className={otpSecondsLeft > 60 ? 'text-slate-600' : 'text-rose-700'}>
                    {otpSecondsLeft > 0
                      ? `Code expires in ${formatMmSs(otpSecondsLeft)}`
                      : 'Code expired — please resend a new code'}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={verifying || otpDigits.join('').length !== 6 || isDone}
                className="btn-shimmer btn-cta-glow w-full py-3.5 rounded-full bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-black shadow-md flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {verifying ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                    <span>{isTelugu ? 'ధృవీకరిస్తున్నాము...' : 'Verifying Code...'}</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>{isTelugu ? 'ధృవీకరించి ఖాతా సృష్టించండి' : 'Verify & Activate Account'}</span>
                  </>
                )}
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-amber-200/60 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setErrorMsg('');
                  }}
                  className="inline-flex items-center gap-1 font-bold text-slate-600 hover:text-primary"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Change Email</span>
                </button>

                <button
                  type="button"
                  disabled={resendCooldown > 0 || resending}
                  onClick={() => void handleResendOtp()}
                  className="inline-flex items-center gap-1.5 font-black text-primary hover:underline disabled:text-slate-400 disabled:no-underline"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
                  <span>
                    {resending
                      ? 'Sending...'
                      : resendCooldown > 0
                      ? `Resend in ${resendCooldown}s`
                      : 'Resend Code'}
                  </span>
                </button>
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
