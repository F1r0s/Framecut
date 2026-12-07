'use client';

import Link from 'next/link';
import {
  ArrowLeft,
  Clapperboard,
  FileText,
  Info,
  Layers,
  Mail,
  Shield,
} from 'lucide-react';
import type { TranslationKey } from '@/lib/i18n/types';
import { useI18n } from './LanguageProvider';
import LanguageSwitcher from './LanguageSwitcher';
import SiteFooter from './SiteFooter';

export type EditorialIconName = 'info' | 'mail' | 'shield' | 'file' | 'layers';

interface EditorialPageShellProps {
  currentPath: '/about' | '/privacy-policy' | '/terms' | '/contact' | '/collections';
  icon: EditorialIconName;
  titleKey?: TranslationKey;
  subtitleKey?: TranslationKey;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
}

const NAV_LINKS: Array<{
  href: '/collections' | '/about' | '/privacy-policy' | '/terms' | '/contact';
  labelKey: TranslationKey;
}> = [
  { href: '/collections', labelKey: 'nav.collections' },
  { href: '/about', labelKey: 'nav.about' },
  { href: '/privacy-policy', labelKey: 'nav.privacy' },
  { href: '/terms', labelKey: 'nav.terms' },
  { href: '/contact', labelKey: 'nav.contact' },
];

function renderHeaderIcon(icon: EditorialIconName) {
  const cls = 'h-6 w-6 shrink-0 text-[#fafafa]';
  switch (icon) {
    case 'mail':
      return <Mail className={cls} aria-hidden="true" />;
    case 'shield':
      return <Shield className={cls} aria-hidden="true" />;
    case 'file':
      return <FileText className={cls} aria-hidden="true" />;
    case 'layers':
      return <Layers className={cls} aria-hidden="true" />;
    case 'info':
    default:
      return <Info className={cls} aria-hidden="true" />;
  }
}

export default function EditorialPageShell({
  currentPath,
  icon,
  titleKey,
  subtitleKey,
  title,
  subtitle,
  children,
}: EditorialPageShellProps) {
  const { t } = useI18n();

  const resolvedTitle = titleKey ? t(titleKey) : (title ?? '');
  const resolvedSubtitle = subtitleKey ? t(subtitleKey) : (subtitle ?? '');

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#0a0a0a] text-[#fafafa]">
      {/* Flat 1px-bordered top bar */}
      <header className="w-full border-b border-[#262626] bg-[#0a0a0a]">
        <div className="mx-auto flex w-full max-w-[1160px] flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link
            href="/?skipIntro=1"
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa]"
          >
            <Clapperboard className="h-5 w-5 text-[#fafafa]" aria-hidden="true" />
            <span className="font-display text-lg font-bold tracking-tight text-[#fafafa]">
              Framecut
            </span>
          </Link>

          <nav
            aria-label="Primary pages"
            className="hidden items-center gap-5 font-mono text-xs uppercase tracking-wider md:flex"
          >
            {NAV_LINKS.map((item) => {
              const active = currentPath === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`whitespace-nowrap shrink-0 hover:text-[#fafafa] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa] ${
                    active
                      ? 'text-[#fafafa] underline underline-offset-4'
                      : 'text-[#a3a3a3]'
                  }`}
                >
                  {t(item.labelKey)}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <LanguageSwitcher />
            <Link
              href="/?skipIntro=1"
              className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap border border-[#fafafa] bg-[#fafafa] px-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0a0a0a] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('nav.backToDiscover')}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main editorial column: strict Icon + H1 + 1-line subtitle hierarchy */}
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <div className="border-b border-[#262626] pb-6">
          <div className="flex items-center gap-3">
            {renderHeaderIcon(icon)}
            <h1 className="font-display text-3xl font-bold tracking-tight text-[#fafafa] sm:text-4xl">
              {resolvedTitle}
            </h1>
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-[#a3a3a3] sm:text-base">
            {resolvedSubtitle}
          </p>
        </div>

        <div className="mt-8 space-y-10">{children}</div>
      </main>

      <SiteFooter currentPath={currentPath} />
    </div>
  );
}