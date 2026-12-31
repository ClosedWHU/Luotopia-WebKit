import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {setTimeout as delay} from 'node:timers/promises';

const registry = 'https://registry.npmjs.org';
if (process.env.GITHUB_REPOSITORY !== 'ClosedWHU/Luotopia-WebKit' ||
    process.env.GITHUB_REF !== 'refs/heads/main' || !process.env.ACTIONS_ID_TOKEN_REQUEST_URL) {
  throw new Error('Publish only from the trusted main workflow');
}
for (const part of ['tokens', 'webkit']) {
  const {name, version} = JSON.parse(readFileSync(`packages/${part}/package.json`));
  if (name !== `@closedwhu/luotopia-${part}` || !/^\d+\.\d+\.\d+$/.test(version)) throw new Error('Unexpected release');
  // npm interprets an unprefixed owner/name pair as a GitHub repository.
  const file = `./artifacts/closedwhu-luotopia-${part}-${version}.tgz`;
  const url = `${registry}/${name.replace('/', '%2f')}/${version}`;
  const current = await fetch(url);
  if (current.ok) {
    const existing = await current.json();
    console.log(`Already published ${name}@${version} ${existing.dist.integrity}`);
    continue;
  }
  if (current.status !== 404) throw new Error(`${name} registry lookup: ${current.status}`);
  const expected = 'sha512-' + createHash('sha512').update(readFileSync(file)).digest('base64');
  execFileSync('npm', ['publish', file, '--access', 'public', '--provenance', '--registry', registry, '--ignore-scripts'], {stdio: 'inherit'});
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(url);
    if (response.ok) {
      const published = await response.json();
      if (published.dist.integrity !== expected) throw new Error(`Unexpected registry content for ${name}`);
      console.log(`Verified ${name}@${version} ${expected}`);
      break;
    }
    if (attempt >= 11 || response.status !== 404) throw new Error(`Registry verification: ${response.status}`);
    await delay(5000);
  }
}
