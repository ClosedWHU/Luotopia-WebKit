import { execFileSync, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { setTimeout as delay } from 'node:timers/promises';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const registry = process.argv.includes('--registry');
const peers = { react: '19.3.1', 'react-dom': '19.3.1' };
const tokens = '@closedwhu/luotopia-tokens';
const webkit = '@closedwhu/luotopia-webkit';
const dependencies = { ...peers, '@types/react': '^19', typescript: '~5.9.3' };
for (const part of ['tokens', 'webkit']) {
  const { name, version } = JSON.parse(readFileSync(`packages/${part}/package.json`));
  dependencies[name] = registry
    ? version
    : `file:${resolve('artifacts', `closedwhu-luotopia-${part}-${version}.tgz`)}`;
}

// The npm CLI can read a different registry replica from the publish job's
// metadata request. Only retry missing versions of the two exact releases.
const runAsync = promisify(execFile);
const pending = [tokens, webkit].map(
  (name) => `No matching version found for ${name}@${dependencies[name]}.`,
);
const deadline = Date.now() + 8 * 60_000;
async function install(cwd) {
  const args = [
    'install',
    '--ignore-scripts',
    '--no-fund',
    '--no-audit',
    '--registry=https://registry.npmjs.org',
  ];
  if (registry) args.push('--prefer-online');
  for (;;) {
    try {
      const { stdout, stderr } = await runAsync('npm', args, {
        cwd,
        shell: process.platform === 'win32',
      });
      process.stdout.write(stdout);
      process.stderr.write(stderr);
      return;
    } catch (error) {
      const missingRelease =
        error.stderr?.includes('ETARGET') &&
        pending.some((message) => error.stderr.includes(message));
      if (!registry || !missingRelease || Date.now() >= deadline) throw error;
      console.log('Waiting for npm install to resolve the published version.');
      await delay(15_000);
    }
  }
}

async function checkConsumer(deps, verify) {
  const cwd = mkdtempSync(join(tmpdir(), 'luotopia-consumer-'));
  const run = (cmd, args) =>
    execFileSync(cmd, args, { cwd, stdio: 'inherit', shell: process.platform === 'win32' });
  try {
    writeFileSync(
      join(cwd, 'package.json'),
      JSON.stringify({ private: true, type: 'module', dependencies: deps }),
    );
    await install(cwd);
    writeFileSync(
      join(cwd, 'entries.mjs'),
      String.raw`
      import assert from 'node:assert/strict';
      import {readFileSync} from 'node:fs';
      import {createRequire} from 'node:module';
      const clientDirective = /^\s*(['"])use client\1[ \t]*(?:;|\r?\n|$)/;
      for (const suffix of ['/controls', '/choice', '/theme', '/hooks', '/i18n']) {
        const entry = new URL(import.meta.resolve('${webkit}' + suffix));
        assert.match(readFileSync(entry, 'utf8'), clientDirective, entry.href);
      }
      for (const suffix of ['', '/primitives']) {
        const entry = new URL(import.meta.resolve('${webkit}' + suffix));
        assert.doesNotMatch(readFileSync(entry, 'utf8'), clientDirective, entry.href);
      }
      const styles = import.meta.resolve('${webkit}/styles.css');
      const product = createRequire(styles).resolve('${tokens}/product.css');
      assert.ok(readFileSync(product).length, product);
    `,
    );
    run('node', ['entries.mjs']);
    verify(cwd, run);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}

await checkConsumer(dependencies, (cwd, run) => {
  writeFileSync(
    join(cwd, 'consumer.ts'),
    `
    import {
      AlertDialog, Badge, Button, Card, CardContent, CardHeader, CardTitle,
      ConfirmDialog, DataTable, DataTableBody, DataTableCell, DataTableHead,
      DataTableHeaderCell, DataTableRow, EmptyState, IconButton, Kbd, LinkButton,
      ThemeScript, Toaster, Verbatim, toast,
      type ButtonProps, type ChoiceMenuProps, type IconButtonProps,
    } from '@closedwhu/luotopia-webkit';
    import { Button as PrimitiveButton } from '@closedwhu/luotopia-webkit/primitives';
    import { useTheme, ThemeScript as SubpathThemeScript } from '@closedwhu/luotopia-webkit/theme';
    import { useDialog } from '@closedwhu/luotopia-webkit/hooks';
    import { useLocale } from '@closedwhu/luotopia-webkit/i18n';
    const choice: ChoiceMenuProps<'en'> = { label:'Language', title:'Choose language', closeLabel:'Close',
      children:'English', options:[{value:'en', label:'English', lang:'en'}], value:'en', onSelect(){} };
    const props: ButtonProps = {busy:true, variant:'soft', size:'sm'};
    const iconProps: IconButtonProps = {'aria-label':'Copy API path', variant:'subtle'};
    void [AlertDialog, Badge, Button, PrimitiveButton, Card, CardContent, CardHeader, CardTitle,
      ConfirmDialog, DataTable, DataTableBody, DataTableCell, DataTableHead, DataTableHeaderCell,
      DataTableRow, EmptyState, IconButton, Kbd, LinkButton, ThemeScript, SubpathThemeScript,
      Toaster, Verbatim, toast, useTheme, useDialog, useLocale, choice, props, iconProps];
  `,
  );
  run('node', [
    'node_modules/typescript/bin/tsc',
    '--noEmit',
    '--strict',
    '--module',
    'nodenext',
    '--target',
    'es2020',
    'consumer.ts',
  ]);
  writeFileSync(
    join(cwd, 'render.mjs'),
    `
    import assert from 'node:assert/strict';
    import {readFileSync} from 'node:fs';
    import {createElement as h} from 'react';
    import {renderToStaticMarkup} from 'react-dom/server';
    import {
      Badge, Button, Card, CardHeader, CardTitle, ChoiceMenu, ConfirmDialog,
      DataTable, DataTableBody, DataTableCell, DataTableRow, EmptyState,
      IconButton, Kbd, LinkButton, LoadingIndicator, Skeleton, ThemeScript, Verbatim,
    } from '@closedwhu/luotopia-webkit';

    for (const component of [LoadingIndicator, Skeleton]) {
      const status = renderToStaticMarkup(h(component, {label:'Loading trail data'}));
      assert.ok(status.includes('role="status"') && status.includes('Loading trail data'), status);
    }
    const skeletonHtml = renderToStaticMarkup(h(Skeleton, {label:'Loading courses', variant:'table'}));
    assert.ok(skeletonHtml.includes('lt-skeleton') && skeletonHtml.includes('data-slot="lt-skeleton"'), skeletonHtml);

    const menu = renderToStaticMarkup(h(ChoiceMenu, {label:'Language', title:'Choose language', closeLabel:'Close',
      options:[{value:'en', label:'English', lang:'en'}], value:'en', onSelect(){}}, 'English'));
    assert.ok(menu.includes('aria-checked="true"') && menu.includes('lang="en"'), menu);

    const kbd = renderToStaticMarkup(h(Kbd, {keys:['⌘', 'K']}));
    assert.ok(kbd.includes('translate="no"') && kbd.includes('\u00A0'), kbd);

    const verbatim = renderToStaticMarkup(h(Verbatim, {mono:true}, 'X-Api-Key'));
    assert.ok(verbatim.includes('translate="no"') && verbatim.includes('data-mono="true"'), verbatim);

    const iconBtn = renderToStaticMarkup(h(IconButton, {'aria-label':'Copy'}, 'x'));
    assert.ok(iconBtn.includes('aria-label="Copy"') && iconBtn.includes('aria-hidden="true"'), iconBtn);

    const linkBtn = renderToStaticMarkup(h(LinkButton, {href:'/docs', variant:'soft'}, 'Docs'));
    assert.ok(linkBtn.includes('href="/docs"') && linkBtn.includes('data-slot="lt-link-button"'), linkBtn);

    const cardHtml = renderToStaticMarkup(h(Card, null, h(CardHeader, null, h(CardTitle, null, 'Quota'))));
    assert.ok(cardHtml.includes('data-slot="lt-card"') && cardHtml.includes('data-slot="lt-card-title"'), cardHtml);

    const tableHtml = renderToStaticMarkup(
      h(DataTable, {density:'compact'},
        h(DataTableBody, null,
          h(DataTableRow, null,
            h(DataTableCell, {mono:true}, 'GET /api/v1/dining'),
            h(DataTableCell, {numeric:true}, '99.98%')))));
    assert.ok(tableHtml.includes('data-density="compact"') && tableHtml.includes('data-numeric="true"'), tableHtml);

    const emptyHtml = renderToStaticMarkup(h(EmptyState, {title:'No courses', description:'Import timetable'}));
    assert.ok(emptyHtml.includes('data-slot="lt-empty-state"'), emptyHtml);

    const badgeHtml = renderToStaticMarkup(h(Badge, {variant:'success', dot:true}, 'Operational'));
    assert.ok(badgeHtml.includes('data-variant="success"'), badgeHtml);

    const alertHtml = renderToStaticMarkup(h(ConfirmDialog, {
      open:true, title:'Revoke key?', confirmLabel:'Revoke', prompt:'Irreversible.',
      cancel(){}, action(){},
    }));
    assert.ok(alertHtml.includes('role="alertdialog"'), alertHtml);

    const scriptHtml = renderToStaticMarkup(h(ThemeScript, {storageKey:'lt-theme'}));
    assert.ok(scriptHtml.includes('lt-theme') && scriptHtml.includes('prefers-color-scheme'), scriptHtml);

    for (const file of ['tokens/product.css','tokens/brand.css','tokens/marketing.css','tokens/marketing-tailwind.css',
      'webkit/styles.css', 'webkit/marketing/PageHeader.astro', 'webkit/marketing/AuroraBackground.astro', 'webkit/marketing/FeatureCard.astro']) {
      if (!readFileSync(new URL(import.meta.resolve('@closedwhu/luotopia-' + file))).length) throw new Error(file);
    }
    const html = renderToStaticMarkup(h(Button, {busy:true}, 'Confirm'));
    const marketing = await import('@closedwhu/luotopia-webkit/marketing');
    if (!marketing.setupGlassLight || !marketing.setupReveals) throw new Error('Missing marketing effects');
    if (!html.includes('disabled') || !html.includes('Confirm') || !html.includes('data-slot="lt-button"')) throw new Error(html);
    console.log('Consumer verified RSC boundaries, CSS, declarations and React SSR:', html);
  `,
  );
  run('node', ['render.mjs']);
});

// Marketing-only projects must be able to install and load effects without React.
await checkConsumer(
  { [webkit]: dependencies[webkit], [tokens]: dependencies[tokens] },
  (cwd, run) => {
    writeFileSync(
      join(cwd, 'marketing.mjs'),
      `
    import assert from 'node:assert/strict';
    import {setupGlassLight, setupReveals, setupTabs, setupImageLightbox, setupDrawerGroup, createHeightAnimator} from '@closedwhu/luotopia-webkit/marketing';
    for (const name of ['react', 'react-dom']) {
      assert.throws(() => import.meta.resolve(name), {code:'ERR_MODULE_NOT_FOUND'});
    }
    assert.equal(typeof setupGlassLight, 'function');
    assert.equal(typeof setupReveals, 'function');
    for (const controller of [setupTabs, setupImageLightbox, setupDrawerGroup, createHeightAnimator]) {
      assert.equal(typeof controller, 'function');
    }
  `,
    );
    run('node', ['marketing.mjs']);
  },
);

// Only after publication can npm resolve the unmodified dependency range on its own.
if (registry) {
  await checkConsumer({ ...peers, [webkit]: dependencies[webkit] }, (cwd, run) => {
    run('npm', ['ls', '--all', tokens]);
  });
}
