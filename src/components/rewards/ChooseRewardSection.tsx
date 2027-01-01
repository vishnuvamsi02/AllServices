'use client';

import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { RewardClaim } from '@/data/types';
import { ColorfulRewardIcon } from '../common/ColorfulRewardIcon';
import {
  formatCouponDate,
  formatRemainingCountdown,
  resolveClientCouponStatus,
} from '@/utils/couponDisplay';
import {
  Gift,
  Bike,
  Droplets,
  Snowflake,
  UtensilsCrossed,
  CheckCircle2,
  Lock,
  ArrowRight,
  ShieldCheck,
  Check,
  Copy,
  PackageCheck,
  Trophy,
  PartyPopper,
  MapPin,
  Clock,
  Store,
  Loader2,
  X,
} from 'lucide-react';
import Link from 'next/link';

interface ChooseRewardSectionProps {
  onClaimSuccess?: (claim: RewardClaim) => void;
  showTitle?: boolean;
}

const CONFETTI_PIECES = [
  { left: '10%', delay: '0ms', color: 'bg-amber-400' },
  { left: '22%', delay: '120ms', color: 'bg-emerald-400' },
  { left: '35%', delay: '60ms', color: 'bg-rose-400' },
  { left: '48%', delay: '180ms', color: 'bg-sky-400' },
  { left: '62%', delay: '90ms', color: 'bg-purple-400' },
  { left: '75%', delay: '150ms', color: 'bg-amber-300' },
  { left: '88%', delay: '40ms', color: 'bg-teal-400' },
];

export const ChooseRewardSection: React.FC<ChooseRewardSectionProps> = ({
  onClaimSuccess,
  showTitle = true,
}) => {
  const { isTelugu } = useLanguage();
  const { isLoggedIn, role, currentUser } = useAuth();
  const {
    rewardDefinitions,
    getMonthlyRewardProgress,
    claimMonthlyReward,
    showToast,
  } = useMarketplace();

  const [selectedRewardId, setSelectedRewardId] = useState<string>('free_bike_wash');
  const [claimingRewardId, setClaimingRewardId] = useState<string | null>(null);
  const [activeClaimModal, setActiveClaimModal] = useState<RewardClaim | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!activeClaimModal) return;
    const interval = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(interval);
  }, [activeClaimModal]);

  // Only customers can view and claim rewards
  if (!isLoggedIn || role !== 'customer') {
    return null;
  }

  const customerId = currentUser?.id || 'cust_101';
  const realProgress = getMonthlyRewardProgress(customerId, 11, 2026);
  const isUnlocked = realProgress.rewardUnlocked;
  const isClaimed = realProgress.claimed;

  const REWARD_IMAGE_MAP: Record<string, string> = {
    free_bike_wash: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&q=80&w=700',
    free_ac_cleaning: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=700',
    basic_water_tank_cleaning: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=700',
    biryani: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&q=80&w=700',
  };

  // Only show rewards currently enabled by Super Admin
  const activeRewards = rewardDefinitions.filter((r) => r.active !== false);

  // Detailed perk bullets matching MOCK_REWARD_DEFINITIONS IDs
  const rewardPerksMap: Record<string, { perks: string[]; partnerText: string; highlight: string }> = {
    free_bike_wash: {
      highlight: 'Complete Pressure Foam Bike Wash',
      perks: [
        'High-pressure foam wash for body, wheels & mudguards',
        'Safe rinse with spotless drying & quick shine wipe',
        'Suitable for scooters, bikes & commuter two-wheelers',
        'Redeemable at verified local wash center partners',
      ],
      partnerText: 'Available at authorized local bike wash centers',
    },
    free_ac_cleaning: {
      highlight: 'Basic Indoor AC Filter & Dust Cleaning',
      perks: [
        'Indoor filter mesh wash and dust removal',
        'Basic airflow & cooling performance check',
        'Works for home Split or Window AC units',
        'Redeemable with verified local AC technicians',
      ],
      partnerText: 'Available with verified local AC service technicians',
    },
    basic_water_tank_cleaning: {
      highlight: 'Hygienic Overhead Water Tank Cleaning',
      perks: [
        'Draining of residual water and loose silt',
        'Inner wall manual brushing & basic scrub clean',
        'Fresh water rinse before refilling your tank',
        'Redeemable with verified local cleaning teams',
      ],
      partnerText: 'Available with verified local home cleaning teams',
    },
    biryani: {
      highlight: 'Complimentary Fresh Local Biryani Meal',
      perks: [
        'One delicious freshly prepared biryani serving',
        'Choice of available veg or non-veg partner menu option',
        'Easy redemption using your verified reward voucher',
        'Served by trusted local restaurant partners',
      ],
      partnerText: 'Available at participating local restaurant partners',
    },
  };

  const getRewardIcon = (id: string) => {
    switch (id) {
      case 'free_bike_wash':
        return Bike;
      case 'basic_water_tank_cleaning':
        return Droplets;
      case 'biryani':
        return UtensilsCrossed;
      case 'free_ac_cleaning':
      default:
        return Snowflake;
    }
  };

  const getRewardColorThemes = (id: string, isSelected: boolean) => {
    switch (id) {
      case 'free_bike_wash':
        return {
          gradient: 'from-blue-600/10 via-cyan-500/10 to-indigo-600/5',
          border: isSelected ? 'border-cyan-500 ring-4 ring-cyan-500/20 shadow-cyan-500/10' : 'border-slate-200 hover:border-cyan-300',
          badgeBg: 'bg-cyan-100 text-cyan-900 border-cyan-200',
          iconBg: 'bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-blue-500/25',
          btnBg: 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white',
        };
      case 'basic_water_tank_cleaning':
        return {
          gradient: 'from-teal-500/15 via-emerald-500/10 to-cyan-600/5',
          border: isSelected ? 'border-teal-500 ring-4 ring-teal-500/20 shadow-teal-500/10' : 'border-slate-200 hover:border-teal-300',
          badgeBg: 'bg-teal-100 text-teal-900 border-teal-200',
          iconBg: 'bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-teal-500/25',
          btnBg: 'bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white',
        };
      case 'biryani':
        return {
          gradient: 'from-amber-500/15 via-orange-500/10 to-rose-500/5',
          border: isSelected ? 'border-orange-500 ring-4 ring-orange-500/20 shadow-orange-500/10' : 'border-slate-200 hover:border-orange-300',
          badgeBg: 'bg-orange-100 text-orange-950 border-orange-300',
          iconBg: 'bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-orange-500/25',
          btnBg: 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white',
        };
      case 'free_ac_cleaning':
      default:
        return {
          gradient: 'from-indigo-500/15 via-sky-500/10 to-cyan-600/5',
          border: isSelected ? 'border-sky-500 ring-4 ring-sky-500/20 shadow-sky-500/10' : 'border-slate-200 hover:border-sky-300',
          badgeBg: 'bg-sky-100 text-sky-900 border-sky-300',
          iconBg: 'bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-sky-500/25',
          btnBg: 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white',
        };
    }
  };

  const handleClaim = async (rewardId: string) => {
    if (claimingRewardId) return;
    setClaimingRewardId(rewardId);
    try {
      const res = await claimMonthlyReward(customerId, rewardId, 11, 2026);
      if (res.success && res.claim) {
        setNowMs(Date.now());
        setActiveClaimModal(res.claim);
        if (onClaimSuccess) onClaimSuccess(res.claim);
      }
    } finally {
      setClaimingRewardId(null);
    }
  };

  const copyVoucherToClipboard = (code: string) => {
    if (!code) return;
    navigator.clipboard.writeText(code).catch(() => {});
    setCopiedCode(true);
    showToast('success', 'Code Copied!', `Reward code ${code} copied to your clipboard.`);
    setTimeout(() => setCopiedCode(false), 3000);
  };

  return (
    <div className="relative my-8">
      
      {/* Decorative Aura Background */}
      <div className="absolute inset-0 bg-gradient-to-r from-amber-400/5 via-blue-500/5 to-emerald-400/5 rounded-3xl blur-2xl pointer-events-none" />

      {/* Main Container Card */}
      <div className="relative bg-white rounded-3xl p-5 sm:p-8 border border-slate-200/90 shadow-card overflow-hidden">
        
        {/* Top Header & Interactive Demo Mode Switch */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-amber-50 border border-amber-200 text-amber-950 shadow-2xs">
                <ColorfulRewardIcon className="w-4 h-4 shrink-0" />
                <span>{isTelugu ? 'నెలవారీ లాయల్టీ రివార్డులు' : 'Monthly Loyalty Rewards'}</span>
              </span>

              {isUnlocked ? (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-900 border border-emerald-300 animate-pulse">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{isTelugu ? '🎉 రివార్డ్ అన్‌లాక్ అయింది!' : '🎉 10/10 Milestone Unlocked!'}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
                  <Lock className="w-3 h-3 text-slate-400" />
                  <span>
                    {realProgress.eligibleServiceCount} / {realProgress.requiredCount} ({realProgress.remainingCount} {isTelugu ? 'మిగిలి ఉన్నాయి' : 'more needed'})
                  </span>
                </span>
              )}
            </div>

            {showTitle && (
              <h2 className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
                {isUnlocked && !isClaimed
                  ? isTelugu
                    ? 'అభినందనలు! మీ ఉచిత రివార్డ్ అన్‌లాక్ అయింది!'
                    : "CONGRATULATIONS! YOU'VE UNLOCKED YOUR FREE REWARD!"
                  : isTelugu
                  ? 'ఏవైనా 10 సేవలు పూర్తి చేసి 1 ఉచిత సేవ పొందండి!'
                  : 'COMPLETE ANY 10 SERVICES AND GET 1 FREE SERVICE OF YOUR CHOICE!'}
              </h2>
            )}
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed font-medium">
              {isUnlocked && !isClaimed
                ? isTelugu
                  ? 'ఏదైనా ఒక ఉచిత రివార్డును ఎంచుకోండి. ధన్యవాదాలు!'
                  : "Choose ANY ONE reward. It's our way of saying thank you!"
                : isClaimed
                ? isTelugu
                  ? 'ఈ 10 సేవల సైకిల్ కోసం మీ రివార్డ్ క్లెయిమ్ చేయబడింది. తదుపరి 10 సేవలు పూర్తి చేసి కొత్త రివార్డ్ పొందండి.'
                  : 'You have already claimed 1 reward for this 10-service cycle. Redeem it to start a new 10-service cycle!'
                : isTelugu
                ? '10 అర్హత గల సేవలను పూర్తి చేసి బైక్ వాష్, బేసిక్ ఏసీ క్లీనింగ్, బేసిక్ వాటర్ ట్యాంక్ క్లీనింగ్ లేదా బిర్యానీలో ఏదైనా 1 ఉచితంగా పొందండి.'
                : 'Mix and match eligible services. Unlock 1 FREE reward after 10 completed services — choose Bike Wash, Basic AC Cleaning, Basic Water Tank Cleaning, or Biryani.'}
            </p>
          </div>
        </div>

        {/* 4 Visual Reward Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 pt-6">
          {activeRewards.map((reward) => {
            const Icon = getRewardIcon(reward.id);
            const isSelected = selectedRewardId === reward.id;
            const claimedRewardId = isClaimed ? realProgress.activeClaim?.rewardId : null;
            const isThisClaimed = Boolean(claimedRewardId && claimedRewardId === reward.id);
            const isDisabledByOtherClaim = Boolean(isClaimed && !isThisClaimed);
            const theme = getRewardColorThemes(reward.id, isSelected);
            const rewardImg = REWARD_IMAGE_MAP[reward.id];
            const isThisClaiming = claimingRewardId === reward.id;

            return (
              <div
                key={reward.id}
                onClick={() => {
                  if (!isDisabledByOtherClaim) setSelectedRewardId(reward.id);
                }}
                className={`group relative rounded-3xl p-4 sm:p-5 transition-all duration-300 flex flex-col justify-between border-2 bg-gradient-to-b ${theme.gradient} ${theme.border} ${
                  isDisabledByOtherClaim
                    ? 'opacity-50 grayscale cursor-not-allowed'
                    : 'cursor-pointer hover:shadow-xl hover:-translate-y-1'
                }`}
              >
                {/* Active Selection Pin Indicator */}
                {isSelected && !isDisabledByOtherClaim && (
                  <div className="animate-pop-celebrate absolute -top-3 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-md border border-white/20 z-10">
                    <Check className="w-3 h-3 text-amber-400 stroke-[3px]" />
                    <span>{isTelugu ? 'ఎంచుకున్న రివార్డ్' : 'Selected Choice'}</span>
                  </div>
                )}

                <div>
                  {/* Crisp Visual Photo Header */}
                  {rewardImg && (
                    <div className="relative mb-3.5 aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/80 bg-slate-100 shadow-xs">
                      <img
                        src={rewardImg}
                        alt={reward.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute top-2.5 right-2.5 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white shadow-md">
                        FREE
                      </span>
                      <div
                        className={`absolute bottom-2 left-2 w-9 h-9 rounded-xl ${theme.iconBg} flex items-center justify-center shadow-md ring-2 ring-white`}
                      >
                        <Icon className="w-4.5 h-4.5 stroke-[2.2px]" />
                      </div>
                    </div>
                  )}

                  {/* Simple Clean Title */}
                  <h3 className="text-base font-black text-slate-900 tracking-tight leading-snug text-center group-hover:text-primary transition-colors">
                    {isTelugu ? reward.teluguName : reward.name}
                  </h3>
                </div>

                {/* Bottom Action Area */}
                <div className="mt-4 pt-3 border-t border-slate-200/60">
                  {isUnlocked && !isClaimed ? (
                    <button
                      type="button"
                      disabled={Boolean(claimingRewardId)}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedRewardId(reward.id);
                        void handleClaim(reward.id);
                      }}
                      className={`btn-shimmer btn-cta-glow w-full py-3 rounded-2xl text-xs sm:text-sm font-black shadow-md flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed ${
                        isSelected
                          ? `${theme.btnBg} shadow-lg ring-2 ring-white/50`
                          : 'bg-slate-900 hover:bg-slate-800 text-white'
                      }`}
                    >
                      {isThisClaiming ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>{isTelugu ? 'కోడ్ రూపొందిస్తున్నాము...' : 'Generating Code...'}</span>
                        </>
                      ) : (
                        <>
                          <Gift className="w-4 h-4 fill-current" />
                          <span>{isTelugu ? 'క్లెయిమ్ రివార్డ్' : 'CLAIM REWARD'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  ) : isClaimed ? (
                    <div className={`py-2.5 px-3 rounded-2xl text-center text-xs font-bold flex items-center justify-center gap-1.5 ${
                      isThisClaimed
                        ? 'bg-emerald-100 text-emerald-900 border border-emerald-200'
                        : 'bg-slate-100 text-slate-400'
                    }`}>
                      {isThisClaimed ? (
                        <>
                          <PackageCheck className="w-4 h-4 text-emerald-600" />
                          <span>{isTelugu ? 'క్లెయిమ్ చేయబడింది' : 'Claimed for this cycle'}</span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{isTelugu ? 'ఈ సైకిల్‌కు అందుబాటులో లేదు' : 'Locked (1 per cycle)'}</span>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedRewardId(reward.id);
                        }}
                        className={`btn-cta-glow w-full py-2.5 rounded-2xl text-xs font-bold border flex items-center justify-center gap-1.5 ${
                          isSelected
                            ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                            : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {isSelected ? <Check className="w-3.5 h-3.5 text-amber-400" /> : null}
                        <span>{isSelected ? (isTelugu ? 'ఎంచుకోబడింది' : 'Selected Preference') : (isTelugu ? 'దీనిని ఎంచుకోండి' : 'Select This Reward')}</span>
                      </button>
                      <div className="flex items-center justify-center gap-1 text-[11px] font-semibold text-slate-400">
                        <Lock className="w-3 h-3 text-slate-400" />
                        <span>Complete {realProgress.remainingCount} more jobs to unlock</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Reassurance Banner */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              {isTelugu
                ? '100% స్వచ్ఛమైన లాయల్టీ రివార్డులు • దళారులు లేరు • అధికారిక భాగస్వాముల వద్ద చెల్లుబాటు అవుతుంది'
                : '100% Free Loyalty Benefit • Verified by Local Admin • Redeemable at all partner centers'}
            </span>
          </div>

          <Link
            href="/rewards"
            className="text-primary font-bold hover:underline flex items-center gap-1 ml-auto text-xs"
          >
            <span>{isTelugu ? 'పూర్తి నిబంధనలు & రికార్డులు చూడండి' : 'View Full Rewards & History'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

      </div>

      {/* CELEBRATORY REWARD COUPON VOUCHER MODAL WITH CONFETTI */}
      {activeClaimModal && (() => {
        const displayCode =
          activeClaimModal.couponCode ||
          activeClaimModal.voucherCode ||
          activeClaimModal.redemptionCode ||
          '';
        const effectiveStatus = resolveClientCouponStatus(
          activeClaimModal.couponStatus,
          activeClaimModal.status,
          activeClaimModal.expiresAt || activeClaimModal.validUntil
        );
        const generatedDate = activeClaimModal.generatedAt || activeClaimModal.requestedAt;
        const expiryDate = activeClaimModal.expiresAt || activeClaimModal.validUntil;
        const countdownLabel = formatRemainingCountdown(expiryDate, nowMs);

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="animate-pop-celebrate relative overflow-hidden bg-white rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-emerald-200 max-h-[92vh] overflow-y-auto">
              {/* Close button */}
              <button
                type="button"
                onClick={() => setActiveClaimModal(null)}
                aria-label="Close reward modal"
                className="absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Celebratory Falling Confetti Ribbon Pieces */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-36 overflow-hidden">
                {CONFETTI_PIECES.map((piece, idx) => (
                  <span
                    key={idx}
                    className={`absolute top-0 w-2.5 h-4 rounded-sm ${piece.color}`}
                    style={{
                      left: piece.left,
                      animation: `confettiFall 2.2s ease-out ${piece.delay} infinite`,
                    }}
                  />
                ))}
              </div>

              {/* Golden Trophy Burst Emblem */}
              <div className="relative z-10 w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 text-white flex items-center justify-center mx-auto mb-3 shadow-xl shadow-amber-500/30">
                <Trophy className="w-8 h-8 stroke-[2.2px]" />
                <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center ring-4 ring-white shadow-sm">
                  <Check className="w-3.5 h-3.5 stroke-[3px]" />
                </span>
              </div>

              <div className="relative z-10 text-center">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase tracking-wider mb-1.5">
                  <PartyPopper className="w-3.5 h-3.5" />
                  <span>{effectiveStatus}</span>
                </div>

                <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                  {isTelugu
                    ? 'అభినందనలు! మీరు ఉచిత రివార్డ్ పొందారు!'
                    : "Congratulations! You've unlocked a reward!"}
                </h3>

                <p className="text-xs sm:text-sm font-bold text-primary mt-1">
                  {activeClaimModal.rewardName}
                </p>
                {activeClaimModal.rewardDescription && (
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                    {activeClaimModal.rewardDescription}
                  </p>
                )}
              </div>

              {/* Unique LOYAL-XXXXXX Coupon Box */}
              <div className="relative z-10 my-4 p-4 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50/70 border-2 border-dashed border-amber-300 text-center space-y-1.5 shadow-inner">
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 block">
                  Your Unique Reward Code
                </span>

                <div className="flex items-center justify-center gap-2">
                  <span className="font-mono text-2xl font-black text-amber-950 tracking-widest">
                    {displayCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyVoucherToClipboard(displayCode)}
                    className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-amber-200 hover:bg-amber-300 text-amber-950 text-[11px] font-black transition-colors active:scale-95"
                    title="Copy Reward Code"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/80 border border-amber-200 text-[10px] font-extrabold text-amber-900">
                  <Clock className="w-3 h-3 text-amber-600" />
                  <span>{countdownLabel}</span>
                </div>
              </div>

              {/* Redemption Store, Location, Dates & Instructions */}
              <div className="relative z-10 rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-2.5 text-left text-xs">
                <div className="flex items-start gap-2">
                  <Store className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Claim your reward at
                    </span>
                    <span className="font-black text-slate-900">
                      {activeClaimModal.storeName || 'A to Z Services Partner Hub'}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Exact Redemption Location
                    </span>
                    <span className="font-semibold text-slate-700">
                      {activeClaimModal.redemptionLocation || 'Main Road Center, Kaza Hub'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/80 text-[11px]">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 block">Generated</span>
                    <span className="font-bold text-slate-800">{formatCouponDate(generatedDate)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 block">Expires (7 Days)</span>
                    <span className="font-bold text-rose-700">{formatCouponDate(expiryDate)}</span>
                  </div>
                </div>

                <p className="text-[11px] text-slate-600 pt-2 border-t border-slate-200/80 leading-relaxed">
                  {activeClaimModal.redemptionInstructions ||
                    'Please present this unique code at the specified location within 7 days to redeem your reward.'}
                </p>
              </div>

              <div className="relative z-10 mt-4">
                <button
                  type="button"
                  onClick={() => setActiveClaimModal(null)}
                  className="btn-shimmer btn-cta-glow w-full py-3 bg-gradient-to-r from-slate-900 to-indigo-950 text-white font-black text-xs sm:text-sm rounded-2xl shadow-lg"
                >
                  {isTelugu ? 'పూర్తి చేయండి' : 'Done'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
};
