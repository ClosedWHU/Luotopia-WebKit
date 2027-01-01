# @closedwhu/luotopia-webkit

## 0.8.0

- **Official Brand Mark**: Export RSC-safe `<BrandMark size={28} variant="squircle" | "glyph" />` built from the official Luotopia "武" vector geometry (`viewBox="151 120 720 720"`), responsive to light and dark surfaces (`>= 24px`).
- **Zero-Flash Cross-Subdomain Theme & Locale Protocol**: Unify `ThemeScript`, `ThemeProvider`, `LocaleProvider`, and `usePreference` around `'auto' | 'light' | 'dark'` (normalizing legacy `'system'` to `'auto'`), fix `ThemeScript` swallowing explicit `'auto'`, support `{ storageKey, cookieName, cookieDomain }` persistence across subdomains, and replace post-mount `useState` theme hydration with `useSyncExternalStore`.
- **Zero Native `<select>` & `<details>` Interactive Suite**:
  - Replace native `<select>` with portaled Top-Layer `<Select>` and `<SelectField>` (`12px` end-padding around a rotating `16px` chevron, viewport collision auto-flip, groups, icons, descriptions, WAI-ARIA APG keyboard navigation, typeahead, and backwards-compatible `onChange` / `onValueChange`).
  - Rebuild `<ThemeSelector>` and `<LanguageSelector>` (`variant="field" | "icon" | "pill"`) on top of `<ChoiceMenu>` and `<SegmentedControl>`, fixing `ChoiceMenu` scrollbar-drag `onBlur` dismissal and horizontal viewport collision auto-flip.
  - Deliver `<Combobox>` & `<ComboboxField>`, `<Tabs>` (`TabsList`, `TabsTrigger`, `TabsContent` with `pill | line` variants, RTL roving focus, and `href`/`render` link tabs), `<SegmentedControl>` (`role="radiogroup"` + ellipsis truncation), `<DropdownMenu>` (`DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuSeparator`, `DropdownMenuLabel`), `<Popover>` (`PopoverTrigger`, `PopoverContent`), `<Tooltip>`, `<Switch>` & `<SwitchField>`, custom vector `<Checkbox>`, `<RadioGroup>` & `<RadioGroupItem>`, `<Collapsible>`, `<Accordion>` (`AccordionItem`, `AccordionTrigger`, `AccordionContent`), `<Drawer>` (`blur(8px)` scrim), `<Pagination>`, `<Breadcrumbs>` & `<BreadcrumbItem>`, `<FilterChips>` / `<TagGroup>`, `<TagInput>`, `<RatingInput>`, `<StatusBanner>`, `<Surface>`, `<Field>`, `<FormRow>`, and `<AvatarGroup>`.
- **Refined States, Overlays & `./controls` Compatibility**:
  - Restore 100% backwards-compatible re-exports of `Button`, `IconButton`, `LinkButton`, `Card*`, `Badge`, `EmptyState`, `LoadingIndicator`, and `Skeleton*` from `@closedwhu/luotopia-webkit/controls`.
  - Remove dashed borders from `<EmptyState>`; export `<SkeletonBlock>`, `<SkeletonText>`, and `<SkeletonAvatar>` while honoring `rows`, `columns`, and `media?: 'none' | 'avatar' | 'thumbnail'` (default `'none'`) across all `<Skeleton>` variants.
  - Keep `<Button busy>` width constant with a centered spinner overlay, add `html { scrollbar-gutter: stable }`, add `blur(8px)` modal/drawer scrims, expose `Toaster` `dismissLabel` without stealing active focus on `showPopover()`, and own `.lt-glass-chrome` (`blur(20px) saturate(160%)`) in `styles.css` with `-webkit-backdrop-filter` ordered before `backdrop-filter`.
- **Cross-Module Data Visualization & Media Primitives (`./data-viz`, `./overlays`)**: Add pure SVG/CSS `<ScoreHero>`, `<RatingStars>`, `<DimensionBar>`, `<DistributionBars>`, `<RadarChart>` (4–6 axes), `<StatCard>`, `<Timeline>` & `<TimelineItem>`, `<MediaGrid>`, and `<ImageLightbox>`.
- **Marketing Compatibility**: Gate `Hero.astro` scroll hint behind `Astro.slots.has('arrow')` and restore Chrome 66-safe `rgba` mask stops in `AuroraBackground.astro`.
- **Dependencies**: Update `@closedwhu/luotopia-tokens` to `0.4.0`.

## 0.7.0

Add `./primitives`, `./choice`, `./theme`, `./i18n`, and `./hooks` subpaths alongside `./controls`. Enforce RTL-safe logical layout, accessible ARIA keyboard interactions, and minimum 44px touch targets. Update tokens to 0.3.0.

## 0.6.0

Add `LoadingIndicator` for short waits and `Skeleton` for lists, details and forms. Both accept a localized status label and respect reduced motion.

## 0.5.0

Add optional DOM controllers for marketing tabs, grouped drawers and image previews. Keep keyboard handling, focus restoration and gesture cleanup independent of React. Respect reduced motion on secondary actions. Update tokens to 0.2.2.

## 0.4.0

### Minor Changes

- Add Checkbox, SegmentedControl, SelectField, PasswordField and link button styles. Add an Astro footer. React 19 and React DOM 19 are required only for the product components. Marketing-only installs can omit both.

### Patch Changes

- Updated dependencies
  - @closedwhu/luotopia-tokens@0.2.1

## 0.3.0

### Minor Changes

- Add independent marketing styles, glass lighting, reveal effects and Astro components. ChoiceMenu accepts custom check and close icons. Links and buttons now suppress browser tap highlights by default. Use `data-lt-tap-highlight="native"` to restore them.

### Patch Changes

- Updated dependencies
  - @closedwhu/luotopia-tokens@0.2.0

## 0.2.0

### Minor Changes

- d20f969: Add ChoiceMenu for desktop menus and centered mobile dialogs. Give native language and theme selectors a consistent inset chevron.

## 0.1.1

### Patch Changes

- Respect forced-color focus indicators and reduced motion preferences. Keep the gutter usable without CSS clamp support and display cached avatars that load before hydration.
- Updated dependencies
  - @closedwhu/luotopia-tokens@0.1.1
