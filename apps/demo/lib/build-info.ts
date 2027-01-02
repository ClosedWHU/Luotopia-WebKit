import { execFileSync } from 'node:child_process';

const REPO = process.env.REPO || 'ClosedWHU/Luotopia-WebKit';

export interface BuildInfo {
  /** 8-character short commit hash, or `"unknown"` when unavailable. */
  shortHash: string;
  /** GitHub URL for the commit (or repository root when commit is unavailable). */
  commitUrl: string;
  /** Wall-clock build timestamp in Asia/Shanghai (`UTC+8`), e.g. `2027/01/02 17:12:04`. */
  builtAt: string;
  /** ISO-8601 timestamp in Asia/Shanghai (`+08:00`) for `<time datetime>`. */
  builtAtIso: string;
  /** Four-digit year in Asia/Shanghai (`UTC+8`). */
  year: number;
}

function resolveGitHead(): string | undefined {
  try {
    const out = execFileSync('git', ['rev-parse', 'HEAD'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    return /^[0-9a-f]{7,40}$/i.test(out) ? out : undefined;
  } catch {
    return undefined;
  }
}

function formatShanghaiTime(date: Date): Pick<BuildInfo, 'builtAt' | 'builtAtIso' | 'year'> {
  const shifted = new Date(date.getTime() + 8 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  const year = shifted.getUTCFullYear();
  const month = pad(shifted.getUTCMonth() + 1);
  const day = pad(shifted.getUTCDate());
  const hours = pad(shifted.getUTCHours());
  const minutes = pad(shifted.getUTCMinutes());
  const seconds = pad(shifted.getUTCSeconds());
  return {
    year,
    builtAt: `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`,
    builtAtIso: `${year}-${month}-${day}T${hours}:${minutes}:${seconds}+08:00`,
  };
}

let cached: BuildInfo | null = null;

export function getBuildInfo(): BuildInfo {
  if (cached) return cached;

  const envSha = (process.env.CF_PAGES_COMMIT_SHA || process.env.GITHUB_SHA || '').trim();
  const fullHash =
    (/^[0-9a-f]{7,40}$/i.test(envSha) ? envSha : undefined) || resolveGitHead() || 'unknown';
  const shortHash = fullHash === 'unknown' ? 'unknown' : fullHash.slice(0, 8);
  const commitUrl =
    fullHash === 'unknown'
      ? `https://github.com/${REPO}`
      : `https://github.com/${REPO}/commit/${fullHash}`;
  const epochSeconds = Number(process.env.SOURCE_DATE_EPOCH);
  const now =
    Number.isFinite(epochSeconds) && epochSeconds > 0 ? new Date(epochSeconds * 1000) : new Date();

  cached = {
    shortHash,
    commitUrl,
    ...formatShanghaiTime(now),
  };
  return cached;
}
