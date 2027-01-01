# @closedwhu/luotopia-webkit

## 0.7.0

Add `./primitives` (`Surface`, `Badge`, `StatusBanner`, `Toast`, `EmptyState`, `Tabs`, `Drawer`, `Dialog`, `DropdownMenu`, `Tooltip`, `Popover`, `Combobox`, `DataTable`, `Pagination`, `Breadcrumbs`, `TagInput`) and expand `./controls` (`Button`, `IconButton`, `LinkButton`, `Textarea`, `Switch`, `RadioGroup`, `Field`, `FormRow`). Enforce RTL-safe logical layout, accessible ARIA keyboard interactions and minimum 44px touch targets. Update tokens to 0.3.0.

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
