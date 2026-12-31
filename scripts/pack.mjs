import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';

const destination = resolve('artifacts');
const legal = ['LICENSE', 'NOTICE', 'THIRD_PARTY_NOTICES.md'];
mkdirSync(destination, {recursive: true});
for (const part of ['tokens', 'webkit']) {
  const cwd = resolve('packages', part);
  const meta = JSON.parse(readFileSync(join(cwd, 'package.json')));
  const archive = join(destination, `closedwhu-luotopia-${part}-${meta.version}.tgz`);
  const copies = [];
  try {
    for (const file of legal) {
      const target = join(cwd, file);
      copyFileSync(file, target, 1);
      copies.push(target);
    }
    execFileSync('pnpm', ['pack', '--pack-destination', destination], {
      cwd, stdio: 'inherit', shell: process.platform === 'win32',
    });
  } finally {
    for (const file of copies) rmSync(file);
  }
  const files = execFileSync('tar', ['-tzf', archive], {encoding: 'utf8'}).trim().split(/\r?\n/);
  const read = file => execFileSync('tar', ['-xOzf', archive, `package/${file}`]);
  for (const file of legal) {
    if (!read(file).equals(readFileSync(file))) throw new Error(`Notice mismatch: ${file}`);
  }
  for (const f of files) {
    if (part === 'webkit' && /^package\/marketing\/[A-Z][A-Za-z]+\.astro$/.test(f) &&
        Object.values(meta.exports).includes(`./${f.slice(8)}`)) continue;
    if (!/^package\/(LICENSE|NOTICE|THIRD_PARTY_NOTICES\.md|README\.md|package\.json|src\/[a-z0-9-]+\.css|dist\/[a-z0-9-]+\.(js|d\.ts))$/.test(f)) throw new Error(`Unexpected file: ${f}`);
  }
  const packed = JSON.parse(read('package.json'));
  if (packed.name !== `@closedwhu/luotopia-${part}` || packed.license !== 'MIT' || JSON.stringify(packed.dependencies ?? {}).includes('workspace:')) throw new Error('Invalid manifest');
  for (const entry of Object.values(packed.exports)) {
    for (const path of typeof entry === 'string' ? [entry] : Object.values(entry)) {
      if (!files.includes(`package/${path.slice(2)}`)) throw new Error(`Missing ${path}`);
    }
  }
  console.log(`${packed.name}@${packed.version}`, createHash('sha512').update(readFileSync(archive)).digest('base64'));
}
