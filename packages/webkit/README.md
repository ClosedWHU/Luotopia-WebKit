# Luotopia WebKit

React 19 product workspace primitives, zero-native interactive controls, pure SVG/CSS data visualization components, and independent Astro marketing components for Luotopia.

## Marketing with Astro

Marketing imports work without React or React DOM. Install both React 19 peers when using the product components.

| Entry under `@closedwhu/luotopia-webkit/marketing/` | Host supplies |
| --- | --- |
| `AuroraBackground.astro` | Optional WebGL enhancement (Chrome 66-safe `rgba` mask stops) |
| `Footer.astro` | `nav` and `resources` link arrays plus `brand`, `tagline`, `nav-heading`, `resources-heading` and `metadata` slots |
| `IconPlate.astro` | Light and dark image sources, alternative text and optional glass plate |
| `Hero.astro` | Heading words, text, link, mark, subtitle, optional `arrow` slot (scroll hint renders only when provided) and action slots |
| `PageHeader.astro` | Title, subtitle and optional narrow layout |
| `FeatureCard.astro` | Title, description, icon slot and optional badge |
| `Actions.astro` | Primary and secondary URLs, labels and icon slots |
| `Tabs.astro` | Tab definitions, Icon component, selection and keyboard handling |
| `DownloadDrawer.astro` | Summary, icon, caret and content slots, plus `marketing-actions.css` |
| `ImageLightbox.astro` | Labels, close icon, image source and dialog controls |

For marketing pages, import `tailwindcss` and then `@closedwhu/luotopia-tokens/marketing-tailwind.css`. Include `@closedwhu/luotopia-webkit/marketing` in Tailwind's `@source` paths relative to your stylesheet. Import `setupGlassLight`, `setupReveals`, `setupTabs`, `createHeightAnimator`, `setupDrawerGroup`, and `setupImageLightbox` from `@closedwhu/luotopia-webkit/marketing`.

## React 19 Product Workspace

Use React 19 and React DOM 19. Import `@closedwhu/luotopia-webkit/styles.css` once in your application entry; it loads `@closedwhu/luotopia-tokens/product.css` (`0.4.0` four-tier light/dark OKLCH surface hierarchy), `.lt-glass-chrome` (`blur(20px) saturate(160%)`), `scrollbar-gutter: stable`, and all component `:where(.lt-*)` rules.

Add `<ThemeScript storageKey="lt-theme" cookieName="lt-theme" />` in `<head>` alongside `<html suppressHydrationWarning>` to synchronize `data-theme`, `data-theme-preference`, `.dark`, and `color-scheme` before first paint, and mount `<Toaster />` once at the root.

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
        <ThemeScript storageKey="lt-theme" cookieName="lt-theme" />
      </head>
      <body>
        <ThemeProvider storageKey="lt-theme" cookieName="lt-theme" cookieDomain=".whu.sb">
          <LocaleProvider
            locales={locales}
            storageKey="lt-locale"
            cookieName="lt-locale"
            cookieDomain=".whu.sb"
          >
            {children}
            <Toaster dismissLabel="关闭通知" />
          </LocaleProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
```

### Subpath Architecture & RSC Boundaries

Pure presentational and data-viz components live in RSC-safe modules without `'use client'` (`.`, `/primitives`, `/data-viz`). Interactive stateful modules carry `'use client'` (`/controls`, `/select`, `/navigation`, `/overlays`, `/choice`, `/theme`, `/i18n`, `/hooks`). For backwards compatibility, `/controls` also re-exports the core primitives (`Button`, `IconButton`, `LinkButton`, `Card*`, `Badge`, `EmptyState`, `LoadingIndicator`, `Skeleton*`).

| Subpath | `'use client'` | Exported Components & Hooks |
| --- | --- | --- |
| `@closedwhu/luotopia-webkit` | No (RSC-safe barrel) | All product primitives, data-viz components, interactive controls, overlays, navigation, selectors, and hooks |
| `/primitives` | No | `BrandMark`, `Surface`, `Button`, `LinkButton`, `IconButton`, `LoadingIndicator`, `SkeletonBlock`, `SkeletonText`, `SkeletonAvatar`, `Skeleton`, `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter`, `Badge`, `StatusBanner`, `DataTable`, `DataTableHead`, `DataTableBody`, `DataTableRow`, `DataTableHeaderCell`, `DataTableCell`, `EmptyState`, `Breadcrumbs`, `BreadcrumbItem`, `Field`, `FormRow`, `Verbatim`, `Kbd`, `ThemeScript` (+ `/data-viz` re-exports) |
| `/data-viz` | No | `ScoreHero`, `RatingStars`, `DimensionBar`, `DistributionBars`, `RadarChart`, `StatCard`, `Timeline`, `TimelineItem` |
| `/select` | Yes | `Select`, `SelectField`, `SelectOption`, `SelectGroup`, `Combobox`, `ComboboxField` (zero native `<select>`) |
| `/navigation` | Yes | `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`, `Pagination`, `Collapsible`, `Accordion`, `AccordionItem`, `AccordionTrigger`, `AccordionContent` (zero native `<details>`) |
| `/overlays` | Yes | `Tooltip`, `Popover`, `PopoverTrigger`, `PopoverContent`, `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuSeparator`, `DropdownMenuLabel`, `Drawer`, `MediaGrid`, `ImageLightbox` |
| `/controls` | Yes | `Avatar`, `AvatarGroup`, `TextField`, `TextareaField`, `PasswordField`, `Checkbox`, `Switch`, `SwitchField`, `RadioGroup`, `RadioGroupItem`, `SegmentedControl`, `FilterChips`, `TagGroup`, `TagInput`, `RatingInput`, `Feedback`, `RetryNotice`, `Dialog`, `ConfirmDialog`, `AlertDialog`, `Toast`, `Toaster`, `toast`, `dismissToast`, `clearToasts`, `useToasts` (+ `/primitives`, `/select`, `/navigation`, `/overlays` re-exports) |
| `/choice` | Yes | `ChoiceMenu` (viewport collision auto-flip + mobile modal sheet `<= 760px`) |
| `/theme` | Yes | `ThemeProvider`, `ThemeSelector` (`variant="field" \| "icon" \| "pill"`), `ThemeScript`, `useTheme` |
| `/i18n` | Yes | `LocaleProvider`, `LanguageSelector` (`variant="field" \| "icon" \| "pill"`), `useLocale` |
| `/hooks` | Yes | `usePreference`, `useDialog`, `useFloatingPosition`, `getPortalContainer`, `syncManualPopover`, `readCookieValue`, `writeCookieValue` |

## Accessibility, Keyboard & Motion Discipline

- **Zero native OS popups**: `<Select>`, `<Combobox>`, `<ThemeSelector>`, `<LanguageSelector>`, `<DropdownMenu>`, `<Popover>`, and `<Tooltip>` mount into Top-Layer `popover="manual"` containers (`anchor.closest('dialog[open]') ?? document.body`) with viewport vertical/horizontal collision auto-flip and rounded scrollbars.
- **Keyboard & RTL**: Double-ring `:focus-visible` (`--lt-focus-ring`), RTL-aware `ArrowLeft`/`ArrowRight` roving focus on `<Tabs>`, `<SegmentedControl>`, `<RadioGroup>`, and `<RatingInput>`, `Escape` dismissal with trigger focus restoration, and `>= 44×44px` touch targets on coarse pointers.
- **Reduced transparency & contrast**: `@media (prefers-reduced-transparency: reduce)` disables all `backdrop-filter` rules and switches `.lt-glass-chrome` and modal/drawer scrims to solid opaque fallbacks; `@media (prefers-contrast: more)` promotes `--lt-border` and `--lt-input` to high-contrast strokes.
