# DESIGN.md — Luotopia Web Design System Specification

> Canonical design token, spatial material, typography, and component architecture contract for `@closedwhu/luotopia-tokens`, `@closedwhu/luotopia-webkit`, and Luotopia Web applications.

## 1. Core Design Philosophy

1. **Restrained Campus Productivity**: Luotopia Web is a high-density daily campus workspace (timetables, course grade distributions and reviews, dining directory, open data APIs, academic calendar, community forum). Navigation chrome recedes; user content and verifiable facts lead.
2. **Two Independent Design Systems, One Token Discipline**:
   - **Product Theme (`@closedwhu/luotopia-tokens/product.css` + `@closedwhu/luotopia-webkit`)**: Framework-independent standard CSS tokens (with optional Tailwind CSS v4 `@theme inline` bridge) and React 19 accessible workspace primitives. Works in any React 19 bundler with or without Tailwind CSS or Next.js.
   - **Marketing Theme (`@closedwhu/luotopia-tokens/marketing*.css` + `@closedwhu/luotopia-webkit/marketing/*`)**: Independent Astro aurora and refractive glass surfaces with zero React runtime dependency. Never mix both themes in the same document.
3. **The Noise Check**: Before finalizing any product view, remove one border, one drop shadow, one decorative icon, or one background tint. If hierarchy and comprehension hold, keep it removed.
4. **Strict Spatial Material Boundary (Apple Liquid Glass Web Adaptation)**:
   - **Floating Navigation Chrome Only**: Translucent blur (`.lt-glass-chrome`) in product applications is reserved strictly for sticky top navigation headers and modal backdrop overlays (**maximum 2 active `backdrop-filter` layers on screen at once**).
   - **Opaque Content Layer**: Never apply `backdrop-filter` to content cards, data tables, form controls, badges, or forum posts. Never stack glass on glass. Always ship deterministic opaque fallbacks for `@media (prefers-reduced-transparency: reduce)` and `@media (prefers-reduced-motion: reduce)`.
5. **Single Brand Voltage**: Reserve Luotopia Blue for primary CTAs, active navigation indicators, keyboard focus rings, and interactive text links. Keep canvases, cards, and data tables calm and neutral.

---

## 2. Color Architecture (OKLCH 12-Step + Three-Tier Semantic Contract)

### 2.1 Official Brand Anchors (Reference Only — Never Hardcode in Components)

- **Luotopia Blue (Primary)**: `#005BAC` → `oklch(0.4735 0.1487 253.6)`
- **Mountain Blue (Default Brand Mark)**: `#0E4675` → `oklch(0.3858 0.0972 249.3)`
- **Luojia Dark Green (Alternate Mark / Success)**: `#0B674E` → `oklch(0.4580 0.0891 168.2)`

### 2.2 Three-Tier Token Hierarchy

1. **Tier 1 — Private 12-Step Cool Luojia Slate Scale (`--lt-neutral-1`..`--lt-neutral-12`)**:
   - Infused with subtle Luotopia Blue hue (`253.6°`, `C = 0.002–0.010`) and **independently redrawn in Dark Mode** rather than mathematically inverted.
   - Steps 1–2: app canvas & subtle/elevated surfaces; Steps 3–5: default, hover, and active UI fills; Steps 6–8: structural hairlines and container borders; Step 9: `>= 3:1` WCAG 2.2 AA form control boundary; Steps 10–12: subtle, muted, and primary text rungs.
   - Components MUST NOT reference `--lt-neutral-*` directly (reserved for token definitions and the `/design` token inspector).
2. **Tier 2 — Public Semantic Product Tokens (`@closedwhu/luotopia-tokens/product.css`)**:
   - **Surfaces & Paired Foregrounds**:
     - `--lt-canvas` / `--lt-canvas-foreground`
     - `--lt-surface` / `--lt-surface-foreground`
     - `--lt-surface-subtle` / `--lt-surface-subtle-foreground`
     - `--lt-surface-inset` / `--lt-surface-inset-foreground`
     - `--lt-surface-raised` / `--lt-surface-raised-foreground`
     - Text hierarchy: `--lt-ink` (Step 12), `--lt-muted` (Step 11), `--lt-ink-subtle` (Step 10).
   - **Dual-Track Brand Blue Calibration**:
     - Light mode maps both `--lt-primary` and `--lt-accent-link` (`--lt-accent`) to `oklch(0.4735 0.1487 253.6)` (`6.79:1` vs white).
     - Dark mode splits them by perceptual role: `--lt-primary` is calibrated to `oklch(0.525 0.155 253.6)` (`5.45:1` with `--lt-primary-foreground` white text, `3.63:1` vs dark canvas) for solid primary CTAs, while `--lt-accent-link` (`--lt-accent`) lifts to `oklch(0.70 0.145 253.6)` (`7.31:1` on dark canvas) for text links, active tabs, and focus rings.
   - **Secondary, Status, Destructive & Categorical Pairs**:
     - `--lt-secondary`, `--lt-secondary-hover`, `--lt-secondary-foreground`
     - `--lt-tint`, `--lt-tint-foreground`
     - `--lt-success`, `--lt-success-foreground`, `--lt-success-subtle`, `--lt-success-subtle-foreground`
     - `--lt-warning`, `--lt-warning-foreground`, `--lt-warning-subtle`, `--lt-warning-subtle-foreground`
     - `--lt-error`, `--lt-error-foreground`, `--lt-error-subtle`, `--lt-error-subtle-foreground`
     - `--lt-danger-fill`, `--lt-danger-hover`, `--lt-danger-foreground`
     - Equal-perceptual-weight categorical palette: `--lt-cat-1`..`--lt-cat-8` and `--lt-cat-1-subtle`..`--lt-cat-8-subtle`.
   - **Strict Border Separation & Dark Elevation**:
     - `--lt-border` (`--lt-line`, Step 6) is for structural hairlines, card outlines, and `divide-y` row separators.
     - `--lt-input` (`--lt-stroke`, Step 9, `>= 3:1` AA non-text contrast) is mandatory for all form control boundaries (`input`, `select`, `textarea`, `checkbox`).
     - Dark-mode cards eliminate muddy gray outer shadows in favor of surface lightness elevation (`Step 1 → Step 2 → Step 3`) plus a `1px` top inset highlight (`--lt-shadow-card`).
3. **Tier 3 — Component Override Tokens**:
   - Declared sparingly only where hosts customize specific primitives (e.g., `--lt-link-fill`, `--lt-link-label`, `--lt-link-edge`, `--lt-link-hover`, `--lt-tap-highlight`).

---

## 3. Typography, CJK-Latin Pairing & 10+ Language Resilience

- **Font Stacks**:
  - `--lt-font`: Latin humanist geometric lead paired with CJK regional fallbacks (`Plus Jakarta Sans`, `Geist`, `Inter`, `MiSans`, `PingFang SC`, `HarmonyOS Sans SC`, `Microsoft YaHei`, `system-ui`, `sans-serif`), switching regional CJK faces cleanly for `zh-Hant`, `ja`, and `ko`.
  - `--lt-font-mono`: `Geist Mono`, `JetBrains Mono`, `ui-monospace`, `SFMono-Regular`, `Cascadia Mono`, `monospace`.
- **Font Weight Cap (`<= 600`)**:
  - **Never** use `font-weight >= 650` (`650`, `700`, `800`, `bold`) in UI components — heavy weights smudge multi-stroke CJK characters.
  - Use three disciplined weights: `--lt-weight-regular` (`400`) for body copy, `--lt-weight-medium` (`500`) for buttons, labels, navigation links, and table headers, and `--lt-weight-semibold` (`600`) for headings, dialog titles, and avatar initials.
  - Never mutate `font-weight` on hover or selection.
- **Workspace Type Scale**:
  - Page Title (`H1`): `24px` (`1.5rem`) / `32px` line-height / `600` / `letter-spacing: -0.02em` / `text-wrap: balance`
  - Section Heading (`H2`): `18px` (`1.125rem`) / `26px` line-height / `600` / `text-wrap: balance`
  - Card / Dialog Title (`H3`): `15px–16px` / `22px–24px` line-height / `600` / `text-wrap: balance`
  - Workspace UI Body: `14px` (`0.875rem`) / `22px` (`1.57x`) line-height / `text-wrap: pretty`
  - Long-Form Reading & Forum Posts: `15px` (`0.9375rem`) / `24px` (`1.60x`) line-height / `max-width: 68ch`
  - Table Header / Auxiliary Meta: `12px–13px` / `18px–20px` line-height / `500`
- **Tabular & Monospace Facts**:
  - Apply `font-variant-numeric: tabular-nums` to all numeric columns, GPA/score distributions, quotas, timestamps, counters, and badges.
  - Render HTTP methods, API paths, headers (`X-Api-Key`), permission scopes (`dining:read`), course codes, and commit hashes in `--lt-font-mono`.
- **10+ Locale & RTL Defense**:
  - Never set fixed pixel widths on buttons or menus containing text. Add `min-width: 0` to flex/grid text children.
  - Use CSS logical properties (`inset-inline-start`, `padding-inline-end`, `margin-inline-start`, `text-align: start`) so RTL locales (`dir="rtl"`) mirror automatically.
  - Wrap brand names (`Luotopia`, `WHU.sb`), env keys, and protocol tokens in `<Verbatim>` (`translate="no"`). Render keyboard shortcuts with `<Kbd>` using non-breaking spaces (`⌘\u00A0K`, `10\u00A0MB`) and single-character ellipsis (`…`).

---

## 4. Spacing, Concentric Radii, Focus & Motion

- **4px Base Grid**: Align paddings, gaps, and control heights to `4px` multiples (`4, 8, 12, 16, 20, 24, 32, 48, 64`). Use `compact` density (`32px` header / `36px` row) for `DataTable` views and `comfortable` spacing for forms and identity verification.
- **Concentric Radius Ladder**:
  - `--lt-radius-xs`: `4px` (`<Kbd>`, inner segment pills)
  - `--lt-radius-sm`: `6px` (`<Badge>`)
  - `--lt-radius-md`: `8px` (`--lt-control` — buttons, inputs, selects, code blocks, notices, toasts)
  - `--lt-radius-lg`: `12px` (`--lt-card` — cards, dropdown menus, data tables, empty states)
  - `--lt-radius-xl`: `16px` (`--lt-dialog-radius` — modal & alert dialogs)
  - `--lt-radius-full`: `9999px` (avatars, status dots)
  - Nested filled/bordered boxes MUST obey `R_inner = max(4px, R_outer - Padding)`.
- **Double-Ring `:focus-visible` & Hit Targets**:
  - Never strip focus outlines without replacing them with `--lt-focus-ring` (`0 0 0 2px var(--lt-ring-offset), 0 0 0 4px var(--lt-ring)`) on `:focus-visible` and `:focus-within` on `.lt-input-group` wrappers.
  - Desktop fine-pointer icon controls minimum `32×32px`; touch coarse-pointer hit targets minimum `44×44px`.
  - Set `scroll-padding-top: var(--lt-scroll-offset)` on `<html>` and honor `env(safe-area-inset-*)` (`--lt-safe-*`) on sticky bars, dialogs, and root toasts.
- **Motion Discipline**:
  - Never use `transition: all` or `transition-all`.
  - Animate explicit paint/compositor properties using `--lt-duration-fast` (`100ms` for navigation/menu highlights), `--lt-duration-normal` (`160ms` for buttons/inputs), and `--lt-duration-overlay` (`200ms` for dialogs/popovers).
- **Brand Mark Rules**:
  - Official flat SVG marks minimum height `24px` with `>= 1/4` height clear space. Use colored/dark mark on light surfaces and crisp light/white mark on dark surfaces; never stretch, recolor arbitrarily, or apply drop shadows in operational UI chrome.
