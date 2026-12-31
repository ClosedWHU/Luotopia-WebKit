# Contributing

By submitting original work you confirm that you can license it under the [MIT License](LICENSE) and agree to do so. Identify external material, its source, license and any attribution requirements in your pull request. Include all required notices before distribution.

Use synthetic examples. Describe how to reproduce the behavior and include keyboard and small-screen checks for interface changes. Report security issues privately to the maintainers.

## Releases

Run `pnpm exec changeset` for changes to published packages. The release maintainer runs `pnpm exec changeset version` and `pnpm install --lockfile-only` on a version branch, reviews the changelogs and opens a pull request. Check the two archives with `pnpm build`, `node scripts/pack.mjs` and `node scripts/consumer.mjs`.

Merging a package version change to protected `main` triggers `publish.yml`. Each npm package trusts that workflow in `ClosedWHU/Luotopia-WebKit` for direct publishing via OIDC. No npm token or environment name is needed. The workflow checks the archives, publishes tokens before components, verifies the registry integrity of new releases and installs the exact versions from npm in an empty directory. After a partial failure, verify the existing registry records before rerunning from `main`. If a published version has a defect, pin consumers to the previous release and publish a correction with a new version.
