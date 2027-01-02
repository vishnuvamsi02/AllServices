'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { LanguageSelector } from '@/components/common/LanguageSelector';
import { AppCard } from '@/components/common/AppCard';
import { UserRole } from '@/data/types';
import {
  Lock,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff,
  Mail,
  CheckCircle2,
  Loader2,
} from 'lucide-react';

function LoginForm() {
  const { isTelugu } = useLanguage();
  const { loginWithServer, requestPasswordRecovery } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const SAVED_IDENTIFIER_KEY = 'a2z_remembered_identifier';
  const [rememberMe, setRememberMe] = useState(false);
  const [hasSavedAccount, setHasSavedAccount] = useState(false);
  const [showSecret, setShowSecret] = useState(false);

  // Google-style Remember Me: only saved account identifier is prefilled, never passwords
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SAVED_IDENTIFIER_KEY);
      if (saved && saved.trim()) {
        setEmailOrPhone(saved.trim());
        setRememberMe(true);
        setHasSavedAccount(true);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleForgetSavedAccount = () => {
    try {
      window.localStorage.removeItem(SAVED_IDENTIFIER_KEY);
    } catch {
      // ignore
    }
    setEmailOrPhone('');
    setPassword('');
    setHasSavedAccount(false);
    setRememberMe(false);
  };

  // Recovery state
  const [recoveryOpen, setRecoveryOpen] = useState(false);
  const [recoveryTarget, setRecoveryTarget] = useState('');
  const [recoveryMsg, setRecoveryMsg] = useState('');

  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const isEmailOrPhoneValid = (val: string) => {
    const trimmed = val.trim();
    if (!trimmed) return false;
    if (trimmed.includes('@')) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    }
    return trimmed.replace(/\D/g, '').length >= 10;
  };

  const getSafeRedirect = (fallback: string) => {
    const raw = searchParams.get('redirect');
    if (raw && raw.startsWith('/') && !raw.startsWith('//') && !raw.startsWith('/auth/login')) {
      return raw;
    }
    return fallback;
  };

  const getRoleDashboard = (role: UserRole): string => {
    switch (role) {
      case 'provider':
        return '/dashboard/provider?tab=overview';
      case 'business':
        return '/dashboard/business';
      case 'property_owner':
        return '/dashboard/property-owner';
      case 'village_admin':
        return '/dashboard/village-admin';
      case 'super_admin':
        return '/dashboard/super-admin';
      case 'customer':
        return '/';
      default:
        return '/';
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isEmailOrPhoneValid(emailOrPhone)) {
      setError(
        isTelugu
          ? 'దయచేసి సరైన ఇమెయిల్ లేదా 10 అంకెల మొబైల్ నంబర్ ఇవ్వండి'
          : 'Please enter a valid email address or 10-digit mobile number.'
      );
      return;
    }
    if (password.trim().length < 4) {
      setError(
        isTelugu ? 'దయచేసి పాస్‌వర్డ్ లేదా పిన్ నమోదు చేయండి' : 'Please enter your password or PIN (min 4 characters).'
      );
      return;
    }

    setIsLoading(true);
    const trimmedCred = emailOrPhone.trim();
    const digits = trimmedCred.replace(/\D/g, '');
    const normalizedCred = trimmedCred.includes('@') ? trimmedCred : digits.slice(-10) || trimmedCred;

    try {
      const res = await loginWithServer({
        phoneOrEmail: normalizedCred,
        passwordOrPin: password,
        mode: 'password',
      });
      if (!res.success || !res.user) {
        setError(res.error || 'Invalid credentials. Please check your email/mobile and password.');
        return;
      }
      try {
        if (rememberMe) {
          window.localStorage.setItem(SAVED_IDENTIFIER_KEY, normalizedCred);
          setHasSavedAccount(true);
        } else {
          window.localStorage.removeItem(SAVED_IDENTIFIER_KEY);
          setHasSavedAccount(false);
        }
      } catch {
        // ignore storage errors
      }
      router.replace(getSafeRedirect(getRoleDashboard(res.user.role)));
    } finally {
      setIsLoading(false);
    }
  };

  const handleRecoverySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recoveryTarget.trim()) return;
    const res = await requestPasswordRecovery(recoveryTarget.trim());
    setRecoveryMsg(res.message || res.error || 'If an account exists, recovery instructions have been sent.');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFFDF5] via-[#F7FBF9] to-[#EFF6FF] flex flex-col items-center justify-center px-2.5 py-6 sm:px-4 sm:py-12">
      <div className="w-full max-w-lg space-y-5 min-w-0">
        <AppCard hoverable={false} className="shadow-xl border-amber-200/90">
          {/* Header: Brand Logo & Language Toggle */}
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-amber-100 min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-full bg-[#0F172A] text-amber-300 font-black text-xs sm:text-sm flex items-center justify-center shadow-sm">
                A2Z
              </div>
              <div className="min-w-0">
                <p className="text-sm font-black text-slate-900 leading-tight truncate">A to Z Services</p>
                <p className="text-[10px] sm:text-[11px] font-semibold text-slate-500 truncate">Local Services &amp; Marketplace</p>
              </div>
            </div>
            <div className="shrink-0">
              <LanguageSelector compact />
            </div>
          </div>

          {error && (
            <div className="mt-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Single-Step Sign In (Role resolved automatically from database) */}
          <form onSubmit={handleSignIn} className="pt-5 space-y-4">
            <div className="space-y-1">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900">
                {isTelugu ? 'మీ ఖాతాలోకి సైన్ ఇన్ అవ్వండి' : 'Sign In to Your Account'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500">
                {isTelugu
                  ? 'మీ ఇమెయిల్ లేదా మొబైల్ నంబర్ మరియు పాస్‌వర్డ్ నమోదు చేయండి.'
                  : 'Enter your email or mobile number and password to continue.'}
              </p>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                  {isTelugu ? 'ఇమెయిల్ లేదా మొబైల్ నంబర్ *' : 'Email or Mobile Number *'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    required
                    type="text"
                    value={emailOrPhone}
                    onChange={(e) => setEmailOrPhone(e.target.value)}
                    placeholder="Email address or 10-digit mobile"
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
                    placeholder="Enter your password or PIN"
                    className="w-full pl-10 pr-10 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSecret((s) => !s)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
                    aria-label="Toggle password visibility"
                  >
                    {showSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between flex-wrap gap-2 text-xs pt-1">
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 font-semibold text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-slate-300 text-primary focus:ring-primary"
                  />
                  <span>{isTelugu ? 'నన్ను గుర్తుంచుకో' : 'Remember me'}</span>
                </label>
                {hasSavedAccount && (
                  <button
                    type="button"
                    onClick={handleForgetSavedAccount}
                    className="font-bold text-rose-600 hover:underline"
                  >
                    {isTelugu ? 'సేవ్ చేసిన ఖాతాను తొలగించు' : 'Forget saved account'}
                  </button>
                )}
              </div>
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

            {recoveryOpen && (
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                <p className="text-[11px] font-bold text-slate-700">
                  {isTelugu
                    ? 'మీ రిజిస్టర్డ్ ఇమెయిల్ లేదా ఫోన్ నంబర్ ఇవ్వండి:'
                    : 'Enter your registered email or phone for recovery instructions:'}
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={recoveryTarget}
                    onChange={(e) => setRecoveryTarget(e.target.value)}
                    placeholder={isTelugu ? 'ఇమెయిల్ లేదా మొబైల్' : 'Registered email or 10-digit phone'}
                    className="flex-1 px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl outline-none focus:border-primary"
                  />
                  <button
                    type="button"
                    onClick={handleRecoverySubmit}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
                  >
                    {isTelugu ? 'పంపు' : 'Send'}
                  </button>
                </div>
                {recoveryMsg && (
                  <p className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{recoveryMsg}</span>
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="btn-shimmer w-full py-3.5 px-5 rounded-full bg-gradient-to-r from-[#0F172A] to-[#1E293B] hover:from-slate-800 hover:to-indigo-950 text-white text-sm font-black shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-60"
            >
              <span>{isLoading ? (isTelugu ? 'సైన్ ఇన్ అవుతోంది...' : 'Signing In...') : isTelugu ? 'సైన్ ఇన్' : 'Sign In'}</span>
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
              ) : (
                <ArrowRight className="w-4 h-4 text-amber-300" />
              )}
            </button>
          </form>

          {/* Footer inside card */}
          <div className="mt-6 pt-4 border-t border-amber-100 flex flex-wrap items-center justify-between gap-2 text-xs">
            <p className="text-slate-600 font-medium">
              {isTelugu ? 'ఖాతా లేదా?' : "Don't have an account?"}{' '}
              <Link href="/auth/register" className="text-primary font-black hover:underline">
                {isTelugu ? 'ఖాతా సృష్టించండి' : 'Create Account'}
              </Link>
            </p>
            <div className="flex items-center gap-3">
              <Link href="/admin/login" className="text-slate-500 hover:text-slate-800 font-bold">
                Admin Login
              </Link>
            </div>
          </div>
        </AppCard>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#FFFDF5]">
          <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
