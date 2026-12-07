import { NextRequest, NextResponse } from 'next/server';
import {
  extractYearConstraint,
  filterByYearConstraint,
  inferMediaTypeFromPrompt,
  recommendRequestSchema,
} from '@/lib/recommender';
import { formatTranslation } from '@/lib/i18n/dictionaries';
import { getServerDictionary } from '@/lib/i18n/store';
import { LOCALE_COOKIE_NAME } from '@/lib/i18n/types';
import { generateRecommendationsFromLlm } from '@/lib/server/llm';
import { enrichSuggestionsWithTmdb } from '@/lib/server/tmdb';
import type { RecommendApiResponse } from '@/lib/types';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  const cookieLocale = req.cookies.get(LOCALE_COOKIE_NAME)?.value ?? null;

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    const { messages } = await getServerDictionary(cookieLocale);
    return NextResponse.json(
      { error: messages['api.invalidJson'] },
      { status: 400 }
    );
  }

  const bodyLocale =
    rawBody &&
    typeof rawBody === 'object' &&
    typeof (rawBody as Record<string, unknown>).locale === 'string'
      ? ((rawBody as Record<string, unknown>).locale as string)
      : cookieLocale;

  const { locale, messages } = await getServerDictionary(bodyLocale);

  const parsed = recommendRequestSchema.safeParse({
    ...(rawBody && typeof rawBody === 'object' ? rawBody : {}),
    locale,
  });
  if (!parsed.success) {
    return NextResponse.json(
      { error: messages['api.invalidParams'] },
      { status: 400 }
    );
  }

  const effectiveMediaType = inferMediaTypeFromPrompt(
    parsed.data.prompt,
    parsed.data.mediaType
  );
  const yearConstraint = extractYearConstraint(
    parsed.data.prompt,
    parsed.data.chips
  );

  try {
    const { suggestions, providerUsed } = await generateRecommendationsFromLlm({
      ...parsed.data,
      locale,
      mediaType: effectiveMediaType,
    });

    if (suggestions.length === 0) {
      return NextResponse.json(
        {
          error:
            yearConstraint?.kind === 'exact'
              ? formatTranslation(messages['api.noResultsExactYear'], {
                  year: yearConstraint.year,
                })
              : messages['api.noResults'],
        },
        { status: 404 }
      );
    }

    const enrichment = await enrichSuggestionsWithTmdb(
      suggestions,
      yearConstraint,
      locale
    );
    const strictItems = filterByYearConstraint(enrichment.items, yearConstraint);

    if (strictItems.length === 0) {
      return NextResponse.json(
        {
          error:
            yearConstraint?.kind === 'exact'
              ? formatTranslation(messages['api.noVerifiedExactYear'], {
                  year: yearConstraint.year,
                })
              : messages['api.noVerified'],
        },
        { status: 404 }
      );
    }

    const payload: RecommendApiResponse = {
      results: strictItems,
      providerUsed,
      tmdbMode: enrichment.tmdbMode,
      tmdbVerifiedCount: strictItems.length,
      filteredOutCount:
        enrichment.filteredOutCount + (enrichment.items.length - strictItems.length),
      ...(enrichment.notice ? { notice: enrichment.notice } : {}),
    };

    return NextResponse.json(payload, { status: 200 });
  } catch (error) {
    const rawMessage =
      error instanceof Error
        ? error.message
        : 'Unable to fetch recommendations right now.';

    let cleanMessage = rawMessage;
    try {
      const parsedErr = JSON.parse(rawMessage) as {
        error?: { message?: string };
        message?: string;
      };
      if (parsedErr?.error?.message) {
        cleanMessage = parsedErr.error.message;
      } else if (parsedErr?.message) {
        cleanMessage = parsedErr.message;
      }
    } catch {
      // rawMessage is already plain text
    }

    const lower = cleanMessage.toLowerCase();
    let status = 502;
    let userMessage = cleanMessage;

    if (
      lower.includes('api_key_invalid') ||
      lower.includes('permission_denied') ||
      lower.includes('403')
    ) {
      status = 403;
      userMessage = messages['api.authFailed'];
    } else if (lower.includes('resource_exhausted') || lower.includes('429')) {
      status = 429;
      userMessage = messages['api.rateLimited'];
    } else if (
      lower.includes('503') ||
      lower.includes('unavailable') ||
      lower.includes('high demand')
    ) {
      status = 503;
      userMessage = messages['api.unavailable'];
    } else if (lower.includes('not configured')) {
      status = 503;
      userMessage = messages['api.notConfigured'];
    } else {
      userMessage = messages['api.genericError'];
    }

    return NextResponse.json({ error: userMessage }, { status });
  }
}
