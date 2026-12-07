'use client';

import Link from 'next/link';
import { ArrowLeft, ExternalLink, Film, Star, Tv } from 'lucide-react';
import type { EditorialCollection } from '@/lib/collections';
import type { RecommendationItem } from '@/lib/types';
import AdSlot from './AdSlot';
import EditorialPageShell from './EditorialPageShell';
import { useI18n } from './LanguageProvider';

interface CollectionDetailContentProps {
  collection: EditorialCollection;
  items: RecommendationItem[];
}

export default function CollectionDetailContent({
  collection,
  items,
}: CollectionDetailContentProps) {
  const { locale, t } = useI18n();
  const copy = collection.copy[locale] ?? collection.copy.en;

  return (
    <EditorialPageShell
      currentPath="/collections"
      icon="layers"
      title={copy.title}
      subtitle={copy.description}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#262626] pb-4">
        <Link
          href="/collections"
          className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#a3a3a3] hover:text-[#fafafa]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('collections.title')}</span>
        </Link>

        <span className="font-mono text-xs uppercase tracking-wider text-[#737373] tabular-nums">
          {t('collections.titlesCount', { count: items.length })}
        </span>
      </div>

      <p className="text-sm leading-relaxed text-[#a3a3a3] sm:text-[15px]">
        {copy.editorialIntro}
      </p>

      <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_COLLECTION_SLOT} />

      {items.length === 0 ? (
        <div className="border border-[#262626] p-6 text-sm text-[#a3a3a3]">
          {t('collections.empty')}
        </div>
      ) : (
        <div className="divide-y divide-[#262626] border border-[#262626]">
          {items.map((item, idx) => (
            <article key={item.id} className="space-y-3 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs uppercase tracking-wider text-[#a3a3a3]">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="tabular-nums text-[#737373]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true">/</span>
                  <span className="inline-flex items-center gap-1 text-[#fafafa]">
                    {item.mediaType === 'tv' ? (
                      <Tv className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Film className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {item.mediaType === 'tv'
                      ? t('carousel.tv')
                      : t('carousel.movie')}
                  </span>
                  <span aria-hidden="true">/</span>
                  <span className="tabular-nums">{item.releaseYear}</span>
                  {item.runtime && (
                    <>
                      <span aria-hidden="true">/</span>
                      <span>{item.runtime}</span>
                    </>
                  )}
                </div>

                {item.rating !== null && (
                  <span className="inline-flex items-center gap-1 text-[#fafafa] tabular-nums">
                    <Star
                      className="h-3.5 w-3.5 fill-[#fafafa] text-[#fafafa]"
                      aria-hidden="true"
                    />
                    {item.rating.toFixed(1)}
                  </span>
                )}
              </div>

              <h2 className="font-display text-xl font-bold text-[#fafafa]">
                {item.title}
              </h2>

              <p className="border-l-2 border-[#fafafa] pl-3 text-sm text-[#fafafa]">
                {item.reason}
              </p>

              <p className="text-sm leading-relaxed text-[#a3a3a3]">
                {item.overview}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
                <span className="font-mono text-[#737373]">
                  {item.genres.join(' / ')}
                </span>

                {item.watchLink && item.watchLink.startsWith('https://') && (
                  <a
                    href={item.watchLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 border border-[#262626] px-3 font-mono text-xs uppercase tracking-wider text-[#fafafa] hover:border-[#fafafa]"
                  >
                    <span>{item.imdbId ? 'IMDb' : t('carousel.moreInfo')}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="pt-2">
        <Link
          href="/?skipIntro=1"
          className="inline-flex min-h-[42px] items-center border border-[#fafafa] bg-[#fafafa] px-5 font-mono text-xs font-semibold uppercase tracking-wider text-[#0a0a0a]"
        >
          {t('collections.openDeck')}
        </Link>
      </div>
    </EditorialPageShell>
  );
}