# Luotopia WebKit

WebKit has two independent design systems. The product theme serves React applications. The marketing theme uses Aurora backgrounds, glass surfaces and Astro components. Use one theme per document. Both support configurable tap feedback. The CSS package works independently of React.

Use Node 22 and `corepack pnpm install --frozen-lockfile` at the repository root. See [CONTRIBUTING.md](CONTRIBUTING.md) before adding components or assets.

The code is [MIT licensed](LICENSE). See [NOTICE](NOTICE) for branding and [third-party notices](THIRD_PARTY_NOTICES.md) for external materials.

## [WebKit Demo](https://webkit.whu.sb)

The [marketing demo](https://webkit.whu.sb/marketing/) is a separate Astro document. Its stylesheet never enters the React example page. Both static builds share the same Pages deployment.

Run `pnpm build` from the workspace root to generate `apps/demo/out`. Cloudflare Pages serves that directory from the `luotopia-webkit` project. The production branch is `main`. Run `wrangler pages dev` from the root to preview the exported site with its response headers. The demo deploys independently of npm releases.

## Compatibility checks

Dependabot checks npm dependencies and GitHub Actions weekly. Review changes to the React peer range, the token dependency and the lockfile together. Run `pnpm build`, `pnpm typecheck`, `node scripts/pack.mjs` and `node scripts/consumer.mjs` to test the packed packages in a clean project. Check WebKit Demo in light and dark themes, including keyboard navigation and dialog focus restoration.

After both versions are available on npm, `node scripts/consumer.mjs --registry` checks the published packages and installs WebKit separately with its React peers to verify transitive CSS resolution. If an update breaks a consumer, pin the last working versions there and release a corrected version through the normal release workflow.

Registry replicas can expose a new version at different times. The consumer check retries installation for up to eight minutes only when npm reports `ETARGET` for one of the two exact release versions. Other errors fail immediately. If the wait expires, check both versions and their provenance on npm before rerunning the workflow. The publish step skips existing versions.
