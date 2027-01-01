# Luotopia WebKit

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

For marketing pages, import `tailwindcss` and then `@closedwhu/luotopia-tokens/marketing-tailwind.css`. Include the `@closedwhu/luotopia-webkit/marketing` directory in Tailwind's `@source` paths relative to your stylesheet. Import `PageHeader.astro`, `AuroraBackground.astro` and `FeatureCard.astro` from `@closedwhu/luotopia-webkit/marketing/`. Pass text through props and supply a named `icon` slot for the card. Aurora includes a CSS field. The host can mount a shader in `[data-lt-aurora-field]`.

Import `setupGlassLight` and `setupReveals` from `@closedwhu/luotopia-webkit/marketing`. Pass an AbortSignal to the former and the reduced motion preference to the latter. Abort the signal and run both returned cleanup functions before navigation. Set `data-revealed="true"` on reveal elements when scripting is disabled or unavailable. The marketing entry has no React runtime imports.

## React products

Use `<TextField floating label="Name" />` for a label on the border, matching `PasswordField` and `SelectField`. Keep the label short enough to fit on one line.

The stylesheet suppresses browser tap highlights on links and buttons. Set `data-lt-tap-highlight="native"` on a control or parent to restore them, or set `--lt-tap-highlight` to a color.

Use React 19 and React DOM 19. Import the stylesheet once in your application entry. It loads the product and brand tokens through CSS imports. Use a bundler that resolves package CSS imports.

```tsx
'use client';

import { useState } from 'react';
import '@closedwhu/luotopia-webkit/styles.css';
import { Button, Card, ConfirmDialog, Feedback } from '@closedwhu/luotopia-webkit';
import { ThemeProvider, ThemeSelector } from '@closedwhu/luotopia-webkit/theme';
import { LocaleProvider, LanguageSelector } from '@closedwhu/luotopia-webkit/i18n';

const locales = [
  { value: 'en', label: 'English' },
  { value: 'zh-CN', label: '简体中文' },
];

export function Preferences() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  return <ThemeProvider storageKey="demo.theme">
    <LocaleProvider locales={locales} storageKey="demo.language">
      <Card>
        <ThemeSelector /> <LanguageSelector />
        <Feedback message={message} />
        <Button onClick={() => setOpen(true)}>Discard draft</Button>
        <ConfirmDialog open={open} title="Discard draft?" label="Discard draft"
          prompt="Your unsaved changes will be lost." cancel={() => setOpen(false)}
          action={() => { setOpen(false); setMessage('Draft discarded.'); }} />
      </Card>
    </LocaleProvider>
  </ThemeProvider>;
}
```

## Controls

All components and their prop types are named exports from the package root.

| Component | Contract |
| --- | --- |
| `Button` | Native button props and ref. Defaults to `type="button"`. Set `type="submit"` for forms. `variant` accepts `primary`, `soft`, `subtle` or `danger`. `busy` disables activation, sets `aria-busy` and shows a ring alongside the original label. |
| `LoadingIndicator` | Inline ring with a visible `label` string. |
| `Skeleton` | Requires a `label` string for screen readers. `variant` accepts `list` (default), `detail` or `form`. |
| `Card` | Surface with native div props and ref. The caller supplies headings and layout. |
| `Avatar` | `name`, optional `src` and numeric `size` in pixels, default 40. Shows the first character while loading and on image failure. The caller validates image URLs and owns the images. |
| `TextField` | `label`, optional `hint` and `error`, plus native input props and ref. The field links visible help and errors to the input. |
| `Checkbox` | Native checkbox props and ref plus a `label` node. The 22px checkbox has zero margin. Set `compact` for a 20px checkbox with native margins in a row at least 40px high. |
| `SegmentedControl<T extends string>` | Controlled `value`, `options` with unique string `value` and `label` node, and `onSelect(value)`. Optional `disabled` and wrapper `className`. Buttons occupy two equal columns and expose selection through `aria-pressed`. |
| `SelectField` | Floating `label` node plus native select props and ref. Pass `option` or `optgroup` children. |
| `PasswordField` | Floating `TextField` with `visible` and `onVisibleChange(next)` controlling the input type. Supply action names `showLabel` and `hideLabel` and decorative `showIcon` and `hideIcon` nodes. The 44px toggle shows the action available now. |
| `Dialog` | `title`, `children`, `cancel`, optional `description`, `open`, `busy` and `closeLabel`. Mount conditionally or control `open`, which defaults to true. |
| `ConfirmDialog` | `label`, `prompt`, `action`, `cancel`, optional `title`, `open`, `busy`, `error`, `cancelLabel`, `closeLabel` and `variant` (`danger` or `primary`). The caller closes the dialog upon success. |
| `Feedback` | Keep mounted and update `message`. The default `success` and `info` tones announce status. `error` announces an alert. An empty string clears the message. |
| `RetryNotice` | `message`, `retry`, optional `retryLabel` and `busy`. The application owns the operation. |

Tab moves between the individual segment buttons and to the password toggle. Enter or Space activates a focused button. Space toggles a focused checkbox. `SelectField` uses the platform's native keyboard controls.

### Loading states

```tsx
import { LoadingIndicator, Skeleton } from '@closedwhu/luotopia-webkit';

export function TrailPreview({ compact }: { compact: boolean }) {
  return compact
    ? <LoadingIndicator label="Loading trail details" />
    : <Skeleton label="Loading trail details" variant="detail" />;
}
```

Use one status per operation. Both components expose the supplied text through `role="status"` and stay out of the tab order. Replace the placeholder when content arrives. For a pending button action, use `busy` alone. The CSS rings respect reduced motion and the skeleton layouts stay still. No image assets are required.

### Navigation links

Use `<a className="lt-link-button" data-variant="primary" href="/">Home</a>` or pass the same props to a Next.js `Link`. Variants are `primary`, `soft` and `subtle`. Enter follows the focused link. `aria-disabled="true"` dims the link and suppresses hover and press feedback. The host must also prevent navigation, for example by rendering an anchor without `href` while disabled.

Override `--lt-link-fill`, `--lt-link-label`, `--lt-link-edge`, `--lt-link-hover` and `--lt-link-focus` on the link or its container. Soft links also accept `--lt-link-active` for the pressed background. A retry link can use these overrides alongside its layout rules.

```css
.retry .lt-link-button {
  margin-inline-start: auto;
  min-height: 44px;
  padding: 8px 16px;
  border-radius: 10px;
  font-size: .875rem;
  --lt-link-label: var(--lt-error);
  --lt-link-focus: var(--lt-error);
  --lt-link-edge: color-mix(in srgb, currentColor 72%, var(--lt-surface));
  --lt-link-hover: color-mix(in srgb, currentColor 12%, var(--lt-surface));
  --lt-link-active: color-mix(in srgb, currentColor 16%, var(--lt-surface));
}
```

## Preferences and hooks

`ChoiceMenu` from the root entry accepts `value`, `onSelect`, `options` and trigger content as children. Provide an accessible `label`, a dialog `title` and a translated `closeLabel`. Each option has a unique string `value`, a `label` and optional `icon`, `lang` and `dir`. Set `align="start"` to align the desktop menu with the start of the trigger. The default is `end`.

Pass decorative `checkIcon` and `closeIcon` elements to match an existing icon set. Use `className="lt-choice-check"` on the check icon to align it at the end of the row.

Enter, Space or Down opens the menu at the current selection. Use Up and Down to cycle, Home and End to jump, Enter or Space to select and Escape to dismiss. At widths up to 760px the same choices appear in a centered modal with a close button. The native `ThemeSelector` and `LanguageSelector` remain available for forms.

Use one provider of each kind per document. Both accept an optional `storageKey` for persistence and cross-tab updates. Pass an existing application key to retain preferences. Without a key, selections live in memory. Blocked storage leaves controls usable.

- `/theme` exports `ThemeProvider`, `ThemeSelector` and `useTheme()`. The hook returns `theme`, `resolvedTheme` and `setTheme`. The default `auto` follows system changes. `defaultTheme` also accepts `light` and `dark`. The provider sets the resolved `data-theme` on `<html>`. Translate the selector with `label` and a `labels` map keyed by mode.
- `/i18n` exports `LocaleProvider`, `LanguageSelector` and `useLocale()`. Supply a nonempty `locales` list of unique language tags as `{ value, label, dir? }` and optionally `defaultLocale`. The hook returns `locale`, `locales` and `setLocale`. The provider updates the document language and optional direction. Use `locale` to select application translations, including the selector `label` and dialog button text. No catalogs are bundled.
- `/hooks` exports `usePreference(storageKey, initial, options)` returning `[value, select]` and `useDialog(open)` returning a native dialog ref. All subpath exports are available at the root.

### Marketing interactions

Import the controllers from `@closedwhu/luotopia-webkit/marketing`. Create one `AbortController` per page and abort it before removing the page. Use unique IDs for panels and dialogs.

- Call `setupTabs(tablist, initialButton, signal)` on the `Tabs.astro` root. Supply a button selected from the URL or device, or pass `null` for the first tab. Arrow keys, Home and End move focus and select the associated `aria-controls` panel.
- Create `const animate = createHeightAnimator(signal)` once. Call `setupDrawerGroup(group, animate, signal)` for each `[data-drawer-group]` containing `DownloadDrawer.astro` elements. Enter or Space toggles the focused summary. The previous drawer closes after its replacement opens. `animate(element, fromPx, null, onDone)` expands a padding-free body to its natural height. Pass a pixel target to collapse it.
- Call `setupImageLightbox(dialog, signal, getScrollController)` on the image dialog. Link each thumbnail with `data-image-lightbox` set to its dialog ID and `href` set to the original image. The optional getter returns an object with `stop()`, `start()` and `isStopped`. Wheel and pinch zoom around the pointer, dragging pans, and Escape returns focus to the link.

## Keyboard and small screens

Tab to each native selector and use the platform's arrow keys to change options. Activate buttons with Enter or Space. In a dialog, Tab and Shift+Tab cycle through controls. Mark a focus target with `data-autofocus`. Confirmation starts on Cancel. Escape and the close button request cancellation unless busy. Closing restores focus to the opener when it remains mounted. Use ordinary forms inside `Dialog` and handle submission in the application.

Check at 320 CSS pixels with long translated labels. Actions should wrap and tall dialogs should scroll while the page stays still. Check both system appearances and reduced motion. Native dialogs use `showModal()` where available. The fallback uses a fixed overlay and keyboard handling, so mount dialogs outside clipped or transformed containers.

Applications supply copy, network operations, fonts and artwork. The MIT license covers the code and grants no trademark rights.
