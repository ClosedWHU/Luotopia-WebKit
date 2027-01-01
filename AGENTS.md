# WebKit

Keep brand variables framework independent and product styling opt-in. Components must work without Next.js, external accounts or network access. Document keyboard interaction and ownership of assets. Preserve client directives, declarations and CSS imports in published entry points. Verify the packed files from a clean consumer before release.

Read [DESIGN.md](DESIGN.md) in full before modifying any token, component, stylesheet, or demo route. Every change is checked against the rules below.

## 1. Visual & Token Red Lines

1. **Zero Hardcoded Colors**: Never write raw `#hex`, `rgb()`, `rgba()`, `hsl()`, `oklch()`, or Tailwind palette classes (`bg-blue-600`, `text-gray-500`) in `packages/webkit/` or `apps/demo/`. Resolve every color through semantic `--lt-*` tokens from `@closedwhu/luotopia-tokens`. Inline SVG brand/illustration artwork is the sole exception and must carry an inline `design-gate: brand-artwork -- <reason>` annotation verified by `scripts/check-design.mjs`.
2. **Mandatory Foreground Pairing**: Every element setting a semantic surface (`--lt-primary`, `--lt-secondary`, `--lt-surface`, `--lt-surface-subtle`, `--lt-surface-inset`, `--lt-surface-raised`, `--lt-danger-fill`, `--lt-*-subtle`) must bind its matching `-foreground` token.
3. **Strict Border Separation**: Form controls (`input`, `select`, `textarea`, `checkbox`) must use `--lt-input` (`>= 3:1` WCAG 2.2 AA contrast). Structural dividers, cards, and table outlines use `--lt-border`, drawing each divider once (`border-top` between rows, never overlapping alpha borders) and nesting at most two bordered containers per view.
4. **No Content-Layer Glassmorphism**: Never apply `backdrop-filter` to product cards, tables, forms, or badges. Restrict product translucency to `.lt-glass-chrome` on sticky navigation headers and modal scrims (`<= 2` active blur layers) with `@media (prefers-reduced-transparency: reduce)` opaque fallbacks.

## 2. Component & Package Architecture (`@closedwhu/luotopia-webkit`)

1. **React 19 + `data-slot` Open Styling**:
   - Accept `ref` directly via `React.ComponentProps<'element'>` (never `React.forwardRef`).
   - Emit `data-slot="lt-*"` on every component root and compound sub-part, merge external `className` last via `cx(...)`, and keep base container padding/margins low-specificity (`:where(.lt-*)`) so consumer CSS Modules and utility classes override cleanly without `!important`.
2. **Compound Components & Orthogonal Variants**:
   - Avoid boolean layout prop sprawl. Expose composable sub-components (`Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter`; `DataTable` family) and orthogonal enums (`variant`, `size`, `density`).
3. **RSC Boundaries, Packaging & Clean Consumer Invariants**:
   - Keep `src/index.ts` and pure presentational primitives (`src/primitives.tsx`) free of `'use client'` so React Server Components can render them without client bundle serialization.
   - Keep `'use client';` as line 1 of interactive browser modules (`controls.tsx`, `choice.tsx`, `hooks.ts`, `theme.tsx`, `i18n.tsx`), keep `@closedwhu/luotopia-webkit/marketing` 100% React-free, and keep all `src/` file names flat lowercase hyphenated to satisfy `scripts/pack.mjs`.
4. **Root-Level Transient Feedback**:
   - Render transient notifications through root `<Toaster />` (`toast()`) in the top layer above modal `<dialog>`s, with inline `14px–16px` status icons and optional undo actions — never tall spinners inside toast banners.

## 3. Accessibility, 10+ Language Resilience & Security

1. **Focus, Keyboard & Hit Targets**:
   - Use `:focus-visible` with `--lt-focus-ring` (double ring: `2px` `--lt-ring-offset` + `2px` `--lt-ring`) across all interactive controls, and `:focus-within` on `.lt-input-group` compound wrappers.
   - `IconButton` requires `'aria-label': string` in TypeScript, marks decorative icons `aria-hidden="true"`, and guarantees `>= 32×32px` desktop / `>= 44×44px` coarse-pointer touch targets.
   - Confirm destructive operations via `ConfirmDialog` / `AlertDialog` (`role="alertdialog"`, Cancel autofocused) or a timed undo toast.
2. **CJK & 10+ Locale Resilience**:
   - Cap all UI font weights at `<= 600` (`400` body, `500` controls/headers, `600` headings/avatars) and never shift `font-weight` on hover or selection.
   - Use `tabular-nums` for numeric comparisons, `--lt-font-mono` for paths/identifiers, `<Verbatim>` (`translate="no"`) for brand and protocol terms, `<Kbd>` (`\u00A0`) for shortcuts, `…` for loading text, `min-width: 0` on flex text children, and CSS logical properties (`inset-inline-*`, `padding-inline-*`) for RTL (`dir="rtl"`).
   - Render navigation links as real `<a>` / `<LinkButton>` elements. Never forward WHU academic/CAS cookies into Luotopia cloud `/api/v1/*` requests.

## 4. Verification Gates

Run all five checks before completing any change:

```sh
pnpm check
pnpm typecheck
pnpm build
node scripts/pack.mjs
node scripts/consumer.mjs
```
