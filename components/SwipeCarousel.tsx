'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useIsPresent,
  useMotionValue,
  type PanInfo,
} from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Film,
  Star,
  Tv,
} from 'lucide-react';
import type { RecommendationItem } from '@/lib/types';
import {
  resolveSwipeDirection,
  stepCarouselIndex,
} from '@/lib/recommender';
import { useI18n } from './LanguageProvider';
import TrailerStage from './TrailerStage';

interface SwipeCarouselProps {
  items: RecommendationItem[];
  activeIndex: number;
  onChangeIndex: (nextIndex: number) => void;
  contextLabel?: string;
  playbackAllowed?: boolean;
}

export function CarouselSkeleton() {
  return (
    <div
      className="mx-auto flex w-full max-w-[1160px] flex-col items-center px-4 sm:px-6"
      aria-busy="true"
      aria-label="Loading"
    >
      <div className="w-full max-w-[680px] border border-[#262626] bg-[#0a0a0a]">
        <div className="aspect-video w-full border-b border-[#262626] bg-[#141414]" />
        <div className="space-y-4 p-5">
          <div className="h-3 w-48 bg-[#1a1a1a]" />
          <div className="h-7 w-3/5 bg-[#262626]" />
          <div className="h-14 w-full border border-[#262626] bg-[#141414]" />
          <div className="h-16 w-full bg-[#141414]" />
        </div>
      </div>
    </div>
  );
}

const cardVariants = {
  enter: (direction: number) => ({
    x: direction >= 0 ? 48 : -48,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: {
      duration: 0.22,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
  exit: (direction: number) => ({
    x: direction >= 0 ? -96 : 96,
    opacity: 0,
    transition: {
      duration: 0.18,
      ease: 'linear' as const,
    },
  }),
};

interface DraggableCenterCardProps {
  item: RecommendationItem;
  swipeDirection: number;
  isDragging: boolean;
  isPaused: boolean;
  isMuted: boolean;
  canSwipe: boolean;
  playbackAllowed: boolean;
  onDragStart: () => void;
  onDragEnd: (
    event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
  priority: boolean;
}

function DraggableCenterCard({
  item,
  swipeDirection,
  isDragging,
  isPaused,
  isMuted,
  canSwipe,
  playbackAllowed,
  onDragStart,
  onDragEnd,
  onTogglePause,
  onToggleMute,
  priority,
}: DraggableCenterCardProps) {
  const { t } = useI18n();
  const isPresent = useIsPresent();
  const [hasSettled, setHasSettled] = useState(false);

  const dragX = useMotionValue(0);

  useEffect(() => {
    const timer = window.setTimeout(() => setHasSettled(true), 180);
    return () => window.clearTimeout(timer);
  }, []);

  const streamProviders = item.watchProviders
    .filter((p) => p.type === 'stream')
    .slice(0, 4);
  const rentBuyProviders = item.watchProviders
    .filter((p) => p.type !== 'stream')
    .slice(0, 3);
  const displayProviders =
    streamProviders.length > 0 ? streamProviders : rentBuyProviders;

  const trailerActive = isPresent && hasSettled && playbackAllowed;

  return (
    <motion.article
      custom={swipeDirection}
      variants={cardVariants}
      initial="enter"
      animate="center"
      exit="exit"
      style={{
        x: dragX,
        willChange: 'transform, opacity',
      }}
      drag={canSwipe && isPresent ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.65}
      dragMomentum={false}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={`col-start-1 row-start-1 w-full touch-pan-y border border-[#262626] bg-[#0a0a0a] ${
        isPresent ? 'relative z-20' : 'pointer-events-none relative z-30'
      }`}
      data-testid={isPresent ? 'carousel-center-card' : 'carousel-exiting-card'}
      data-card-title={item.title}
    >
      <TrailerStage
        item={item}
        isCenter={isPresent}
        trailerActive={trailerActive}
        isDragging={isDragging && isPresent}
        isPaused={isPaused}
        isMuted={isMuted}
        onTogglePause={onTogglePause}
        onToggleMute={onToggleMute}
        priority={priority}
      />

      <div className="space-y-4 p-4 sm:p-5 cursor-grab active:cursor-grabbing">
        {/* Structured metadata row */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262626] pb-3 text-xs text-[#a3a3a3]">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono uppercase tracking-wider">
            <span className="inline-flex items-center gap-1.5 text-[#fafafa]">
              {item.mediaType === 'tv' ? (
                <Tv className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Film className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {item.mediaType === 'tv' ? t('carousel.tv') : t('carousel.movie')}
            </span>
            <span aria-hidden="true">/</span>
            <span className="tabular-nums">{item.releaseYear}</span>
            {item.runtime && (
              <>
                <span aria-hidden="true">/</span>
                <span>{item.runtime}</span>
              </>
            )}
            {item.genres.length > 0 && (
              <>
                <span aria-hidden="true">/</span>
                <span className="normal-case font-sans tracking-normal text-[#a3a3a3]">
                  {item.genres.slice(0, 3).join(', ')}
                </span>
              </>
            )}
          </div>

          {item.rating !== null && (
            <div className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[#fafafa] tabular-nums">
              <Star
                className="h-3.5 w-3.5 fill-[#fafafa] text-[#fafafa]"
                aria-hidden="true"
              />
              <span>{item.rating.toFixed(1)}</span>
              <span className="text-[#737373]">
                {item.ratingSource || 'TMDB'}
              </span>
            </div>
          )}
        </div>

        {/* Title */}
        <h2 className="font-display text-xl font-bold tracking-tight text-[#fafafa] sm:text-2xl">
          {item.title}
        </h2>

        {/* Editorial match note */}
        <div className="border-l-2 border-[#fafafa] pl-3.5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#737373]">
            {t('carousel.matchNote')}
          </p>
          <p className="mt-1 text-sm leading-snug text-[#fafafa]">
            {item.reason}
          </p>
        </div>

        {/* Full description */}
        <div className="space-y-1">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#737373]">
            {t('carousel.fullDescription')}
          </p>
          <p
            data-testid="card-full-description"
            className="max-h-44 overflow-y-auto pr-1 text-sm leading-relaxed text-[#a3a3a3]"
          >
            {item.overview}
          </p>
        </div>

        {/* Streaming availability & reference link */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#262626] pt-3 text-xs">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[#a3a3a3]">
            {displayProviders.length > 0 ? (
              <>
                <span className="font-mono uppercase tracking-wider text-[#737373]">
                  {streamProviders.length > 0
                    ? t('carousel.streamOn')
                    : t('carousel.rentBuy')}
                </span>
                <span className="text-[#fafafa]">
                  {displayProviders.map((p) => p.name).join(' / ')}
                </span>
              </>
            ) : (
              <span className="text-[#737373]">
                {t('carousel.checkAvailability', {
                  source: item.imdbId ? 'IMDb' : 'TMDB',
                })}
              </span>
            )}
          </div>

          {item.watchLink && item.watchLink.startsWith('https://') && (
            <a
              href={item.watchLink}
              target="_blank"
              rel="noopener noreferrer"
              onPointerDown={(e) => e.stopPropagation()}
              className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#262626] bg-[#0a0a0a] px-3 py-1.5 font-mono text-xs uppercase tracking-wider text-[#fafafa] hover:border-[#fafafa] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa]"
            >
              <span>{item.imdbId ? 'IMDb' : t('carousel.moreInfo')}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export default function SwipeCarousel({
  items,
  activeIndex,
  onChangeIndex,
  contextLabel,
  playbackAllowed = true,
}: SwipeCarouselProps) {
  const { t } = useI18n();
  const [isDragging, setIsDragging] = useState(false);
  const [swipeDirection, setSwipeDirection] = useState(1);
  const [pausedCardId, setPausedCardId] = useState<string | null>(null);
  const [unmutedCardId, setUnmutedCardId] = useState<string | null>(null);

  const total = items.length;
  const safeIndex = total > 0 ? ((activeIndex % total) + total) % total : 0;
  const activeItem = items[safeIndex];
  const prevIndex = total > 1 ? stepCarouselIndex(safeIndex, -1, total) : -1;
  const nextIndex = total > 1 ? stepCarouselIndex(safeIndex, 1, total) : -1;
  const prevItem = prevIndex >= 0 ? items[prevIndex] : null;
  const nextItem = nextIndex >= 0 ? items[nextIndex] : null;

  const goToDelta = useCallback(
    (delta: number) => {
      if (total <= 1) return;
      setSwipeDirection(delta >= 0 ? 1 : -1);
      setIsDragging(false);
      onChangeIndex(stepCarouselIndex(safeIndex, delta, total));
    },
    [onChangeIndex, safeIndex, total]
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!playbackAllowed) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        goToDelta(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goToDelta(-1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goToDelta, playbackAllowed]);

  if (!activeItem) return null;

  const isPaused = pausedCardId === activeItem.id;
  const isMuted = unmutedCardId !== activeItem.id;

  const handleDragStart = () => {
    setIsDragging(true);
  };

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    setIsDragging(false);
    const direction = resolveSwipeDirection(info.offset.x, info.velocity.x);
    if (direction !== 0) {
      goToDelta(direction);
    }
  };

  const handleTogglePause = () => {
    setPausedCardId((prev) => (prev === activeItem.id ? null : activeItem.id));
  };

  const handleToggleMute = () => {
    setUnmutedCardId((prev) => (prev === activeItem.id ? null : activeItem.id));
  };

  const formattedIndex = String(safeIndex + 1).padStart(2, '0');
  const formattedTotal = String(total).padStart(2, '0');

  return (
    <section
      aria-label={t('carousel.aria')}
      className="mx-auto flex w-full max-w-[1160px] flex-col items-center px-4 sm:px-6"
    >
      {contextLabel && (
        <div className="mb-3 flex w-full max-w-[680px] items-center justify-between gap-3 border-b border-[#262626] pb-2 text-xs text-[#a3a3a3]">
          <span className="truncate">{contextLabel}</span>
          <span
            data-testid="carousel-counter"
            className="shrink-0 whitespace-nowrap font-mono tabular-nums text-[#fafafa]"
          >
            {formattedIndex} / {formattedTotal}
          </span>
        </div>
      )}

      {/* Flat editorial 3-column stage on desktop; single center column on mobile */}
      <div className="grid w-full items-start gap-4 lg:grid-cols-[220px_minmax(0,680px)_220px] lg:justify-center">
        {/* Flat previous preview rail (desktop) */}
        <div className="hidden lg:block">
          {prevItem && total > 1 && (
            <button
              type="button"
              onClick={() => goToDelta(-1)}
              aria-label={`${t('carousel.previous')}: ${prevItem.title}`}
              className="w-full border border-[#262626] bg-[#0a0a0a] text-left hover:border-[#fafafa] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa] cursor-pointer"
            >
              <div className="pointer-events-none">
                <TrailerStage
                  item={prevItem}
                  isCenter={false}
                  trailerActive={false}
                  isDragging={false}
                  isPaused={true}
                  isMuted={true}
                  onTogglePause={() => {}}
                  onToggleMute={() => {}}
                  priority={safeIndex === 0}
                />
                <div className="space-y-1 p-3">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#737373]">
                    {t('carousel.previous')} · {prevItem.releaseYear}
                  </p>
                  <p className="truncate font-display text-sm font-semibold text-[#fafafa]">
                    {prevItem.title}
                  </p>
                </div>
              </div>
            </button>
          )}
        </div>

        {/* Center active record stack */}
        <div className="relative z-20 mx-auto grid w-full max-w-[680px] grid-cols-1 grid-rows-1 overflow-x-clip">
          <AnimatePresence initial={false} custom={swipeDirection}>
            <DraggableCenterCard
              key={activeItem.id}
              item={activeItem}
              swipeDirection={swipeDirection}
              isDragging={isDragging}
              isPaused={isPaused}
              isMuted={isMuted}
              canSwipe={total > 1}
              playbackAllowed={playbackAllowed}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onTogglePause={handleTogglePause}
              onToggleMute={handleToggleMute}
              priority={safeIndex === 0}
            />
          </AnimatePresence>
        </div>

        {/* Flat next preview rail (desktop) */}
        <div className="hidden lg:block">
          {nextItem && total > 1 && (
            <button
              type="button"
              onClick={() => goToDelta(1)}
              aria-label={`${t('carousel.next')}: ${nextItem.title}`}
              className="w-full border border-[#262626] bg-[#0a0a0a] text-left hover:border-[#fafafa] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa] cursor-pointer"
            >
              <div className="pointer-events-none">
                <TrailerStage
                  item={nextItem}
                  isCenter={false}
                  trailerActive={false}
                  isDragging={false}
                  isPaused={true}
                  isMuted={true}
                  onTogglePause={() => {}}
                  onToggleMute={() => {}}
                  priority={safeIndex === 0}
                />
                <div className="space-y-1 p-3">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#737373]">
                    {t('carousel.next')} · {nextItem.releaseYear}
                  </p>
                  <p className="truncate font-display text-sm font-semibold text-[#fafafa]">
                    {nextItem.title}
                  </p>
                </div>
              </div>
            </button>
          )}
        </div>
      </div>

      {/* Navigation controls */}
      {total > 1 && (
        <div className="mt-4 flex w-full max-w-[680px] flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => goToDelta(-1)}
            aria-label={t('carousel.previous')}
            className="inline-flex min-h-[42px] items-center gap-1.5 border border-[#262626] bg-[#0a0a0a] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#fafafa] hover:border-[#fafafa] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa] cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t('carousel.previous')}</span>
          </button>

          <div className="flex flex-col items-center gap-1.5">
            <div className="flex items-center gap-1" role="tablist" aria-label={t('carousel.aria')}>
              {items.slice(0, 10).map((card, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={card.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={card.title}
                    onClick={() => {
                      setSwipeDirection(idx >= safeIndex ? 1 : -1);
                      onChangeIndex(idx);
                    }}
                    className={`h-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa] ${
                      isActive ? 'w-6 bg-[#fafafa]' : 'w-2 bg-[#262626] hover:bg-[#737373]'
                    }`}
                  />
                );
              })}
            </div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#737373]">
              {t('carousel.controlsHint')}
            </p>
          </div>

          <button
            type="button"
            onClick={() => goToDelta(1)}
            aria-label={t('carousel.next')}
            className="inline-flex min-h-[42px] items-center gap-1.5 border border-[#262626] bg-[#0a0a0a] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#fafafa] hover:border-[#fafafa] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa] cursor-pointer"
          >
            <span>{t('carousel.next')}</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}