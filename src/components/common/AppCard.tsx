'use client';

import React from 'react';

interface AppCardProps {
  children: React.ReactNode;
  className?: string;
  padded?: boolean;
  accent?: boolean;
  hoverable?: boolean;
}

/**
 * Shared A to Z Services Signature Card — mirrors the warm cream-white rounded-3xl
 * aesthetic with the signature amber-to-emerald top accent stripe.
 */
export const AppCard: React.FC<AppCardProps> = ({
  children,
  className = '',
  padded = true,
  accent = true,
  hoverable = true,
}) => {
  return (
    <div
      className={`relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#FFFDF5] via-white to-[#F7FBF9] border-2 border-amber-200/80 shadow-md ${
        hoverable ? 'transition-all duration-300 hover:shadow-xl hover:border-amber-300/90' : ''
      } ${className}`}
    >
      {accent && (
        <div className="h-1.5 w-full rounded-t-[22px] bg-gradient-to-r from-amber-400 via-orange-400 to-emerald-500" />
      )}
      <div className={padded ? 'p-4 sm:p-6' : ''}>{children}</div>
    </div>
  );
};

interface AppCardChipProps {
  children: React.ReactNode;
  className?: string;
}

export const AppCardChip: React.FC<AppCardChipProps> = ({ children, className = '' }) => (
  <span
    className={`inline-flex items-center justify-center gap-1 rounded-full bg-white border border-amber-200/85 px-3 py-1.5 text-[11px] font-bold text-slate-700 shadow-2xs whitespace-nowrap ${className}`}
  >
    {children}
  </span>
);
