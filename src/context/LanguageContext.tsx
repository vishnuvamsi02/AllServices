'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language } from '@/data/types';
import enTranslations from '@/locales/en.json';
import teTranslations from '@/locales/te.json';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (path: string, fallback?: string) => string;
  isTelugu: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'gramaseva_lang';
const USER_LANGUAGE_CACHE_KEY = 'a2z_user_language_cache';
const CURRENT_USER_KEY = 'gramaseva_current_user';

const isValidLanguage = (value: unknown): value is Language => value === 'en' || value === 'te';

export const getCachedUserLanguage = (userId?: string | null): Language | null => {
  if (!userId || userId === 'guest_user' || typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(USER_LANGUAGE_CACHE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, unknown>;
    const cached = map?.[userId];
    return isValidLanguage(cached) ? cached : null;
  } catch {
    return null;
  }
};

export const setCachedUserLanguage = (userId: string | null | undefined, lang: Language): void => {
  if (!userId || userId === 'guest_user' || typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(USER_LANGUAGE_CACHE_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, Language>) : {};
    map[userId] = lang;
    localStorage.setItem(USER_LANGUAGE_CACHE_KEY, JSON.stringify(map));
  } catch {
    // Storage blocked gracefully ignored
  }
};

const applyDocumentLanguage = (lang: Language) => {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = lang;
  if (lang === 'te') {
    document.body.classList.add('font-telugu');
  } else {
    document.body.classList.remove('font-telugu');
  }
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('en');
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // 1. Check logged in user's per-user language cache, then user.languagePreference
    const storedAuth = localStorage.getItem(CURRENT_USER_KEY);
    let userPref: Language | null = null;
    if (storedAuth) {
      try {
        const user = JSON.parse(storedAuth);
        if (user?.id) {
          userPref = getCachedUserLanguage(user.id);
        }
        if (!userPref && isValidLanguage(user?.languagePreference)) {
          userPref = user.languagePreference;
        }
      } catch (e) {
        console.error('Failed to parse current user for language', e);
      }
    }

    // 2. Check guest/global localStorage fallback
    const savedLang = localStorage.getItem(LOCAL_STORAGE_KEY);

    // Apply priority: per-user cached preference > guest localStorage > 'en'
    const initialLang: Language = userPref
      ? userPref
      : isValidLanguage(savedLang)
        ? savedLang
        : 'en';

    setLanguageState(initialLang);
    applyDocumentLanguage(initialLang);
    setIsInitialized(true);
  }, []);

  const setLanguage = (newLang: Language) => {
    setLanguageState(newLang);
    applyDocumentLanguage(newLang);
    try {
      const storedAuth = localStorage.getItem(CURRENT_USER_KEY);
      if (storedAuth) {
        const user = JSON.parse(storedAuth);
        if (user?.id && user.role !== 'guest') {
          setCachedUserLanguage(user.id, newLang);
          user.languagePreference = newLang;
          localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
          return;
        }
      }
      // Persist guest/unauthenticated preference separately so one user's choice does not leak to another
      localStorage.setItem(LOCAL_STORAGE_KEY, newLang);
    } catch (e) {
      console.warn('Could not persist language to storage', e);
    }
  };

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'te' : 'en');
  };

  const t = (path: string, fallback?: string): string => {
    const dict = language === 'te' ? teTranslations : enTranslations;
    const parts = path.split('.');
    
    let current: any = dict;
    for (const part of parts) {
      if (current && typeof current === 'object' && part in current) {
        current = current[part];
      } else {
        // Fallback to English if missing in Telugu
        let fallbackCurrent: any = enTranslations;
        for (const fbPart of parts) {
          if (fallbackCurrent && typeof fallbackCurrent === 'object' && fbPart in fallbackCurrent) {
            fallbackCurrent = fallbackCurrent[fbPart];
          } else {
            return fallback || path;
          }
        }
        return typeof fallbackCurrent === 'string' ? fallbackCurrent : (fallback || path);
      }
    }

    return typeof current === 'string' ? current : (fallback || path);
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        t,
        isTelugu: language === 'te',
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
