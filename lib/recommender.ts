import { z } from 'zod';
import { getLanguageInstructionName } from './i18n/dictionaries';
import { SUPPORTED_LOCALES } from './i18n/types';
import type {
  ChipCategoryKey,
  LlmSuggestion,
  MediaKind,
  MediaTypeFilter,
  PosterArtKey,
  RecommendApiRequest,
  RecommendationItem,
  SelectedChips,
  WatchProvider,
} from './types';

export const YOUTUBE_KEY_PATTERN = /^[A-Za-z0-9_-]{6,20}$/;

const chipArraySchema = z
  .array(z.string().trim().min(1).max(40))
  .max(10)
  .default([]);

export const selectedChipsSchema = z.object({
  genre: chipArraySchema,
  elements: chipArraySchema,
  mood: chipArraySchema,
  era: chipArraySchema,
});

export const recommendRequestSchema = z
  .object({
    prompt: z.string().trim().max(300).default(''),
    mediaType: z.enum(['movie', 'tv', 'both']).default('both'),
    chips: selectedChipsSchema.default({
      genre: [],
      elements: [],
      mood: [],
      era: [],
    }),
    locale: z.enum(SUPPORTED_LOCALES).default('en'),
  })
  .refine(
    (data) =>
      data.prompt.length > 0 ||
      data.chips.genre.length > 0 ||
      data.chips.elements.length > 0 ||
      data.chips.mood.length > 0 ||
      data.chips.era.length > 0,
    {
      message: 'Enter a description or select at least one filter chip to search.',
      path: ['prompt'],
    }
  );

export function isValidYoutubeKey(key: string | null | undefined): key is string {
  return typeof key === 'string' && YOUTUBE_KEY_PATTERN.test(key);
}

const MOVIE_INTENT_REGEX =
  /\b(movie|movies|film|films|cinema|feature film|flick|flicks)\b/i;
const TV_INTENT_REGEX =
  /\b(series|serie|tv show|tv shows|tv series|show|shows|miniseries|mini-series|limited series|season|seasons|episodes|sitcom|kdrama|k-drama)\b/i;

/**
 * Infers whether the user wants movies or TV series from natural-language cues
 * whenever the format toggle is set to "both". Explicit "movie" or "tv" choices always win.
 */
export function inferMediaTypeFromPrompt(
  prompt: string,
  explicit: MediaTypeFilter
): MediaTypeFilter {
  if (explicit !== 'both') return explicit;
  const trimmed = prompt.trim();
  if (!trimmed) return 'both';

  const wantsMovie = MOVIE_INTENT_REGEX.test(trimmed);
  const wantsTv = TV_INTENT_REGEX.test(trimmed);

  if (wantsMovie && !wantsTv) return 'movie';
  if (wantsTv && !wantsMovie) return 'tv';
  return 'both';
}

/**
 * Wraps carousel index cleanly across the deck length.
 */
export function stepCarouselIndex(
  current: number,
  delta: number,
  total: number
): number {
  if (total <= 0) return 0;
  return (((current + delta) % total) + total) % total;
}

/**
 * Resolves a horizontal drag/swipe gesture into a deck direction:
 * 1 = advance to next card (swiped left)
 * -1 = go to previous card (swiped right)
 * 0 = snap back to center
 */
export function resolveSwipeDirection(
  offsetX: number,
  velocityX: number
): -1 | 0 | 1 {
  const DISTANCE_THRESHOLD = 75;
  const VELOCITY_THRESHOLD = 420;

  if (offsetX <= -DISTANCE_THRESHOLD || velocityX <= -VELOCITY_THRESHOLD) {
    return 1;
  }
  if (offsetX >= DISTANCE_THRESHOLD || velocityX >= VELOCITY_THRESHOLD) {
    return -1;
  }
  return 0;
}

export type YearConstraint =
  | { kind: 'exact'; year: number }
  | { kind: 'range'; min: number; max: number; label: string };

/**
 * Extracts a strict release-year or era constraint from the prompt and chips.
 * An explicit 4-digit year (e.g. "2026", "2024", "1999") takes highest priority.
 */
export function extractYearConstraint(
  prompt: string,
  chips: SelectedChips
): YearConstraint | null {
  // Check explicit 4-digit year in prompt first (avoid matching decade forms like "2020s")
  const explicitYearMatch = prompt.match(/\b(19\d{2}|20[0-2]\d)(?!s)\b/i);
  if (explicitYearMatch) {
    return { kind: 'exact', year: Number(explicitYearMatch[1]) };
  }

  // Check explicit "2026" chip
  if (chips.era.includes('2026')) {
    return { kind: 'exact', year: 2026 };
  }

  if (chips.era.length === 1) {
    const era = chips.era[0];
    if (era === '2020s') return { kind: 'range', min: 2020, max: 2029, label: '2020s' };
    if (era === '2010s') return { kind: 'range', min: 2010, max: 2019, label: '2010s' };
    if (era === 'Classic') return { kind: 'range', min: 1920, max: 2004, label: 'Classic' };
  }

  const decadeMatch = prompt.match(/\b(19\d0|20[0-2]0)s\b/i);
  if (decadeMatch) {
    const start = Number(decadeMatch[1]);
    return { kind: 'range', min: start, max: start + 9, label: `${start}s` };
  }

  return null;
}

export function matchesYearConstraint(
  yearValue: string | number | null | undefined,
  constraint: YearConstraint | null
): boolean {
  if (!constraint) return true;
  if (yearValue === null || yearValue === undefined) return false;
  const match = String(yearValue).match(/\b(19\d{2}|20\d{2})\b/);
  if (!match) return false;
  const year = Number(match[1]);

  if (constraint.kind === 'exact') {
    return year === constraint.year;
  }
  return year >= constraint.min && year <= constraint.max;
}

export function filterByYearConstraint<T extends { releaseYear: string }>(
  items: T[],
  constraint: YearConstraint | null
): T[] {
  if (!constraint) return items;
  return items.filter((item) => matchesYearConstraint(item.releaseYear, constraint));
}

export function createEmptyChips(): SelectedChips {
  return {
    genre: [],
    elements: [],
    mood: [],
    era: [],
  };
}

export function countSelectedChips(chips: SelectedChips): number {
  return (
    chips.genre.length +
    chips.elements.length +
    chips.mood.length +
    chips.era.length
  );
}

export function flattenSelectedChips(chips: SelectedChips): string[] {
  return [
    ...chips.genre,
    ...chips.elements,
    ...chips.mood,
    ...chips.era,
  ];
}

export function toggleChipSelection(
  chips: SelectedChips,
  category: ChipCategoryKey,
  value: string
): { nextChips: SelectedChips; isNowSelected: boolean } {
  const current = chips[category];
  const exists = current.includes(value);
  const nextList = exists
    ? current.filter((item) => item !== value)
    : [...current, value];

  return {
    nextChips: {
      ...chips,
      [category]: nextList,
    },
    isNowSelected: !exists,
  };
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Syncs a clicked micro-category chip cleanly into or out of the natural-language
 * query input while preserving any custom phrasing the user has typed.
 */
export function syncChipIntoPrompt(
  currentPrompt: string,
  chipLabel: string,
  isNowSelected: boolean
): string {
  const trimmed = currentPrompt.trim();
  const escaped = escapeRegExp(chipLabel);
  const hasChipRegex = new RegExp(`(^|[,\\s])${escaped}(?=$|[,\\s])`, 'i');

  if (isNowSelected) {
    if (!trimmed) return chipLabel;
    if (hasChipRegex.test(trimmed)) return trimmed;
    const separator = trimmed.endsWith(',') ? ' ' : ', ';
    return `${trimmed}${separator}${chipLabel}`;
  }

  // Removing chip token cleanly without leaving stray commas or extra spaces
  const removeRegex = new RegExp(
    `(?:,\\s*\\b${escaped}\\b|\\b${escaped}\\b\\s*,\\s*|\\b${escaped}\\b)`,
    'ig'
  );
  return trimmed
    .replace(removeRegex, ' ')
    .replace(/\s*,\s*,\s*/g, ', ')
    .replace(/^\s*,\s*|\s*,\s*$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function buildLlmPrompt(input: RecommendApiRequest): string {
  const mediaLabel =
    input.mediaType === 'movie'
      ? 'Movies ONLY (do not include TV series)'
      : input.mediaType === 'tv'
        ? 'TV Series ONLY (do not include feature movies)'
        : 'A curated mix of Movies and TV Series';

  const chipLines: string[] = [];
  if (input.chips.genre.length > 0) {
    chipLines.push(`Genres: ${input.chips.genre.join(', ')}`);
  }
  if (input.chips.elements.length > 0) {
    chipLines.push(`Sub-genres / Elements: ${input.chips.elements.join(', ')}`);
  }
  if (input.chips.mood.length > 0) {
    chipLines.push(`Mood: ${input.chips.mood.join(', ')}`);
  }
  if (input.chips.era.length > 0) {
    chipLines.push(`Release Year / Era: ${input.chips.era.join(', ')}`);
  }

  const promptLine = input.prompt.trim()
    ? `Natural-language request: "${input.prompt.trim()}"`
    : 'Natural-language request: Match the selected category filters accurately.';

  const yearConstraint = extractYearConstraint(input.prompt, input.chips);
  const yearRule =
    yearConstraint?.kind === 'exact'
      ? `2. STRICT YEAR REQUIREMENT: Every single title MUST have an exact release/premiere year of ${yearConstraint.year}. NEVER include movies or series from ${yearConstraint.year - 1}, ${yearConstraint.year + 1}, or any other year.`
      : yearConstraint?.kind === 'range'
        ? `2. STRICT ERA REQUIREMENT: Every single title MUST have been released between ${yearConstraint.min} and ${yearConstraint.max} (${yearConstraint.label}). Do not include titles outside this range.`
        : '2. Match any release year, decade, or era mentioned in the user prompt or selected chips accurately.';

  const outputLanguage = getLanguageInstructionName(input.locale ?? 'en');
  const languageRule =
    outputLanguage === 'English'
      ? '5. Use the exact canonical English release title and exact 4-digit release year.'
      : `5. Keep "title" as the exact canonical English/IMDb release title for database verification, and write "reason", "overview", and "genres" in ${outputLanguage}.`;

  return [
    'Recommend 8 real, verifiable movies or TV series that strictly satisfy EVERY constraint in the user request.',
    `Format preference: ${mediaLabel}.`,
    `Response language for descriptions and match notes: ${outputLanguage}.`,
    promptLine,
    chipLines.length > 0 ? chipLines.join('\n') : 'Additional filter chips: None.',
    '',
    'Strict accuracy rules:',
    '1. Return ONLY real titles that genuinely exist on IMDb/TMDB. Never invent fictional or rumored titles.',
    yearRule,
    `3. Each "reason" must be 1 concise sentence in ${outputLanguage} (max 28 words) explaining why this specific title matches the prompt and filters.`,
    `4. Each "overview" must be a complete, detailed description in ${outputLanguage} (3 to 5 full sentences, 60 to 120 words) covering premise, characters, and central conflict.`,
    languageRule,
    '6. Return a JSON object with a "recommendations" array containing 6 to 10 items, each having: title, year, mediaType ("movie" or "tv"), reason, overview, genres (array of 2-3 strings), and runtime (e.g. "2h 1m" or "2 Seasons").',
  ].join('\n');
}

export function stripMarkdownCodeFence(text: string): string {
  const trimmed = text.trim();
  const match = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return match ? match[1].trim() : trimmed;
}

function sanitizeSentence(text: string): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return 'Matches your selected mood, themes, and pacing criteria.';
  return cleaned.length > 220 ? `${cleaned.slice(0, 217).trimEnd()}...` : cleaned;
}

export function parseLlmRecommendations(
  rawText: string,
  requestedMediaType: MediaTypeFilter = 'both'
): LlmSuggestion[] {
  const cleaned = stripMarkdownCodeFence(rawText);
  let parsed: unknown;

  try {
    parsed = JSON.parse(cleaned);
  } catch {
    // Attempt to extract the first JSON array or object block
    const arrayStart = cleaned.indexOf('[');
    const arrayEnd = cleaned.lastIndexOf(']');
    const objStart = cleaned.indexOf('{');
    const objEnd = cleaned.lastIndexOf('}');

    if (arrayStart !== -1 && arrayEnd > arrayStart) {
      parsed = JSON.parse(cleaned.slice(arrayStart, arrayEnd + 1));
    } else if (objStart !== -1 && objEnd > objStart) {
      parsed = JSON.parse(cleaned.slice(objStart, objEnd + 1));
    } else {
      return [];
    }
  }

  const rawList: unknown[] = Array.isArray(parsed)
    ? parsed
    : parsed &&
        typeof parsed === 'object' &&
        Array.isArray((parsed as Record<string, unknown>).recommendations)
      ? ((parsed as Record<string, unknown>).recommendations as unknown[])
      : parsed &&
          typeof parsed === 'object' &&
          Array.isArray((parsed as Record<string, unknown>).results)
        ? ((parsed as Record<string, unknown>).results as unknown[])
        : [];

  const seen = new Set<string>();
  const suggestions: LlmSuggestion[] = [];

  for (const entry of rawList) {
    if (!entry || typeof entry !== 'object') continue;
    const record = entry as Record<string, unknown>;
    const rawTitle = typeof record.title === 'string' ? record.title.trim() : '';
    if (!rawTitle || rawTitle.length > 140) continue;

    const rawMedia =
      typeof record.mediaType === 'string'
        ? record.mediaType.toLowerCase().trim()
        : typeof record.type === 'string'
          ? record.type.toLowerCase().trim()
          : '';

    let mediaType: MediaKind =
      rawMedia === 'tv' || rawMedia === 'series' || rawMedia === 'tv series'
        ? 'tv'
        : 'movie';

    if (requestedMediaType === 'movie') mediaType = 'movie';
    if (requestedMediaType === 'tv') mediaType = 'tv';

    const dedupeKey = `${normalizeTitle(rawTitle)}:${mediaType}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    let year: number | null = null;
    if (typeof record.year === 'number' && Number.isFinite(record.year)) {
      const rounded = Math.round(record.year);
      if (rounded >= 1920 && rounded <= 2030) year = rounded;
    } else if (typeof record.year === 'string') {
      const m = record.year.match(/\b(19\d{2}|20\d{2})\b/);
      if (m) year = Number(m[1]);
    }

    const reason = sanitizeSentence(
      typeof record.reason === 'string' ? record.reason : ''
    );
    const overview =
      typeof record.overview === 'string' ? record.overview.trim().slice(0, 1600) : undefined;
    const genres = Array.isArray(record.genres)
      ? record.genres
          .filter((g): g is string => typeof g === 'string' && g.trim().length > 0)
          .map((g) => g.trim())
          .slice(0, 4)
      : undefined;
    const runtime =
      typeof record.runtime === 'string' && record.runtime.trim().length > 0
        ? record.runtime.trim().slice(0, 32)
        : undefined;

    suggestions.push({
      title: rawTitle,
      year,
      mediaType,
      reason,
      overview,
      genres,
      runtime,
    });

    if (suggestions.length >= 10) break;
  }

  return suggestions;
}

export function normalizeTitle(title: string): string {
  return title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/^(the|a|an)\s+/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface TmdbSearchCandidate {
  id: number;
  title?: string;
  original_title?: string;
  name?: string;
  original_name?: string;
  release_date?: string;
  first_air_date?: string;
  popularity?: number;
  vote_count?: number;
  poster_path?: string | null;
}

function getCandidateYear(candidate: TmdbSearchCandidate): number | null {
  const dateStr = candidate.release_date || candidate.first_air_date || '';
  const match = dateStr.match(/^(\d{4})/);
  return match ? Number(match[1]) : null;
}

function computeTokenSimilarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const tokensA = new Set(a.split(' ').filter(Boolean));
  const tokensB = new Set(b.split(' ').filter(Boolean));
  if (tokensA.size === 0 || tokensB.size === 0) return 0;

  let overlap = 0;
  for (const token of tokensA) {
    if (tokensB.has(token)) overlap++;
  }
  return (2 * overlap) / (tokensA.size + tokensB.size);
}

/**
 * Verifies an LLM title against real TMDB search candidates.
 * Returns null if no candidate is a trustworthy match (filters out hallucinations).
 */
export function findBestTmdbMatch(
  suggestion: Pick<LlmSuggestion, 'title' | 'year'>,
  candidates: TmdbSearchCandidate[]
): TmdbSearchCandidate | null {
  const targetNorm = normalizeTitle(suggestion.title);
  if (!targetNorm || candidates.length === 0) return null;

  let best: { candidate: TmdbSearchCandidate; score: number } | null = null;

  for (const candidate of candidates) {
    const names = [
      candidate.title,
      candidate.original_title,
      candidate.name,
      candidate.original_name,
    ].filter((n): n is string => Boolean(n && n.trim()));

    let bestNameSim = 0;
    for (const name of names) {
      const norm = normalizeTitle(name);
      if (norm === targetNorm) {
        bestNameSim = 1;
        break;
      }
      const sim = computeTokenSimilarity(targetNorm, norm);
      if (sim > bestNameSim) bestNameSim = sim;
    }

    // Reject weak/hallucinated matches
    if (bestNameSim < 0.72) continue;

    const candYear = getCandidateYear(candidate);
    let yearBonus = 0;
    if (suggestion.year && candYear) {
      const diff = Math.abs(suggestion.year - candYear);
      if (diff === 0) yearBonus = 0.25;
      else if (diff === 1) yearBonus = 0.15;
      else if (diff <= 2) yearBonus = 0.05;
      else if (bestNameSim < 1) {
        // Year is far off and title isn't an exact match -> likely different work
        continue;
      } else {
        yearBonus = -0.15;
      }
    }

    const popularityBonus = Math.min((candidate.popularity ?? 0) / 500, 0.1);
    const totalScore = bestNameSim + yearBonus + popularityBonus;

    if (!best || totalScore > best.score) {
      best = { candidate, score: totalScore };
    }
  }

  return best ? best.candidate : null;
}

export interface TmdbVideoItem {
  key?: string;
  site?: string;
  type?: string;
  official?: boolean;
}

export function selectBestTrailerKey(videos: TmdbVideoItem[] | undefined): string | null {
  if (!videos || videos.length === 0) return null;

  const youtubeValid = videos.filter(
    (v) =>
      v.site === 'YouTube' &&
      typeof v.key === 'string' &&
      YOUTUBE_KEY_PATTERN.test(v.key)
  );

  if (youtubeValid.length === 0) return null;

  const officialTrailer = youtubeValid.find(
    (v) => v.type === 'Trailer' && v.official === true
  );
  if (officialTrailer?.key) return officialTrailer.key;

  const anyTrailer = youtubeValid.find((v) => v.type === 'Trailer');
  if (anyTrailer?.key) return anyTrailer.key;

  const officialTeaser = youtubeValid.find(
    (v) => v.type === 'Teaser' && v.official === true
  );
  if (officialTeaser?.key) return officialTeaser.key;

  return youtubeValid[0]?.key ?? null;
}

export interface TmdbProviderRaw {
  provider_id: number;
  provider_name: string;
  logo_path?: string | null;
}

export interface TmdbWatchProvidersRegion {
  link?: string;
  flatrate?: TmdbProviderRaw[];
  rent?: TmdbProviderRaw[];
  buy?: TmdbProviderRaw[];
}

export function extractWatchProviders(
  results: Record<string, TmdbWatchProvidersRegion> | undefined,
  preferredRegion = 'US'
): { providers: WatchProvider[]; link: string | null } {
  if (!results) return { providers: [], link: null };

  const regionData =
    results[preferredRegion] ||
    results.GB ||
    results.CA ||
    Object.values(results)[0];

  if (!regionData) return { providers: [], link: null };

  const providers: WatchProvider[] = [];
  const seen = new Set<string>();

  const pushGroup = (
    list: TmdbProviderRaw[] | undefined,
    type: 'stream' | 'rent' | 'buy'
  ) => {
    if (!list) return;
    for (const item of list) {
      if (!item.provider_name) continue;
      const key = `${item.provider_id}:${type}`;
      if (seen.has(key)) continue;
      seen.add(key);
      providers.push({
        id: item.provider_id,
        name: item.provider_name,
        logoUrl: item.logo_path
          ? `https://image.tmdb.org/t/p/w92${item.logo_path}`
          : null,
        type,
      });
    }
  };

  pushGroup(regionData.flatrate, 'stream');
  pushGroup(regionData.rent, 'rent');
  pushGroup(regionData.buy, 'buy');

  const safeLink =
    typeof regionData.link === 'string' && regionData.link.startsWith('https://')
      ? regionData.link
      : null;

  return { providers: providers.slice(0, 12), link: safeLink };
}

export function formatRuntime(
  runtimeMinutes: number | null | undefined,
  mediaType: MediaKind,
  seasonsCount?: number | null
): string | null {
  if (mediaType === 'tv') {
    if (seasonsCount && seasonsCount > 0) {
      return seasonsCount === 1 ? '1 Season' : `${seasonsCount} Seasons`;
    }
    if (runtimeMinutes && runtimeMinutes > 0) {
      return `${runtimeMinutes}m / ep`;
    }
    return null;
  }

  if (!runtimeMinutes || runtimeMinutes <= 0) return null;
  const hours = Math.floor(runtimeMinutes / 60);
  const mins = runtimeMinutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

export function pickArtKeyForGenres(
  genres: string[],
  contextText = ''
): PosterArtKey {
  const combined = `${genres.join(' ')} ${contextText}`.toLowerCase();
  if (combined.includes('zombie') || combined.includes('survival') || combined.includes('horror')) {
    return 'zombie';
  }
  if (combined.includes('time travel') || combined.includes('sci-fi') || combined.includes('science fiction')) {
    return 'scifi';
  }
  if (combined.includes('heist') || combined.includes('shooter') || combined.includes('action')) {
    return 'heist';
  }
  if (combined.includes('twist') || combined.includes('mind-bending') || combined.includes('mystery') || combined.includes('thriller')) {
    return 'thriller';
  }
  if (combined.includes('comedy') || combined.includes('feel-good')) {
    return 'feelgood';
  }
  return 'crime';
}

function matchesEra(yearStr: string, era: string): boolean {
  const year = Number(yearStr);
  if (!Number.isFinite(year)) return false;
  if (era === '2026') return year === 2026;
  if (era === '2020s') return year >= 2020 && year <= 2029;
  if (era === '2010s') return year >= 2010 && year <= 2019;
  if (era === 'Classic') return year < 2005;
  return true;
}

export function filterCatalogItems(
  items: RecommendationItem[],
  mediaType: MediaTypeFilter,
  chips: SelectedChips,
  searchQuery = ''
): RecommendationItem[] {
  const queryTerms = searchQuery
    .toLowerCase()
    .split(/[\s,]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 2);

  return items.filter((item) => {
    if (mediaType !== 'both' && item.mediaType !== mediaType) return false;

    const searchable = [
      item.title,
      item.overview,
      item.reason,
      ...item.genres,
      ...(item.tags ?? []),
    ]
      .join(' ')
      .toLowerCase();

    if (
      chips.genre.length > 0 &&
      !chips.genre.some((g) => searchable.includes(g.toLowerCase()))
    ) {
      return false;
    }

    if (
      chips.elements.length > 0 &&
      !chips.elements.some((el) => searchable.includes(el.toLowerCase()))
    ) {
      return false;
    }

    if (
      chips.mood.length > 0 &&
      !chips.mood.some((m) => searchable.includes(m.toLowerCase()))
    ) {
      return false;
    }

    if (
      chips.era.length > 0 &&
      !chips.era.some((era) => matchesEra(item.releaseYear, era))
    ) {
      return false;
    }

    if (queryTerms.length > 0) {
      const matchedTerms = queryTerms.filter((term) => searchable.includes(term));
      if (matchedTerms.length === 0) return false;
    }

    return true;
  });
}

export interface OmdbRawResponse {
  Response?: string;
  Error?: string;
  Title?: string;
  Year?: string;
  Runtime?: string;
  Genre?: string;
  Plot?: string;
  Poster?: string;
  imdbRating?: string;
  imdbVotes?: string;
  imdbID?: string;
  Type?: string;
  totalSeasons?: string;
}

const IMDB_ID_PATTERN = /^tt\d{5,12}$/;
const ALLOWED_OMDB_POSTER_HOSTS = new Set([
  'm.media-amazon.com',
  'ia.media-imdb.com',
  'img.omdbapi.com',
]);

export function sanitizeOmdbPosterUrl(rawPoster: string | undefined): string | null {
  if (!rawPoster || rawPoster === 'N/A') return null;
  const normalized = rawPoster.replace(/^http:\/\//i, 'https://').trim();
  try {
    const parsed = new URL(normalized);
    if (parsed.protocol !== 'https:') return null;
    if (!ALLOWED_OMDB_POSTER_HOSTS.has(parsed.hostname.toLowerCase())) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Verifies an OMDb API payload against an LLM suggestion and normalizes it.
 * Returns null if the title does not exist in OMDb or does not closely match.
 */
export function parseOmdbResponse(
  raw: OmdbRawResponse | null | undefined,
  suggestion: LlmSuggestion
): Omit<RecommendationItem, 'trailerKey' | 'watchProviders'> | null {
  if (!raw || raw.Response !== 'True' || !raw.Title) return null;

  const targetNorm = normalizeTitle(suggestion.title);
  const actualNorm = normalizeTitle(raw.Title);
  const similarity = computeTokenSimilarity(targetNorm, actualNorm);
  if (similarity < 0.72) return null;

  const yearMatch = (raw.Year || '').match(/\b(19\d{2}|20\d{2})\b/);
  const releaseYear = yearMatch
    ? yearMatch[1]
    : suggestion.year
      ? String(suggestion.year)
      : 'TBA';

  const mediaType: MediaKind =
    raw.Type === 'series' ? 'tv' : raw.Type === 'movie' ? 'movie' : suggestion.mediaType;

  const parsedRating =
    raw.imdbRating && raw.imdbRating !== 'N/A' ? Number(raw.imdbRating) : NaN;
  const rating =
    Number.isFinite(parsedRating) && parsedRating > 0
      ? Math.round(parsedRating * 10) / 10
      : null;

  const parsedVotes =
    raw.imdbVotes && raw.imdbVotes !== 'N/A'
      ? Number(raw.imdbVotes.replace(/,/g, ''))
      : NaN;
  const voteCount = Number.isFinite(parsedVotes) ? parsedVotes : null;

  const runtimeMinsMatch = (raw.Runtime || '').match(/^(\d+)\s*min/i);
  const seasonsNum =
    raw.totalSeasons && raw.totalSeasons !== 'N/A' ? Number(raw.totalSeasons) : null;
  const runtime = formatRuntime(
    runtimeMinsMatch ? Number(runtimeMinsMatch[1]) : null,
    mediaType,
    Number.isFinite(seasonsNum) ? seasonsNum : null
  );

  const genres =
    raw.Genre && raw.Genre !== 'N/A'
      ? raw.Genre.split(',')
          .map((g) => g.trim())
          .filter(Boolean)
      : suggestion.genres ?? [];

  const overview =
    raw.Plot && raw.Plot !== 'N/A'
      ? raw.Plot.trim()
      : suggestion.overview || 'No synopsis available from OMDb.';

  const safeImdbId =
    raw.imdbID && IMDB_ID_PATTERN.test(raw.imdbID.trim())
      ? raw.imdbID.trim()
      : null;

  return {
    id: safeImdbId
      ? `omdb-${safeImdbId}`
      : `omdb-${mediaType}-${actualNorm.replace(/\s+/g, '-')}`,
    tmdbId: null,
    imdbId: safeImdbId,
    title: raw.Title.trim(),
    mediaType,
    releaseYear,
    rating,
    ratingSource: 'IMDb',
    voteCount,
    runtime: runtime ?? suggestion.runtime ?? null,
    overview,
    genres,
    reason: suggestion.reason,
    posterUrl: sanitizeOmdbPosterUrl(raw.Poster),
    backdropUrl: null,
    artKey: pickArtKeyForGenres(genres, `${raw.Title} ${suggestion.reason}`),
    watchLink: safeImdbId
      ? `https://www.imdb.com/title/${safeImdbId}/`
      : `https://www.imdb.com/find/?q=${encodeURIComponent(raw.Title.trim())}`,
    verifiedByTmdb: true,
  };
}

