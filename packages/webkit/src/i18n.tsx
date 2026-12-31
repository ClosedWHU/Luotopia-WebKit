'use client';

import { createContext, useContext, useLayoutEffect, type ReactNode } from 'react';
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
}
interface LocaleState {
  locales: readonly LocaleOption[];
  locale: string;
  setLocale: (locale: string) => void;
}
const LocaleContext = createContext<LocaleState | null>(null);

export function LocaleProvider({ children, locales, defaultLocale, storageKey }: LocaleProviderProps) {
  const values = locales.map(option => option.value);
  const initial = values.find(value => value === defaultLocale) ?? values[0];
  if (!initial) throw new Error('LocaleProvider requires at least one language');
  const [locale, setLocale] = usePreference(storageKey, initial, values);
  const direction = locales.find(option => option.value === locale)?.dir;
  useLayoutEffect(() => {
    const root = document.documentElement;
    const lang = root.getAttribute('lang');
    const dir = root.getAttribute('dir');
    root.lang = locale;
    if (direction) root.dir = direction;
    return () => {
      if (lang === null) root.removeAttribute('lang');
      else root.lang = lang;
      if (dir === null) root.removeAttribute('dir');
      else root.dir = dir;
    };
  }, [locale, direction]);
  return <LocaleContext.Provider value={{ locale, locales, setLocale }}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const state = useContext(LocaleContext);
  if (!state) throw new Error('useLocale requires a LocaleProvider');
  return state;
}

export interface LanguageSelectorProps { label?: string }
export function LanguageSelector({ label = 'Language' }: LanguageSelectorProps) {
  const { locale, locales, setLocale } = useLocale();
  return <label className="lt-choice">
    <span>{label}</span>
    <select value={locale} onChange={event => setLocale(event.target.value)}>
      {locales.map(({ value, label, dir }) =>
        <option key={value} value={value} lang={value} dir={dir}>{label}</option>)}
    </select>
  </label>;
}
