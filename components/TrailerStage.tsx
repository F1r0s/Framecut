'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import {
  ExternalLink,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { RecommendationItem } from '@/lib/types';
import { isValidYoutubeKey } from '@/lib/recommender';
import { useI18n } from './LanguageProvider';
import { POSTER_ART_MAP } from './poster-art';

interface TrailerStageProps {
  item: RecommendationItem;
  isCenter: boolean;
  trailerActive?: boolean;
  isDragging: boolean;
  isPaused: boolean;
  isMuted: boolean;
  onTogglePause: () => void;
  onToggleMute: () => void;
  priority?: boolean;
}

const YOUTUBE_EMBED_ORIGIN = 'https://www.youtube-nocookie.com';

function postYoutubeCommand(
  iframe: HTMLIFrameElement | null,
  func: 'playVideo' | 'pauseVideo' | 'mute' | 'unMute'
) {
  if (!iframe?.contentWindow) return;
  try {
    iframe.contentWindow.postMessage(
      JSON.stringify({
        event: 'command',
        func,
        args: [],
      }),
      YOUTUBE_EMBED_ORIGIN
    );
  } catch {
    // Cross-origin frame may still be initializing
  }
}

export default function TrailerStage({
  item,
  isCenter,
  trailerActive = true,
  isDragging,
  isPaused,
  isMuted,
  onTogglePause,
  onToggleMute,
  priority = false,
}: TrailerStageProps) {
  const { t } = useI18n();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const iframeLoadedRef = useRef(false);
  const [failedPosterUrl, setFailedPosterUrl] = useState<string | null>(null);

  const safeTrailerKey = isValidYoutubeKey(item.trailerKey)
    ? item.trailerKey
    : null;
  const shouldMountPlayer = isCenter && trailerActive && Boolean(safeTrailerKey);
  const effectivelyPaused = isDragging || isPaused;

  const remoteImageUrl = item.backdropUrl || item.posterUrl;
  const useRemotePoster =
    Boolean(remoteImageUrl) && failedPosterUrl !== remoteImageUrl;

  useEffect(() => {
    iframeLoadedRef.current = false;
  }, [safeTrailerKey, shouldMountPlayer]);

  useEffect(() => {
    if (!shouldMountPlayer || !iframeLoadedRef.current) return;
    postYoutubeCommand(
      iframeRef.current,
      effectivelyPaused ? 'pauseVideo' : 'playVideo'
    );
  }, [shouldMountPlayer, effectivelyPaused]);

  useEffect(() => {
    if (!shouldMountPlayer || !iframeLoadedRef.current) return;
    postYoutubeCommand(iframeRef.current, isMuted ? 'mute' : 'unMute');
  }, [shouldMountPlayer, isMuted]);

  const handleIframeLoad = () => {
    iframeLoadedRef.current = true;
    if (!shouldMountPlayer) return;
    postYoutubeCommand(iframeRef.current, isMuted ? 'mute' : 'unMute');
    if (effectivelyPaused) {
      postYoutubeCommand(iframeRef.current, 'pauseVideo');
    }
  };

  const youtubeSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `${item.title} ${item.releaseYear !== 'TBA' ? item.releaseYear : ''} official trailer`
  )}`;

  return (
    <div className="relative aspect-video w-full overflow-hidden border-b border-[#262626] bg-[#0a0a0a] select-none">
      {/* Base poster / backdrop artwork */}
      <div className="absolute inset-0">
        {useRemotePoster && remoteImageUrl ? (
          <Image
            src={remoteImageUrl}
            alt={`${item.title} artwork`}
            fill
            priority={priority}
            sizes="(max-width: 768px) 100vw, 720px"
            referrerPolicy="no-referrer"
            onError={() => setFailedPosterUrl(remoteImageUrl)}
            className="object-cover object-center"
          />
        ) : (
          <Image
            src={POSTER_ART_MAP[item.artKey]}
            alt={`${item.title} artwork`}
            fill
            priority={priority}
            sizes="(max-width: 768px) 100vw, 720px"
            referrerPolicy="no-referrer"
            className="object-cover object-center"
          />
        )}
      </div>

      {/* Embedded YouTube trailer player mounted strictly on the centered card */}
      {shouldMountPlayer && safeTrailerKey && (
        <iframe
          ref={iframeRef}
          key={safeTrailerKey}
          src={`${YOUTUBE_EMBED_ORIGIN}/embed/${safeTrailerKey}?autoplay=1&mute=1&enablejsapi=1&playsinline=1&rel=0&modestbranding=1&controls=1&fs=1&loop=1&playlist=${safeTrailerKey}`}
          title={`${item.title} official trailer`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          onLoad={handleIframeLoad}
          className={`absolute inset-0 z-10 h-full w-full ${
            isDragging ? 'pointer-events-none opacity-25' : 'opacity-100'
          }`}
        />
      )}

      {/* Flat dimming overlay for off-center preview cards */}
      {!shouldMountPlayer && (
        <div
          className="pointer-events-none absolute inset-0 z-10 bg-[#0a0a0a]/45"
          aria-hidden="true"
        />
      )}

      {/* Visual confirmation when swiping pauses the trailer */}
      {isCenter && isDragging && (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
          <div className="flex items-center gap-2 border border-[#fafafa] bg-[#0a0a0a] px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-[#fafafa]">
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('carousel.trailerPaused')}</span>
          </div>
        </div>
      )}

      {/* Flat top playback control bar */}
      {isCenter && (
        <div
          className="pointer-events-none absolute inset-x-0 top-3 z-20 flex items-center justify-between px-3"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <div className="pointer-events-auto flex items-center">
            {safeTrailerKey ? (
              <span className="border border-[#262626] bg-[#0a0a0a] px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-[#fafafa]">
                {effectivelyPaused
                  ? t('carousel.trailerPaused')
                  : t('carousel.trailerPlaying')}
              </span>
            ) : (
              <a
                href={youtubeSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#fafafa] bg-[#0a0a0a] px-3 py-1.5 font-mono text-xs uppercase tracking-wider text-[#fafafa] hover:bg-[#fafafa] hover:text-[#0a0a0a] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa]"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('carousel.searchTrailer')}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </div>

          {safeTrailerKey && (
            <div className="pointer-events-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={onTogglePause}
                aria-label={isPaused ? t('carousel.play') : t('carousel.pause')}
                className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center gap-1.5 border border-[#262626] bg-[#0a0a0a] px-3 font-mono text-xs uppercase tracking-wider text-[#fafafa] hover:border-[#fafafa] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa] cursor-pointer"
              >
                {isPaused ? (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">{t('carousel.play')}</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">{t('carousel.pause')}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onToggleMute}
                aria-label={isMuted ? t('carousel.unmute') : t('carousel.mute')}
                className={`inline-flex min-h-[36px] min-w-[36px] items-center justify-center gap-1.5 border px-3 font-mono text-xs uppercase tracking-wider focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa] cursor-pointer ${
                  isMuted
                    ? 'border-[#fafafa] bg-[#fafafa] font-semibold text-[#0a0a0a]'
                    : 'border-[#262626] bg-[#0a0a0a] text-[#fafafa] hover:border-[#fafafa]'
                }`}
              >
                {isMuted ? (
                  <>
                    <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('carousel.unmute')}</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t('carousel.mute')}</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}