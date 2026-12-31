# Luotopia Tokens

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
