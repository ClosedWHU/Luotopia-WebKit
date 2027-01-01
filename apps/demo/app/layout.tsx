import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { ThemeScript, Toaster } from '@closedwhu/luotopia-webkit';
import { ThemeProvider } from '@closedwhu/luotopia-webkit/theme';
import '@closedwhu/luotopia-webkit/styles.css';
import { DemoLocale } from './examples';
import './guide.css';

export const metadata: Metadata = {
  title: 'Luotopia WebKit — Workspace Primitives & Living Style Guide',
  description:
    'Calibrated OKLCH tokens, React 19 accessible workspace primitives, 10+ locale resilience, and live WCAG contrast verification.',
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript storageKey="webkit.guide.theme" />
      </head>
      <body>
        <ThemeProvider storageKey="webkit.guide.theme">
          <DemoLocale>
            {children}
            <Toaster />
          </DemoLocale>
        </ThemeProvider>
      </body>
    </html>
  );
}
