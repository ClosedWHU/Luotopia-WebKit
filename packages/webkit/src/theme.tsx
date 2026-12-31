'use client';

import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from 'react';
import { usePreference } from './hooks.js';

const modes = ['auto', 'light', 'dark'] as const;
export type Theme = typeof modes[number];
export interface ThemeProviderProps {
  children: ReactNode;
  storageKey?: string;
  defaultTheme?: Theme;
}
interface ThemeState {
  theme: Theme;
  resolvedTheme: 'light' | 'dark';
  setTheme: (theme: Theme) => void;
}
const ThemeContext = createContext<ThemeState | null>(null);

export function ThemeProvider({ children, storageKey, defaultTheme = 'auto' }: ThemeProviderProps) {
  const [theme, setTheme] = usePreference(storageKey, defaultTheme, modes);
  const [dark, setDark] = useState(false);
  useLayoutEffect(() => {
    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!media) return;
    const update = () => setDark(media.matches);
    update();
    if (media.addEventListener) {
      media.addEventListener('change', update);
      return () => media.removeEventListener('change', update);
    }
    media.addListener(update);
    return () => media.removeListener(update);
  }, []);
  const resolvedTheme = theme === 'auto' ? (dark ? 'dark' : 'light') : theme;
  useLayoutEffect(() => {
    const root = document.documentElement;
    const previous = root.dataset.theme;
    root.dataset.theme = resolvedTheme;
    return () => {
      if (previous === undefined) delete root.dataset.theme;
      else root.dataset.theme = previous;
    };
  }, [resolvedTheme]);
  return <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const state = useContext(ThemeContext);
  if (!state) throw new Error('useTheme requires a ThemeProvider');
  return state;
}

export interface ThemeSelectorProps {
  label?: string;
  labels?: Partial<Record<Theme, string>>;
}
export function ThemeSelector({ label = 'Theme', labels }: ThemeSelectorProps) {
  const { theme, setTheme } = useTheme();
  const names = { auto: 'System', light: 'Light', dark: 'Dark', ...labels };
  return <label className="lt-choice">
    <span>{label}</span>
    <select value={theme} onChange={event => setTheme(event.target.value as Theme)}>
      {modes.map(mode => <option key={mode} value={mode}>{names[mode]}</option>)}
    </select>
  </label>;
}
