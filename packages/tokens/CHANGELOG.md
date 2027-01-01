# @closedwhu/luotopia-tokens

## 0.4.0

Rebuild four-tier light and dark surface elevations (`--lt-canvas`, `--lt-surface`, `--lt-surface-subtle`, `--lt-surface-inset`, `--lt-surface-raised`) with strict monotonic dark elevation and scoped `[data-theme='light']` / `.light` bindings. Restore `product.css` as a 100% pure custom-property sheet, calibrate optical hairline `--lt-border*` and `3.1:1–3.35:1` `--lt-input` strokes with `[data-surface='inset']` and `prefers-contrast: more` rules, recalibrate natural-lightness `--lt-cat-1..8` and amber warning tokens (`--lt-warning`, `--lt-warning-foreground`, `--lt-warning-ink`), align `product-tailwind.css` `--color-muted` and `--color-accent`, preserve `--lt-grid-dot` and Chrome 66-safe `rgba` mask tokens in `marketing.css`, and enforce `-webkit-backdrop-filter` before `backdrop-filter` across all stylesheets.

## 0.3.0

Calibrate brand, product and marketing palettes in OKLCH across light and dark schemes with verified WCAG 2.2 AA contrast. Add `@closedwhu/luotopia-tokens/product-tailwind.css`, complete type, spacing, radius, elevation and motion scales, unify 2px offset focus rings and honor `prefers-reduced-transparency` and `forced-colors`.

## 0.2.2

Honor reduced motion in active navigation, carousel, download and showcase states. Allow long carousel controls to wrap, show screenshots without JavaScript and animate spinners only while loading. Suppress hover tint on touchscreens without hiding press feedback.

## 0.2.1

### Patch Changes

- Scope the marketing carousel and dialog styles to their containers.

## 0.2.0

### Minor Changes

- Add the independent marketing palette, typography, glass surfaces, motion and component styles. Share configurable tap feedback across both designs.

## 0.1.1

### Patch Changes

- Respect forced-color focus indicators and reduced motion preferences. Keep the gutter usable without CSS clamp support and display cached avatars that load before hydration.
