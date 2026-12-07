import fs from 'node:fs/promises';
import path from 'node:path';
import {
  ALL_TRANSLATION_KEYS,
  isSupportedLocale,
  mergeDictionary,
} from './dictionaries';
import {
  SUPPORTED_LOCALES,
  type I18nSiteConfig,
  type I18nStorageMode,
  type Locale,
  type ResolvedI18nPayload,
  type TranslationDictionary,
  type TranslationKey,
} from './types';

export type { I18nStorageMode };

const KV_CONFIG_KEY = 'framecut:i18n:config:v1';
const LOCAL_CONFIG_PATH = path.join(process.cwd(), '.data', 'i18n-config.json');

let memoryFallbackConfig: I18nSiteConfig | null = null;

export function createDefaultI18nConfig(): I18nSiteConfig {
  return {
    defaultLocale: 'en',
    enabledLocales: [...SUPPORTED_LOCALES],
    overrides: {},
    updatedAt: new Date(0).toISOString(),
  };
}

export function sanitizeI18nConfig(raw: unknown): I18nSiteConfig {
  const fallback = createDefaultI18nConfig();
  if (!raw || typeof raw !== 'object') return fallback;

  const input = raw as Record<string, unknown>;
  const rawEnabled = Array.isArray(input.enabledLocales)
    ? input.enabledLocales.filter((item): item is Locale => isSupportedLocale(item))
    : [...SUPPORTED_LOCALES];

  const enabledLocales = Array.from(new Set(rawEnabled));
  if (enabledLocales.length === 0) {
    enabledLocales.push('en');
  }

  const candidateDefault = isSupportedLocale(input.defaultLocale)
    ? input.defaultLocale
    : enabledLocales[0];
  const defaultLocale = enabledLocales.includes(candidateDefault)
    ? candidateDefault
    : enabledLocales[0];

  const overrides: I18nSiteConfig['overrides'] = {};
  if (input.overrides && typeof input.overrides === 'object') {
    const rawOverrides = input.overrides as Record<string, unknown>;
    const validKeySet = new Set<string>(ALL_TRANSLATION_KEYS);

    for (const locale of SUPPORTED_LOCALES) {
      const localeMap = rawOverrides[locale];
      if (!localeMap || typeof localeMap !== 'object') continue;
      const cleaned: Partial<Record<TranslationKey, string>> = {};
      for (const [k, v] of Object.entries(localeMap as Record<string, unknown>)) {
        if (validKeySet.has(k) && typeof v === 'string' && v.trim().length > 0) {
          cleaned[k as TranslationKey] = v.trim().slice(0, 1200);
        }
      }
      if (Object.keys(cleaned).length > 0) {
        overrides[locale] = cleaned;
      }
    }
  }

  return {
    defaultLocale,
    enabledLocales,
    overrides,
    updatedAt:
      typeof input.updatedAt === 'string' && input.updatedAt
        ? input.updatedAt
        : new Date().toISOString(),
  };
}

function getKvCredentials(): { url: string; token: string } | null {
  const url =
    process.env.KV_REST_API_URL?.trim() ||
    process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token =
    process.env.KV_REST_API_TOKEN?.trim() ||
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ''), token };
}

async function readFromKv(): Promise<I18nSiteConfig | null> {
  const creds = getKvCredentials();
  if (!creds) return null;
  try {
    const res = await fetch(`${creds.url}/get/${encodeURIComponent(KV_CONFIG_KEY)}`, {
      headers: { Authorization: `Bearer ${creds.token}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { result?: string | null };
    if (!data?.result) return createDefaultI18nConfig();
    const parsed = JSON.parse(data.result) as unknown;
    return sanitizeI18nConfig(parsed);
  } catch {
    return null;
  }
}

async function writeToKv(config: I18nSiteConfig): Promise<boolean> {
  const creds = getKvCredentials();
  if (!creds) return false;
  try {
    const res = await fetch(`${creds.url}/set/${encodeURIComponent(KV_CONFIG_KEY)}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${creds.token}`,
        'Content-Type': 'text/plain',
      },
      body: JSON.stringify(config),
      signal: AbortSignal.timeout(4000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function readFromLocalFile(): Promise<I18nSiteConfig | null> {
  try {
    const content = await fs.readFile(LOCAL_CONFIG_PATH, 'utf8');
    return sanitizeI18nConfig(JSON.parse(content));
  } catch {
    return null;
  }
}

async function writeToLocalFile(config: I18nSiteConfig): Promise<boolean> {
  try {
    await fs.mkdir(path.dirname(LOCAL_CONFIG_PATH), { recursive: true });
    await fs.writeFile(LOCAL_CONFIG_PATH, JSON.stringify(config, null, 2), 'utf8');
    return true;
  } catch {
    return false;
  }
}

export async function getI18nConfig(): Promise<{
  config: I18nSiteConfig;
  storageMode: I18nStorageMode;
}> {
  const creds = getKvCredentials();
  if (creds) {
    const kvConfig = await readFromKv();
    if (kvConfig) {
      return { config: kvConfig, storageMode: 'kv' };
    }
  }

  if (process.env.NODE_ENV !== 'production') {
    const fileConfig = await readFromLocalFile();
    if (fileConfig) {
      return { config: fileConfig, storageMode: 'file' };
    }
    return { config: createDefaultI18nConfig(), storageMode: 'file' };
  }

  return {
    config: memoryFallbackConfig ?? createDefaultI18nConfig(),
    storageMode: 'memory',
  };
}

export async function saveI18nConfig(next: unknown): Promise<{
  config: I18nSiteConfig;
  storageMode: I18nStorageMode;
}> {
  const sanitized = sanitizeI18nConfig({
    ...(next && typeof next === 'object' ? next : {}),
    updatedAt: new Date().toISOString(),
  });

  if (getKvCredentials()) {
    const ok = await writeToKv(sanitized);
    if (ok) {
      return { config: sanitized, storageMode: 'kv' };
    }
  }

  if (process.env.NODE_ENV !== 'production') {
    const ok = await writeToLocalFile(sanitized);
    if (ok) {
      return { config: sanitized, storageMode: 'file' };
    }
  }

  memoryFallbackConfig = sanitized;
  return { config: sanitized, storageMode: 'memory' };
}

export function resolveLocale(
  preferred: string | null | undefined,
  config: I18nSiteConfig
): Locale {
  if (isSupportedLocale(preferred) && config.enabledLocales.includes(preferred)) {
    return preferred;
  }
  return config.defaultLocale;
}

export async function getServerI18n(
  preferredLocale?: string | null
): Promise<ResolvedI18nPayload> {
  const { config } = await getI18nConfig();
  const locale = resolveLocale(preferredLocale, config);
  const messages = mergeDictionary(locale, config.overrides[locale]);

  return {
    locale,
    defaultLocale: config.defaultLocale,
    enabledLocales: config.enabledLocales,
    messages,
  };
}

export async function getServerDictionary(
  preferredLocale?: string | null
): Promise<{ locale: Locale; messages: TranslationDictionary }> {
  const resolved = await getServerI18n(preferredLocale);
  return { locale: resolved.locale, messages: resolved.messages };
}