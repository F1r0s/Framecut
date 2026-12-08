'use client';

import { useSyncExternalStore } from 'react';
import Script from 'next/script';
import {
  readStoredConsent,
  subscribeToConsentChanges,
} from './CookieConsent';

const CLIENT_ID = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID?.trim() ?? '';

export default function AdSenseScript() {
  const consent = useSyncExternalStore(
    subscribeToConsentChanges,
    readStoredConsent,
    () => null
  );
  const allowed = consent === 'accepted';

  if (!CLIENT_ID || !allowed) return null;

  return (
    <Script
      id="google-adsense-script"
      async
      strategy="afterInteractive"
      crossOrigin="anonymous"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
        CLIENT_ID
      )}`}
    />
  );
}
