import type { Locale } from '../i18n/types';
import type { LlmSuggestion, RecommendationItem } from '../types';
import {
  matchesYearConstraint,
  pickArtKeyForGenres,
  type YearConstraint,
} from '../recommender';
import { findCatalogMatchByTitle } from '../catalog';
import { enrichSuggestionsWithOmdb, isOmdbConfigured } from './omdb';
import { resolveYoutubeTrailerKey } from './youtube';

export interface EnrichmentResult {
  items: RecommendationItem[];
  tmdbMode: 'omdb' | 'catalog';
  tmdbVerifiedCount: number;
  filteredOutCount: number;
  notice?: string;
}

export async function enrichSuggestionsWithTmdb(
  suggestions: LlmSuggestion[],
  yearConstraint: YearConstraint | null = null,
  locale: Locale = 'en'
): Promise<EnrichmentResult> {
  if (isOmdbConfigured()) {
    const omdbResult = await enrichSuggestionsWithOmdb(
      suggestions,
      yearConstraint,
      locale
    );
    return {
      items: omdbResult.items,
      tmdbMode: 'omdb',
      tmdbVerifiedCount: omdbResult.verifiedCount,
      filteredOutCount: omdbResult.filteredOutCount,
    };
  }

  // Fallback when OMDB_API_KEY is not set: enrich matches from our curated catalog
  // and resolve live YouTube trailers while enforcing strict release-year rules.
  let verifiedCount = 0;
  const filteredSuggestions = yearConstraint
    ? suggestions.filter((s) => matchesYearConstraint(s.year, yearConstraint))
    : suggestions;

  const items = await Promise.all(
    filteredSuggestions.map(async (suggestion, index): Promise<RecommendationItem> => {
      const catalogMatch = findCatalogMatchByTitle(
        suggestion.title,
        suggestion.mediaType
      );

      if (
        catalogMatch &&
        matchesYearConstraint(catalogMatch.releaseYear, yearConstraint)
      ) {
        verifiedCount++;
        const preferLocalized = locale !== 'en' && Boolean(suggestion.overview?.trim());
        const fullOverview = preferLocalized
          ? suggestion.overview!.trim()
          : suggestion.overview &&
              suggestion.overview.length > catalogMatch.overview.length + 40
            ? suggestion.overview
            : catalogMatch.overview;
        return {
          ...catalogMatch,
          genres:
            locale !== 'en' && suggestion.genres && suggestion.genres.length > 0
              ? suggestion.genres
              : catalogMatch.genres,
          overview: fullOverview,
          reason: suggestion.reason,
        };
      }

      const genres = suggestion.genres ?? [];
      const releaseYear = suggestion.year ? String(suggestion.year) : 'TBA';
      const trailerKey = await resolveYoutubeTrailerKey(
        suggestion.title,
        releaseYear,
        suggestion.mediaType
      );

      return {
        id: `ai-${suggestion.mediaType}-${index}-${suggestion.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        tmdbId: null,
        title: suggestion.title,
        mediaType: suggestion.mediaType,
        releaseYear,
        rating: null,
        voteCount: null,
        runtime: suggestion.runtime ?? null,
        overview:
          suggestion.overview || 'Full synopsis unavailable for this title.',
        genres,
        reason: suggestion.reason,
        posterUrl: null,
        backdropUrl: null,
        artKey: pickArtKeyForGenres(genres, `${suggestion.title} ${suggestion.reason}`),
        trailerKey,
        watchProviders: [],
        watchLink: `https://www.imdb.com/find/?q=${encodeURIComponent(suggestion.title)}`,
        verifiedByTmdb: false,
      };
    })
  );

  return {
      items,
      tmdbMode: 'catalog',
      tmdbVerifiedCount: verifiedCount,
      filteredOutCount: suggestions.length - filteredSuggestions.length,
      notice:
        'Set OMDB_API_KEY in environment variables to enable live IMDb posters, ratings, and full plots.',
    };
}
