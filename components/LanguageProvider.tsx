'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { formatTranslation, mergeDictionary } from '@/lib/i18n/dictionaries';
import {
  LOCALE_COOKIE_NAME,
  type Locale,
  type ResolvedI18nPayload,
  type TranslationDictionary,
  type TranslationKey,
} from '@/lib/i18n/types';

interface LanguageContextValue {
  locale: Locale;
  defaultLocale: Locale;
  enabledLocales: Locale[];
  messages: TranslationDictionary;
  isSwitching: boolean;
  setLocale: (next: Locale) => Promise<void>;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

interface LanguageProviderProps {
  initial: ResolvedI18nPayload;
  children: React.ReactNode;
}

export function LanguageProvider({ initial, children }: LanguageProviderProps) {
  const [state, setState] = useState<ResolvedI18nPayload>(initial);
  const [isSwitching, setIsSwitching] = useState(false);

  const setLocale = useCallback(
    async (next: Locale) => {
      if (next === state.locale || !state.enabledLocales.includes(next)) {
        return;
      }

      document.cookie = `${LOCALE_COOKIE_NAME}=${next}; path=/; max-age=31536000; samesite=lax`;
      document.documentElement.lang = next;

      // Immediate optimistic dictionary switch using built-in defaults
      setState((prev) => ({
        ...prev,
        locale: next,
        messages: mergeDictionary(next),
      }));

      setIsSwitching(true);
      try {
        const res = await fetch(`/api/i18n?locale=${encodeURIComponent(next)}`, {
          cache: 'no-store',
        });
        if (res.ok) {
          const resolved = (await res.json()) as ResolvedI18nPayload;
          setState(resolved);
          document.documentElement.lang = resolved.locale;
        }
      } catch {
        // Optimistic built-in dictionary remains active
      } finally {
        setIsSwitching(false);
      }
    },
    [state.enabledLocales, state.locale]
  );

  const t = useCallback(
    (key: TranslationKey, vars?: Record<string, string | number>) => {
      const template = state.messages[key] ?? key;
      return formatTranslation(template, vars);
    },
    [state.messages]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale: state.locale,
      defaultLocale: state.defaultLocale,
      enabledLocales: state.enabledLocales,
      messages: state.messages,
      isSwitching,
      setLocale,
      t,
    }),
    [state, isSwitching, setLocale, t]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useI18n(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useI18n must be used within LanguageProvider');
  }
  return ctx;
}