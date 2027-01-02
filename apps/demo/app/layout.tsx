import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { LocaleScript, ThemeScript } from '@closedwhu/luotopia-webkit';
import { ThemeProvider } from '@closedwhu/luotopia-webkit/theme';
import '@closedwhu/luotopia-webkit/styles.css';
import {
  DEMO_DEFAULT_LOCALE,
  DEMO_FALLBACK_LOCALE_COOKIES,
  DEMO_LOCALES,
  DEMO_LOCALE_COOKIE,
  DEMO_LOCALE_STORAGE_KEY,
  DEMO_THEME_COOKIE,
  DEMO_THEME_STORAGE_KEY,
} from '../i18n';
import { DemoLocale, DemoToaster } from '../i18n/client';
import './guide.css';

export const metadata: Metadata = {
  title: 'Luotopia WebKit · React Components & Design Tokens',
  description:
    'React 19 UI components, SVG data visualization, Astro marketing surfaces, and OKLCH design tokens for Luotopia web applications.',
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang={DEMO_DEFAULT_LOCALE} suppressHydrationWarning>
      <head>
        <ThemeScript
          storageKey={DEMO_THEME_STORAGE_KEY}
          cookieName={DEMO_THEME_COOKIE}
        />
        <LocaleScript
          locales={DEMO_LOCALES}
          defaultLocale={DEMO_DEFAULT_LOCALE}
          detectBrowserLocale
          storageKey={DEMO_LOCALE_STORAGE_KEY}
          cookieName={DEMO_LOCALE_COOKIE}
          fallbackCookieNames={DEMO_FALLBACK_LOCALE_COOKIES}
        />
      </head>
      <body>
        <ThemeProvider
          storageKey={DEMO_THEME_STORAGE_KEY}
          cookieName={DEMO_THEME_COOKIE}
        >
          <DemoLocale>
            {children}
            <DemoToaster />
          </DemoLocale>
        </ThemeProvider>
      </body>
    </html>
  );
}
