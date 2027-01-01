import { execFileSync, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { setTimeout as delay } from 'node:timers/promises';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const registry = process.argv.includes('--registry');
const peers = {react: '19.3.1', 'react-dom': '19.3.1'};
const tokens = '@closedwhu/luotopia-tokens';
const webkit = '@closedwhu/luotopia-webkit';
const dependencies = {...peers, '@types/react': '^19', typescript: '~5.9.3'};
for (const part of ['tokens','webkit']) {
  const {name, version} = JSON.parse(readFileSync(`packages/${part}/package.json`));
  dependencies[name] = registry ? version : `file:${resolve('artifacts', `closedwhu-luotopia-${part}-${version}.tgz`)}`;
}

// The npm CLI can read a different registry replica from the publish job's
// metadata request. Only retry missing versions of the two exact releases.
const runAsync = promisify(execFile);
const pending = [tokens, webkit].map(name => `No matching version found for ${name}@${dependencies[name]}.`);
const deadline = Date.now() + 8 * 60_000;
async function install(cwd) {
  const args = ['install', '--ignore-scripts', '--no-fund', '--no-audit', '--registry=https://registry.npmjs.org'];
  if (registry) args.push('--prefer-online');
  for (;;) {
    try {
      const {stdout, stderr} = await runAsync('npm', args, {cwd, shell: process.platform === 'win32'});
      process.stdout.write(stdout);
      process.stderr.write(stderr);
      return;
    } catch (error) {
      const missingRelease = error.stderr?.includes('ETARGET') && pending.some(message => error.stderr.includes(message));
      if (!registry || !missingRelease || Date.now() >= deadline) throw error;
      console.log('Waiting for npm install to resolve the published version.');
      await delay(15_000);
    }
  }
}

async function checkConsumer(dependencies, verify) {
  const cwd = mkdtempSync(join(tmpdir(), 'luotopia-consumer-'));
  const run = (cmd, args) => execFileSync(cmd, args, {cwd, stdio: 'inherit', shell: process.platform === 'win32'});
  try {
    writeFileSync(join(cwd, 'package.json'), JSON.stringify({private:true, type:'module', dependencies}));
    await install(cwd);
    writeFileSync(join(cwd, 'entries.mjs'), String.raw`
      import assert from 'node:assert/strict';
      import {readFileSync} from 'node:fs';
      import {createRequire} from 'node:module';
      for (const suffix of ['', '/theme', '/hooks', '/i18n']) {
        const entry = new URL(import.meta.resolve('${webkit}' + suffix));
        assert.match(readFileSync(entry, 'utf8'), /^\s*(['"])use client\1[ \t]*(?:;|\r?\n|$)/, entry.href);
      }
      const styles = import.meta.resolve('${webkit}/styles.css');
      const product = createRequire(styles).resolve('${tokens}/product.css');
      assert.ok(readFileSync(product).length, product);
    `);
    run('node', ['entries.mjs']);
    verify(cwd, run);
  } finally {
    rmSync(cwd,{recursive:true,force:true});
  }
}

await checkConsumer(dependencies, (cwd, run) => {
  writeFileSync(join(cwd,'consumer.ts'), `
    import { Button, type ButtonProps, type ChoiceMenuProps } from '@closedwhu/luotopia-webkit';
    const choice: ChoiceMenuProps<'en'> = { label:'Language', title:'Choose language', closeLabel:'Close',
      children:'English', options:[{value:'en', label:'English', lang:'en'}], value:'en', onSelect(){} };
    import { useTheme } from '@closedwhu/luotopia-webkit/theme';
    import { useDialog } from '@closedwhu/luotopia-webkit/hooks';
    import { useLocale } from '@closedwhu/luotopia-webkit/i18n';
    const props: ButtonProps = {busy:true, variant:'soft'};
  `);
  run('node',['node_modules/typescript/bin/tsc','--noEmit','--strict','--module','nodenext','--target','es2020','consumer.ts']);
  writeFileSync(join(cwd,'render.mjs'), `
    import {createElement as h} from 'react';
    import {renderToStaticMarkup} from 'react-dom/server';
    import {Button, ChoiceMenu, LoadingIndicator, Skeleton} from '@closedwhu/luotopia-webkit';
    for (const component of [LoadingIndicator, Skeleton]) {
      const status = renderToStaticMarkup(h(component, {label:'Loading trail data'}));
      if (!status.includes('role="status"') || !status.includes('Loading trail data')) throw new Error(status);
    }
    const menu = renderToStaticMarkup(h(ChoiceMenu, {label:'Language', title:'Choose language', closeLabel:'Close',
      options:[{value:'en', label:'English', lang:'en'}], value:'en', onSelect(){}}, 'English'));
    if (!menu.includes('aria-checked="true"') || !menu.includes('lang="en"')) throw new Error(menu);
    import {readFileSync} from 'node:fs';
    for (const file of ['tokens/product.css','tokens/brand.css','tokens/marketing.css','tokens/marketing-tailwind.css',
      'webkit/styles.css', 'webkit/marketing/PageHeader.astro', 'webkit/marketing/AuroraBackground.astro', 'webkit/marketing/FeatureCard.astro']) {
      if (!readFileSync(new URL(import.meta.resolve('@closedwhu/luotopia-' + file))).length) throw new Error(file);
    }
    const html = renderToStaticMarkup(h(Button,{busy:true},'Confirm'));
    const marketing = await import('@closedwhu/luotopia-webkit/marketing');
    if (!marketing.setupGlassLight || !marketing.setupReveals) throw new Error('Missing marketing effects');
    if (!html.includes('disabled') || !html.includes('Confirm')) throw new Error(html);
    console.log('Consumer verified CSS, declarations and React SSR:', html);
  `);
  run('node',['render.mjs']);
});

// Marketing-only projects must be able to install and load effects without React.
await checkConsumer({[webkit]:dependencies[webkit], [tokens]:dependencies[tokens]}, (cwd, run) => {
  writeFileSync(join(cwd, 'marketing.mjs'), `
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
  `);
  run('node', ['marketing.mjs']);
});

// Only after publication can npm resolve the unmodified dependency range on its own.
if (registry) {
  await checkConsumer({...peers, [webkit]: dependencies[webkit]}, (cwd, run) => {
    run('npm', ['ls', '--all', tokens]);
  });
}
