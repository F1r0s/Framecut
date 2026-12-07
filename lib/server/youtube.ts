import { findVerifiedTrailerKey } from '../catalog';
import { isValidYoutubeKey } from '../recommender';
import type { MediaKind } from '../types';

const TRAILER_CACHE = new Map<string, string | null>();
const MAX_CACHE_ENTRIES = 300;

function rememberTrailer(cacheKey: string, value: string | null): string | null {
  if (TRAILER_CACHE.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = TRAILER_CACHE.keys().next().value;
    if (oldestKey) TRAILER_CACHE.delete(oldestKey);
  }
  TRAILER_CACHE.set(cacheKey, value);
  return value;
}

/**
 * Extracts the best official trailer videoId from YouTube search HTML payload.
 */
export function extractYoutubeTrailerIdFromHtml(html: string): string | null {
  if (!html) return null;

  // Prefer videoRenderer objects whose title mentions "trailer" or "teaser"
  const rendererMatches = html.matchAll(
    /"videoRenderer":\{"videoId":"([A-Za-z0-9_-]{11})"[\s\S]{0,600}?"title":\{"runs":\[\{"text":"([^"]{1,160})"/g
  );

  let fallbackId: string | null = null;
  for (const match of rendererMatches) {
    const videoId = match[1];
    const videoTitle = (match[2] || '').toLowerCase();
    if (!isValidYoutubeKey(videoId)) continue;

    if (!fallbackId) fallbackId = videoId;

    const looksLikeTrailer =
      videoTitle.includes('official trailer') ||
      videoTitle.includes('trailer') ||
      videoTitle.includes('teaser');
    const looksLikeReview =
      videoTitle.includes('review') ||
      videoTitle.includes('ending explained') ||
      videoTitle.includes('reaction') ||
      videoTitle.includes('breakdown');

    if (looksLikeTrailer && !looksLikeReview) {
      return videoId;
    }
  }

  if (fallbackId) return fallbackId;

  // Last-resort scan for first valid videoId
  const genericMatch = html.match(/"videoId":"([A-Za-z0-9_-]{11})"/);
  if (genericMatch && isValidYoutubeKey(genericMatch[1])) {
    return genericMatch[1];
  }
  return null;
}

async function fetchViaYoutubeSearchPage(query: string): Promise<string | null> {
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(3800),
    });
    if (!res.ok) return null;
    const html = await res.text();
    return extractYoutubeTrailerIdFromHtml(html);
  } catch {
    return null;
  }
}

/**
 * Resolves a real, embeddable YouTube video ID for any movie or TV series so
 * every centered carousel card injects a live YouTube player inside the app.
 */
export async function resolveYoutubeTrailerKey(
  title: string,
  releaseYear?: string | number | null,
  mediaType?: MediaKind
): Promise<string | null> {
  const cleanTitle = title.trim();
  if (!cleanTitle) return null;

  // 1. Instant lookup from curated verified trailer map
  const curated = findVerifiedTrailerKey(cleanTitle, mediaType);
  if (isValidYoutubeKey(curated)) return curated;

  const yearPart =
    releaseYear && String(releaseYear) !== 'TBA' ? String(releaseYear).trim() : '';
  const cacheKey = `${cleanTitle.toLowerCase()}|${yearPart}|${mediaType ?? 'any'}`;
  if (TRAILER_CACHE.has(cacheKey)) {
    return TRAILER_CACHE.get(cacheKey) ?? null;
  }

  const kindWord = mediaType === 'tv' ? 'series' : 'movie';
  const query = [cleanTitle, yearPart, kindWord, 'official trailer']
    .filter(Boolean)
    .join(' ');

  // 2. Server-side public YouTube search resolution (no API key needed)
  const resolved = await fetchViaYoutubeSearchPage(query);
  return rememberTrailer(cacheKey, resolved);
}
