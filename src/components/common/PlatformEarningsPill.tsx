'use client';

import React, { useEffect, useState } from 'react';
import { TrendingUp, IndianRupee } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

interface PlatformEarningsPillProps {
  compact?: boolean;
}

/**
 * Displays ONLY the aggregate successful membership revenue across A to Z Services
 * in the top navigation bar for Provider and Business logins.
 */
export const PlatformEarningsPill: React.FC<PlatformEarningsPillProps> = ({ compact = false }) => {
  const { isLoggedIn, role } = useAuth();
  const [amount, setAmount] = useState<number | null>(null);

  const shouldShow = isLoggedIn && (role === 'provider' || role === 'business');

  useEffect(() => {
    if (!shouldShow) return;

    let active = true;
    const fetchEarnings = async () => {
      try {
        const res = await fetch('/api/memberships', { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (active && typeof data.totalPlatformEarnings === 'number') {
          setAmount(data.totalPlatformEarnings);
        }
      } catch {
        // fail silently
      }
    };

    void fetchEarnings();

    const handleUpdated = (ev: Event) => {
      const detail = (ev as CustomEvent<{ totalPlatformEarnings?: number }>).detail;
      if (typeof detail?.totalPlatformEarnings === 'number') {
        setAmount(detail.totalPlatformEarnings);
      } else {
        void fetchEarnings();
      }
    };

    window.addEventListener('a2z:platform-earnings-updated', handleUpdated);
    return () => {
      active = false;
      window.removeEventListener('a2z:platform-earnings-updated', handleUpdated);
    };
  }, [shouldShow, role]);

  if (!shouldShow || amount === null) return null;

  const targetHref = role === 'business' ? '/dashboard/business' : '/dashboard/provider';

  return (
    <Link
      href={targetHref}
      data-tooltip="Total Platform Earnings from verified Provider & Business memberships"
      title={`Total Platform Earnings: ₹${amount.toLocaleString('en-IN')}`}
      className={`inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#FFFDF5] to-emerald-50 border border-amber-300/90 text-slate-900 shadow-xs hover:shadow-md transition-all hover:scale-[1.03] shrink-0 ${
        compact ? 'px-2.5 py-1 min-h-[34px] text-[11px]' : 'px-3 py-1.5 min-h-[38px] text-xs'
      }`}
    >
      <span className="w-5 h-5 rounded-full bg-[#0F172A] text-amber-300 flex items-center justify-center shrink-0">
        <TrendingUp className="w-3 h-3" />
      </span>
      <span className="hidden xl:inline text-[10px] font-bold uppercase tracking-wider text-slate-500">
        Platform:
      </span>
      <span className="inline-flex items-center font-black tabular-nums text-emerald-800 whitespace-nowrap">
        <IndianRupee className="w-3 h-3 shrink-0" />
        <span>{amount.toLocaleString('en-IN')}</span>
      </span>
    </Link>
  );
};
