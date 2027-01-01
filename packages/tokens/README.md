# Luotopia Tokens

`@closedwhu/luotopia-tokens` ships two independent, pure-CSS design systems: **Product** (React workspace applications) and **Marketing** (Astro landing and documentation pages). Use one theme per document. The package contains CSS only and has zero runtime dependencies.

## Product

Import `@closedwhu/luotopia-tokens/brand.css` for official Luotopia brand anchors (`--lt-brand-blue` `#005BAC`, `--lt-brand-mountain` `#0E4675`, `--lt-brand-green` `#0B674E`), locale-aware CJK/Latin `--lt-font`, and `--lt-font-mono`.

Import `@closedwhu/luotopia-tokens/product.css` for pure-CSS product styling. All colors declare sRGB fallbacks first and enhance to perceptual OKLCH inside `@supports (color: oklch(0.5 0.1 250))`. For Tailwind CSS v4 applications, import `@closedwhu/luotopia-tokens/product-tailwind.css` after `tailwindcss` to expose `@theme inline` semantic utilities (`bg-canvas`, `bg-surface`, `bg-surface-subtle`, `bg-primary`, `text-accent-link`, `border-input`, `border-border`, `rounded-md`, `rounded-lg`) without affecting pure-CSS consumers.

```css
@import '@closedwhu/luotopia-tokens/product.css';

.workspace {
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
| Dual-track brand & fills | `--lt-primary`, `--lt-primary-hover`, `--lt-primary-foreground`, `--lt-accent-link` (`--lt-accent`), `--lt-secondary`, `--lt-secondary-hover`, `--lt-secondary-foreground`, `--lt-tint`, `--lt-tint-foreground` |
| Status & destructive | `--lt-success` / `-foreground` / `-subtle` / `-subtle-foreground`, `--lt-warning` / `-foreground` / `-ink` / `-subtle` / `-subtle-foreground`, `--lt-error` / `-foreground` / `-subtle` / `-subtle-foreground`, `--lt-danger-fill`, `--lt-danger-hover`, `--lt-danger-foreground` |
| Categorical timetable | `--lt-cat-1`..`--lt-cat-8` paired with `--lt-cat-1-subtle`..`--lt-cat-8-subtle` |
| Borders, focus & elevation | `--lt-border-subtle`, `--lt-border` (`--lt-line`), `--lt-border-strong`, `--lt-border-hover`, `--lt-input` (`--lt-stroke`, `3.1:1–3.35:1` AA on surface), `--lt-ring` (`--lt-focus`), `--lt-ring-offset`, `--lt-focus-ring`, `--lt-scrim`, `--lt-shadow-card` (`--lt-shade-sm`), `--lt-shadow-overlay` (`--lt-shade-lg`) |
| Radii, type & motion | `--lt-radius-xs`..`--lt-radius-full` (`--lt-control`, `--lt-card`, `--lt-dialog-radius`), `--lt-font`, `--lt-font-mono`, `--lt-weight-regular`/`-medium`/`-semibold`, `--lt-text-xs`..`--lt-text-xl`, `--lt-duration-fast` (`--lt-quick`), `--lt-duration-normal` (`--lt-normal`), `--lt-duration-overlay` (`--lt-enter`), `--lt-ease` |
| Chrome & scroll safety | `--lt-glass-bg` (`0.84` alpha), `--lt-glass-border`, `--lt-header-height`, `--lt-scroll-offset`, `--lt-safe-top`/`-right`/`-bottom`/`-left`, `--lt-gutter` |

`--lt-neutral-1`..`--lt-neutral-12` form the private Cool Luojia Slate primitive ladder (`253.6°`); components should consume Tier 2 semantic tokens above and always pair semantic fills with their matching `-foreground` token.

## Marketing

`@closedwhu/luotopia-tokens/marketing.css` contains the standalone light and dark marketing palette, glass ladder, shadows, radii, aurora/showcase variables, and `prefers-reduced-transparency` fallbacks. Use `.dark` or `data-theme="dark"` on the root for the dark theme. Import `@closedwhu/luotopia-tokens/marketing-tailwind.css` after Tailwind CSS v4 for typography, glass utilities, focus, motion, and accessibility rules. Keep product styles out of marketing pages.

Load component styles individually from `marketing-navigation.css`, `marketing-carousel.css`, `marketing-comparison.css`, `marketing-dialog.css`, `marketing-actions.css`, and `marketing-showcase.css`.

## Tap feedback

WebKit product styles, `product-tailwind.css`, and `marketing-tailwind.css` include `@closedwhu/luotopia-tokens/interaction.css`. Links and buttons suppress the browser tap overlay by default. Set `--lt-tap-highlight: rgba(0, 91, 172, 0.16)` on a container or control to choose a color, or `data-lt-tap-highlight="native"` to restore the browser overlay. Keyboard focus indicators are independent.

Applications supply and license their own fonts and artwork. The MIT license covers the code and grants no trademark rights.
