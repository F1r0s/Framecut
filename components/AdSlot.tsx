'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { getAdsenseAccountId } from '@/lib/site';
import {
  readStoredConsent,
  subscribeToConsentChanges,
} from './CookieConsent';
import { useI18n } from './LanguageProvider';

interface AdSlotProps {
  slot?: string;
  className?: string;
}

const CLIENT_ID = getAdsenseAccountId() ?? '';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export default function AdSlot({ slot, className = '' }: AdSlotProps) {
  const { t } = useI18n();
  const consent = useSyncExternalStore(
    subscribeToConsentChanges,
    readStoredConsent,
    () => null
  );
  const consented = consent === 'accepted';
  const pushedRef = useRef(false);

  const cleanSlot = slot?.trim() ?? '';

  useEffect(() => {
    if (!CLIENT_ID || !cleanSlot || !consented || pushedRef.current) return;
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
      pushedRef.current = true;
    } catch {
      // Ignore AdSense initialization timing errors
    }
  }, [cleanSlot, consented]);

  if (!CLIENT_ID || !cleanSlot || !consented) {
    return null;
  }

  return (
    <aside
      aria-label={t('ad.label')}
      className={`w-full border border-[#262626] bg-[#0a0a0a] p-3 ${className}`}
    >
      <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-[#737373]">
        {t('ad.label')}
      </p>
      <div className="min-h-[90px] w-full overflow-hidden">
        <ins
          className="adsbygoogle block"
          style={{ display: 'block', minHeight: '90px' }}
          data-ad-client={CLIENT_ID}
          data-ad-slot={cleanSlot}
          data-ad-format="horizontal"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}