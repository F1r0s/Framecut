import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { DM_Sans, JetBrains_Mono, Outfit } from 'next/font/google';
import CookieConsent from '@/components/CookieConsent';
import { LanguageProvider } from '@/components/LanguageProvider';
import { getServerI18n } from '@/lib/i18n/store';
import { LOCALE_COOKIE_NAME } from '@/lib/i18n/types';
import { getAdsenseAccountId } from '@/lib/site';
import './globals.css';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-outfit',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

const siteUrl = (process.env.APP_URL || 'https://framecut.app').replace(/\/$/, '');
const adsenseAccountId = getAdsenseAccountId();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Framecut – Find Your Next Watch Without Endless Scrolling',
    template: '%s | Framecut',
  },
  description:
    'Find your next movie or TV series without endless scrolling. Describe your vibe, filter by micro-categories, and swipe through autoplaying trailers.',
  openGraph: {
    title: 'Framecut – Find Your Next Watch Without Endless Scrolling',
    description:
      'Describe what you want to watch, refine with micro-category chips, and swipe through matching movies and TV series with instant trailer previews.',
    type: 'website',
    siteName: 'Framecut',
    url: siteUrl,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Framecut – Find Your Next Watch Without Endless Scrolling',
    description:
      'Describe your mood and swipe through matching movies and TV series with autoplaying center trailers.',
  },
  robots: {
    index: true,
    follow: true,
  },
  ...(adsenseAccountId
    ? {
        other: {
          'google-adsense-account': adsenseAccountId,
        },
      }
    : {}),
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const preferredLocale = cookieStore.get(LOCALE_COOKIE_NAME)?.value ?? null;
  const i18n = await getServerI18n(preferredLocale);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Framecut',
    url: siteUrl,
    applicationCategory: 'EntertainmentApplication',
    operatingSystem: 'All',
    description:
      'Single-page AI movie and TV discovery combining natural-language search, micro-category filters, and an interactive swipe trailer carousel.',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };

  return (
    <html
      lang={i18n.locale}
      className={`${outfit.variable} ${dmSans.variable} ${jetbrainsMono.variable} dark`}
    >
      <head>
        {adsenseAccountId && (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
              adsenseAccountId
            )}`}
            crossOrigin="anonymous"
          />
        )}
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#0a0a0a] text-[#fafafa] antialiased overflow-x-hidden"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
          }}
        />
        <LanguageProvider initial={i18n}>
          {children}
          <CookieConsent />
        </LanguageProvider>
      </body>
    </html>
  );
}
