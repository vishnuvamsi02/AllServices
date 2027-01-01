import type { RewardCouponStatus } from '@/data/types';

export function resolveClientCouponStatus(
  couponStatus?: RewardCouponStatus,
  claimStatus?: string,
  expiresAt?: string
): RewardCouponStatus {
  if (couponStatus === 'REDEEMED' || claimStatus === 'redeemed') return 'REDEEMED';
  if (couponStatus === 'EXPIRED') return 'EXPIRED';
  if (expiresAt) {
    const expMs = new Date(expiresAt).getTime();
    if (!Number.isNaN(expMs) && expMs <= Date.now()) return 'EXPIRED';
  }
  return 'ACTIVE';
}

export function formatCouponDate(isoOrLabel?: string): string {
  if (!isoOrLabel) return '—';
  const d = new Date(isoOrLabel);
  if (Number.isNaN(d.getTime())) return isoOrLabel;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatRemainingCountdown(expiresAt?: string, nowMs = Date.now()): string {
  if (!expiresAt) return '7 days from generation';
  const expMs = new Date(expiresAt).getTime();
  if (Number.isNaN(expMs)) return '7 days from generation';
  const diff = expMs - nowMs;
  if (diff <= 0) return 'Expired';
  const totalMinutes = Math.floor(diff / (1000 * 60));
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) return `${days}d ${hours}h ${minutes}m remaining`;
  if (hours > 0) return `${hours}h ${minutes}m remaining`;
  return `${Math.max(1, minutes)}m remaining`;
}
