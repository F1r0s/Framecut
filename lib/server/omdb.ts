import type { Locale } from '../i18n/types';
import type { LlmSuggestion, RecommendationItem } from '../types';
import {
  matchesYearConstraint,
  parseOmdbResponse,
  type OmdbRawResponse,
  type YearConstraint,
} from '../recommender';
import { findCatalogMatchByTitle } from '../catalog';
import { resolveYoutubeTrailerKey } from './youtube';

const OMDB_BASE_URL = 'https://www.omdbapi.com/';

export function isOmdbConfigured(): boolean {
  return Boolean(process.env.OMDB_API_KEY && process.env.OMDB_API_KEY.trim());
}

async function fetchOmdbByTitle(
  title: string,
  mediaType: 'movie' | 'tv',
  year?: number | null
): Promise<OmdbRawResponse | null> {
  const apiKey = process.env.OMDB_API_KEY?.trim();
  if (!apiKey) return null;

  const url = new URL(OMDB_BASE_URL);
  url.searchParams.set('apikey', apiKey);
  url.searchParams.set('t', title);
  url.searchParams.set('type', mediaType === 'tv' ? 'series' : 'movie');
  url.searchParams.set('plot', 'full');
  if (year) {
    url.searchParams.set('y', String(year));
  }

  try {
    const res = await fetch(url.toString(), {
      headers: { Accept: 'application/json' },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4500),
    });

    if (!res.ok) return null;
    return (await res.json()) as OmdbRawResponse;
  } catch {
    return null;
  }
}

async function verifySingleWithOmdb(
  suggestion: LlmSuggestion,
  yearConstraint: YearConstraint | null = null,
  locale: Locale = 'en'
): Promise<RecommendationItem | null> {
  const exactYear =
    yearConstraint?.kind === 'exact' ? yearConstraint.year : suggestion.year;

  let raw = await fetchOmdbByTitle(
    suggestion.title,
    suggestion.mediaType,
    exactYear
  );

  // Only retry without year constraint when no strict exact year was requested
  if ((!raw || raw.Response !== 'True') && suggestion.year && yearConstraint?.kind !== 'exact') {
    raw = await fetchOmdbByTitle(suggestion.title, suggestion.mediaType, null);
  }

  const verifiedBase = parseOmdbResponse(raw, suggestion);
  if (!verifiedBase) return null;

  // Strictly reject titles that do not match the user's requested release year/era
  if (!matchesYearConstraint(verifiedBase.releaseYear, yearConstraint)) {
    return null;
  }

  // Keep localized LLM descriptions for non-English requests; otherwise prefer the longer full plot
  const preferLocalized = locale !== 'en' && Boolean(suggestion.overview?.trim());
  const fullOverview = preferLocalized
    ? suggestion.overview!.trim()
    : suggestion.overview &&
        suggestion.overview.length > verifiedBase.overview.length + 40
      ? suggestion.overview
      : verifiedBase.overview;

  const genres =
    locale !== 'en' && suggestion.genres && suggestion.genres.length > 0
      ? suggestion.genres
      : verifiedBase.genres;

  const catalogBonus = findCatalogMatchByTitle(
    verifiedBase.title,
    verifiedBase.mediaType
  );

  // Resolve a genuine embeddable YouTube trailer ID for every verified title
  const trailerKey =
    catalogBonus?.trailerKey ??
    (await resolveYoutubeTrailerKey(
      verifiedBase.title,
      verifiedBase.releaseYear,
      verifiedBase.mediaType
    ));

  return {
    ...verifiedBase,
    genres,
    overview: fullOverview,
    trailerKey,
    watchProviders: catalogBonus?.watchProviders ?? [],
  };
}

export async function enrichSuggestionsWithOmdb(
  suggestions: LlmSuggestion[],
  yearConstraint: YearConstraint | null = null,
  locale: Locale = 'en'
): Promise<{
  items: RecommendationItem[];
  verifiedCount: number;
  filteredOutCount: number;
}> {
  const settled = await Promise.all(
    suggestions.map((item) => verifySingleWithOmdb(item, yearConstraint, locale))
  );

  const verified: RecommendationItem[] = [];
  const seenIds = new Set<string>();
  let filteredOutCount = 0;

  for (const item of settled) {
    if (!item) {
      filteredOutCount++;
      continue;
    }
    if (seenIds.has(item.id)) continue;
    seenIds.add(item.id);
    verified.push(item);
  }

  return {
    items: verified,
    verifiedCount: verified.length,
    filteredOutCount,
  };
}
