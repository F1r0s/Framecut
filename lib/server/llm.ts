import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { LlmSuggestion, RecommendApiRequest } from '../types';
import {
  buildLlmPrompt,
  extractYearConstraint,
  matchesYearConstraint,
  parseLlmRecommendations,
} from '../recommender';

export interface LlmResult {
  suggestions: LlmSuggestion[];
  providerUsed: 'gemini';
}

const SYSTEM_INSTRUCTION =
  'You are an encyclopedic cinema and television curator. Return strictly valid JSON containing real, verifiable movies and TV series that exist on IMDb. Always obey exact release-year requirements strictly—never substitute a different year. Never fabricate titles.';

const GEMINI_MODELS = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'] as const;

function isTransientError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return (
    msg.includes('503') ||
    msg.includes('unavailable') ||
    msg.includes('high demand') ||
    msg.includes('overloaded') ||
    msg.includes('timeout') ||
    msg.includes('500')
  );
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callGemini(input: RecommendApiRequest): Promise<LlmSuggestion[]> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Set GEMINI_API_KEY in your environment variables.'
    );
  }

  const ai = new GoogleGenAI({
    apiKey,
  });

  const yearConstraint = extractYearConstraint(input.prompt, input.chips);
  const needsLiveWebGrounding =
    (yearConstraint?.kind === 'exact' && yearConstraint.year >= 2025) ||
    /\b202[56]\b/.test(input.prompt);

  const promptContent = buildLlmPrompt(input);
  const baseConfig = {
    systemInstruction: SYSTEM_INSTRUCTION,
    responseMimeType: 'application/json',
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        recommendations: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: 'Exact canonical movie or TV series title.',
              },
              year: {
                type: Type.INTEGER,
                description: 'Exact 4-digit release or first-air year.',
              },
              mediaType: {
                type: Type.STRING,
                description: 'Either "movie" or "tv".',
              },
              reason: {
                type: Type.STRING,
                description:
                  'A single crisp sentence explaining why this title matches the request.',
              },
              overview: {
                type: Type.STRING,
                description:
                  'Complete, full plot description of 3 to 5 sentences covering premise, characters, and conflict.',
              },
              genres: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2 to 3 genre labels.',
              },
              runtime: {
                type: Type.STRING,
                description: 'Estimated runtime like "1h 58m" or "2 Seasons".',
              },
            },
            required: ['title', 'year', 'mediaType', 'reason', 'overview'],
          },
        },
      },
      required: ['recommendations'],
    },
  };

  let lastError: unknown;

  // For 2025/2026 queries, run Google Search grounding first so Gemini fetches real 2026 titles from the web
  if (needsLiveWebGrounding) {
    try {
      const groundedResponse = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `${promptContent}\n\nRespond ONLY with raw valid JSON (no markdown fences, no commentary).`,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          tools: [{ googleSearch: {} }],
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          abortSignal: AbortSignal.timeout(18000),
        },
      });
      const groundedParsed = parseLlmRecommendations(
        groundedResponse.text ?? '',
        input.mediaType
      );
      const strictlyMatching = yearConstraint
        ? groundedParsed.filter((item) =>
            matchesYearConstraint(item.year, yearConstraint)
          )
        : groundedParsed;
      if (strictlyMatching.length > 0) {
        return strictlyMatching;
      }
    } catch (err) {
      lastError = err;
    }
  }

  for (const model of GEMINI_MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: promptContent,
        config: {
          ...baseConfig,
          abortSignal: AbortSignal.timeout(model === 'gemini-4-hydrogen' ? 16000 : 12000),
          ...(model === 'gemini-4-hydrogen'
            ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
            : {}),
        },
      });
      const rawText = response.text ?? '';
      const parsed = parseLlmRecommendations(rawText, input.mediaType);
      const strictlyMatching = yearConstraint
        ? parsed.filter((item) => matchesYearConstraint(item.year, yearConstraint))
        : parsed;
      if (strictlyMatching.length > 0) return strictlyMatching;
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
      const isAbort = msg.includes('abort') || msg.includes('timeout');
      if (!isTransientError(err) && !isAbort) {
        throw err;
      }
      await delay(250);
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('No exact matches were found for that year and criteria. Try broadening one filter.');
}

export async function generateRecommendationsFromLlm(
  input: RecommendApiRequest
): Promise<LlmResult> {
  const suggestions = await callGemini(input);

  return {
    suggestions,
    providerUsed: 'gemini',
  };
}
