'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { AppCard } from '@/components/common/AppCard';
import {
  ArrowLeft,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Loader2,
} from 'lucide-react';

export default function ChangePasswordPage() {
  const router = useRouter();
  const { isTelugu } = useLanguage();
  const { currentUser, isLoggedIn, role } = useAuth();
  const { showToast } = useMarketplace();

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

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
        body: JSON.stringify({
          oldPassword,
          newPassword,
          confirmPassword,
        }),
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

  return (
    <div className="bg-surface-bg min-h-screen pb-16">
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 py-3.5 flex items-center justify-between shadow-xs">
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

      <div className="max-w-md mx-auto px-4 py-6">
        <AppCard hoverable={false} className="shadow-card border-amber-200/80">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100 mb-5">
            <div className="w-11 h-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900">
                {isTelugu ? 'ఖాతా భద్రత' : 'Update Account Password'}
              </h2>
              <p className="text-xs text-slate-500">
                {isLoggedIn && currentUser
                  ? `${currentUser.name} • ${String(role).replace('_', ' ')}`
                  : isTelugu
                  ? 'మీ ప్రస్తుత పాస్‌వర్డ్‌ను నిర్ధారించండి'
                  : 'Verify your existing password to set a new one'}
              </p>
            </div>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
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
        </AppCard>
      </div>
    </div>
  );
}
