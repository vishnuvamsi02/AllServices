'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { useLanguage } from '@/context/LanguageContext';
import {
  Bell,
  CheckCheck,
  Gift,
  Calendar,
  AlertCircle,
  Check,
  ArrowRight,
  LogIn,
  BellOff,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';

export default function NotificationsPage() {
  const { isTelugu } = useLanguage();
  const { currentUser, role, isLoggedIn, isAuthLoading } = useAuth();
  const {
    getNotificationsForRole,
    getUnreadCountForRole,
    markNotificationRead,
    markAllNotificationsReadForRole,
    clearNotification,
    clearAllNotificationsForRole,
  } = useMarketplace();

  const [activeFilter, setActiveFilter] = useState<'all' | 'unread' | 'booking' | 'reward' | 'system'>('all');

  const effectiveRole = isLoggedIn ? role : 'guest';
  const allRoleNotifications = getNotificationsForRole(effectiveRole, currentUser?.id);
  const unreadCount = getUnreadCountForRole(effectiveRole, currentUser?.id);

  const filtered = useMemo(() => {
    return allRoleNotifications.filter((n) => {
      if (activeFilter === 'unread') return !n.read;
      if (activeFilter === 'booking') return n.type === 'booking';
      if (activeFilter === 'reward') return n.type === 'reward';
      if (activeFilter === 'system') return n.type === 'system';
      return true;
    });
  }, [allRoleNotifications, activeFilter]);

  const filterTabs = [
    { id: 'all', labelEn: 'All', labelTe: 'అన్నీ', count: allRoleNotifications.length },
    { id: 'unread', labelEn: 'Unread', labelTe: 'చదవనివి', count: unreadCount },
    { id: 'booking', labelEn: 'Enquiries & Jobs', labelTe: 'బుకింగ్స్', count: allRoleNotifications.filter((n) => n.type === 'booking').length },
    ...(role === 'customer'
      ? [{ id: 'reward', labelEn: 'Rewards', labelTe: 'రివార్డులు', count: allRoleNotifications.filter((n) => n.type === 'reward').length }]
      : []),
    { id: 'system', labelEn: 'Reviews & Updates', labelTe: 'అప్‌డేట్స్', count: allRoleNotifications.filter((n) => n.type === 'system').length },
  ] as const;

  const getIconMeta = (type: 'booking' | 'reward' | 'system') => {
    if (type === 'reward') {
      return {
        icon: Gift,
        gradient: 'from-amber-400 to-orange-500',
        badge: 'bg-amber-50 text-amber-800 border-amber-200',
        label: 'Reward',
      };
    }
    if (type === 'booking') {
      return {
        icon: Calendar,
        gradient: 'from-blue-600 to-indigo-600',
        badge: 'bg-blue-50 text-blue-700 border-blue-200',
        label: 'Booking',
      };
    }
    return {
      icon: Sparkles,
      gradient: 'from-emerald-500 to-teal-600',
      badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      label: 'Update',
    };
  };

  if (isAuthLoading) {
    return (
      <div className="bg-surface-bg min-h-screen py-8 px-4">
        <div className="max-w-4xl mx-auto space-y-4 animate-pulse">
          <div className="h-28 rounded-3xl bg-slate-200/80" />
          <div className="h-20 rounded-2xl bg-white border border-slate-200" />
          <div className="h-20 rounded-2xl bg-white border border-slate-200" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface-bg min-h-screen py-6 sm:py-8 pb-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Top Hero Card */}
        <div className="bg-gradient-to-br from-slate-900 via-primary to-indigo-900 text-white rounded-3xl p-5 sm:p-7 shadow-xl border border-white/10 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="icon-3d-pedestal w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center shrink-0">
                <Bell className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-black tracking-tight">
                    {isTelugu ? 'నోటిఫికేషన్ కేంద్రం' : 'Notifications Center'}
                  </h1>
                  {unreadCount > 0 && (
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-500 text-white text-xs font-black tabular-nums">
                      {unreadCount} {isTelugu ? 'కొత్తవి' : 'Unread'}
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-white/80 mt-0.5">
                  {role === 'provider'
                    ? isTelugu
                      ? 'కొత్త కస్టమర్ అభ్యర్థనలు, సమీక్షలు & పని అప్‌డేట్‌లు.'
                      : 'Live alerts for customer enquiries, job status updates, and verified reviews.'
                    : isTelugu
                    ? 'మీ బుకింగ్ స్థితి మార్పులు, ఆమోదాలు & రివార్డ్ అప్‌డేట్‌లు.'
                    : 'Live tracking for enquiry acceptances, work progress, completions & rewards.'}
                </p>
              </div>
            </div>

            {effectiveRole !== 'guest' && (unreadCount > 0 || allRoleNotifications.length > 0) && (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => markAllNotificationsReadForRole(effectiveRole, currentUser?.id)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-black transition-all"
                  >
                    <CheckCheck className="w-4 h-4 text-emerald-300" />
                    <span>{isTelugu ? 'అన్నీ చదివినట్లు గుర్తించు' : 'Mark All Read'}</span>
                  </button>
                )}
                {allRoleNotifications.length > 0 && (
                  <button
                    type="button"
                    onClick={() => clearAllNotificationsForRole(effectiveRole, currentUser?.id)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-300/30 text-rose-100 text-xs font-black transition-all"
                  >
                    <Trash2 className="w-4 h-4 text-rose-300" />
                    <span>{isTelugu ? 'అన్నీ క్లియర్ చేయండి' : 'Clear All'}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Guest Gate */}
        {effectiveRole === 'guest' ? (
          <div className="bg-white rounded-3xl p-8 text-center border border-slate-200 shadow-card space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <BellOff className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900">
                {isTelugu ? 'నోటిఫికేషన్లు చూడటానికి లాగిన్ అవ్వండి' : 'Sign In for Live Notifications'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
                {isTelugu
                  ? 'మీ బుకింగ్‌లు మరియు ప్రొవైడర్ స్పందనల నోటిఫికేషన్లను పొందడానికి మీ ఖాతాలో లాగిన్ అవ్వండి.'
                  : 'Log in as a Customer or Service Provider to receive instant enquiry updates, acceptance alerts, and completion notifications.'}
              </p>
            </div>
            <Link
              href="/auth/login"
              className="btn-shimmer inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-primary text-white text-sm font-black shadow-md"
            >
              <LogIn className="w-4 h-4" />
              <span>{isTelugu ? 'లాగిన్ చేయండి' : 'Login / Sign Up'}</span>
            </Link>
          </div>
        ) : (
          <>
            {/* Filter Bar */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-5">
              {filterTabs.map((tab) => {
                const active = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveFilter(tab.id as typeof activeFilter)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-extrabold whitespace-nowrap border transition-all shrink-0 ${
                      active
                        ? 'bg-primary text-white border-primary shadow-sm'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span>{isTelugu ? tab.labelTe : tab.labelEn}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-black tabular-nums ${
                        active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Notification Cards List */}
            {filtered.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 text-center border border-slate-200/90 shadow-card space-y-3">
                <BellOff className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-sm font-bold text-slate-600">
                  {isTelugu ? 'ఈ విభాగంలో నోటిఫికేషన్లు లేవు' : 'No notifications found in this filter'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map((n, idx) => {
                  const meta = getIconMeta(n.type);
                  const Icon = meta.icon;
                  const targetUrl = n.actionUrl || n.link;

                  return (
                    <div
                      key={n.id}
                      style={{ animationDelay: `${Math.min(idx * 40, 200)}ms` }}
                      onClick={() => markNotificationRead(n.id)}
                      className={`animate-fade-up card-interactive rounded-3xl p-4 sm:p-5 border cursor-pointer transition-all ${
                        !n.read
                          ? 'bg-gradient-to-r from-blue-50/75 via-white to-amber-50/30 border-primary/30 shadow-card'
                          : 'bg-white border-slate-200/80 shadow-xs hover:shadow-card'
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        <div className={`icon-3d-pedestal w-11 h-11 rounded-2xl bg-gradient-to-br ${meta.gradient} text-white flex items-center justify-center shrink-0`}>
                          <Icon className="w-5 h-5" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${meta.badge}`}>
                                {meta.label}
                              </span>
                              {!n.read && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-black">
                                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                                  <span>New</span>
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-semibold text-slate-400">
                                {n.timestamp}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  clearNotification(n.id);
                                }}
                                aria-label="Clear notification"
                                title={isTelugu ? 'నోటిఫికేషన్ తొలగించు' : 'Clear notification'}
                                className="p-1.5 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <h3 className="text-sm sm:text-base font-black text-slate-900 mt-1.5 leading-snug">
                            {n.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                            {n.message}
                          </p>

                          <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-slate-100">
                            {!n.read ? (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  markNotificationRead(n.id);
                                }}
                                className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-primary"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>{isTelugu ? 'చదివినట్లు గుర్తించు' : 'Mark as read'}</span>
                              </button>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                                <AlertCircle className="w-3 h-3" />
                                <span>{isTelugu ? 'చదవబడింది' : 'Read'}</span>
                              </span>
                            )}

                            {targetUrl && (
                              <Link
                                href={targetUrl}
                                onClick={() => markNotificationRead(n.id)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-primary/10 hover:bg-primary text-primary hover:text-white text-xs font-black transition-colors"
                              >
                                <span>{isTelugu ? 'వివరాలు చూడండి' : 'View Details'}</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
