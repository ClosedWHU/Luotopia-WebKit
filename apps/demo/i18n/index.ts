import { ar } from './locales/ar';
import { en } from './locales/en';
import { es } from './locales/es';
import { fr } from './locales/fr';
import { ja } from './locales/ja';
import { ko } from './locales/ko';
import { pt } from './locales/pt';
import { ru } from './locales/ru';
import { vi } from './locales/vi';
import { zhHans } from './locales/zh-Hans';
import { zhHant } from './locales/zh-Hant';
import {
  DEMO_DEFAULT_LOCALE,
  DEMO_LOCALES,
  type DemoCopy,
  type DemoLocaleCode,
  type MarketingCopy,
} from './types';

export * from './types';

export const DEMO_DICTIONARIES: Record<DemoLocaleCode, DemoCopy> = {
  'zh-Hans': zhHans,
  'zh-Hant': zhHant,
  en,
  ja,
  ko,
  es,
  fr,
  pt,
  ru,
  vi,
  ar,
};

export const MARKETING_DICTIONARIES: Record<DemoLocaleCode, MarketingCopy> = {
  'zh-Hans': zhHans.marketing,
  'zh-Hant': zhHant.marketing,
  en: en.marketing,
  ja: ja.marketing,
  ko: ko.marketing,
  es: es.marketing,
  fr: fr.marketing,
  pt: pt.marketing,
  ru: ru.marketing,
  vi: vi.marketing,
  ar: ar.marketing,
};

const SUPPORTED_CODES = new Set<string>(DEMO_LOCALES.map((item) => item.value));

export function resolveDemoLocale(raw: string | null | undefined): DemoLocaleCode {
  if (!raw) return DEMO_DEFAULT_LOCALE;
  if (SUPPORTED_CODES.has(raw)) return raw as DemoLocaleCode;
  const lower = raw.trim().replace(/_/g, '-').toLowerCase();
  if (
    lower.startsWith('zh-hant') ||
    lower.startsWith('zh-tw') ||
    lower.startsWith('zh-hk') ||
    lower.startsWith('zh-mo')
  ) {
    return 'zh-Hant';
  }
  if (
    lower === 'zh' ||
    lower.startsWith('zh-hans') ||
    lower.startsWith('zh-cn') ||
    lower.startsWith('zh-sg') ||
    lower.startsWith('zh-my')
  ) {
    return 'zh-Hans';
  }
  const base = lower.split('-')[0];
  for (const item of DEMO_LOCALES) {
    if (item.value.toLowerCase().split('-')[0] === base) {
      return item.value;
    }
  }
  return DEMO_DEFAULT_LOCALE;
}

export function getDemoCopy(locale: string | null | undefined): DemoCopy {
  return DEMO_DICTIONARIES[resolveDemoLocale(locale)];
}
