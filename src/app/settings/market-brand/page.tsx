'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';

export default function MarketBrandPage() {
  const router = useRouter();
  const { role, isLoggedIn } = useAuth();
  const isAdmin = isLoggedIn && (role === 'village_admin' || role === 'super_admin');

  useEffect(() => {
    if (isAdmin) {
      router.replace(role === 'super_admin' ? '/dashboard/super-admin?tab=ads' : '/dashboard/village-admin?tab=ads');
    }
  }, [isAdmin, role, router]);

  return (
    <div className="bg-surface-bg min-h-[80vh] pb-10">
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 py-3.5 flex items-center justify-between shadow-xs">
        <button
          type="button"
          onClick={() => router.back()}
          className="p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors"
          title="Go back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
          Poster & Advertisement Access
        </h1>
        <div className="w-9" />
      </div>

      <div className="max-w-md mx-auto px-4 pt-12">
        <div className="bg-white rounded-3xl p-7 border border-amber-200/80 shadow-card text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
            {isAdmin ? <ShieldCheck className="w-7 h-7" /> : <Lock className="w-7 h-7" />}
          </div>
          <h2 className="text-xl font-black text-slate-900">
            {isAdmin ? 'Redirecting to Admin Console...' : 'Admin Authorization Required'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Creating, editing, and publishing promotional posters or advertisements is restricted to authorized Local Admins and Super Admins.
          </p>
          <div className="pt-2 flex flex-col gap-2">
            <Link
              href="/"
              className="w-full py-3 rounded-full bg-[#0F172A] text-white text-xs sm:text-sm font-black"
            >
              Return to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
