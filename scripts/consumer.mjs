import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const cwd = mkdtempSync(join(tmpdir(), 'luotopia-consumer-'));
const run = (cmd, args) => execFileSync(cmd, args, {cwd, stdio: 'inherit', shell: process.platform === 'win32'});
try {
  const dependencies = {react: '19.3.1', 'react-dom': '19.3.1', '@types/react': '^19', typescript: '~5.9.3'};
  for (const part of ['tokens','webkit']) {
    const {name, version} = JSON.parse(readFileSync(`packages/${part}/package.json`));
    dependencies[name] = process.argv.includes('--registry') ? version : `file:${resolve('artifacts', `closedwhu-luotopia-${part}-${version}.tgz`)}`;
  }
  writeFileSync(join(cwd, 'package.json'), JSON.stringify({private:true, type:'module', dependencies}));
  run('npm', ['install', '--ignore-scripts', '--no-fund', '--no-audit', '--registry=https://registry.npmjs.org']);
  writeFileSync(join(cwd,'consumer.ts'), `
    import { Button, type ButtonProps } from '@closedwhu/luotopia-webkit';
    import { useTheme } from '@closedwhu/luotopia-webkit/theme';
    import { useDialog } from '@closedwhu/luotopia-webkit/hooks';
    import { useLocale } from '@closedwhu/luotopia-webkit/i18n';
    const props: ButtonProps = {busy:true, variant:'soft'};
  `);
  run('node',['node_modules/typescript/bin/tsc','--noEmit','--strict','--module','nodenext','--target','es2020','consumer.ts']);
  writeFileSync(join(cwd,'render.mjs'), `
    import {createElement as h} from 'react';
    import {renderToStaticMarkup} from 'react-dom/server';
    import {Button} from '@closedwhu/luotopia-webkit';
    import {readFileSync} from 'node:fs';
    for (const file of ['tokens/product.css','tokens/brand.css','webkit/styles.css']) {
      if (!readFileSync(new URL(import.meta.resolve('@closedwhu/luotopia-' + file))).length) throw new Error(file);
    }
    const html = renderToStaticMarkup(h(Button,{busy:true},'Confirm'));
    if (!html.includes('disabled') || !html.includes('Confirm')) throw new Error(html);
    console.log('Consumer verified CSS, declarations and React SSR:', html);
  `);
  run('node',['render.mjs']);
} finally {
  rmSync(cwd,{recursive:true,force:true});
}
