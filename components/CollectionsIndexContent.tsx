'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { EDITORIAL_COLLECTIONS, getCollectionItems } from '@/lib/collections';
import EditorialPageShell from './EditorialPageShell';
import { useI18n } from './LanguageProvider';

export default function CollectionsIndexContent() {
  const { locale, t } = useI18n();

  return (
    <EditorialPageShell
      currentPath="/collections"
      icon="layers"
      titleKey="collections.title"
      subtitleKey="collections.subtitle"
    >
      {EDITORIAL_COLLECTIONS.length === 0 ? (
        <div className="border border-[#262626] p-6 text-sm text-[#a3a3a3]">
          {t('collections.empty')}
        </div>
      ) : (
        <div className="divide-y divide-[#262626] border border-[#262626]">
          {EDITORIAL_COLLECTIONS.map((collection, index) => {
            const copy = collection.copy[locale] ?? collection.copy.en;
            const items = getCollectionItems(collection);
            const idxLabel = String(index + 1).padStart(2, '0');

            return (
              <article
                key={collection.slug}
                className="grid gap-4 p-5 sm:grid-cols-[48px_1fr_auto] sm:items-start sm:gap-5"
              >
                <span className="font-mono text-xs tabular-nums text-[#737373] sm:pt-1">
                  {idxLabel}
                </span>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h2 className="font-display text-lg font-semibold text-[#fafafa]">
                      <Link
                        href={`/collections/${collection.slug}`}
                        className="hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa]"
                      >
                        {copy.title}
                      </Link>
                    </h2>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#737373]">
                      {t('collections.titlesCount', { count: items.length })}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#a3a3a3]">
                    {copy.description}
                  </p>
                </div>

                <Link
                  href={`/collections/${collection.slug}`}
                  className="inline-flex h-10 shrink-0 items-center gap-2 border border-[#262626] px-3.5 font-mono text-xs uppercase tracking-wider text-[#fafafa] hover:border-[#fafafa] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa]"
                >
                  <span>{t('carousel.moreInfo')}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </EditorialPageShell>
  );
}