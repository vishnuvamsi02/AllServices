'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { AppUser, UserRole } from '@/data/types';
import { useLanguage, getCachedUserLanguage, setCachedUserLanguage } from './LanguageContext';

interface RegisterPayload {
  fullName: string;
  phone: string;
  callingCountryCode?: string;
  whatsapp?: string;
  whatsappCountryCode?: string;
  whatsappSameAsCalling?: boolean;
  email?: string;
  password: string;
  confirmPassword?: string;
  role: 'customer' | 'provider' | 'business' | 'property_owner';
  villageId: string;
  businessName?: string;
  category?: string;
}

interface AuthContextType {
  currentUser: AppUser | null;
  role: UserRole;
  isLoggedIn: boolean;
  isAuthLoading: boolean;
  isAdmin: boolean;
  isVillageAdmin: boolean;
  isSuperAdmin: boolean;
  login: (phone: string, role?: UserRole, villageId?: string, password?: string) => void;
  loginWithServer: (params: {
    phoneOrEmail: string;
    passwordOrPin?: string;
    role?: UserRole;
    villageId?: string;
    mode?: 'otp' | 'password';
  }) => Promise<{ success: boolean; user?: AppUser; error?: string }>;
  registerAccount: (payload: RegisterPayload) => Promise<{ success: boolean; user?: AppUser; error?: string }>;
  adminLogin: (
    role: 'village_admin' | 'super_admin',
    credentials: {
      villageId?: string;
      phoneOrEmail?: string;
      passkeyOrPin?: string;
      totpToken?: string;
    }
  ) => { success: boolean; error?: string };
  adminLoginWithServer: (
    role: 'village_admin' | 'super_admin',
    credentials: {
      villageId?: string;
      phoneOrEmail: string;
      passkeyOrPin: string;
      totpToken?: string;
      mode?: 'demo_switch';
    }
  ) => Promise<{ success: boolean; user?: AppUser; error?: string }>;
  requestPasswordRecovery: (emailOrPhone: string) => Promise<{ success: boolean; message?: string; error?: string }>;
  logout: () => Promise<void>;
  switchRole: (role: UserRole) => Promise<void>;
  updateSessionUser: (user: AppUser) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const PRESET_USERS: Record<UserRole, AppUser> = {
  guest: {
    id: 'guest_user',
    name: 'Guest Visitor',
    phone: '',
    role: 'guest',
    languagePreference: 'en',
  },
  customer: {
    id: 'cust_101',
    name: 'K. Srinivasa Rao',
    phone: '9848111222',
    role: 'customer',
    villageId: 'v_kaza',
    villageName: 'Kaza',
    languagePreference: 'en',
  },
  provider: {
    id: 'p_1',
    name: 'Babu Rao Multi-Service Hub',
    phone: '9849123456',
    role: 'provider',
    villageId: 'v_kaza',
    villageName: 'Kaza',
    languagePreference: 'en',
  },
  business: {
    id: 'b_1',
    name: 'Venkateswarlu (Sri Lakshmi Agro Seeds)',
    phone: '9849567890',
    role: 'business',
    villageId: 'v_kaza',
    villageName: 'Kaza',
    languagePreference: 'en',
  },
  property_owner: {
    id: 'prop_owner_1',
    name: 'M. Sambasiva Rao',
    phone: '9849890123',
    role: 'property_owner',
    villageId: 'v_kaza',
    villageName: 'Kaza',
    languagePreference: 'en',
  },
  village_admin: {
    id: 'v_admin_kaza',
    name: 'Chalasani Venkateswara Rao (Kaza Admin)',
    phone: '9848022331',
    role: 'village_admin',
    villageId: 'v_kaza',
    villageName: 'Kaza',
    languagePreference: 'en',
  },
  super_admin: {
    id: 'super_admin_ap',
    name: 'Andhra Pradesh State Admin Director',
    phone: '9900112233',
    role: 'super_admin',
    languagePreference: 'en',
  },
};

const STORAGE_KEY = 'gramaseva_current_user';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
  const { setLanguage } = useLanguage();

  const persistUser = (user: AppUser | null) => {
    if (!user) {
      setCurrentUser(null);
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Storage blocked gracefully ignored
      }
      return;
    }

    const cachedLang = getCachedUserLanguage(user.id);
    const resolvedLang = cachedLang ?? (user.languagePreference === 'te' ? 'te' : 'en');
    const hydratedUser: AppUser = { ...user, languagePreference: resolvedLang };

    setCurrentUser(hydratedUser);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(hydratedUser));
      if (user.role !== 'guest') {
        setCachedUserLanguage(user.id, resolvedLang);
      }
    } catch {
      // Storage blocked gracefully ignored
    }
    setLanguage(resolvedLang);
  };

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as AppUser;
        setCurrentUser(parsed);
      }
    } catch {
      // Ignore storage error
    }

    // Reconcile with verified server HttpOnly session / Supabase Auth
    fetch('/api/auth/session', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.authenticated && data.user) {
          persistUser(data.user);
        } else {
          // Authoritative server says unauthenticated — clear any stale local user cache
          persistUser(null);
        }
      })
      .catch(() => {})
      .finally(() => setIsAuthLoading(false));
  }, []);

  const loginWithServer = async (params: {
    phoneOrEmail: string;
    passwordOrPin?: string;
    role?: UserRole;
    villageId?: string;
    mode?: 'otp' | 'password';
  }): Promise<{ success: boolean; user?: AppUser; error?: string }> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...params,
          ...(params.mode === 'otp' && params.passwordOrPin ? { otpCode: params.passwordOrPin } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Authentication failed' };
      }
      persistUser(data.user);
      return { success: true, user: data.user };
    } catch {
      return { success: false, error: 'Network error while signing in' };
    }
  };

  const registerAccount = async (
    payload: RegisterPayload
  ): Promise<{ success: boolean; user?: AppUser; error?: string }> => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Registration failed' };
      }
      persistUser(data.user);
      return { success: true, user: data.user };
    } catch {
      return { success: false, error: 'Network error during registration' };
    }
  };

  const login = (phone: string, role: UserRole = 'customer', villageId: string = 'v_kaza', password?: string) => {
    const user: AppUser = {
      id: role === 'provider' ? 'p_1' : role === 'business' ? 'b_1' : 'cust_101',
      name: role === 'customer' ? 'K. Srinivasa Rao' : 'Authorized Partner',
      phone,
      role,
      villageId,
      villageName: villageId === 'v_chinchinaada' ? 'Chinchinaada' : 'Kaza',
      languagePreference: 'en',
    };
    persistUser(user);
    void loginWithServer({ phoneOrEmail: phone, passwordOrPin: password, role, villageId });
  };

  const adminLoginWithServer = async (
    adminRole: 'village_admin' | 'super_admin',
    credentials: {
      villageId?: string;
      phoneOrEmail: string;
      passkeyOrPin: string;
      totpToken?: string;
      mode?: 'demo_switch';
    }
  ): Promise<{ success: boolean; user?: AppUser; error?: string }> => {
    try {
      const res = await fetch('/api/auth/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminRole,
          ...credentials,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'Admin verification failed' };
      }
      persistUser(data.user);
      return { success: true, user: data.user };
    } catch {
      return { success: false, error: 'Network error verifying admin credentials' };
    }
  };

  const adminLogin = (
    adminRole: 'village_admin' | 'super_admin',
    credentials: {
      villageId?: string;
      phoneOrEmail?: string;
      passkeyOrPin?: string;
      totpToken?: string;
    }
  ): { success: boolean; error?: string } => {
    const targetVillage = credentials.villageId || 'v_kaza';
    const user: AppUser =
      adminRole === 'super_admin'
        ? {
            id: 'super_admin_ap',
            name: 'Andhra Pradesh State Admin Director',
            phone: '9900112233',
            email: credentials.phoneOrEmail || 'admin@atozservices.in',
            role: 'super_admin',
            languagePreference: 'en',
          }
        : {
            id: `v_admin_${targetVillage}`,
            name:
              targetVillage === 'v_chinchinaada'
                ? 'V. Rambabu Naidu (Chinchinaada Admin)'
                : 'Chalasani Venkateswara Rao (Kaza Admin)',
            phone: credentials.phoneOrEmail || '9848011223',
            role: 'village_admin',
            villageId: targetVillage,
            villageName: targetVillage === 'v_chinchinaada' ? 'Chinchinaada' : 'Kaza',
            languagePreference: 'en',
          };

    persistUser(user);
    void adminLoginWithServer(adminRole, {
      villageId: targetVillage,
      phoneOrEmail: credentials.phoneOrEmail || user.phone,
      passkeyOrPin: credentials.passkeyOrPin || (adminRole === 'super_admin' ? 'A2ZMaster#AP2026' : 'panchayat#2026'),
      totpToken: credentials.totpToken,
    });
    return { success: true };
  };

  const requestPasswordRecovery = async (
    emailOrPhone: string
  ): Promise<{ success: boolean; message?: string; error?: string }> => {
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailOrPhone }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Unable to process recovery request' };
      }
      return { success: true, message: data.message };
    } catch {
      return { success: false, error: 'Network error during password recovery' };
    }
  };

  const logout = async () => {
    persistUser(null);
    try {
      await Promise.race([
        fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }),
        new Promise((resolve) => setTimeout(resolve, 1500)),
      ]);
    } catch {
      // Ignore network error; proceed to clear client view and redirect
    }
    if (typeof window !== 'undefined') {
      window.location.replace('/auth/login');
    }
  };

  const switchRole = async (newRole: UserRole) => {
    if (newRole === 'guest') {
      logout();
      return;
    }

    if (newRole === 'village_admin' || newRole === 'super_admin') {
      if (process.env.NODE_ENV === 'production') {
        if (typeof window !== 'undefined') {
          window.location.href = '/admin/login';
        }
        return;
      }
      try {
        const res = await fetch('/api/auth/admin-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            adminRole: newRole,
            villageId: 'v_kaza',
            mode: 'demo_switch',
          }),
        });
        const data = await res.json();
        if (res.ok && data.success && data.user) {
          persistUser(data.user);
        }
      } catch {
        // Keep existing verified session on network failure
      }
      return;
    }

    const preset = PRESET_USERS[newRole];
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneOrEmail: preset.phone || '9848111222',
          role: newRole,
          villageId: preset.villageId || 'v_kaza',
          mode: 'demo_switch',
        }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.user) {
        persistUser(data.user);
      }
    } catch {
      // Keep existing verified session on network failure
    }
  };

  const role = currentUser?.role || 'guest';
  const isLoggedIn = currentUser !== null && role !== 'guest';
  const isVillageAdmin = role === 'village_admin';
  const isSuperAdmin = role === 'super_admin';
  const isAdmin = isVillageAdmin || isSuperAdmin;

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        role,
        isLoggedIn,
        isAuthLoading,
        isAdmin,
        isVillageAdmin,
        isSuperAdmin,
        login,
        loginWithServer,
        registerAccount,
        adminLogin,
        adminLoginWithServer,
        requestPasswordRecovery,
        logout,
        switchRole,
      updateSessionUser: (user: AppUser) => persistUser(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
