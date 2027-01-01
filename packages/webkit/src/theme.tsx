'use client';

import {
  createContext,
  useContext,
  useLayoutEffect,
  useState,
  type ComponentProps,
  type ReactNode,
} from 'react';
import { cx } from './cx.js';
import { usePreference } from './hooks.js';
export { ThemeScript, type ThemeScriptProps } from './primitives.js';

const modes = ['auto', 'light', 'dark'] as const;
export type Theme = (typeof modes)[number];

export interface ThemeProviderProps {
  children: ReactNode;
  storageKey?: string;
  cookieName?: string;
  defaultTheme?: Theme;
}

interface ThemeState {
  theme: Theme;
  resolvedTheme: 'light' | 'dark';
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeState | null>(null);

function readStoredTheme(storageKey: string | undefined, fallback: Theme): Theme {
  if (!storageKey) return fallback;
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw === 'auto' || raw === 'light' || raw === 'dark') return raw;
    if (raw === 'system') return 'auto';
  } catch {
    /* Storage unavailable. */
  }
  return fallback;
}

export function ThemeProvider({
  children,
  storageKey,
  cookieName,
  defaultTheme = 'auto',
}: ThemeProviderProps) {
  const [theme, setPreference] = usePreference(storageKey, defaultTheme, modes);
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

  const resolvedTheme: 'light' | 'dark' = theme === 'auto' ? (dark ? 'dark' : 'light') : theme;

  useLayoutEffect(() => {
    const root = document.documentElement;
    const previousTheme = root.dataset.theme;
    const wasDark = root.classList.contains('dark');
    const previousScheme = root.style.colorScheme;

    // On initial mount before usePreference state settles, read storage & media directly
    // so we never paint an intermediate 'light' flash over a pre-initialized dark page.
    const systemDark = !!window.matchMedia?.('(prefers-color-scheme: dark)').matches;
    const effectivePref = theme === defaultTheme ? readStoredTheme(storageKey, theme) : theme;
    const effectiveResolved: 'light' | 'dark' =
      effectivePref === 'auto' ? (systemDark ? 'dark' : 'light') : effectivePref;

    root.dataset.theme = effectiveResolved;
    root.classList.toggle('dark', effectiveResolved === 'dark');
    root.style.colorScheme = effectiveResolved;

    return () => {
      if (previousTheme === undefined) delete root.dataset.theme;
      else root.dataset.theme = previousTheme;
      root.classList.toggle('dark', wasDark);
      root.style.colorScheme = previousScheme;
    };
  }, [theme, defaultTheme, storageKey, resolvedTheme]);

  function setTheme(next: Theme) {
    setPreference(next);
    if (cookieName && typeof document !== 'undefined') {
      const cookieVal = next === 'auto' ? 'system' : next;
      document.cookie = `${cookieName}=${encodeURIComponent(cookieVal)}; Path=/; Max-Age=31536000; SameSite=Lax`;
    }
  }

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const state = useContext(ThemeContext);
  if (!state) throw new Error('useTheme requires a ThemeProvider');
  return state;
}

export interface ThemeSelectorProps extends Omit<ComponentProps<'label'>, 'onChange'> {
  label?: string;
  labels?: Partial<Record<Theme, string>>;
}
export function ThemeSelector({ label = 'Theme', labels, className, ...props }: ThemeSelectorProps) {
  const { theme, setTheme } = useTheme();
  const names = { auto: 'System', light: 'Light', dark: 'Dark', ...labels };
  return (
    <label {...props} data-slot="lt-theme-selector" className={cx('lt-choice', className)}>
      <span data-slot="lt-choice-label">{label}</span>
      <select
        data-slot="lt-choice-select"
        value={theme}
        onChange={(event) => setTheme(event.target.value as Theme)}
      >
        {modes.map((mode) => (
          <option key={mode} value={mode}>
            {names[mode]}
          </option>
        ))}
      </select>
    </label>
  );
}
