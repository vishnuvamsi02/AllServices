'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

const PUBLIC_PATHS = new Set(['/auth/login', '/auth/register', '/admin/login', '/terms', '/privacy']);

function isPublicPath(pathname: string | null): boolean {
  if (!pathname) return false;
  if (PUBLIC_PATHS.has(pathname)) return true;
  return pathname.startsWith('/auth/');
}

/**
 * Client-side route guard & bfcache (browser back-button) protector.
 * Works alongside Next.js Edge middleware to ensure unauthenticated users
 * cannot access protected screens directly or via browser back navigation after logout.
 */
export const RouteAuthGuard: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { isLoggedIn, isAuthLoading } = useAuth();

  useEffect(() => {
    if (isAuthLoading) return;
    if (!isLoggedIn && !isPublicPath(pathname)) {
      const search = typeof window !== 'undefined' ? window.location.search : '';
      const target = `${pathname || '/'}${search}`;
      const loginUrl =
        target && target !== '/'
          ? `/auth/login?redirect=${encodeURIComponent(target)}`
          : '/auth/login';
      router.replace(loginUrl);
    }
  }, [isAuthLoading, isLoggedIn, pathname, router]);

  useEffect(() => {
    if (typeof window === 'undefined' || isPublicPath(pathname)) return;

    const verifyOnResume = async () => {
      try {
        const res = await fetch('/api/auth/session', { cache: 'no-store' });
        const data = res.ok ? await res.json() : null;
        if (!data?.authenticated) {
          window.location.replace('/auth/login');
        }
      } catch {
        // Ignore transient network failure
      }
    };

    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        void verifyOnResume();
      }
    };

    window.addEventListener('pageshow', handlePageShow);
    return () => {
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, [pathname]);

  return null;
};
