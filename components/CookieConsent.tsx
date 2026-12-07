'use client';

import { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useI18n } from './LanguageProvider';

export const CONSENT_STORAGE_KEY = 'framecut_consent';
export const CONSENT_EVENT_NAME = 'framecut:consent-changed';

export type ConsentValue = 'accepted' | 'declined';

export function readStoredConsent(): ConsentValue | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (val === 'accepted' || val === 'declined') return val;
  } catch {
    // Ignore storage access errors
  }
  return null;
}

export function subscribeToConsentChanges(onChange: () => void) {
  window.addEventListener(CONSENT_EVENT_NAME, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(CONSENT_EVENT_NAME, onChange);
    window.removeEventListener('storage', onChange);
  };
}

export default function CookieConsent() {
  const { t } = useI18n();
  const consent = useSyncExternalStore(
    subscribeToConsentChanges,
    readStoredConsent,
    () => null
  );
  const [dismissed, setDismissed] = useState(false);
  const visible = consent === null && !dismissed;

  const persistChoice = (choice: ConsentValue) => {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
      document.cookie = `${CONSENT_STORAGE_KEY}=${choice}; path=/; max-age=31536000; samesite=lax`;
    } catch {
      // Ignore storage access errors
    }
    window.dispatchEvent(
      new CustomEvent<ConsentValue>(CONSENT_EVENT_NAME, { detail: choice })
    );
    setDismissed(true);
  };

  if (!visible) return null;

  return (
    <aside
      role="region"
      aria-label="Cookie consent"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#fafafa] bg-[#0a0a0a]"
    >
      <div className="mx-auto flex w-full max-w-[1160px] flex-col items-start justify-between gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:px-6">
        <p className="text-xs leading-relaxed text-[#a3a3a3]">
          {t('consent.message')}{' '}
          <Link
            href="/privacy-policy"
            className="text-[#fafafa] underline underline-offset-4"
          >
            {t('consent.policyLink')}
          </Link>
        </p>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => persistChoice('declined')}
            className="h-9 border border-[#262626] bg-[#0a0a0a] px-3.5 font-mono text-[11px] uppercase tracking-wider text-[#a3a3a3] hover:border-[#fafafa] hover:text-[#fafafa] cursor-pointer"
          >
            {t('consent.decline')}
          </button>
          <button
            type="button"
            onClick={() => persistChoice('accepted')}
            className="h-9 border border-[#fafafa] bg-[#fafafa] px-4 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0a0a0a] cursor-pointer"
          >
            {t('consent.accept')}
          </button>
        </div>
      </div>
    </aside>
  );
}