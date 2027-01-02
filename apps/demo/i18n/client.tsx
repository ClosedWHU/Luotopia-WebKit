'use client';

import { Fragment, useCallback, useState, type ReactNode } from 'react';
import { Toaster } from '@closedwhu/luotopia-webkit';
import { LocaleProvider, useLocale } from '@closedwhu/luotopia-webkit/i18n';
import {
  DEMO_DEFAULT_LOCALE,
  DEMO_FALLBACK_LOCALE_COOKIES,
  DEMO_LOCALES,
  DEMO_LOCALE_COOKIE,
  DEMO_LOCALE_STORAGE_KEY,
  getDemoCopy,
  resolveDemoLocale,
  type DemoCopy,
  type DemoLocaleCode,
} from './index';

export function DemoLocale({ children }: { children: ReactNode }) {
  return (
    <LocaleProvider
      locales={DEMO_LOCALES}
      defaultLocale={DEMO_DEFAULT_LOCALE}
      detectBrowserLocale
      storageKey={DEMO_LOCALE_STORAGE_KEY}
      cookieName={DEMO_LOCALE_COOKIE}
      fallbackCookieNames={DEMO_FALLBACK_LOCALE_COOKIES}
    >
      {children}
    </LocaleProvider>
  );
}

export function useDemoCopy(): {
  locale: DemoLocaleCode;
  copy: DemoCopy;
} {
  const { locale: rawLocale } = useLocale();
  const locale = resolveDemoLocale(rawLocale);
  return {
    locale,
    copy: getDemoCopy(locale),
  };
}

export function DemoToaster() {
  const { copy } = useDemoCopy();
  return (
    <Toaster
      label={copy.common.notifications}
      dismissLabel={copy.common.dismissNotification}
    />
  );
}

export function useLocalizedState<T>(defaultValue: T) {
  const [state, setState] = useState<{ dirty: boolean; value: T }>({
    dirty: false,
    value: defaultValue,
  });
  const value = state.dirty ? state.value : defaultValue;
  const setValue = useCallback((next: T) => {
    setState({ dirty: true, value: next });
  }, []);
  return [value, setValue] as const;
}

export function formatNodes(
  template: string,
  nodes: Record<string, ReactNode>,
): ReactNode {
  const parts = template.split(/(\{[a-zA-Z0-9_]+\})/g);
  return parts.map((part, index) => {
    if (part.startsWith('{') && part.endsWith('}')) {
      const key = part.slice(1, -1);
      if (key in nodes) {
        return <Fragment key={index}>{nodes[key]}</Fragment>;
      }
    }
    return part;
  });
}
