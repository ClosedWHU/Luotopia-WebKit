import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { ThemeProvider } from '@closedwhu/luotopia-webkit/theme';
import '@closedwhu/luotopia-webkit/styles.css';
import './guide.css';

export const metadata: Metadata = {
  title: 'Luotopia WebKit · React component guide',
  description: 'Try React controls, explore design tokens and copy examples for themes, dialogs and language preferences.',
};

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>
    <ThemeProvider storageKey="webkit.guide.theme">
      <div lang="en">{children}</div>
    </ThemeProvider>
  </body></html>;
}
