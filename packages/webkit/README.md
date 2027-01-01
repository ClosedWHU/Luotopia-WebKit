# Luotopia WebKit

React 19 product workspace primitives and independent Astro marketing components for Luotopia.

## Marketing with Astro

Marketing imports work without React or React DOM. Install both React 19 peers when using the product components.

| Entry under `@closedwhu/luotopia-webkit/marketing/` | Host supplies |
| --- | --- |
| `AuroraBackground.astro` | Optional WebGL enhancement |
| `Footer.astro` | `nav` and `resources` link arrays plus `brand`, `tagline`, `nav-heading`, `resources-heading` and `metadata` slots |
| `IconPlate.astro` | Light and dark image sources, alternative text and optional glass plate |
| `Hero.astro` | Heading words, text, link, mark, subtitle, arrow and action slots |
| `PageHeader.astro` | Title, subtitle and optional narrow layout |
| `FeatureCard.astro` | Title, description, icon slot and optional badge |
| `Actions.astro` | Primary and secondary URLs, labels and icon slots |
| `Tabs.astro` | Tab definitions, Icon component, selection and keyboard handling |
| `DownloadDrawer.astro` | Summary, icon, caret and content slots, plus `marketing-actions.css` |
| `ImageLightbox.astro` | Labels, close icon, image source and dialog controls |

For marketing pages, import `tailwindcss` and then `@closedwhu/luotopia-tokens/marketing-tailwind.css`. Include the `@closedwhu/luotopia-webkit/marketing` directory in Tailwind's `@source` paths relative to your stylesheet. Import `setupGlassLight`, `setupReveals`, `setupTabs`, `createHeightAnimator`, `setupDrawerGroup`, and `setupImageLightbox` from `@closedwhu/luotopia-webkit/marketing`.

## React 19 Product Workspace

Use React 19 and React DOM 19. Import `@closedwhu/luotopia-webkit/styles.css` once in your application entry; it loads the calibrated OKLCH product tokens and tap-feedback contract automatically.

Add `<ThemeScript storageKey="app.theme" />` in `<head>` alongside `<html suppressHydrationWarning>` to eliminate dark-mode FOUC before hydration, and mount `<Toaster />` once at the root so transient feedback renders in the browser top layer above modal `<dialog>`s.

```tsx
import { ThemeScript, Toaster } from '@closedwhu/luotopia-webkit';
import { ThemeProvider } from '@closedwhu/luotopia-webkit/theme';
import { LocaleProvider } from '@closedwhu/luotopia-webkit/i18n';
import '@closedwhu/luotopia-webkit/styles.css';

const locales = [
  { value: 'zh-CN', label: '简体中文' },
  { value: 'en', label: 'English' },
];

export function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <ThemeScript storageKey="app.theme" />
      </head>
      <body>
        <ThemeProvider storageKey="app.theme">
          <LocaleProvider locales={locales} storageKey="app.language">
            {children}
            <Toaster />
          </LocaleProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
```

### RSC-Safe Subpaths & Open `data-slot` Styling

Pure presentational primitives live in `@closedwhu/luotopia-webkit/primitives` (and are re-exported from the RSC-safe root barrel `@closedwhu/luotopia-webkit`) without `'use client'`. Interactive stateful components live in `/controls`, `/choice`, `/theme`, `/i18n`, and `/hooks`. Every component accepts React 19 `ref` via `ComponentProps`, emits `data-slot="lt-*"` attributes, and merges caller `className` last over low-specificity `:where(.lt-*)` base rules.

| Component | Entry | Contract |
| --- | --- | --- |
| `Button` | `/primitives`, `.` | Native button props and ref. `variant`: `primary`, `soft`, `subtle`, `danger`. `size`: `sm`, `md`, `lg`. `busy` disables activation, sets `aria-busy`, and renders an inline ring. |
| `LinkButton` | `/primitives`, `.` | Real `<a>` (or custom link element via `render={props => <Link {...props} />}`) with `variant`, `size`, and `disabled`. |
| `IconButton` | `/primitives`, `.` | Requires `'aria-label': string` in TypeScript, hides decorative icon children with `aria-hidden="true"`, and expands touch hit area to `>= 44×44px`. |
| `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter` | `/primitives`, `.` | 100% opaque `--lt-surface` container (`12px` radius) with optional `density="compact"` and composable sub-slots. |
| `Badge` | `/primitives`, `.` | Semantic tag (`neutral`, `primary`, `success`, `warning`, `danger`, `outline`) with optional status `dot`, `mono`, and `numeric` (`tabular-nums`). |
| `DataTable`, `DataTableHead`, `DataTableBody`, `DataTableRow`, `DataTableHeaderCell`, `DataTableCell` | `/primitives`, `.` | High-density table (`density="compact" \| "comfortable"`), single outer `--lt-border` + internal row dividers, `numeric` (`tabular-nums`), and `mono` (`--lt-font-mono`). |
| `EmptyState` | `/primitives`, `.` | Structured empty view with optional `icon`, `title`, `description`, and recovery `action`. |
| `Verbatim` & `Kbd` | `/primitives`, `.` | `Verbatim` sets `translate="no"` (optional `mono`) to protect brand/protocol tokens across 10+ locales. `Kbd` formats key chords with `\u00A0` (`keys={['⌘', 'K']}`). |
| `LoadingIndicator` & `Skeleton` | `/primitives`, `.` | `role="status"` loading indicators. `Skeleton` variants: `list`, `detail`, `form`, `table`, `card`. |
| `ThemeScript` | `/primitives`, `/theme`, `.` | Synchronous pre-paint script syncing `data-theme`, `.dark`, and `color-scheme` from `localStorage`, optional `cookieName`, or `prefers-color-scheme`. |
| `Avatar` | `/controls`, `.` | `name`, optional `src`, and numeric `size` (default `40`), capped at `600` weight for crisp CJK initials. |
| `TextField`, `TextareaField`, `SelectField`, `PasswordField`, `Checkbox`, `SegmentedControl` | `/controls`, `.` | Persistent `<label>`, `>= 3:1` `--lt-input` boundary, compound `:focus-within` double ring, `hint`, and multi-channel `error` (`role="alert"` + icon + message). `SegmentedControl` auto-sizes 2..N equal columns. |
| `Feedback`, `RetryNotice`, `Toaster`, `toast` | `/controls`, `.` | Multi-channel inline notices and top-layer root transient notifications with optional undo actions. |
| `Dialog`, `ConfirmDialog`, `AlertDialog` | `/controls`, `.` | Native `showModal()` + fallback modal dialogs (`size`: `sm`, `md`, `lg`). `ConfirmDialog` / `AlertDialog` uses `role="alertdialog"` and starts focus on Cancel. |
| `ChoiceMenu` | `/choice`, `.` | Elastic multi-locale menu (`ArrowDown`/`ArrowUp` open, `Home`/`End` jump, `Escape` closes; modal sheet `<= 760px`). |
| `ThemeProvider`, `ThemeSelector`, `useTheme` | `/theme`, `.` | Three-state appearance (`auto`, `light`, `dark`) with optional `storageKey` and `cookieName`. |
| `LocaleProvider`, `LanguageSelector`, `useLocale` | `/i18n`, `.` | Updates `<html lang>` and cleans/sets `dir` (`ltr`/`rtl`) across 10+ locales. |
| `usePreference`, `useDialog` | `/hooks`, `.` | Cross-tab preference persistence and accessible modal focus management. |

## Keyboard and Small Screens

All interactive controls expose a double-ring `:focus-visible` indicator (`--lt-focus-ring`) guaranteeing `>= 3:1` contrast across light, dark, and tinted surfaces. `Enter` or `Space` activates buttons; `ArrowDown` or `ArrowUp` opens `ChoiceMenu`; `Tab` and `Shift+Tab` cycle inside dialogs (including `details > summary` and roving radio lists), and `Escape` requests cancellation unless `busy` is set. Check views at `320px`, `375px`, and `1440px` across CJK, long-word European locales, and RTL (`dir="rtl"`).
