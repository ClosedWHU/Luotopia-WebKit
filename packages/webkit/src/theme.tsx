'use client';

import {
  createContext,
  useContext,
  useLayoutEffect,
  useSyncExternalStore,
  type ComponentProps,
  type ReactNode,
} from 'react';
import { ChoiceMenu } from './choice.js';
import { cx } from './cx.js';
import { usePreference } from './hooks.js';
export { ThemeScript, type ThemeScriptProps } from './primitives.js';

const modes = ['auto', 'light', 'dark'] as const;
export type Theme = (typeof modes)[number];

export interface ThemeProviderProps {
  children: ReactNode;
  storageKey?: string;
  cookieName?: string;
  cookieDomain?: string;
  defaultTheme?: Theme;
  tapHighlight?: boolean | 'native';
}

interface ThemeState {
  theme: Theme;
  resolvedTheme: 'light' | 'dark';
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeState | null>(null);

function normalizeThemeValue(raw: string): Theme | undefined {
  if (raw === 'auto' || raw === 'light' || raw === 'dark') return raw;
  if (raw === 'system') return 'auto';
  return undefined;
}

function subscribeSystemDark(onStoreChange: () => void) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  if (media.addEventListener) {
    media.addEventListener('change', onStoreChange);
    return () => media.removeEventListener('change', onStoreChange);
  }
  media.addListener(onStoreChange);
  return () => media.removeListener(onStoreChange);
}

function getSystemDarkSnapshot(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia) return window.matchMedia('(prefers-color-scheme: dark)').matches;
  return document.documentElement.classList.contains('dark');
}

export function ThemeProvider({
  children,
  storageKey,
  cookieName,
  cookieDomain,
  defaultTheme = 'auto',
  tapHighlight,
}: ThemeProviderProps) {
  const [theme, setTheme] = usePreference(storageKey, defaultTheme, modes, {
    cookieName,
    cookieDomain,
    normalize: normalizeThemeValue,
  });

  const systemDark = useSyncExternalStore(
    subscribeSystemDark,
    getSystemDarkSnapshot,
    () => defaultTheme === 'dark',
  );

  const resolvedTheme: 'light' | 'dark' =
    theme === 'auto' ? (systemDark ? 'dark' : 'light') : theme;

  useLayoutEffect(() => {
    const root = document.documentElement;
    const previousTheme = root.dataset.theme;
    const previousPref = root.dataset.themePreference;
    const wasDark = root.classList.contains('dark');
    const previousScheme = root.style.colorScheme;

    root.dataset.theme = resolvedTheme;
    root.dataset.themePreference = theme;
    root.classList.toggle('dark', resolvedTheme === 'dark');
    root.style.colorScheme = resolvedTheme;

    return () => {
      if (previousTheme === undefined) delete root.dataset.theme;
      else root.dataset.theme = previousTheme;
      if (previousPref === undefined) delete root.dataset.themePreference;
      else root.dataset.themePreference = previousPref;
      root.classList.toggle('dark', wasDark);
      root.style.colorScheme = previousScheme;
    };
  }, [theme, resolvedTheme]);

  useLayoutEffect(() => {
    if (tapHighlight === undefined) return;
    const root = document.documentElement;
    const previousTap = root.dataset.tapHighlight;
    if (tapHighlight === 'native') {
      root.dataset.tapHighlight = 'native';
    } else if (tapHighlight === true) {
      root.dataset.tapHighlight = 'true';
    } else {
      delete root.dataset.tapHighlight;
    }
    return () => {
      if (previousTap === undefined) delete root.dataset.tapHighlight;
      else root.dataset.tapHighlight = previousTap;
    };
  }, [tapHighlight]);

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

function ThemeModeIcon({ mode }: { mode: Theme }) {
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
      {mode === 'auto' && <path d="M3 4h18v13H3z M12 17v3 M8 20h8" />}
      {mode === 'light' && (
        <path d="M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
      )}
      {mode === 'dark' && <path d="M10 3a9 9 0 1 0 11 11A8 8 0 0 1 10 3Z" />}
    </svg>
  );
}

export type ThemeSelectorVariant = 'field' | 'icon' | 'pill';

export interface ThemeSelectorProps extends Omit<ComponentProps<'div'>, 'onChange'> {
  label?: string;
  closeLabel?: string;
  labels?: Partial<Record<Theme, string>>;
  variant?: ThemeSelectorVariant;
  align?: 'start' | 'end';
}

export function ThemeSelector({
  label = 'Theme',
  closeLabel = 'Close',
  labels,
  variant = 'field',
  align = 'end',
  className,
  ...props
}: ThemeSelectorProps) {
  const { theme, setTheme } = useTheme();
  const names: Record<Theme, string> = {
    auto: 'System',
    light: 'Light',
    dark: 'Dark',
    ...labels,
  };
  const options = modes.map((mode) => ({
    value: mode,
    label: names[mode],
    icon: <ThemeModeIcon mode={mode} />,
  }));

  if (variant === 'pill') {
    return (
      <div
        {...props}
        role="radiogroup"
        aria-label={label}
        data-slot="lt-theme-selector"
        data-variant="pill"
        className={cx('lt-segmented lt-theme-pill', className)}
      >
        {modes.map((mode) => {
          const checked = theme === mode;
          return (
            <button
              key={mode}
              type="button"
              role="radio"
              data-slot="lt-segmented-item"
              aria-checked={checked}
              tabIndex={checked ? 0 : -1}
              onClick={() => setTheme(mode)}
              onKeyDown={(event) => {
                const rtl =
                  window.getComputedStyle(event.currentTarget).direction === 'rtl';
                const idx = modes.indexOf(mode);
                let nextIdx = -1;
                if (event.key === (rtl ? 'ArrowLeft' : 'ArrowRight') || event.key === 'ArrowDown') {
                  nextIdx = (idx + 1) % modes.length;
                } else if (
                  event.key === (rtl ? 'ArrowRight' : 'ArrowLeft') ||
                  event.key === 'ArrowUp'
                ) {
                  nextIdx = (idx + modes.length - 1) % modes.length;
                }
                if (nextIdx >= 0) {
                  event.preventDefault();
                  const nextMode = modes[nextIdx];
                  setTheme(nextMode);
                  const radios = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
                    '[role="radio"]',
                  );
                  radios?.[nextIdx]?.focus();
                }
              }}
            >
              <ThemeModeIcon mode={mode} />
              <span className="lt-segmented-label">{names[mode]}</span>
            </button>
          );
        })}
      </div>
    );
  }

  if (variant === 'icon') {
    return (
      <div
        {...props}
        data-slot="lt-theme-selector"
        data-variant="icon"
        className={cx('lt-theme-selector-icon', className)}
      >
        <ChoiceMenu<Theme>
          align={align}
          title={label}
          closeLabel={closeLabel}
          label={`${label}: ${names[theme]}`}
          options={options}
          value={theme}
          onSelect={setTheme}
        >
          <ThemeModeIcon mode={theme} />
        </ChoiceMenu>
      </div>
    );
  }

  return (
    <div
      {...props}
      data-slot="lt-theme-selector"
      data-variant="field"
      className={cx('lt-choice lt-selector-field', className)}
    >
      <span className="lt-choice-label" data-slot="lt-choice-label">
        {label}
      </span>
      <ChoiceMenu<Theme>
        align="start"
        className="lt-selector-menu"
        title={label}
        closeLabel={closeLabel}
        label={`${label}: ${names[theme]}`}
        options={options}
        value={theme}
        onSelect={setTheme}
      >
        <span className="lt-selector-value">
          <ThemeModeIcon mode={theme} />
          <span>{names[theme]}</span>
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
