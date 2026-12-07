export const SUPPORTED_LOCALES = ['en', 'es', 'fr', 'pt'] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const LOCALE_COOKIE_NAME = 'framecut_locale';

export interface LocaleMeta {
  code: Locale;
  shortLabel: string;
  name: string;
  nativeName: string;
  promptLanguageName: string;
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  en: {
    code: 'en',
    shortLabel: 'EN',
    name: 'English',
    nativeName: 'English',
    promptLanguageName: 'English',
  },
  es: {
    code: 'es',
    shortLabel: 'ES',
    name: 'Spanish',
    nativeName: 'Español',
    promptLanguageName: 'Spanish',
  },
  fr: {
    code: 'fr',
    shortLabel: 'FR',
    name: 'French',
    nativeName: 'Français',
    promptLanguageName: 'French',
  },
  pt: {
    code: 'pt',
    shortLabel: 'PT',
    name: 'Portuguese',
    nativeName: 'Português',
    promptLanguageName: 'Portuguese',
  },
};

export type TranslationKey =
  | 'nav.discover'
  | 'nav.collections'
  | 'nav.about'
  | 'nav.privacy'
  | 'nav.terms'
  | 'nav.contact'
  | 'nav.backToDiscover'
  | 'footer.rights'
  | 'home.subtitle'
  | 'home.searchAria'
  | 'home.searchPrefix'
  | 'home.clearSearch'
  | 'home.recommend'
  | 'home.searching'
  | 'home.mediaAria'
  | 'home.mediaBoth'
  | 'home.mediaMovie'
  | 'home.mediaTv'
  | 'home.filters'
  | 'home.reset'
  | 'home.validationEmpty'
  | 'home.errorTitle'
  | 'home.tryAgain'
  | 'home.emptyTitle'
  | 'home.emptyBody'
  | 'home.emptyAction'
  | 'home.contextFeatured'
  | 'home.contextInstant'
  | 'home.contextMatched'
  | 'home.contextMatchedFilters'
  | 'home.introSkip'
  | 'filterGroup.genre'
  | 'filterGroup.elements'
  | 'filterGroup.mood'
  | 'filterGroup.era'
  | 'chip.Action'
  | 'chip.Sci-Fi'
  | 'chip.Horror'
  | 'chip.Thriller'
  | 'chip.Comedy'
  | 'chip.Crime'
  | 'chip.Zombies'
  | 'chip.Shooter'
  | 'chip.Time Travel'
  | 'chip.Plot Twist'
  | 'chip.Heist'
  | 'chip.Survival'
  | 'chip.Dark'
  | 'chip.Fast-Paced'
  | 'chip.Mind-Bending'
  | 'chip.Feel-Good'
  | 'chip.2026'
  | 'chip.2020s'
  | 'chip.2010s'
  | 'chip.Classic'
  | 'examplePrompt.0'
  | 'examplePrompt.1'
  | 'examplePrompt.2'
  | 'examplePrompt.3'
  | 'examplePrompt.4'
  | 'carousel.aria'
  | 'carousel.previous'
  | 'carousel.next'
  | 'carousel.movie'
  | 'carousel.tv'
  | 'carousel.matchNote'
  | 'carousel.fullDescription'
  | 'carousel.streamOn'
  | 'carousel.rentBuy'
  | 'carousel.checkAvailability'
  | 'carousel.moreInfo'
  | 'carousel.controlsHint'
  | 'carousel.trailerPlaying'
  | 'carousel.trailerPaused'
  | 'carousel.play'
  | 'carousel.pause'
  | 'carousel.mute'
  | 'carousel.unmute'
  | 'carousel.searchTrailer'
  | 'about.title'
  | 'about.subtitle'
  | 'about.purposeHeading'
  | 'about.purposeP1'
  | 'about.purposeP2'
  | 'about.howHeading'
  | 'about.pillar1Title'
  | 'about.pillar1Body'
  | 'about.pillar2Title'
  | 'about.pillar2Body'
  | 'about.pillar3Title'
  | 'about.pillar3Body'
  | 'about.sourcesHeading'
  | 'about.sourcesP1'
  | 'about.sourcesP2'
  | 'about.ctaExplore'
  | 'about.ctaContact'
  | 'contact.title'
  | 'contact.subtitle'
  | 'contact.directEmail'
  | 'contact.responseTime'
  | 'contact.responseValue'
  | 'contact.legalLabel'
  | 'contact.legalLink'
  | 'contact.formHeading'
  | 'contact.nameLabel'
  | 'contact.emailLabel'
  | 'contact.topicLabel'
  | 'contact.messageLabel'
  | 'contact.messagePlaceholder'
  | 'contact.replyNote'
  | 'contact.submit'
  | 'contact.successTitle'
  | 'contact.successBody'
  | 'contact.openEmail'
  | 'contact.sendAnother'
  | 'contact.errName'
  | 'contact.errEmail'
  | 'contact.errMessage'
  | 'contact.topic.general'
  | 'contact.topic.correction'
  | 'contact.topic.bug'
  | 'contact.topic.privacy'
  | 'contact.topic.advertising'
  | 'privacy.title'
  | 'privacy.subtitle'
  | 'privacy.effective'
  | 'terms.title'
  | 'terms.subtitle'
  | 'terms.effective'
  | 'collections.title'
  | 'collections.subtitle'
  | 'collections.openDeck'
  | 'collections.titlesCount'
  | 'collections.empty'
  | 'consent.message'
  | 'consent.accept'
  | 'consent.decline'
  | 'consent.policyLink'
  | 'ad.label'
  | 'api.invalidJson'
  | 'api.invalidParams'
  | 'api.noResults'
  | 'api.noResultsExactYear'
  | 'api.noVerified'
  | 'api.noVerifiedExactYear'
  | 'api.authFailed'
  | 'api.rateLimited'
  | 'api.unavailable'
  | 'api.notConfigured'
  | 'api.genericError';

export type TranslationDictionary = Record<TranslationKey, string>;

export interface I18nSiteConfig {
  defaultLocale: Locale;
  enabledLocales: Locale[];
  overrides: Partial<Record<Locale, Partial<Record<TranslationKey, string>>>>;
  updatedAt: string;
}

export type I18nStorageMode = 'kv' | 'file' | 'memory';

export interface ResolvedI18nPayload {
  locale: Locale;
  defaultLocale: Locale;
  enabledLocales: Locale[];
  messages: TranslationDictionary;
}