'use client';

import { useEffect, useState } from 'react';
import Script from 'next/script';
import {
  CONSENT_EVENT_NAME,
  readStoredConsent,
  type ConsentValue,
} from './CookieConsent';

const CLIENT_ID = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID?.trim() ?? '';

export default function AdSenseScript() {
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    if (!CLIENT_ID) return;

    const evaluate = (val: ConsentValue | null) => {
      setAllowed(val === 'accepted');
    };

    evaluate(readStoredConsent());

    const handler = (event: Event) => {
      const custom = event as CustomEvent<ConsentValue>;
      evaluate(custom.detail);
    };

    window.addEventListener(CONSENT_EVENT_NAME, handler);
    return () => window.removeEventListener(CONSENT_EVENT_NAME, handler);
  }, []);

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