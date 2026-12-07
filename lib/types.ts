import type { Locale } from './i18n/types';

export type MediaTypeFilter = 'movie' | 'tv' | 'both';
export type MediaKind = 'movie' | 'tv';
export type ChipCategoryKey = 'genre' | 'elements' | 'mood' | 'era';
export type PosterArtKey = 'zombie' | 'scifi' | 'heist' | 'thriller' | 'crime' | 'feelgood';

export interface SelectedChips {
  genre: string[];
  elements: string[];
  mood: string[];
  era: string[];
}

export interface WatchProvider {
  id: number;
  name: string;
  logoUrl: string | null;
  type: 'stream' | 'rent' | 'buy';
}

export interface LlmSuggestion {
  title: string;
  year: number | null;
  mediaType: MediaKind;
  reason: string;
  overview?: string;
  genres?: string[];
  runtime?: string;
}

export interface RecommendationItem {
  id: string;
  tmdbId: number | null;
  imdbId?: string | null;
  title: string;
  mediaType: MediaKind;
  releaseYear: string;
  rating: number | null;
  ratingSource?: 'TMDB' | 'IMDb';
  voteCount: number | null;
  runtime: string | null;
  overview: string;
  genres: string[];
  reason: string;
  posterUrl: string | null;
  backdropUrl: string | null;
  artKey: PosterArtKey;
  trailerKey: string | null;
  watchProviders: WatchProvider[];
  watchLink: string | null;
  verifiedByTmdb: boolean;
  tags?: string[];
}

export interface RecommendApiRequest {
  prompt: string;
  mediaType: MediaTypeFilter;
  chips: SelectedChips;
  locale?: Locale;
}

export interface RecommendApiResponse {
  results: RecommendationItem[];
  providerUsed: 'gemini' | 'groq';
  tmdbMode: 'live' | 'omdb' | 'catalog';
  tmdbVerifiedCount: number;
  filteredOutCount: number;
  notice?: string;
}

export interface CuratedCollection {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  editorialIntro: string;
  artKey: PosterArtKey;
  mediaType: MediaTypeFilter;
  presetPrompt: string;
  presetChips: SelectedChips;
  itemIds: string[];
}
