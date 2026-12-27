'use client';

import React, { useState } from 'react';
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
  ChevronRight,
  BellOff,
  Check,
  X,
} from 'lucide-react';

interface NotificationBellProps {
  compact?: boolean;
}

export const NotificationBell: React.FC<NotificationBellProps> = ({ compact = false }) => {
  const { isTelugu } = useLanguage();
  const { currentUser, role, isLoggedIn } = useAuth();
  const {
    getNotificationsForRole,
    getUnreadCountForRole,
    markNotificationRead,
    markAllNotificationsReadForRole,
    clearNotification,
    clearAllNotificationsForRole,
  } = useMarketplace();

  const [isOpen, setIsOpen] = useState(false);

  const effectiveRole = isLoggedIn ? role : 'guest';
  const roleNotifications = getNotificationsForRole(effectiveRole, currentUser?.id);
  const unreadCount = getUnreadCountForRole(effectiveRole, currentUser?.id);

  const getTypeBadge = (type: 'booking' | 'reward' | 'system') => {
    if (type === 'reward') {
      return {
        icon: Gift,
        classes: 'bg-amber-100 text-amber-700 border-amber-200',
      };
    }
    if (type === 'booking') {
      return {
        icon: Calendar,
        classes: 'bg-blue-100 text-blue-700 border-blue-200',
      };
    }
    return {
      icon: AlertCircle,
      classes: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    };
  };

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Notifications"
        data-tooltip={isTelugu ? 'నోటిఫికేషన్లు' : 'View Notifications'}
        className={`relative flex items-center justify-center border transition-all active:scale-95 ${
          compact
            ? 'w-9 h-9 rounded-full bg-white hover:bg-slate-50 border-slate-200/80 text-slate-700 shadow-xs'
            : 'p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700 hover:text-primary'
        }`}
      >
        <Bell className={`w-4 h-4 ${unreadCount > 0 ? 'text-primary' : 'text-slate-600'}`} />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center shadow-sm ring-2 ring-white tabular-nums">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-[80] bg-slate-950/30 backdrop-blur-[1px]"
            onClick={() => setIsOpen(false)}
          />
          <div className="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-14 sm:top-full sm:mt-2.5 sm:w-96 bg-white rounded-3xl shadow-2xl border border-slate-200/90 p-3.5 z-[90] animate-in fade-in zoom-in-95 slide-in-from-top-2 duration-150">
            {/* Header */}
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100 mb-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <Bell className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="text-xs font-black text-slate-900 uppercase tracking-wider block">
                    {isTelugu ? 'నోటిఫికేషన్లు' : 'Notifications'}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400 block">
                    {unreadCount > 0
                      ? `${unreadCount} ${isTelugu ? 'చదవనివి' : 'unread'}`
                      : isTelugu
                      ? 'అన్నీ చదివారు'
                      : 'All caught up'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => markAllNotificationsReadForRole(effectiveRole, currentUser?.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 hover:bg-primary text-primary hover:text-white text-[10px] font-black transition-colors"
                  >
                    <CheckCheck className="w-3 h-3" />
                    <span>{isTelugu ? 'అన్నీ చదివినట్లు' : 'Mark all read'}</span>
                  </button>
                )}
                {roleNotifications.length > 0 && (
                  <button
                    type="button"
                    onClick={() => clearAllNotificationsForRole(effectiveRole, currentUser?.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white text-[10px] font-black transition-colors"
                  >
                    <span>{isTelugu ? 'క్లియర్' : 'Clear all'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Close notifications"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Body List */}
            {effectiveRole === 'guest' ? (
              <div className="py-6 px-3 text-center space-y-2.5">
                <div className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                  <BellOff className="w-5 h-5" />
                </div>
                <p className="text-xs font-bold text-slate-700">
                  {isTelugu ? 'నోటిఫికేషన్లు చూడటానికి లాగిన్ అవ్వండి' : 'Log in to view your live booking & reward alerts'}
                </p>
                <Link
                  href="/auth/login"
                  onClick={() => setIsOpen(false)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-xs font-black shadow-xs"
                >
                  <span>{isTelugu ? 'లాగిన్' : 'Login / Sign Up'}</span>
                </Link>
              </div>
            ) : roleNotifications.length === 0 ? (
              <div className="py-7 px-3 text-center space-y-1.5">
                <BellOff className="w-7 h-7 text-slate-300 mx-auto" />
                <p className="text-xs font-bold text-slate-500">
                  {isTelugu ? 'ప్రస్తుతం నోటిఫికేషన్లు లేవు.' : 'No notifications yet for this account.'}
                </p>
              </div>
            ) : (
              <div className="max-h-72 overflow-y-auto space-y-2 pr-0.5">
                {roleNotifications.slice(0, 6).map((n) => {
                  const badge = getTypeBadge(n.type);
                  const Icon = badge.icon;
                  const targetHref = n.actionUrl || n.link;

                  return (
                    <div
                      key={n.id}
                      onClick={() => markNotificationRead(n.id)}
                      className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                        !n.read
                          ? 'bg-gradient-to-r from-blue-50/80 via-white to-amber-50/40 border-primary/25 shadow-2xs'
                          : 'bg-slate-50/70 border-slate-100 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <div className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${badge.classes}`}>
                          <Icon className="w-4 h-4" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-xs font-black text-slate-900 truncate">
                              {n.title}
                            </h4>
                            <div className="flex items-center gap-1 shrink-0">
                              {!n.read && (
                                <span className="w-2 h-2 rounded-full bg-rose-500" title="Unread" />
                              )}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  clearNotification(n.id);
                                }}
                                aria-label="Clear notification"
                                className="p-0.5 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                          <p className="text-[11px] text-slate-600 leading-snug mt-0.5 line-clamp-2">
                            {n.message}
                          </p>
                          <div className="flex items-center justify-between gap-2 mt-1.5">
                            <span className="text-[10px] font-semibold text-slate-400">
                              {n.timestamp}
                            </span>
                            <div className="flex items-center gap-2">
                              {!n.read && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    markNotificationRead(n.id);
                                  }}
                                  className="text-[10px] font-bold text-slate-500 hover:text-primary inline-flex items-center gap-0.5"
                                >
                                  <Check className="w-3 h-3" />
                                  <span>{isTelugu ? 'చదివాను' : 'Read'}</span>
                                </button>
                              )}
                              {targetHref && (
                                <Link
                                  href={targetHref}
                                  onClick={() => {
                                    markNotificationRead(n.id);
                                    setIsOpen(false);
                                  }}
                                  className="text-[10px] font-black text-primary hover:underline inline-flex items-center gap-0.5"
                                >
                                  <span>{isTelugu ? 'చూడండి' : 'Open'}</span>
                                  <ChevronRight className="w-3 h-3" />
                                </Link>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Footer */}
            <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex items-center justify-between">
              <Link
                href="/notifications"
                onClick={() => setIsOpen(false)}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black text-center flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>{isTelugu ? 'అన్ని నోటిఫికేషన్లు చూడండి' : 'Open All Notifications'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
