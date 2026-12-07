'use client';

import { Globe } from 'lucide-react';
import { LOCALE_META } from '@/lib/i18n/types';
import { useI18n } from './LanguageProvider';

interface LanguageSwitcherProps {
  className?: string;
}

export default function LanguageSwitcher({
  className = '',
}: LanguageSwitcherProps) {
  const { locale, enabledLocales, isSwitching, setLocale } = useI18n();

  if (enabledLocales.length <= 1) {
    return null;
  }

  return (
    <div
      role="group"
      aria-label="Language"
      className={`inline-flex items-center border border-[#262626] bg-[#0a0a0a] ${className}`}
    >
      <span className="flex h-8 w-8 items-center justify-center border-r border-[#262626] text-[#a3a3a3]">
        <Globe className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
      {enabledLocales.map((code) => {
        const active = code === locale;
        const meta = LOCALE_META[code];
        return (
          <button
            key={code}
            type="button"
            disabled={isSwitching}
            aria-pressed={active}
            aria-label={meta.nativeName}
            onClick={() => void setLocale(code)}
            className={`h-8 px-2.5 font-mono text-[11px] uppercase tracking-wider focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa] cursor-pointer ${
              active
                ? 'bg-[#fafafa] font-semibold text-[#0a0a0a]'
                : 'bg-transparent text-[#a3a3a3] hover:text-[#fafafa]'
            }`}
          >
            {meta.shortLabel}
          </button>
        );
      })}
    </div>
  );
}