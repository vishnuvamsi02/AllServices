'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { AppCard } from '@/components/common/AppCard';
import {
  ArrowLeft,
  Lock,
  Mail,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Loader2,
  RefreshCw,
  Clock,
} from 'lucide-react';

export default function ChangePasswordPage() {
  const router = useRouter();
  const { isTelugu } = useLanguage();
  const { currentUser, isLoggedIn, role } = useAuth();
  const { showToast } = useMarketplace();

  const [mode, setMode] = useState<'password' | 'otp'>('password');

  // Shared new password fields
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Email OTP state
  const [otpSent, setOtpSent] = useState(false);
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [maskedEmail, setMaskedEmail] = useState('');
  const [otpDeliveryMode, setOtpDeliveryMode] = useState<'resend' | 'dev_console'>('resend');
  const [otpNotice, setOtpNotice] = useState('');
  const [otpExpiresAt, setOtpExpiresAt] = useState<number | null>(null);
  const [otpSecondsLeft, setOtpSecondsLeft] = useState(0);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [sendingOtp, setSendingOtp] = useState(false);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!otpSent) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      if (otpExpiresAt) {
        setOtpSecondsLeft(Math.max(0, Math.ceil((otpExpiresAt - Date.now()) / 1000)));
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [otpSent, otpExpiresAt]);

  const formatMmSs = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const resetMessages = () => {
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    if (!oldPassword) {
      setErrorMsg(isTelugu ? 'ప్రస్తుత పాస్‌వర్డ్ నమోదు చేయండి.' : 'Please enter your current password.');
      return;
    }
    if (newPassword.length < 6) {
      setErrorMsg(
        isTelugu ? 'కొత్త పాస్‌వర్డ్ కనీసం 6 అక్షరాలు ఉండాలి.' : 'New password must be at least 6 characters.'
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg(
        isTelugu
          ? 'కొత్త పాస్‌వర్డ్ మరియు నిర్ధారణ పాస్‌వర్డ్ సరిపోలడం లేదు.'
          : 'New password and confirm password do not match.'
      );
      return;
    }
    if (oldPassword === newPassword) {
      setErrorMsg(
        isTelugu
          ? 'కొత్త పాస్‌వర్డ్ ప్రస్తుత పాస్‌వర్డ్ కంటే భిన్నంగా ఉండాలి.'
          : 'New password must be different from your current password.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ oldPassword, newPassword, confirmPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || 'Unable to change password.');
        return;
      }

      const msg = data.message || 'Your password has been changed successfully.';
      setSuccessMsg(msg);
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast('success', 'Password Updated', msg);
    } catch {
      setErrorMsg('Network error while updating password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendOtp = async () => {
    if (sendingOtp || resendCooldown > 0) return;
    resetMessages();
    setSendingOtp(true);
    try {
      const res = await fetch('/api/auth/change-password/send-otp', {
        method: 'POST',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || 'Unable to send verification code.');
        if (data.retryAfterSeconds) setResendCooldown(Number(data.retryAfterSeconds));
        return;
      }
      setOtpSent(true);
      setOtpDigits(['', '', '', '', '', '']);
      setMaskedEmail(data.maskedEmail || currentUser?.email || '');
      setOtpDeliveryMode(data.deliveryMode === 'dev_console' ? 'dev_console' : 'resend');
      setOtpNotice(data.message || 'A 6-digit verification code has been sent to your email.');
      setOtpExpiresAt(Date.now() + Number(data.expiresInSeconds || 600) * 1000);
      setOtpSecondsLeft(Number(data.expiresInSeconds || 600));
      setResendCooldown(Number(data.cooldownSeconds || 60));
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    } catch {
      setErrorMsg('Network error while sending OTP.');
    } finally {
      setSendingOtp(false);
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
      otpRefs.current[Math.min(5, sliced.length)]?.focus();
      return;
    }
    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = digitsOnly;
      return next;
    });
    if (index < 5) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    const otp = otpDigits.join('');
    if (otp.length !== 6) {
      setErrorMsg('Please enter all 6 digits of your verification code.');
      return;
    }
    if (newPassword.length < 6) {
      setErrorMsg(
        isTelugu ? 'కొత్త పాస్‌వర్డ్ కనీసం 6 అక్షరాలు ఉండాలి.' : 'New password must be at least 6 characters.'
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg(
        isTelugu
          ? 'కొత్త పాస్‌వర్డ్ మరియు నిర్ధారణ పాస్‌వర్డ్ సరిపోలడం లేదు.'
          : 'New password and confirm password do not match.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/change-password/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ otp, newPassword, confirmPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || 'Unable to verify OTP and change password.');
        return;
      }

      const msg = data.message || 'Your password has been changed successfully.';
      setSuccessMsg(msg);
      setOtpDigits(['', '', '', '', '', '']);
      setNewPassword('');
      setConfirmPassword('');
      setOtpSent(false);
      setOtpNotice('');
      showToast('success', 'Password Updated', msg);
    } catch {
      setErrorMsg('Network error while verifying OTP.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-surface-bg min-h-screen pb-16">
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-3 sm:px-4 py-3.5 flex items-center justify-between shadow-xs">
        <button
          type="button"
          onClick={() => router.back()}
          className="p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors"
          aria-label="Go back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
          {isTelugu ? 'పాస్‌వర్డ్ మార్చండి' : 'Change Password'}
        </h1>
        <div className="w-9" />
      </div>

      <div className="max-w-md mx-auto px-2.5 sm:px-4 py-5 sm:py-6">
        <AppCard hoverable={false} className="shadow-card border-amber-200/80">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100 mb-4">
            <div className="w-11 h-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-black text-slate-900">
                {isTelugu ? 'ఖాతా భద్రత' : 'Update Account Password'}
              </h2>
              <p className="text-xs text-slate-500 truncate">
                {isLoggedIn && currentUser
                  ? `${currentUser.name} • ${String(role).replace('_', ' ')}`
                  : isTelugu
                  ? 'మీ పాత పాస్‌వర్డ్ లేదా ఇమెయిల్ OTP తో మార్చండి'
                  : 'Use your old password or Email OTP verification'}
              </p>
            </div>
          </div>

          {/* Method Switcher: Old Password vs Email OTP */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-2xl mb-4">
            <button
              type="button"
              onClick={() => {
                setMode('password');
                resetMessages();
              }}
              className={`py-2 px-2 rounded-xl text-xs font-black inline-flex items-center justify-center gap-1.5 transition-all ${
                mode === 'password'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>{isTelugu ? 'పాత పాస్‌వర్డ్' : 'Old Password'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('otp');
                resetMessages();
              }}
              className={`py-2 px-2 rounded-xl text-xs font-black inline-flex items-center justify-center gap-1.5 transition-all ${
                mode === 'otp'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <span>{isTelugu ? 'ఇమెయిల్ OTP' : 'Email OTP'}</span>
            </button>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {mode === 'password' ? (
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                  {isTelugu ? 'పాత పాస్‌వర్డ్ *' : 'Old Password *'}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    required
                    type={showOld ? 'text' : 'password'}
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    placeholder="Enter your current password"
                    className="w-full pl-10 pr-10 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowOld((s) => !s)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
                    aria-label="Toggle old password visibility"
                  >
                    {showOld ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                  {isTelugu ? 'కొత్త పాస్‌వర్డ్ *' : 'New Password *'}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    required
                    minLength={6}
                    type={showNew ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full pl-10 pr-10 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((s) => !s)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
                    aria-label="Toggle new password visibility"
                  >
                    {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                  {isTelugu ? 'కొత్త పాస్‌వర్డ్ నిర్ధారణ *' : 'Confirm New Password *'}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    required
                    minLength={6}
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your new password"
                    className="w-full pl-10 pr-10 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((s) => !s)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
                    aria-label="Toggle confirm password visibility"
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-shimmer w-full py-3 rounded-full bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-black shadow-md flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin text-amber-300" />}
                <span>{submitting ? 'Updating...' : isTelugu ? 'పాస్‌వర్డ్ మార్చండి' : 'Change Password'}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleOtpSubmit} className="space-y-4">
              {!otpSent ? (
                <div className="text-center space-y-3 py-2">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-primary border border-blue-200 flex items-center justify-center mx-auto">
                    <Mail className="w-6 h-6" />
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {isTelugu
                      ? 'మీ నమోదిత ఇమెయిల్ చిరునామాకు 6 అంకెల ధృవీకరణ కోడ్‌ను పంపిస్తాము.'
                      : 'We will send a 6-digit verification code to your registered email address so you can safely set a new password.'}
                  </p>
                  {currentUser?.email && (
                    <p className="text-xs font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 break-all">
                      {currentUser.email}
                    </p>
                  )}
                  <button
                    type="button"
                    disabled={sendingOtp}
                    onClick={() => void handleSendOtp()}
                    className="btn-shimmer w-full py-3 rounded-full bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-black shadow-md flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {sendingOtp ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                        <span>Sending Code...</span>
                      </>
                    ) : (
                      <>
                        <Mail className="w-4 h-4 text-amber-300" />
                        <span>{isTelugu ? 'OTP కోడ్ పంపండి' : 'Send OTP Code'}</span>
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <>
                  {otpNotice && (
                    <div
                      className={`p-3 rounded-2xl text-xs font-bold flex items-start gap-2 border ${
                        otpDeliveryMode === 'dev_console'
                          ? 'bg-amber-50 border-amber-200 text-amber-900'
                          : 'bg-blue-50 border-blue-200 text-blue-900'
                      }`}
                    >
                      <Mail className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{otpNotice}</span>
                    </div>
                  )}

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="text-slate-700 uppercase tracking-wider">
                        Enter 6-Digit Code {maskedEmail ? `(${maskedEmail})` : ''}
                      </span>
                    </div>
                    <div className="flex items-center justify-center gap-1.5 sm:gap-2">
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
                          className="flex-1 max-w-[46px] h-11 sm:h-12 text-center font-mono text-lg sm:text-xl font-black text-slate-900 bg-white border-2 border-slate-200 rounded-xl focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none"
                        />
                      ))}
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-bold pt-0.5">
                      <span className={`inline-flex items-center gap-1 ${otpSecondsLeft > 60 ? 'text-slate-500' : 'text-rose-700'}`}>
                        <Clock className="w-3 h-3" />
                        {otpSecondsLeft > 0 ? `Expires in ${formatMmSs(otpSecondsLeft)}` : 'Expired'}
                      </span>
                      <button
                        type="button"
                        disabled={resendCooldown > 0 || sendingOtp}
                        onClick={() => void handleSendOtp()}
                        className="inline-flex items-center gap-1 text-primary hover:underline disabled:text-slate-400 disabled:no-underline"
                      >
                        <RefreshCw className={`w-3 h-3 ${sendingOtp ? 'animate-spin' : ''}`} />
                        <span>
                          {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Code'}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                      {isTelugu ? 'కొత్త పాస్‌వర్డ్ *' : 'New Password *'}
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        required
                        minLength={6}
                        type={showNew ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Min 6 characters"
                        className="w-full pl-10 pr-10 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNew((s) => !s)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
                        aria-label="Toggle new password visibility"
                      >
                        {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                      {isTelugu ? 'కొత్త పాస్‌వర్డ్ నిర్ధారణ *' : 'Confirm New Password *'}
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        required
                        minLength={6}
                        type={showConfirm ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter your new password"
                        className="w-full pl-10 pr-10 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((s) => !s)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
                        aria-label="Toggle confirm password visibility"
                      >
                        {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || otpDigits.join('').length !== 6}
                    className="btn-shimmer w-full py-3 rounded-full bg-[#0F172A] hover:bg-[#1E293B] text-white text-sm font-black shadow-md flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin text-amber-300" />}
                    <span>
                      {submitting
                        ? 'Updating...'
                        : isTelugu
                        ? 'OTP ధృవీకరించి మార్చండి'
                        : 'Verify OTP & Update Password'}
                    </span>
                  </button>
                </>
              )}
            </form>
          )}
        </AppCard>
      </div>
    </div>
  );
}
