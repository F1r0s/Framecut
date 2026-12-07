import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLlmPrompt,
  countSelectedChips,
  createEmptyChips,
  extractWatchProviders,
  extractYearConstraint,
  filterByYearConstraint,
  filterCatalogItems,
  findBestTmdbMatch,
  formatRuntime,
  inferMediaTypeFromPrompt,
  isValidYoutubeKey,
  matchesYearConstraint,
  normalizeTitle,
  parseLlmRecommendations,
  parseOmdbResponse,
  recommendRequestSchema,
  resolveSwipeDirection,
  selectBestTrailerKey,
  stepCarouselIndex,
  syncChipIntoPrompt,
  toggleChipSelection,
} from './recommender';
import { VERIFIED_CATALOG, findVerifiedTrailerKey } from './catalog';
import { EDITORIAL_COLLECTIONS, getCollectionItems } from './collections';
import {
  ALL_TRANSLATION_KEYS,
  DEFAULT_DICTIONARIES,
  formatTranslation,
  mergeDictionary,
} from './i18n/dictionaries';
import { resolveLocale, sanitizeI18nConfig } from './i18n/store';
import { SUPPORTED_LOCALES } from './i18n/types';
import { extractYoutubeTrailerIdFromHtml } from './server/youtube';

test('recommendRequestSchema rejects completely empty requests and accepts prompt or chips', () => {
  const empty = recommendRequestSchema.safeParse({
    prompt: '   ',
    mediaType: 'both',
    chips: createEmptyChips(),
  });
  assert.equal(empty.success, false);

  const chipOnly = recommendRequestSchema.safeParse({
    prompt: '',
    mediaType: 'movie',
    chips: { genre: ['Action'], elements: ['Zombies'], mood: [], era: ['2026'] },
  });
  assert.equal(chipOnly.success, true);
});

test('toggleChipSelection and syncChipIntoPrompt append and cleanly remove chips', () => {
  const start = createEmptyChips();
  const { nextChips: afterAdd, isNowSelected } = toggleChipSelection(start, 'elements', 'Zombies');
  assert.equal(isNowSelected, true);
  assert.equal(countSelectedChips(afterAdd), 1);

  const query1 = syncChipIntoPrompt('', 'Zombies', true);
  assert.equal(query1, 'Zombies');

  const query2 = syncChipIntoPrompt('action shooter movie', 'Zombies', true);
  assert.equal(query2, 'action shooter movie, Zombies');

  const query3 = syncChipIntoPrompt(query2, 'Zombies', false);
  assert.equal(query3, 'action shooter movie');
});

test('parseLlmRecommendations parses fenced JSON and deduplicates titles', () => {
  const raw = [
    '```json',
    JSON.stringify({
      recommendations: [
        {
          title: 'Train to Busan',
          year: 2016,
          mediaType: 'movie',
          reason: 'Relentless zombie survival set on a speeding train.',
        },
        {
          title: 'Train to Busan',
          year: 2016,
          mediaType: 'movie',
          reason: 'Duplicate entry should be ignored.',
        },
        {
          title: 'The Last of Us',
          year: 2023,
          mediaType: 'tv',
          reason: 'Gritty infected survival drama.',
        },
      ],
    }),
    '```',
  ].join('\n');

  const parsed = parseLlmRecommendations(raw, 'both');
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].title, 'Train to Busan');
  assert.equal(parsed[1].mediaType, 'tv');
});

test('findBestTmdbMatch matches exact/close titles and filters out hallucinations', () => {
  const candidates = [
    { id: 101, title: 'Train to Busan', release_date: '2016-07-20', popularity: 82 },
    { id: 202, title: 'Busan Express Documentary', release_date: '2011-03-01', popularity: 5 },
  ];

  const match = findBestTmdbMatch({ title: 'Train to Busan', year: 2016 }, candidates);
  assert.equal(match?.id, 101);

  const hallucination = findBestTmdbMatch(
    { title: 'Cyber Zombie Assault 9000', year: 2026 },
    candidates
  );
  assert.equal(hallucination, null);
  assert.equal(normalizeTitle('The Matrix!'), 'matrix');
});

test('parseOmdbResponse verifies valid IMDb titles and filters hallucinations', () => {
  const verified = parseOmdbResponse(
    {
      Response: 'True',
      Title: 'Guardians of the Galaxy Vol. 2',
      Year: '2017',
      Runtime: '136 min',
      Genre: 'Action, Adventure, Comedy',
      Plot: 'The Guardians struggle to keep together as a team.',
      Poster: 'https://m.media-amazon.com/images/M/example.jpg',
      imdbRating: '7.6',
      imdbVotes: '780,120',
      imdbID: 'tt3896198',
      Type: 'movie',
    },
    {
      title: 'Guardians of the Galaxy Vol. 2',
      year: 2017,
      mediaType: 'movie',
      reason: 'High-energy sci-fi action comedy.',
    }
  );
  assert.ok(verified);
  assert.equal(verified?.rating, 7.6);
  assert.equal(verified?.ratingSource, 'IMDb');
  assert.equal(verified?.runtime, '2h 16m');
  assert.equal(verified?.watchLink, 'https://www.imdb.com/title/tt3896198/');

  const rejected = parseOmdbResponse(
    { Response: 'False', Error: 'Movie not found!' },
    {
      title: 'Fake Zombie Shooter 2099',
      year: 2026,
      mediaType: 'movie',
      reason: 'Hallucinated entry.',
    }
  );
  assert.equal(rejected, null);
});

test('selectBestTrailerKey prefers official YouTube trailers and blocks malformed keys', () => {
  const key = selectBestTrailerKey([
    { key: 'bad key with spaces!', site: 'YouTube', type: 'Trailer', official: true },
    { key: 'teaserKey01', site: 'YouTube', type: 'Teaser', official: true },
    { key: 'pyWuHv2-Abk', site: 'YouTube', type: 'Trailer', official: true },
    { key: 'vimeo12345', site: 'Vimeo', type: 'Trailer', official: true },
  ]);
  assert.equal(key, 'pyWuHv2-Abk');
});

test('extractWatchProviders returns deduplicated streaming/rent/buy entries and safe links', () => {
  const { providers, link } = extractWatchProviders(
    {
      US: {
        link: 'https://www.themoviedb.org/movie/396535/watch',
        flatrate: [
          { provider_id: 8, provider_name: 'Netflix', logo_path: '/netflix.jpg' },
          { provider_id: 8, provider_name: 'Netflix', logo_path: '/netflix.jpg' },
        ],
        rent: [{ provider_id: 2, provider_name: 'Apple TV', logo_path: '/apple.jpg' }],
      },
    },
    'US'
  );

  assert.equal(providers.length, 2);
  assert.equal(providers[0].type, 'stream');
  assert.equal(providers[0].logoUrl, 'https://image.tmdb.org/t/p/w92/netflix.jpg');
  assert.equal(link, 'https://www.themoviedb.org/movie/396535/watch');
});

test('formatRuntime, buildLlmPrompt, and filterCatalogItems work deterministically', () => {
  assert.equal(formatRuntime(118, 'movie'), '1h 58m');
  assert.equal(formatRuntime(50, 'tv', 3), '3 Seasons');

  const promptText = buildLlmPrompt({
    prompt: 'action shooter movie with zombies from 2026',
    mediaType: 'movie',
    chips: { genre: ['Action'], elements: ['Zombies'], mood: ['Dark'], era: ['2026'] },
  });
  assert.match(promptText, /Movies ONLY/);
  assert.match(promptText, /Zombies/);

  const zombieMovies = filterCatalogItems(
    VERIFIED_CATALOG,
    'movie',
    { genre: ['Action'], elements: ['Zombies'], mood: [], era: [] },
    ''
  );
  assert.ok(zombieMovies.length >= 3);
  assert.ok(zombieMovies.every((m) => m.mediaType === 'movie'));
});

test('inferMediaTypeFromPrompt detects movie vs TV cues while honoring explicit toggles', () => {
  assert.equal(inferMediaTypeFromPrompt('action shooter movie with zombies', 'both'), 'movie');
  assert.equal(inferMediaTypeFromPrompt('dark sci-fi series with time travel', 'both'), 'tv');
  assert.equal(inferMediaTypeFromPrompt('heist thriller serie from 2020s', 'both'), 'tv');
  assert.equal(inferMediaTypeFromPrompt('fast paced zombie survival', 'both'), 'both');
  // Explicit toggle always takes precedence
  assert.equal(inferMediaTypeFromPrompt('best zombie movie', 'tv'), 'tv');
  assert.equal(inferMediaTypeFromPrompt('bingeable tv series', 'movie'), 'movie');
});

test('stepCarouselIndex wraps modulo cleanly and resolveSwipeDirection handles drag thresholds', () => {
  assert.equal(stepCarouselIndex(0, 1, 5), 1);
  assert.equal(stepCarouselIndex(4, 1, 5), 0);
  assert.equal(stepCarouselIndex(0, -1, 5), 4);
  assert.equal(stepCarouselIndex(2, 1, 0), 0);

  assert.equal(resolveSwipeDirection(-95, 0), 1);
  assert.equal(resolveSwipeDirection(95, 0), -1);
  assert.equal(resolveSwipeDirection(-20, -500), 1);
  assert.equal(resolveSwipeDirection(20, 500), -1);
  assert.equal(resolveSwipeDirection(30, 100), 0);
});

test('findVerifiedTrailerKey and isValidYoutubeKey return valid trailer IDs', () => {
  const key = findVerifiedTrailerKey('Dune: Part Two', 'movie');
  assert.equal(key, 'Way9Dexny3w');
  assert.equal(isValidYoutubeKey(key), true);
  assert.equal(isValidYoutubeKey('invalid key!'), false);
  assert.equal(findVerifiedTrailerKey('28 Years Later', 'movie'), 'mcvLKldPM08');
});

test('extractYearConstraint and filterByYearConstraint strictly enforce exact years like 2026', () => {
  const fromPrompt = extractYearConstraint('action shooter movie from 2026', createEmptyChips());
  assert.deepEqual(fromPrompt, { kind: 'exact', year: 2026 });

  const fromChip = extractYearConstraint('dark thriller', {
    genre: [],
    elements: [],
    mood: [],
    era: ['2026'],
  });
  assert.deepEqual(fromChip, { kind: 'exact', year: 2026 });

  const decadeConstraint = extractYearConstraint('sci-fi from 2010s', createEmptyChips());
  assert.deepEqual(decadeConstraint, { kind: 'range', min: 2010, max: 2019, label: '2010s' });

  assert.equal(matchesYearConstraint('2026', fromPrompt), true);
  assert.equal(matchesYearConstraint('2025', fromPrompt), false);

  const filtered = filterByYearConstraint(
    [
      { title: '2025 Film', releaseYear: '2025' },
      { title: '2026 Film', releaseYear: '2026' },
    ],
    fromPrompt
  );
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].title, '2026 Film');
});

test('extractYoutubeTrailerIdFromHtml prefers official trailer video IDs over reviews', () => {
  const sampleHtml = [
    '"videoRenderer":{"videoId":"rev12345678","title":{"runs":[{"text":"Movie Ending Explained Review"}]}}',
    '"videoRenderer":{"videoId":"-sAOWhvheK8","title":{"runs":[{"text":"Thunderbolts* | Official Trailer"}]}}',
  ].join(',');
  assert.equal(extractYoutubeTrailerIdFromHtml(sampleHtml), '-sAOWhvheK8');
});

test('recommendRequestSchema validates locale and buildLlmPrompt includes target language instructions', () => {
  const validFr = recommendRequestSchema.safeParse({
    prompt: 'film thriller sombre',
    mediaType: 'movie',
    chips: createEmptyChips(),
    locale: 'fr',
  });
  assert.equal(validFr.success, true);

  const invalidLocale = recommendRequestSchema.safeParse({
    prompt: 'action movie',
    mediaType: 'movie',
    chips: createEmptyChips(),
    locale: 'de',
  });
  assert.equal(invalidLocale.success, false);

  const frPrompt = buildLlmPrompt({
    prompt: 'thriller sombre',
    mediaType: 'movie',
    chips: createEmptyChips(),
    locale: 'fr',
  });
  assert.match(frPrompt, /French/);
  assert.match(frPrompt, /canonical English\/IMDb release title/);
});

test('i18n dictionaries maintain full key parity across en/es/fr/pt and apply overrides safely', () => {
  for (const locale of SUPPORTED_LOCALES) {
    const dict = DEFAULT_DICTIONARIES[locale];
    for (const key of ALL_TRANSLATION_KEYS) {
      assert.equal(typeof dict[key], 'string', `Missing key ${key} in ${locale}`);
      assert.ok(dict[key].trim().length > 0, `Empty key ${key} in ${locale}`);
    }
  }

  const merged = mergeDictionary('es', {
    'home.recommend': 'Explorar ahora',
    'home.reset': '   ',
  });
  assert.equal(merged['home.recommend'], 'Explorar ahora');
  assert.equal(merged['home.reset'], DEFAULT_DICTIONARIES.es['home.reset']);
  assert.equal(
    formatTranslation(DEFAULT_DICTIONARIES.pt['api.noResultsExactYear'], { year: 2026 }),
    'Nenhum título verificado de 2026 correspondeu a esta consulta.'
  );
});

test('sanitizeI18nConfig and resolveLocale enforce active locales and fallback safely', () => {
  const sanitized = sanitizeI18nConfig({
    defaultLocale: 'fr',
    enabledLocales: ['es', 'pt'],
    overrides: {
      es: { 'home.recommend': 'Ir' },
    },
  });
  assert.deepEqual(sanitized.enabledLocales, ['es', 'pt']);
  assert.equal(sanitized.defaultLocale, 'es');
  assert.equal(resolveLocale('fr', sanitized), 'es');
  assert.equal(resolveLocale('pt', sanitized), 'pt');
});

test('editorial collections resolve valid catalog entries and localized copy for all locales', () => {
  assert.ok(EDITORIAL_COLLECTIONS.length >= 4);
  for (const collection of EDITORIAL_COLLECTIONS) {
    const items = getCollectionItems(collection);
    assert.ok(items.length > 0, `Collection ${collection.slug} resolved 0 items`);
    for (const locale of SUPPORTED_LOCALES) {
      assert.ok(collection.copy[locale].title.length > 0);
      assert.ok(collection.copy[locale].editorialIntro.length > 0);
    }
  }
});
