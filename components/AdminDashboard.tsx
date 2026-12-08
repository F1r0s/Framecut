'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Download,
  Globe,
  Lock,
  LogOut,
  RotateCcw,
  Save,
  Search,
  Settings,
  Upload,
} from 'lucide-react';
import { ALL_TRANSLATION_KEYS, DEFAULT_DICTIONARIES } from '@/lib/i18n/dictionaries';
import {
  LOCALE_META,
  SUPPORTED_LOCALES,
  type I18nSiteConfig,
  type I18nStorageMode,
  type Locale,
  type TranslationKey,
} from '@/lib/i18n/types';

interface AdminDashboardProps {
  initialConfigured: boolean;
  initialAuthenticated: boolean;
}

const KEY_GROUPS = [
  { id: 'all', label: 'All Keys', prefix: '' },
  { id: 'nav', label: 'Navigation & Footer', prefixes: ['nav.', 'footer.'] },
  { id: 'home', label: 'Home & Search', prefixes: ['home.', 'examplePrompt.'] },
  { id: 'filters', label: 'Filters & Chips', prefixes: ['filterGroup.', 'chip.'] },
  { id: 'carousel', label: 'Carousel & Trailer', prefixes: ['carousel.'] },
  {
    id: 'pages',
    label: 'Editorial & Legal',
    prefixes: ['about.', 'contact.', 'privacy.', 'terms.', 'collections.', 'consent.', 'ad.'],
  },
  { id: 'api', label: 'Backend API', prefixes: ['api.'] },
] as const;

type KeyGroupId = (typeof KEY_GROUPS)[number]['id'];

const STORAGE_LABELS: Record<I18nStorageMode, string> = {
  kv: 'Vercel KV (Persistent)',
  file: 'Local JSON File (.data/i18n-config.json)',
  memory: 'Runtime Memory (Configure KV_REST_API_URL for persistence)',
};

export default function AdminDashboard({
  initialConfigured,
  initialAuthenticated,
}: AdminDashboardProps) {
  const [configured] = useState(initialConfigured);
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [config, setConfig] = useState<I18nSiteConfig | null>(null);
  const [storageMode, setStorageMode] = useState<I18nStorageMode>('memory');
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [activeLocale, setActiveLocale] = useState<Locale>('en');
  const [activeGroup, setActiveGroup] = useState<KeyGroupId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!authenticated) return;

    let cancelled = false;

    const fetchConfig = async () => {
      try {
        const res = await fetch('/api/admin/i18n', { cache: 'no-store' });
        if (cancelled) return;
        if (res.status === 401) {
          setAuthenticated(false);
          return;
        }
        if (!res.ok) {
          throw new Error('Unable to load language configuration.');
        }
        const data = (await res.json()) as {
          config: I18nSiteConfig;
          storageMode: I18nStorageMode;
        };
        if (cancelled) return;
        setErrorMessage(null);
        setConfig(data.config);
        setStorageMode(data.storageMode);
      } catch (err) {
        if (cancelled) return;
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to load configuration.'
        );
      }
    };

    void fetchConfig();

    return () => {
      cancelled = true;
    };
  }, [authenticated]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { authenticated?: boolean; error?: string };
      if (!res.ok || !data.authenticated) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setPassword('');
      setAuthenticated(true);
    } catch {
      setAuthError('Authentication request failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    setAuthenticated(false);
    setConfig(null);
    setStatusMessage(null);
  };

  const handleToggleLocale = (code: Locale) => {
    if (!config) return;
    const isEnabled = config.enabledLocales.includes(code);
    if (isEnabled && config.enabledLocales.length === 1) {
      setErrorMessage('At least one language must remain enabled.');
      return;
    }

    const nextEnabled = isEnabled
      ? config.enabledLocales.filter((item) => item !== code)
      : SUPPORTED_LOCALES.filter(
          (item) => config.enabledLocales.includes(item) || item === code
        );

    const nextDefault = nextEnabled.includes(config.defaultLocale)
      ? config.defaultLocale
      : nextEnabled[0];

    setErrorMessage(null);
    setStatusMessage(null);
    setConfig({
      ...config,
      enabledLocales: nextEnabled,
      defaultLocale: nextDefault,
    });
  };

  const handleSetDefaultLocale = (code: Locale) => {
    if (!config) return;
    const nextEnabled = config.enabledLocales.includes(code)
      ? config.enabledLocales
      : SUPPORTED_LOCALES.filter(
          (item) => config.enabledLocales.includes(item) || item === code
        );
    setErrorMessage(null);
    setStatusMessage(null);
    setConfig({
      ...config,
      enabledLocales: nextEnabled,
      defaultLocale: code,
    });
  };

  const handleOverrideChange = (
    locale: Locale,
    key: TranslationKey,
    value: string
  ) => {
    if (!config) return;
    const defaultValue = DEFAULT_DICTIONARIES[locale][key];
    const currentLocaleOverrides = { ...(config.overrides[locale] ?? {}) };

    if (!value.trim() || value === defaultValue) {
      delete currentLocaleOverrides[key];
    } else {
      currentLocaleOverrides[key] = value;
    }

    const nextOverrides = { ...config.overrides };
    if (Object.keys(currentLocaleOverrides).length > 0) {
      nextOverrides[locale] = currentLocaleOverrides;
    } else {
      delete nextOverrides[locale];
    }

    setStatusMessage(null);
    setConfig({
      ...config,
      overrides: nextOverrides,
    });
  };

  const handleResetLocaleOverrides = (locale: Locale) => {
    if (!config) return;
    const nextOverrides = { ...config.overrides };
    delete nextOverrides[locale];
    setStatusMessage(null);
    setConfig({
      ...config,
      overrides: nextOverrides,
    });
  };

  const handleSave = async () => {
    if (!config) return;
    setSaving(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/admin/i18n', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const data = (await res.json()) as {
        config?: I18nSiteConfig;
        storageMode?: I18nStorageMode;
        error?: string;
      };
      if (!res.ok || !data.config) {
        throw new Error(data.error || 'Failed to save configuration.');
      }
      setConfig(data.config);
      if (data.storageMode) setStorageMode(data.storageMode);
      setStatusMessage('Configuration saved.');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to save configuration.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleExportJson = () => {
    if (!config) return;
    const blob = new Blob([JSON.stringify(config, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `framecut-i18n-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as I18nSiteConfig;
      setConfig(parsed);
      setStatusMessage('Imported JSON loaded. Save changes to apply.');
      setErrorMessage(null);
    } catch {
      setErrorMessage('Invalid JSON file.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const filteredKeys = useMemo(() => {
    const group = KEY_GROUPS.find((g) => g.id === activeGroup);
    const term = searchQuery.trim().toLowerCase();

    return ALL_TRANSLATION_KEYS.filter((key) => {
      if (group && 'prefixes' in group) {
        const matchesPrefix = group.prefixes.some((prefix) =>
          key.startsWith(prefix)
        );
        if (!matchesPrefix) return false;
      }

      if (!term) return true;
      const defaultVal = DEFAULT_DICTIONARIES[activeLocale][key].toLowerCase();
      const overrideVal = (
        config?.overrides[activeLocale]?.[key] ?? ''
      ).toLowerCase();
      return (
        key.toLowerCase().includes(term) ||
        defaultVal.includes(term) ||
        overrideVal.includes(term)
      );
    });
  }, [activeGroup, activeLocale, config, searchQuery]);

  const activeOverrideCount = Object.keys(
    config?.overrides[activeLocale] ?? {}
  ).length;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#fafafa]">
      <header className="border-b border-[#262626] bg-[#0a0a0a]">
        <div className="mx-auto flex w-full max-w-[1160px] items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link
            href="/?skipIntro=1"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#a3a3a3] hover:text-[#fafafa] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Framecut</span>
          </Link>

          {authenticated && (
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex h-9 items-center gap-2 border border-[#262626] bg-[#0a0a0a] px-3 font-mono text-xs uppercase tracking-wider text-[#fafafa] hover:border-[#fafafa] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#fafafa] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1160px] px-4 py-10 sm:px-6">
        {/* Clean Hierarchy: Semantic Icon + Primary H1 + Concise 1-line Subtitle */}
        <div className="border-b border-[#262626] pb-6">
          <div className="flex items-center gap-3">
            <Settings className="h-6 w-6 shrink-0 text-[#fafafa]" aria-hidden="true" />
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#fafafa] sm:text-3xl">
              Language Administration
            </h1>
          </div>
          <p className="mt-2 text-sm text-[#a3a3a3]">
            Manage active languages (EN, ES, FR, PT), default locale, and front-end/back-end copy overrides.
          </p>
        </div>

        {!configured ? (
          <section className="mt-8 max-w-xl border border-[#262626] bg-[#0a0a0a] p-6">
            <div className="flex items-center gap-2.5">
              <Lock className="h-4 w-4 text-[#fafafa]" aria-hidden="true" />
              <h2 className="font-display text-base font-semibold text-[#fafafa]">
                Admin authentication not configured
              </h2>
            </div>
            <p className="mt-2 text-sm text-[#a3a3a3]">
              Set <code className="font-mono text-[#fafafa]">ADMIN_PASSWORD</code> in your environment variables (minimum 4 characters) and restart the server.
            </p>
          </section>
        ) : !authenticated ? (
          <section className="mt-8 max-w-md border border-[#262626] bg-[#0a0a0a] p-6">
            <div className="flex items-center gap-2.5">
              <Lock className="h-4 w-4 text-[#fafafa]" aria-hidden="true" />
              <h2 className="font-display text-base font-semibold text-[#fafafa]">
                Sign In
              </h2>
            </div>

            <form onSubmit={handleLogin} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="admin-password"
                  className="block font-mono text-xs uppercase tracking-wider text-[#a3a3a3]"
                >
                  Admin Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-2 h-11 w-full border border-[#262626] bg-[#0a0a0a] px-3 text-sm text-[#fafafa] focus:border-[#fafafa] focus:outline-none"
                />
              </div>

              {authError && (
                <p
                  role="alert"
                  className="border border-[#fafafa] px-3 py-2 text-xs text-[#fafafa]"
                >
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="h-11 w-full border border-[#fafafa] bg-[#fafafa] px-4 font-mono text-xs font-semibold uppercase tracking-wider text-[#0a0a0a] disabled:opacity-50 cursor-pointer"
              >
                {authLoading ? 'Verifying…' : 'Authenticate'}
              </button>
            </form>
          </section>
        ) : !config ? (
          <div className="mt-8 border border-[#262626] p-6 font-mono text-xs uppercase tracking-wider text-[#a3a3a3]">
            Loading configuration…
          </div>
        ) : (
          <div className="mt-8 space-y-8">
            {/* Status & Persistence Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border border-[#262626] p-4">
              <div className="space-y-1">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#a3a3a3]">
                  Storage Backend
                </p>
                <p className="text-sm text-[#fafafa]">
                  {STORAGE_LABELS[storageMode]}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex h-10 items-center gap-2 border border-[#262626] px-3 font-mono text-xs uppercase tracking-wider text-[#fafafa] hover:border-[#fafafa] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Export JSON</span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex h-10 items-center gap-2 border border-[#262626] px-3 font-mono text-xs uppercase tracking-wider text-[#fafafa] hover:border-[#fafafa] cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Import JSON</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json"
                  onChange={handleImportJson}
                  className="hidden"
                />

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleSave()}
                  className="inline-flex h-10 items-center gap-2 border border-[#fafafa] bg-[#fafafa] px-4 font-mono text-xs font-semibold uppercase tracking-wider text-[#0a0a0a] disabled:opacity-50 cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{saving ? 'Saving…' : 'Save Changes'}</span>
                </button>
              </div>
            </div>

            {(statusMessage || errorMessage) && (
              <div
                role={errorMessage ? 'alert' : 'status'}
                className="border border-[#fafafa] px-4 py-3 text-sm text-[#fafafa]"
              >
                {errorMessage || statusMessage}
              </div>
            )}

            {/* Section 1: Enabled Languages & Default Locale */}
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-[#fafafa]" aria-hidden="true" />
                <h2 className="font-display text-lg font-semibold text-[#fafafa]">
                  Active Languages
                </h2>
              </div>

              <div className="grid border-t border-l border-[#262626] sm:grid-cols-2 lg:grid-cols-4">
                {SUPPORTED_LOCALES.map((code) => {
                  const meta = LOCALE_META[code];
                  const enabled = config.enabledLocales.includes(code);
                  const isDefault = config.defaultLocale === code;
                  const customCount = Object.keys(
                    config.overrides[code] ?? {}
                  ).length;

                  return (
                    <div
                      key={code}
                      className="flex flex-col justify-between gap-4 border-r border-b border-[#262626] p-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-sm font-semibold uppercase text-[#fafafa]">
                            {meta.shortLabel}
                          </span>
                          <span className="font-mono text-[11px] uppercase text-[#a3a3a3]">
                            {enabled ? 'Enabled' : 'Disabled'}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-[#fafafa]">
                          {meta.nativeName} ({meta.name})
                        </p>
                        <p className="mt-1 font-mono text-[11px] text-[#a3a3a3]">
                          {customCount} custom overrides
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleLocale(code)}
                          className={`h-9 flex-1 border px-2 font-mono text-[11px] uppercase tracking-wider cursor-pointer ${
                            enabled
                              ? 'border-[#fafafa] bg-[#fafafa] font-semibold text-[#0a0a0a]'
                              : 'border-[#262626] bg-[#0a0a0a] text-[#a3a3a3] hover:border-[#fafafa] hover:text-[#fafafa]'
                          }`}
                        >
                          {enabled ? 'Active' : 'Enable'}
                        </button>

                        <button
                          type="button"
                          disabled={isDefault}
                          onClick={() => handleSetDefaultLocale(code)}
                          className={`h-9 flex-1 border px-2 font-mono text-[11px] uppercase tracking-wider cursor-pointer disabled:cursor-default ${
                            isDefault
                              ? 'border-[#fafafa] text-[#fafafa]'
                              : 'border-[#262626] text-[#a3a3a3] hover:border-[#fafafa] hover:text-[#fafafa]'
                          }`}
                        >
                          {isDefault ? 'Default' : 'Set Default'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Section 2: Dictionary Editor */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-semibold text-[#fafafa]">
                  Translation Dictionary ({LOCALE_META[activeLocale].shortLabel})
                </h2>

                {activeOverrideCount > 0 && (
                  <button
                    type="button"
                    onClick={() => handleResetLocaleOverrides(activeLocale)}
                    className="inline-flex h-9 items-center gap-1.5 border border-[#262626] px-3 font-mono text-[11px] uppercase tracking-wider text-[#a3a3a3] hover:border-[#fafafa] hover:text-[#fafafa] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset {LOCALE_META[activeLocale].shortLabel} Overrides</span>
                  </button>
                )}
              </div>

              {/* Locale Tabs + Group Filter + Search */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex border border-[#262626]">
                  {SUPPORTED_LOCALES.map((code) => {
                    const selected = code === activeLocale;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setActiveLocale(code)}
                        className={`h-10 px-4 font-mono text-xs uppercase tracking-wider cursor-pointer ${
                          selected
                            ? 'bg-[#fafafa] font-semibold text-[#0a0a0a]'
                            : 'bg-[#0a0a0a] text-[#a3a3a3] hover:text-[#fafafa]'
                        }`}
                      >
                        {LOCALE_META[code].shortLabel}
                      </button>
                    );
                  })}
                </div>

                <select
                  aria-label="Filter translation group"
                  value={activeGroup}
                  onChange={(e) => setActiveGroup(e.target.value as KeyGroupId)}
                  className="h-10 border border-[#262626] bg-[#0a0a0a] px-3 text-xs text-[#fafafa] focus:border-[#fafafa] focus:outline-none"
                >
                  {KEY_GROUPS.map((group) => (
                    <option key={group.id} value={group.id}>
                      {group.label}
                    </option>
                  ))}
                </select>

                <div className="relative min-w-[220px] flex-1">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#a3a3a3]"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter keys or text"
                    aria-label="Filter translation keys"
                    className="h-10 w-full border border-[#262626] bg-[#0a0a0a] pr-3 pl-9 text-xs text-[#fafafa] placeholder:text-[#737373] focus:border-[#fafafa] focus:outline-none"
                  />
                </div>
              </div>

              {/* Key-Value Table */}
              {filteredKeys.length === 0 ? (
                <div className="border border-[#262626] p-6 text-sm text-[#a3a3a3]">
                  No records found.
                </div>
              ) : (
                <div className="border border-[#262626]">
                  <div className="hidden grid-cols-[240px_1fr_1fr] border-b border-[#262626] px-4 py-2.5 font-mono text-[11px] uppercase tracking-wider text-[#a3a3a3] md:grid">
                    <span>Key</span>
                    <span>Default ({LOCALE_META[activeLocale].shortLabel})</span>
                    <span>Active Override</span>
                  </div>

                  <div className="divide-y divide-[#262626]">
                    {filteredKeys.map((key) => {
                      const defaultVal = DEFAULT_DICTIONARIES[activeLocale][key];
                      const currentOverride =
                        config.overrides[activeLocale]?.[key] ?? '';
                      const isOverridden = Boolean(currentOverride);
                      const isLong = defaultVal.length > 70;

                      return (
                        <div
                          key={key}
                          className="grid gap-3 px-4 py-3 md:grid-cols-[240px_1fr_1fr] md:items-start md:gap-4"
                        >
                          <div className="space-y-1">
                            <p className="break-all font-mono text-xs text-[#fafafa]">
                              {key}
                            </p>
                            {isOverridden && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleOverrideChange(activeLocale, key, '')
                                }
                                className="font-mono text-[10px] uppercase tracking-wider text-[#a3a3a3] underline underline-offset-2 hover:text-[#fafafa] cursor-pointer"
                              >
                                Restore default
                              </button>
                            )}
                          </div>

                          <p className="text-xs leading-relaxed text-[#a3a3a3]">
                            {defaultVal}
                          </p>

                          <div>
                            {isLong ? (
                              <textarea
                                rows={2}
                                value={currentOverride}
                                placeholder={defaultVal}
                                aria-label={`Override for ${key}`}
                                onChange={(e) =>
                                  handleOverrideChange(
                                    activeLocale,
                                    key,
                                    e.target.value
                                  )
                                }
                                className="w-full border border-[#262626] bg-[#0a0a0a] p-2 text-xs leading-relaxed text-[#fafafa] placeholder:text-[#525252] focus:border-[#fafafa] focus:outline-none"
                              />
                            ) : (
                              <input
                                type="text"
                                value={currentOverride}
                                placeholder={defaultVal}
                                aria-label={`Override for ${key}`}
                                onChange={(e) =>
                                  handleOverrideChange(
                                    activeLocale,
                                    key,
                                    e.target.value
                                  )
                                }
                                className="h-9 w-full border border-[#262626] bg-[#0a0a0a] px-2.5 text-xs text-[#fafafa] placeholder:text-[#525252] focus:border-[#fafafa] focus:outline-none"
                              />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}