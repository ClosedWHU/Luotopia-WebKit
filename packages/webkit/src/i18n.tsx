'use client';

import {
  createContext,
  useContext,
  useLayoutEffect,
  type ComponentProps,
  type ReactNode,
} from 'react';
import { ChoiceMenu } from './choice.js';
import { cx } from './cx.js';
import { usePreference } from './hooks.js';

export interface LocaleOption {
  value: string;
  label: string;
  dir?: 'ltr' | 'rtl';
}

export interface LocaleProviderProps {
  children: ReactNode;
  locales: readonly LocaleOption[];
  defaultLocale?: string;
  storageKey?: string;
  cookieName?: string;
  cookieDomain?: string;
}

interface LocaleState {
  locales: readonly LocaleOption[];
  locale: string;
  setLocale: (locale: string) => void;
}

const LocaleContext = createContext<LocaleState | null>(null);

export function LocaleProvider({
  children,
  locales,
  defaultLocale,
  storageKey,
  cookieName,
  cookieDomain,
}: LocaleProviderProps) {
  const values = locales.map((option) => option.value);
  const initial = values.find((value) => value === defaultLocale) ?? values[0];
  if (!initial) throw new Error('LocaleProvider requires at least one language');
  const [locale, setLocale] = usePreference(storageKey, initial, values, {
    cookieName,
    cookieDomain,
  });
  const direction = locales.find((option) => option.value === locale)?.dir;
  useLayoutEffect(() => {
    const root = document.documentElement;
    const lang = root.getAttribute('lang');
    const dir = root.getAttribute('dir');
    root.lang = locale;
    if (direction) root.dir = direction;
    else root.removeAttribute('dir');
    return () => {
      if (lang === null) root.removeAttribute('lang');
      else root.lang = lang;
      if (dir === null) root.removeAttribute('dir');
      else root.dir = dir;
    };
  }, [locale, direction]);
  return (
    <LocaleContext.Provider value={{ locale, locales, setLocale }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const state = useContext(LocaleContext);
  if (!state) throw new Error('useLocale requires a LocaleProvider');
  return state;
}

function GlobeIcon() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2Q4 12 12 22Q20 12 12 2" />
    </svg>
  );
}

export type LanguageSelectorVariant = 'field' | 'icon' | 'pill';

export interface LanguageSelectorProps extends Omit<ComponentProps<'div'>, 'onChange'> {
  label?: string;
  closeLabel?: string;
  variant?: LanguageSelectorVariant;
  align?: 'start' | 'end';
}

export function LanguageSelector({
  label = 'Language',
  closeLabel = 'Close',
  variant = 'field',
  align = 'end',
  className,
  ...props
}: LanguageSelectorProps) {
  const { locale, locales, setLocale } = useLocale();
  const active = locales.find((item) => item.value === locale) ?? locales[0];
  const options = locales.map((item) => ({
    value: item.value,
    label: item.label,
    lang: item.value,
    dir: item.dir,
  }));

  if (variant === 'icon' || variant === 'pill') {
    return (
      <div
        {...props}
        data-slot="lt-language-selector"
        data-variant={variant}
        className={cx('lt-language-selector-compact', className)}
      >
        <ChoiceMenu
          align={align}
          title={label}
          closeLabel={closeLabel}
          label={`${label}: ${active?.label ?? locale}`}
          options={options}
          value={locale}
          onSelect={setLocale}
        >
          <GlobeIcon />
          {variant === 'pill' && (
            <span lang={locale} dir={active?.dir}>
              {active?.label ?? locale}
            </span>
          )}
        </ChoiceMenu>
      </div>
    );
  }

  return (
    <div
      {...props}
      data-slot="lt-language-selector"
      data-variant="field"
      className={cx('lt-choice lt-selector-field', className)}
    >
      <span className="lt-choice-label" data-slot="lt-choice-label">
        {label}
      </span>
      <ChoiceMenu
        align="start"
        className="lt-selector-menu"
        title={label}
        closeLabel={closeLabel}
        label={`${label}: ${active?.label ?? locale}`}
        options={options}
        value={locale}
        onSelect={setLocale}
      >
        <span className="lt-selector-value" lang={locale} dir={active?.dir}>
          <GlobeIcon />
          <span>{active?.label ?? locale}</span>
        </span>
        <svg
          className="lt-select-chevron"
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m4 6 4 4 4-4" />
        </svg>
      </ChoiceMenu>
    </div>
  );
}
