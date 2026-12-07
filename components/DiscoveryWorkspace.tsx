'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence } from 'motion/react';
import {
  AlertCircle,
  ChevronDown,
  Clapperboard,
  Loader2,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  CHIP_GROUPS,
  CHIP_TRANSLATION_KEYS,
  EXAMPLE_PROMPT_KEYS,
} from '@/lib/filters';
import {
  countSelectedChips,
  createEmptyChips,
  filterCatalogItems,
  inferMediaTypeFromPrompt,
  syncChipIntoPrompt,
  toggleChipSelection,
} from '@/lib/recommender';
import type {
  ChipCategoryKey,
  MediaTypeFilter,
  RecommendApiResponse,
  RecommendationItem,
  SelectedChips,
} from '@/lib/types';
import AdSlot from './AdSlot';
import IntroSplash from './IntroSplash';
import { useI18n } from './LanguageProvider';
import LanguageSwitcher from './LanguageSwitcher';
import SiteFooter from './SiteFooter';
import SwipeCarousel, { CarouselSkeleton } from './SwipeCarousel';

interface DiscoveryWorkspaceProps {
  initialCatalog: RecommendationItem[];
  skipIntro?: boolean;
}

export default function DiscoveryWorkspace({
  initialCatalog,
  skipIntro = false,
}: DiscoveryWorkspaceProps) {
  const { locale, t } = useI18n();
  const [showIntro, setShowIntro] = useState(!skipIntro);
  const [mediaType, setMediaType] = useState<MediaTypeFilter>('both');
  const [prompt, setPrompt] = useState('');
  const [chips, setChips] = useState<SelectedChips>(() => createEmptyChips());
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [validationMessage, setValidationMessage] = useState<string | null>(null);
  const [aiResults, setAiResults] = useState<RecommendationItem[] | null>(null);
  const [lastQuerySummary, setLastQuerySummary] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % EXAMPLE_PROMPT_KEYS.length);
    }, 4500);
    return () => window.clearInterval(interval);
  }, []);

  const selectedChipCount = countSelectedChips(chips);

  const localMatches = useMemo(() => {
    const effectiveType = inferMediaTypeFromPrompt(prompt, mediaType);
    return filterCatalogItems(initialCatalog, effectiveType, chips, prompt);
  }, [initialCatalog, mediaType, chips, prompt]);

  const displayedItems = aiResults ?? localMatches;

  const mediaOptions: Array<{ value: MediaTypeFilter; label: string }> = [
    { value: 'both', label: t('home.mediaBoth') },
    { value: 'movie', label: t('home.mediaMovie') },
    { value: 'tv', label: t('home.mediaTv') },
  ];

  const handleToggleChip = (category: ChipCategoryKey, value: string) => {
    const { nextChips, isNowSelected } = toggleChipSelection(
      chips,
      category,
      value
    );
    setChips(nextChips);
    setPrompt((prev) => syncChipIntoPrompt(prev, value, isNowSelected));
    setValidationMessage(null);
    setErrorMessage(null);
    setAiResults(null);
    setActiveIndex(0);
  };

  const handleMediaTypeChange = (nextType: MediaTypeFilter) => {
    setMediaType(nextType);
    setAiResults(null);
    setActiveIndex(0);
  };

  const handleReset = () => {
    setPrompt('');
    setChips(createEmptyChips());
    setMediaType('both');
    setAiResults(null);
    setLastQuerySummary(null);
    setErrorMessage(null);
    setValidationMessage(null);
    setActiveIndex(0);
  };

  const runAiSearch = async (
    overridePrompt?: string,
    overrideChips?: SelectedChips,
    overrideMediaType?: MediaTypeFilter
  ) => {
    const activePrompt = (overridePrompt ?? prompt).trim();
    const activeChips = overrideChips ?? chips;
    const activeMediaType = overrideMediaType ?? mediaType;

    if (!activePrompt && countSelectedChips(activeChips) === 0) {
      setValidationMessage(t('home.validationEmpty'));
      return;
    }

    setValidationMessage(null);
    setErrorMessage(null);
    setIsLoading(true);
    setFiltersOpen(false);

    try {
      const response = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: activePrompt,
          mediaType: activeMediaType,
          chips: activeChips,
          locale,
        }),
      });

      const data = (await response.json()) as RecommendApiResponse & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error || t('api.genericError'));
      }

      setAiResults(data.results);
      setActiveIndex(0);

      const effectiveType = inferMediaTypeFromPrompt(
        activePrompt,
        activeMediaType
      );
      const formatLabel =
        effectiveType === 'movie'
          ? t('home.mediaMovie')
          : effectiveType === 'tv'
            ? t('home.mediaTv')
            : t('home.mediaBoth');

      setLastQuerySummary(
        activePrompt
          ? t('home.contextMatched', { format: formatLabel, query: activePrompt })
          : t('home.contextMatchedFilters', { format: formatLabel })
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : t('api.genericError')
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void runAiSearch();
  };

  const hasActiveState =
    Boolean(prompt.trim()) ||
    selectedChipCount > 0 ||
    mediaType !== 'both' ||
    aiResults !== null;

  const contextLabel = aiResults
    ? lastQuerySummary ?? t('home.contextFeatured')
    : selectedChipCount > 0 || prompt.trim()
      ? t('home.contextInstant')
      : t('home.contextFeatured');

  const placeholderExample = t(EXAMPLE_PROMPT_KEYS[placeholderIndex]);

  return (
    <div className="relative flex min-h-screen w-full flex-col bg-[#0a0a0a] text-[#fafafa]">
      <AnimatePresence>
        {showIntro && <IntroSplash onComplete={() => setShowIntro(false)} />}
      </AnimatePresence>

      {/* Top Navigation & Language Strip */}
      <div className="w-full border-b border-[#262626] bg-[#0a0a0a]">
        <div className="mx-auto flex w-full max-w-[1160px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-5 font-mono text-xs uppercase tracking-wider"
          >
            <Link
              href="/collections"
              className="text-[#a3a3a3] hover:text-[#fafafa] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa]"
            >
              {t('nav.collections')}
            </Link>
            <Link
              href="/about"
              className="text-[#a3a3a3] hover:text-[#fafafa] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa]"
            >
              {t('nav.about')}
            </Link>
            <Link
              href="/contact"
              className="text-[#a3a3a3] hover:text-[#fafafa] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa]"
            >
              {t('nav.contact')}
            </Link>
          </nav>

          <LanguageSwitcher />
        </div>
      </div>

      {/* Main Header: Semantic Icon + Primary Title + 1-Line Subtitle */}
      <header className="mx-auto w-full max-w-[680px] px-4 pt-6 pb-4 sm:px-6">
        <div className="border-b border-[#262626] pb-4">
          <div className="flex items-center gap-2.5">
            <Clapperboard
              className="h-6 w-6 shrink-0 text-[#fafafa]"
              aria-hidden="true"
            />
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#fafafa] sm:text-3xl">
              Framecut
            </h1>
          </div>
          <p className="mt-1.5 text-sm text-[#a3a3a3]">{t('home.subtitle')}</p>
        </div>

        {/* Flat 1px-Bordered Search Bar */}
        <form onSubmit={handleSubmit} className="mt-4" noValidate>
          <div className="flex items-stretch border border-[#262626] bg-[#0a0a0a] focus-within:border-[#fafafa]">
            <span className="flex items-center pl-3.5 text-[#737373]">
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
            </span>

            <input
              type="text"
              value={prompt}
              onChange={(e) => {
                setPrompt(e.target.value);
                setValidationMessage(null);
                if (aiResults) setAiResults(null);
              }}
              placeholder={placeholderExample}
              aria-label={t('home.searchAria')}
              className="min-h-[46px] w-full bg-transparent px-3 text-sm text-[#fafafa] placeholder:text-[#737373] focus:outline-none"
            />

            {prompt.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setPrompt('');
                  setAiResults(null);
                  setActiveIndex(0);
                }}
                aria-label={t('home.clearSearch')}
                className="inline-flex w-10 shrink-0 items-center justify-center border-l border-[#262626] text-[#a3a3a3] hover:text-[#fafafa] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex min-h-[46px] shrink-0 items-center gap-2 border-l border-[#fafafa] bg-[#fafafa] px-5 font-mono text-xs font-semibold uppercase tracking-wider text-[#0a0a0a] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>{t('home.searching')}</span>
                </>
              ) : (
                <span>{t('home.recommend')}</span>
              )}
            </button>
          </div>

          {validationMessage && (
            <p
              role="alert"
              className="mt-2 border border-[#fafafa] px-3 py-1.5 font-mono text-xs text-[#fafafa]"
            >
              {validationMessage}
            </p>
          )}
        </form>

        {/* Format Selector + Filters Row */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div
            role="radiogroup"
            aria-label={t('home.mediaAria')}
            className="inline-flex border border-[#262626] bg-[#0a0a0a]"
          >
            {mediaOptions.map((option) => {
              const active = mediaType === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => handleMediaTypeChange(option.value)}
                  className={`min-h-[38px] px-3.5 font-mono text-xs uppercase tracking-wider focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa] cursor-pointer ${
                    active
                      ? 'bg-[#fafafa] font-semibold text-[#0a0a0a]'
                      : 'bg-transparent text-[#a3a3a3] hover:text-[#fafafa]'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFiltersOpen((prev) => !prev)}
              aria-expanded={filtersOpen}
              aria-controls="micro-category-filters"
              className={`inline-flex min-h-[38px] items-center gap-2 border px-3 font-mono text-xs uppercase tracking-wider focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa] cursor-pointer ${
                filtersOpen || selectedChipCount > 0
                  ? 'border-[#fafafa] bg-[#fafafa] font-semibold text-[#0a0a0a]'
                  : 'border-[#262626] bg-[#0a0a0a] text-[#a3a3a3] hover:border-[#fafafa] hover:text-[#fafafa]'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('home.filters')}</span>
              {selectedChipCount > 0 && (
                <span className="tabular-nums">({selectedChipCount})</span>
              )}
              <ChevronDown
                className={`h-3.5 w-3.5 ${filtersOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            {hasActiveState && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#262626] bg-[#0a0a0a] px-3 font-mono text-xs uppercase tracking-wider text-[#a3a3a3] hover:border-[#fafafa] hover:text-[#fafafa] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('home.reset')}</span>
              </button>
            )}
          </div>
        </div>

        {/* Collapsible Micro-Category Filter Matrix */}
        {filtersOpen && (
          <div
            id="micro-category-filters"
            className="mt-3 grid gap-4 border border-[#262626] bg-[#0a0a0a] p-4 sm:grid-cols-2"
          >
            {CHIP_GROUPS.map((group) => (
              <div key={group.key} className="space-y-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#737373]">
                  {t(group.labelKey)}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {group.options.map((option) => {
                    const selected = chips[group.key].includes(option);
                    const chipKey = CHIP_TRANSLATION_KEYS[option];
                    const chipLabel = chipKey ? t(chipKey) : option;

                    return (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => handleToggleChip(group.key, option)}
                        className={`min-h-[34px] border px-2.5 text-xs font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa] cursor-pointer ${
                          selected
                            ? 'border-[#fafafa] bg-[#fafafa] font-semibold text-[#0a0a0a]'
                            : 'border-[#262626] bg-[#0a0a0a] text-[#a3a3a3] hover:border-[#fafafa] hover:text-[#fafafa]'
                        }`}
                      >
                        {chipLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </header>

      {/* Main Discovery Stage */}
      <div className="flex flex-1 flex-col items-center justify-start pb-10 pt-1">
        {isLoading ? (
          <CarouselSkeleton />
        ) : errorMessage ? (
          <div className="mx-auto mt-4 w-full max-w-[680px] px-4 sm:px-6">
            <div
              role="alert"
              className="border border-[#fafafa] bg-[#0a0a0a] p-6"
            >
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-4 w-4 text-[#fafafa]" aria-hidden="true" />
                <h2 className="font-display text-base font-semibold text-[#fafafa]">
                  {t('home.errorTitle')}
                </h2>
              </div>
              <p className="mt-2 text-sm text-[#a3a3a3]">{errorMessage}</p>
              <button
                type="button"
                onClick={() => void runAiSearch()}
                className="mt-4 inline-flex min-h-[40px] items-center border border-[#fafafa] bg-[#fafafa] px-4 font-mono text-xs font-semibold uppercase tracking-wider text-[#0a0a0a] cursor-pointer"
              >
                {t('home.tryAgain')}
              </button>
            </div>
          </div>
        ) : displayedItems.length === 0 ? (
          <div className="mx-auto mt-4 w-full max-w-[680px] px-4 sm:px-6">
            <div className="border border-[#262626] bg-[#0a0a0a] p-6">
              <h2 className="font-display text-base font-semibold text-[#fafafa]">
                {t('home.emptyTitle')}
              </h2>
              <p className="mt-1.5 text-sm text-[#a3a3a3]">
                {t('home.emptyBody')}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void runAiSearch()}
                  className="inline-flex min-h-[40px] items-center gap-2 border border-[#fafafa] bg-[#fafafa] px-4 font-mono text-xs font-semibold uppercase tracking-wider text-[#0a0a0a] cursor-pointer"
                >
                  <Search className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('home.emptyAction')}</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-[40px] items-center border border-[#262626] px-4 font-mono text-xs uppercase tracking-wider text-[#fafafa] hover:border-[#fafafa] cursor-pointer"
                >
                  {t('home.reset')}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <SwipeCarousel
            items={displayedItems}
            activeIndex={activeIndex}
            onChangeIndex={setActiveIndex}
            contextLabel={contextLabel}
            playbackAllowed={!showIntro}
          />
        )}

        <div className="mx-auto mt-8 w-full max-w-[680px] px-4 sm:px-6">
          <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_HOME_SLOT} />
        </div>
      </div>

      <SiteFooter currentPath="/" />
    </div>
  );
}