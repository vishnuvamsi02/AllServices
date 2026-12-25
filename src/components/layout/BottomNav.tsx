'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import {
  Home,
  FileText,
  Settings,
  Wrench,
  Store,
  Landmark,
  Crown,
  LogIn,
  Package,
  Layers,
  Search,
  Gift,
  BarChart3,
  HelpCircle,
  Briefcase,
  Building2,
} from 'lucide-react';

interface NavItem {
  id: string;
  href: string;
  labelEn: string;
  labelTe: string;
  icon: React.ElementType;
  isActive: boolean;
  activeGradient: string;
  badgeCount?: number;
}

const BottomNavInner: React.FC = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentTab = searchParams?.get('tab') || '';
  const { isTelugu } = useLanguage();
  const { currentUser, role, isLoggedIn } = useAuth();
  const { enquiries } = useMarketplace();

  if (pathname?.startsWith('/auth') || pathname?.startsWith('/admin/login')) {
    return null;
  }

  const pendingProviderCount = enquiries.filter(
    (e) => e.targetId === (currentUser?.id || 'p_1') && e.status === 'new'
  ).length;

  let navItems: NavItem[] = [];

  if (role === 'provider') {
    navItems = [
      {
        id: 'pro_hub',
        href: '/dashboard/provider?tab=overview',
        labelEn: 'Pro Hub',
        labelTe: 'ప్రో హబ్',
        icon: Wrench,
        isActive: pathname === '/dashboard/provider' && currentTab !== 'requests',
        activeGradient: 'from-emerald-500 to-teal-600',
      },
      {
        id: 'pro_jobs',
        href: '/dashboard/provider?tab=requests',
        labelEn: 'Requests',
        labelTe: 'కోరికలు',
        icon: FileText,
        isActive: (pathname === '/dashboard/provider' && currentTab === 'requests') || pathname === '/orders',
        activeGradient: 'from-amber-500 to-orange-600',
        badgeCount: pendingProviderCount,
      },
      {
        id: 'services',
        href: '/services',
        labelEn: 'Explore',
        labelTe: 'అన్వేషించండి',
        icon: Search,
        isActive: pathname.startsWith('/services'),
        activeGradient: 'from-blue-500 to-indigo-600',
      },
      {
        id: 'settings',
        href: '/settings',
        labelEn: 'Settings',
        labelTe: 'సెట్టింగ్స్',
        icon: Settings,
        isActive: pathname.startsWith('/settings'),
        activeGradient: 'from-purple-500 to-indigo-600',
      },
    ];
  } else if (role === 'business') {
    navItems = [
      {
        id: 'biz_hub',
        href: '/dashboard/business',
        labelEn: 'Store Hub',
        labelTe: 'స్టోర్ హబ్',
        icon: Store,
        isActive: pathname === '/dashboard/business' && currentTab !== 'orders',
        activeGradient: 'from-violet-500 to-purple-600',
      },
      {
        id: 'biz_orders',
        href: '/dashboard/business?tab=orders',
        labelEn: 'Orders',
        labelTe: 'ఆర్డర్లు',
        icon: Package,
        isActive: (pathname === '/dashboard/business' && currentTab === 'orders') || pathname === '/orders',
        activeGradient: 'from-amber-500 to-rose-600',
      },
      {
        id: 'businesses',
        href: '/businesses',
        labelEn: 'Shops',
        labelTe: 'దుకాణాలు',
        icon: Search,
        isActive: pathname.startsWith('/businesses'),
        activeGradient: 'from-blue-500 to-indigo-600',
      },
      {
        id: 'settings',
        href: '/settings',
        labelEn: 'Settings',
        labelTe: 'సెట్టింగ్స్',
        icon: Settings,
        isActive: pathname.startsWith('/settings'),
        activeGradient: 'from-emerald-500 to-teal-600',
      },
    ];
  } else if (role === 'property_owner') {
    navItems = [
      {
        id: 'prop_hub',
        href: '/dashboard/property-owner',
        labelEn: 'Owner Hub',
        labelTe: 'ఓనర్ హబ్',
        icon: Building2,
        isActive: pathname === '/dashboard/property-owner',
        activeGradient: 'from-cyan-500 to-sky-600',
      },
      {
        id: 'properties',
        href: '/properties',
        labelEn: 'Properties',
        labelTe: 'ఆస్తులు',
        icon: Search,
        isActive: pathname.startsWith('/properties'),
        activeGradient: 'from-blue-500 to-indigo-600',
      },
      {
        id: 'membership',
        href: '/settings/subscription-model',
        labelEn: 'Leads Pack',
        labelTe: 'లీడ్స్ ప్యాక్',
        icon: Crown,
        isActive: pathname.startsWith('/settings/subscription-model'),
        activeGradient: 'from-amber-500 to-orange-500',
      },
      {
        id: 'settings',
        href: '/settings',
        labelEn: 'Settings',
        labelTe: 'సెట్టింగ్స్',
        icon: Settings,
        isActive: pathname.startsWith('/settings') && !pathname.startsWith('/settings/subscription-model'),
        activeGradient: 'from-emerald-500 to-teal-600',
      },
    ];
  } else if (role === 'village_admin') {
    navItems = [
      {
        id: 'home',
        href: '/',
        labelEn: 'Home',
        labelTe: 'హోమ్',
        icon: Home,
        isActive: pathname === '/',
        activeGradient: 'from-blue-600 to-indigo-700',
      },
      {
        id: 'admin_hub',
        href: '/dashboard/village-admin',
        labelEn: 'Admin Hub',
        labelTe: 'లోకల్ హబ్',
        icon: Landmark,
        isActive: pathname === '/dashboard/village-admin' && currentTab !== 'analytics' && currentTab !== 'support',
        activeGradient: 'from-indigo-600 to-blue-700',
      },
      {
        id: 'admin_analytics',
        href: '/dashboard/village-admin?tab=analytics',
        labelEn: 'Analytics',
        labelTe: 'విశ్లేషణలు',
        icon: BarChart3,
        isActive: pathname === '/dashboard/village-admin' && currentTab === 'analytics',
        activeGradient: 'from-emerald-500 to-teal-600',
      },
      {
        id: 'admin_support',
        href: '/dashboard/village-admin?tab=support',
        labelEn: 'Support',
        labelTe: 'ఫిర్యాదులు',
        icon: HelpCircle,
        isActive: pathname === '/dashboard/village-admin' && currentTab === 'support',
        activeGradient: 'from-rose-500 to-pink-600',
      },
      {
        id: 'settings',
        href: '/settings',
        labelEn: 'Settings',
        labelTe: 'సెట్టింగ్స్',
        icon: Settings,
        isActive: pathname.startsWith('/settings'),
        activeGradient: 'from-purple-500 to-indigo-600',
      },
    ];
  } else if (role === 'super_admin') {
    navItems = [
      {
        id: 'home',
        href: '/',
        labelEn: 'Home',
        labelTe: 'హోమ్',
        icon: Home,
        isActive: pathname === '/',
        activeGradient: 'from-blue-600 to-indigo-700',
      },
      {
        id: 'super_hub',
        href: '/dashboard/super-admin?tab=state_hub',
        labelEn: 'State Hub',
        labelTe: 'రాష్ట్ర హబ్',
        icon: Crown,
        isActive: pathname === '/dashboard/super-admin' && currentTab !== 'analytics' && currentTab !== 'rewards_config',
        activeGradient: 'from-purple-600 to-pink-600',
      },
      {
        id: 'super_analytics',
        href: '/dashboard/super-admin?tab=analytics',
        labelEn: 'Analytics',
        labelTe: 'విశ్లేషణలు',
        icon: BarChart3,
        isActive: pathname === '/dashboard/super-admin' && currentTab === 'analytics',
        activeGradient: 'from-emerald-500 to-teal-600',
      },
      {
        id: 'rewards_config',
        href: '/dashboard/super-admin?tab=rewards_config',
        labelEn: 'Rewards',
        labelTe: 'రివార్డులు',
        icon: Gift,
        isActive: pathname === '/dashboard/super-admin' && currentTab === 'rewards_config',
        activeGradient: 'from-amber-500 to-orange-600',
      },
      {
        id: 'settings',
        href: '/settings',
        labelEn: 'Settings',
        labelTe: 'సెట్టింగ్స్',
        icon: Settings,
        isActive: pathname.startsWith('/settings'),
        activeGradient: 'from-slate-600 to-slate-800',
      },
    ];
  } else if (isLoggedIn && role === 'customer') {
    navItems = [
      {
        id: 'home',
        href: '/',
        labelEn: 'Home',
        labelTe: 'హోమ్',
        icon: Home,
        isActive: pathname === '/',
        activeGradient: 'from-blue-600 to-indigo-700',
      },
      {
        id: 'services',
        href: '/services',
        labelEn: 'Services',
        labelTe: 'సేవలు',
        icon: Briefcase,
        isActive: pathname.startsWith('/services'),
        activeGradient: 'from-blue-500 to-teal-600',
      },
      {
        id: 'rewards',
        href: '/rewards',
        labelEn: 'Rewards',
        labelTe: 'రివార్డులు',
        icon: Gift,
        isActive: pathname.startsWith('/rewards'),
        activeGradient: 'from-amber-400 to-amber-600',
      },
      {
        id: 'bookings',
        href: '/dashboard/customer',
        labelEn: 'Bookings',
        labelTe: 'బుకింగ్స్',
        icon: FileText,
        isActive: pathname === '/dashboard/customer' || pathname === '/orders',
        activeGradient: 'from-emerald-500 to-teal-600',
      },
      {
        id: 'settings',
        href: '/settings',
        labelEn: 'Settings',
        labelTe: 'సెట్టింగ్స్',
        icon: Settings,
        isActive: pathname.startsWith('/settings'),
        activeGradient: 'from-purple-500 to-indigo-600',
      },
    ];
  } else {
    navItems = [
      {
        id: 'home',
        href: '/',
        labelEn: 'Home',
        labelTe: 'హోమ్',
        icon: Home,
        isActive: pathname === '/',
        activeGradient: 'from-blue-600 to-indigo-700',
      },
      {
        id: 'services',
        href: '/services',
        labelEn: 'Services',
        labelTe: 'సేవలు',
        icon: Briefcase,
        isActive: pathname.startsWith('/services'),
        activeGradient: 'from-emerald-500 to-teal-600',
      },
      {
        id: 'categories',
        href: '/categories',
        labelEn: 'Categories',
        labelTe: 'విభాగాలు',
        icon: Layers,
        isActive: pathname.startsWith('/categories'),
        activeGradient: 'from-indigo-500 to-blue-600',
      },
      {
        id: 'login',
        href: '/auth/login',
        labelEn: 'Login',
        labelTe: 'లాగిన్',
        icon: LogIn,
        isActive: pathname.startsWith('/auth/login'),
        activeGradient: 'from-amber-500 to-orange-600',
      },
      {
        id: 'settings',
        href: '/settings',
        labelEn: 'Settings',
        labelTe: 'సెట్టింగ్స్',
        icon: Settings,
        isActive: pathname.startsWith('/settings'),
        activeGradient: 'from-purple-500 to-indigo-600',
      },
    ];
  }

  return (
    <div
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-slate-900/95 text-white border-t border-white/15 backdrop-blur-xl shadow-[0_-10px_30px_rgba(15,23,42,0.35)]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <nav className="w-full px-1.5 sm:px-3 py-1.5 flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;

          if (item.isActive) {
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`relative flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-gradient-to-r ${item.activeGradient} text-white font-black text-[11px] sm:text-xs shadow-md transition-all duration-200 scale-[1.03] active:scale-95`}
              >
                <Icon className="w-4 h-4 text-white stroke-[2.5px] shrink-0" />
                <span className="truncate">{isTelugu ? item.labelTe : item.labelEn}</span>
                {item.badgeCount && item.badgeCount > 0 ? (
                  <span className="px-1.5 py-0.2 rounded-full bg-white text-slate-900 text-[9px] font-black">
                    {item.badgeCount}
                  </span>
                ) : null}
              </Link>
            );
          }

          return (
            <Link
              key={item.id}
              href={item.href}
              className="relative flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-xl text-slate-400 hover:text-white transition-all duration-200 gap-0.5 group active:scale-95"
              title={isTelugu ? item.labelTe : item.labelEn}
            >
              <div className="relative">
                <Icon className="w-5 h-5 stroke-[2px] group-hover:scale-110 transition-transform" />
                {item.badgeCount && item.badgeCount > 0 ? (
                  <span className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center ring-2 ring-slate-900">
                    {item.badgeCount}
                  </span>
                ) : null}
              </div>
              <span className="text-[10px] font-semibold leading-tight truncate max-w-full">
                {isTelugu ? item.labelTe : item.labelEn}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export const BottomNav: React.FC = () => {
  return (
    <Suspense fallback={null}>
      <BottomNavInner />
    </Suspense>
  );
};
