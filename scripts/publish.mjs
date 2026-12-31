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
  const index = `${registry}/${name.replace('/', '%2f')}`;
  const url = `${index}/${version}`;
  // npm install reads the abbreviated index, which can lag the version endpoint.
  async function installable(integrity) {
    const response = await fetch(index, {cache:'no-store', signal:AbortSignal.timeout(15000),
      headers:{Accept:'application/vnd.npm.install-v1+json; q=1.0, application/json; q=0.8, */*'}});
    if (response.status === 404) return false;
    if (!response.ok) throw new Error(`Registry index: ${response.status}`);
    const entry = (await response.json()).versions?.[version];
    if (!entry) return false;
    if (entry.dist.integrity !== integrity) throw new Error(`Unexpected install index content for ${name}`);
    return true;
  }
  const lookup = () => fetch(url, {cache: 'no-store', signal: AbortSignal.timeout(15000)});
  const current = await lookup();
  if (current.ok) {
    const existing = await current.json();
    console.log(`Already published ${name}@${version} ${existing.dist.integrity}`);
    continue;
  }
  if (current.status !== 404) throw new Error(`${name} registry lookup: ${current.status}`);
  const expected = 'sha512-' + createHash('sha512').update(readFileSync(file)).digest('base64');
  execFileSync('npm', ['publish', file, '--access', 'public', '--provenance', '--registry', registry, '--ignore-scripts'], {stdio: 'inherit'});
  // npm can acknowledge a write minutes before registry readers see it.
  // Only repeat the read, never the publish operation.
  const deadline = Date.now() + 12 * 60_000;
  for (;;) {
    const response = await lookup();
    if (response.ok) {
      const published = await response.json();
      if (published.dist.integrity !== expected) throw new Error(`Unexpected registry content for ${name}`);
      if (published.dist.attestations?.provenance && await installable(expected)) {
        console.log(`Verified ${name}@${version} ${expected}`, published.dist.attestations.url);
        break;
      }
    } else if (response.status !== 404) {
      throw new Error(`Registry verification: ${response.status}`);
    }
    if (Date.now() >= deadline) throw new Error(`Registry metadata pending for ${name}@${version}`);
    await delay(15000);
  }
}
