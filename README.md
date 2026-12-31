# Luotopia WebKit

React components and CSS design tokens for Luotopia products. The CSS package works independently of React. The component library accepts application data and callbacks through props.

Use Node 22 and `corepack pnpm install --frozen-lockfile` at the repository root. See [CONTRIBUTING.md](CONTRIBUTING.md) before adding components or assets.

The code is [MIT licensed](LICENSE). See [NOTICE](NOTICE) for branding and [third-party notices](THIRD_PARTY_NOTICES.md) for external materials.

## Compatibility checks

Dependabot checks npm dependencies and GitHub Actions weekly. Review changes to the React peer range, the token dependency and the lockfile together. Run `pnpm build`, `pnpm typecheck`, `node scripts/pack.mjs` and `node scripts/consumer.mjs` to test the packed packages in a clean project. Check the documentation examples in light and dark themes, including keyboard navigation and dialog focus restoration.

After both versions are available on npm, `node scripts/consumer.mjs --registry` checks the published packages and installs WebKit separately with its React peers to verify transitive CSS resolution. If an update breaks a consumer, pin the last working versions there and release a corrected version through the normal release workflow.
