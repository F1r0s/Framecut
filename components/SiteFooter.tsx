'use client';

import Link from 'next/link';
import type { TranslationKey } from '@/lib/i18n/types';
import { useI18n } from './LanguageProvider';

interface SiteFooterProps {
  currentPath?: '/about' | '/privacy-policy' | '/terms' | '/contact' | '/collections' | '/';
}

const FOOTER_LINKS: Array<{
  href: '/collections' | '/about' | '/privacy-policy' | '/terms' | '/contact';
  labelKey: TranslationKey;
}> = [
  { href: '/collections', labelKey: 'nav.collections' },
  { href: '/about', labelKey: 'nav.about' },
  { href: '/privacy-policy', labelKey: 'nav.privacy' },
  { href: '/terms', labelKey: 'nav.terms' },
  { href: '/contact', labelKey: 'nav.contact' },
];

export default function SiteFooter({ currentPath = '/' }: SiteFooterProps) {
  const { t } = useI18n();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto w-full border-t border-[#262626] bg-[#0a0a0a]">
      <div className="mx-auto flex w-full max-w-[1160px] flex-col items-center justify-between gap-3 px-4 py-5 font-mono text-xs text-[#a3a3a3] sm:flex-row sm:px-6">
        <p className="whitespace-nowrap text-[#737373]">
          &copy; {year} Framecut. {t('footer.rights')}
        </p>

        <nav
          aria-label="Site legal and information links"
          className="flex flex-wrap items-center gap-5 uppercase tracking-wider"
        >
          {FOOTER_LINKS.map((link) => {
            const isCurrent = currentPath === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isCurrent ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 hover:text-[#fafafa] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa] ${
                  isCurrent
                    ? 'text-[#fafafa] underline underline-offset-4'
                    : 'text-[#a3a3a3]'
                }`}
              >
                {t(link.labelKey)}
              </Link>
            );
          })}
        </nav>
      </div>
    </footer>
  );
}