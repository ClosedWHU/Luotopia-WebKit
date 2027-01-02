# Luotopia Tokens

`@closedwhu/luotopia-tokens` ships two independent design systems — **Product** (React workspace applications) and **Marketing** (Astro landing and documentation pages) — plus zero-dependency TypeScript/ESM scale and CSS-variable constants at `@closedwhu/luotopia-tokens`. Use one CSS theme per document. The package has zero runtime dependencies.

## Product

Import `@closedwhu/luotopia-tokens/brand.css` for official Luotopia brand anchors (`--lt-brand-blue` `#005BAC`, `--lt-brand-mountain` `#0E4675`, `--lt-brand-green` `#0B674E`), locale-aware CJK/Latin `--lt-font`, and `--lt-font-mono`.

Import `@closedwhu/luotopia-tokens/product.css` for pure-CSS product styling. All colors declare Chromium 92-safe sRGB fallbacks first (zero ungated `color-mix()`) and enhance to perceptual OKLCH inside `@supports (color: oklch(0.5 0.1 250))`. For Tailwind CSS v4 applications, import `@closedwhu/luotopia-tokens/product-tailwind.css` after `tailwindcss` to expose `@theme inline` semantic utilities (`bg-canvas`, `bg-surface`, `bg-surface-subtle`, `bg-primary`, `text-accent-link`, `border-input`, `border-border`, `border-tint-border`, `max-w-workspace`, `rounded-md`, `rounded-lg`, `ease-out`) without affecting pure-CSS consumers.

```css
@import '@closedwhu/luotopia-tokens/product.css';

.workspace {
  max-width: var(--lt-container-workspace);
  padding: var(--lt-gutter);
  background: var(--lt-canvas);
  color: var(--lt-canvas-foreground);
  font-family: var(--lt-font);
}
```

The product theme follows `prefers-color-scheme` by default. Set `data-theme="light"`, `data-theme="dark"`, or `.dark` on `<html>` (or a scoped container) to control it explicitly; remove the attribute or set `data-theme="auto"` to follow the OS.

| Category | Public Semantic Tokens |
| --- | --- |
| Grounds & layered surfaces | `--lt-canvas` / `-foreground`, `--lt-surface` / `-foreground`, `--lt-surface-subtle` / `-foreground`, `--lt-surface-inset` / `-foreground`, `--lt-surface-raised` / `-foreground` |
| Text hierarchy | `--lt-ink`, `--lt-muted`, `--lt-ink-subtle` |
| Dual-track brand & fills | `--lt-primary`, `--lt-primary-hover`, `--lt-primary-foreground`, `--lt-accent-link` (`--lt-accent`), `--lt-secondary`, `--lt-secondary-hover`, `--lt-secondary-foreground`, `--lt-tint`, `--lt-tint-foreground`, `--lt-tint-border` |
| Status & destructive | `--lt-success` / `-foreground` / `-subtle` / `-subtle-foreground` / `-border`, `--lt-warning` / `-foreground` / `-ink` / `-subtle` / `-subtle-foreground` / `-border`, `--lt-error` / `-foreground` / `-subtle` / `-subtle-foreground` / `-border`, `--lt-danger-fill`, `--lt-danger-hover`, `--lt-danger-foreground` |
| Categorical & chart fills | `--lt-cat-1`..`--lt-cat-8` paired with `--lt-cat-1-subtle`..`--lt-cat-8-subtle`, `--lt-chart-area-fill` |
| Borders, focus & elevation | `--lt-border-width`, `--lt-ring-width`, `--lt-border-subtle`, `--lt-border` (`--lt-line`), `--lt-border-strong`, `--lt-border-hover`, `--lt-input` (`--lt-stroke`, `3.1:1–3.35:1` AA on surface), `--lt-ring` (`--lt-focus`), `--lt-ring-warning`, `--lt-ring-danger`, `--lt-ring-success`, `--lt-ring-offset`, `--lt-focus-ring`, `--lt-focus-ring-warning`, `--lt-focus-ring-danger`, `--lt-focus-ring-success`, `--lt-ring-halo`, `--lt-ring-halo-warning`, `--lt-ring-halo-danger`, `--lt-ring-halo-success`, `--lt-scrim`, `--lt-shadow-card` (`--lt-shade-sm`), `--lt-shadow-overlay` (`--lt-shade-lg`) |
| Concentric radii | `--lt-radius-none`, `--lt-radius-xs`..`--lt-radius-3xl`, `--lt-radius-full`, `--lt-radius-segment`, `--lt-radius-medallion`, `--lt-radius-squircle` (`--lt-control`, `--lt-card`, `--lt-dialog-radius`) |
| 4px spacing & containers | `--lt-space-0`, `--lt-space-px`, `--lt-space-0-5`..`--lt-space-16`, `--lt-container-narrow` (`48rem`), `--lt-container-reading` (`56rem`), `--lt-container-standard` (`72rem`), `--lt-container-workspace` (`82rem`) |
| Typography | `--lt-font`, `--lt-font-mono`, `--lt-weight-regular`/`-medium`/`-semibold`, `--lt-text-xs`..`--lt-text-xl`, `--lt-leading-ui`, `--lt-leading-prose`, `--lt-measure-prose` |
| Motion & transitions | `--lt-duration-instant`/`-fast`/`-normal`/`-overlay`/`-moderate`/`-slow`/`-spin`/`-pulse` (`--lt-quick`, `--lt-normal`, `--lt-enter`), `--lt-ease-out` (`--lt-ease`), `--lt-ease-emphasized`/`-in-out`/`-in`/`-spring`/`-linear`, `--lt-transition-colors`/`-control`/`-transform` |
| Chrome & scroll safety | `--lt-glass-bg` (`0.84` alpha), `--lt-glass-border`, `--lt-header-height`, `--lt-scroll-offset`, `--lt-safe-top`/`-right`/`-bottom`/`-left`, `--lt-gutter` |

`--lt-neutral-1`..`--lt-neutral-12` form the private Cool Luojia Slate primitive ladder (`253.6°`); components should consume Tier 2 semantic tokens above and always pair semantic fills with their matching `-foreground` token.

## Marketing

`@closedwhu/luotopia-tokens/marketing.css` contains the standalone light and dark marketing palette, glass ladder, `--lt-hairline-glass` (`0.6px`), radii (`--lt-radius-xs`/`-sm`/`-md`/`-control`/`-nested`/`-bar`/`-card`/`-group`/`-full`/`-squircle`), motion curves (`--lt-ease-emphasized`/`-standard`/`-in`/`-out`/`-in-out`/`-linear`) and durations (`--lt-duration-fast`/`-normal`/`-control`/`-moderate`/`-morph`/`-navbar`/`-lift`/`-fade`/`-reveal`/`-reveal-lift`), Chromium 92-safe filled glass tokens, aurora/showcase variables, and `prefers-reduced-transparency` / `prefers-reduced-motion` fallbacks. Use `.dark` or `data-theme="dark"` on the root for the dark theme. Import `@closedwhu/luotopia-tokens/marketing-tailwind.css` after Tailwind CSS v4 for typography, glass utilities, focus, motion, and accessibility rules. Keep product styles out of marketing pages.

Load component styles individually from `marketing-navigation.css`, `marketing-carousel.css`, `marketing-comparison.css`, `marketing-dialog.css`, `marketing-actions.css`, and `marketing-showcase.css`.

## TypeScript Constants

Import typed scale literals and CSS custom-property references directly from `@closedwhu/luotopia-tokens`:

```ts
import {
  BRAND_TOKENS,
  BRAND_VARS,
  PRODUCT_RADIUS_SCALE,
  PRODUCT_RADIUS_VARS,
  MARKETING_RADIUS_SCALE,
  MARKETING_RADIUS_VARS,
  SPACE_PX,
  SPACE_SCALE,
  SPACE_VARS,
  CONTAINER_SCALE,
  CONTAINER_VARS,
  PRODUCT_DURATION_MS,
  PRODUCT_DURATION_VARS,
  PRODUCT_EASE,
  PRODUCT_EASE_VARS,
  PRODUCT_TRANSITION_VARS,
  PRODUCT_FOCUS_VARS,
  INTERACTION_VARS,
  MARKETING_DURATION_MS,
  MARKETING_EASE,
  MARKETING_MOTION_VARS,
} from '@closedwhu/luotopia-tokens';
```

## Tap feedback

WebKit product styles, `product-tailwind.css`, and `marketing-tailwind.css` include `@closedwhu/luotopia-tokens/interaction.css`. All interactive elements and `[data-slot]` WebKit components hide the browser tap highlight by default (`--lt-tap-highlight: transparent`).

Opt in declaratively on `<html>`, any container subtree, or an individual control:

- `data-tap-highlight="true"` (or `data-lt-tap-highlight="true"`) — enables themed subtle tap feedback (`--lt-tap-highlight-color`, defaulting to `--lt-ring-halo` in Product and `--lt-state-hover` in Marketing).
- `data-tap-highlight="false"` (or `data-lt-tap-highlight="false"`) — suppresses tap feedback inside an opted-in parent subtree.
- `data-tap-highlight="native"` (or `data-lt-tap-highlight="native"`) — restores the browser's native OS tap overlay.
- Custom color override — set `--lt-tap-highlight: rgba(0, 91, 172, 0.16)` (or override `--lt-tap-highlight-color`) on any scope.

Keyboard `:focus-visible` indicators are independent and adapt semantically via `--lt-focus-ring`, `--lt-focus-ring-warning`, `--lt-focus-ring-danger`, and `--lt-focus-ring-success`.

Applications supply and license their own fonts and artwork. The MIT license covers the code and grants no trademark rights.
