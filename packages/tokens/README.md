# Luotopia Tokens

## Marketing

`@closedwhu/luotopia-tokens/marketing.css` contains the standalone light and dark marketing palette, glass surfaces, shadows, radii and heading gradients. Use `.dark` on the root for the dark theme. Import `@closedwhu/luotopia-tokens/marketing-tailwind.css` after Tailwind CSS 4 for the complete typography, glass utilities, focus, motion and accessibility rules. It includes the palette. Keep product styles out of marketing pages.

Load component styles individually from `marketing-navigation.css`, `marketing-carousel.css`, `marketing-comparison.css`, `marketing-dialog.css`, `marketing-actions.css` and `marketing-showcase.css`. These support the navigation bar, screenshot carousel, comparison table, modal, download actions and model viewer respectively. Applications provide their own assets and interaction logic.

## Tap feedback

WebKit product styles and the marketing Tailwind entry both include `@closedwhu/luotopia-tokens/interaction.css`. Links and buttons suppress the browser tap overlay by default. Set `--lt-tap-highlight: rgba(0, 90, 170, .18)` on a container or control to choose a color. Set `data-lt-tap-highlight="native"` on the document root, a container or a control to restore the browser color. Keyboard focus indicators are independent.

## Product

Import `@closedwhu/luotopia-tokens/brand.css` for framework-independent color references and a system-backed font stack. It declares `--lt-blue`, `--lt-sky`, `--lt-navy`, `--lt-ice`, `--lt-white` and `--lt-font` on the document root.

Import `@closedwhu/luotopia-tokens/product.css` for product styling. It includes the brand references and sets the root color scheme. Use a CSS bundler that resolves package imports.

```css
@import '@closedwhu/luotopia-tokens/product.css';

.settings {
  padding: var(--lt-gutter);
  background: var(--lt-canvas);
  color: var(--lt-ink);
  font-family: var(--lt-font);
}
```

The product theme follows the system by default. Set `data-theme="light"` or `data-theme="dark"` on `<html>` to override it. Remove the attribute or use `auto` to resume system changes.

| Use | Variables |
| --- | --- |
| Surfaces and text | `--lt-surface`, `--lt-canvas`, `--lt-ink`, `--lt-muted` |
| Actions and feedback | `--lt-accent`, `--lt-contrast`, `--lt-tint`, `--lt-error`, `--lt-success` |
| Edges and elevation | `--lt-line`, `--lt-stroke`, `--lt-shade-sm`, `--lt-shade-lg` |
| Radii and spacing | `--lt-control`, `--lt-card`, `--lt-gutter` |
| Motion | `--lt-quick`, `--lt-enter`, `--lt-ease` |

Override semantic variables on a container to customize its descendants. The package contains CSS only. Applications supply and license their own fonts and artwork. The MIT license covers the code and grants no trademark rights.
