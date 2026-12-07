'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import EditorialPageShell from './EditorialPageShell';
import { useI18n } from './LanguageProvider';

export default function AboutContent() {
  const { t } = useI18n();

  const pillars = [
    {
      index: '01',
      title: t('about.pillar1Title'),
      body: t('about.pillar1Body'),
    },
    {
      index: '02',
      title: t('about.pillar2Title'),
      body: t('about.pillar2Body'),
    },
    {
      index: '03',
      title: t('about.pillar3Title'),
      body: t('about.pillar3Body'),
    },
  ];

  return (
    <EditorialPageShell
      currentPath="/about"
      icon="info"
      titleKey="about.title"
      subtitleKey="about.subtitle"
    >
      <section className="space-y-3">
        <h2 className="font-display text-xl font-semibold tracking-tight text-[#fafafa]">
          {t('about.purposeHeading')}
        </h2>
        <div className="space-y-3 text-sm leading-relaxed text-[#a3a3a3] sm:text-[15px]">
          <p>{t('about.purposeP1')}</p>
          <p>{t('about.purposeP2')}</p>
        </div>
      </section>

      <section className="space-y-4 border-t border-[#262626] pt-8">
        <h2 className="font-display text-xl font-semibold tracking-tight text-[#fafafa]">
          {t('about.howHeading')}
        </h2>
        <div className="divide-y divide-[#262626] border border-[#262626]">
          {pillars.map((pillar) => (
            <div
              key={pillar.index}
              className="grid gap-2 p-5 sm:grid-cols-[48px_1fr] sm:gap-5"
            >
              <span className="font-mono text-xs tabular-nums text-[#737373] sm:pt-0.5">
                {pillar.index}
              </span>
              <div className="space-y-1.5">
                <h3 className="font-display text-base font-semibold text-[#fafafa]">
                  {pillar.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#a3a3a3]">
                  {pillar.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3 border-t border-[#262626] pt-8">
        <h2 className="font-display text-xl font-semibold tracking-tight text-[#fafafa]">
          {t('about.sourcesHeading')}
        </h2>
        <div className="space-y-3 text-sm leading-relaxed text-[#a3a3a3] sm:text-[15px]">
          <p>{t('about.sourcesP1')}</p>
          <p>{t('about.sourcesP2')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-4">
          <Link
            href="/?skipIntro=1"
            className="inline-flex min-h-[42px] items-center gap-2 border border-[#fafafa] bg-[#fafafa] px-5 font-mono text-xs font-semibold uppercase tracking-wider text-[#0a0a0a] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa]"
          >
            <span>{t('about.ctaExplore')}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Link
            href="/contact"
            className="inline-flex min-h-[42px] items-center border border-[#262626] px-5 font-mono text-xs uppercase tracking-wider text-[#fafafa] hover:border-[#fafafa] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa]"
          >
            {t('about.ctaContact')}
          </Link>
        </div>
      </section>
    </EditorialPageShell>
  );
}