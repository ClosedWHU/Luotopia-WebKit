import { readdirSync, readFileSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';

/**
 * Site-annotated static design gate for @closedwhu/luotopia-webkit and apps/demo.
 *
 * Rules enforced across packages/webkit and apps/demo:
 * 1. raw-color      — zero raw #hex, rgb/rgba/hsl/hsla/oklch/oklab/hwb/lab/lch(), or Tailwind palette classes
 * 2. heavy-weight   — zero font-weight >= 650 (650/700/800/900/bold/bolder) or font-(bold|extrabold|black)
 * 3. transition-all — zero transition: all / transition-property: all / transition-all
 *
 * Exceptions live at the code site:
 *   /* design-gate: brand-artwork -- <mandatory reason> *\/
 *   // design-gate: brand-artwork -- <mandatory reason>
 *   <!-- design-gate: brand-artwork -- <mandatory reason> -->
 *
 * Reconciles bidirectionally: fails on unannotated violations, stale annotations,
 * categories outside CATEGORIES, and missing reasons.
 */

const ROOT = resolve(import.meta.dirname, '..');
const TARGET_DIRS = ['packages/webkit', 'apps/demo'];
const EXTENSIONS = new Set(['.css', '.ts', '.tsx', '.astro', '.svg']);
const SKIP_DIRS = new Set(['node_modules', 'dist', '.next', 'out', '.astro']);
const CATEGORIES = new Set(['brand-artwork']);

const COLOR_FN_RE = /\b(?:rgba?|hsla?|oklch|oklab|hwb|lab|lch)\s*\(/g;
const HEX_COLOR_RE = /(?:^|[\s:,("'=])(#[0-9a-fA-F]{3,8})(?![0-9a-zA-Z_-])/g;
const TW_COLOR_RE =
  /\b(?:bg|text|border|ring|fill|stroke|outline|from|via|to|accent|caret|decoration|divide|placeholder|shadow)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(?:50|[1-9]00|950)(?:\/[0-9]+)?\b/g;

const CSS_WEIGHT_RE = /\bfont-weight\s*:\s*(650|700|800|900|bold|bolder)\b/g;
const CSS_FONT_SHORTHAND_RE =
  /\bfont\s*:\s*(?:(?:italic|oblique|normal|small-caps)\s+)*(650|700|800|900|bold|bolder)\s+/g;
const JS_WEIGHT_RE = /\bfontWeight\s*:\s*['"]?(650|700|800|900|bold|bolder)['"]?\b/g;
const TW_WEIGHT_RE = /\bfont-(?:bold|extrabold|black)\b/g;

const CSS_TRANSITION_ALL_RE = /\btransition(?:-property)?\s*:[^;{}]*\ball\b/g;
const TW_TRANSITION_ALL_RE = /\btransition-all\b/g;

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (EXTENSIONS.has(extname(entry.name))) out.push(full);
  }
  return out;
}

/**
 * Splits source into per-line non-comment code text and extracts comment records
 * without being fooled by `https://` inside string literals.
 */
function lexLines(source) {
  const lineCount = source.split('\n').length;
  const codeChars = Array.from({ length: lineCount }, () => []);
  const comments = [];
  let line = 1;
  let i = 0;
  let quote = '';

  while (i < source.length) {
    const ch = source[i];
    const next = source[i + 1];

    if (quote) {
      codeChars[line - 1].push(ch);
      if (ch === '\\' && i + 1 < source.length) {
        i++;
        if (source[i] === '\n') line++;
        else codeChars[line - 1].push(source[i]);
      } else if (ch === quote) {
        quote = '';
      } else if (ch === '\n') {
        line++;
      }
      i++;
      continue;
    }

    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch;
      codeChars[line - 1].push(ch);
      i++;
      continue;
    }

    if (ch === '/' && next === '*') {
      const startLine = line;
      const hasCodeBefore = codeChars[line - 1].join('').trim().length > 0;
      let text = '';
      i += 2;
      while (i < source.length && !(source[i] === '*' && source[i + 1] === '/')) {
        if (source[i] === '\n') line++;
        text += source[i++];
      }
      const endLine = line;
      i += 2;
      comments.push({ startLine, endLine, hasCodeBefore, text });
      continue;
    }

    if (source.startsWith('<!--', i)) {
      const startLine = line;
      const hasCodeBefore = codeChars[line - 1].join('').trim().length > 0;
      let text = '';
      i += 4;
      while (i < source.length && !source.startsWith('-->', i)) {
        if (source[i] === '\n') line++;
        text += source[i++];
      }
      const endLine = line;
      i += 3;
      comments.push({ startLine, endLine, hasCodeBefore, text });
      continue;
    }

    if (ch === '/' && next === '/') {
      const startLine = line;
      const hasCodeBefore = codeChars[line - 1].join('').trim().length > 0;
      let text = '';
      i += 2;
      while (i < source.length && source[i] !== '\n') {
        text += source[i++];
      }
      comments.push({ startLine, endLine: line, hasCodeBefore, text });
      continue;
    }

    if (ch === '\n') {
      line++;
    } else {
      codeChars[line - 1].push(ch);
    }
    i++;
  }

  return {
    codeLines: codeChars.map((chars) => chars.join('')),
    comments,
  };
}

function parseAnnotations(file, codeLines, comments, errors) {
  const annotations = [];
  for (const comment of comments) {
    const rawLines = comment.text.split(/\r?\n/);
    for (let offset = 0; offset < rawLines.length; offset++) {
      const trimmed = rawLines[offset].replace(/^\s*\*\s?/, '').trim();
      if (!trimmed.includes('design-gate')) continue;

      if (trimmed.startsWith('design-gate-continue:')) {
        const extra = trimmed.slice('design-gate-continue:'.length).trim();
        if (annotations.length > 0 && extra) {
          annotations[annotations.length - 1].reason += ` ${extra}`;
        }
        continue;
      }

      const markerIndex = trimmed.indexOf('design-gate:');
      if (markerIndex === -1) continue;
      const body = trimmed.slice(markerIndex + 'design-gate:'.length).trim();
      const match = /^([a-z-]+)\s*(?:--|—)\s*(.*)$/.exec(body);
      const commentLine = comment.startLine + offset;

      if (!match) {
        errors.push(`${file}:${commentLine} [annotation] Malformed design-gate annotation (expected "design-gate: <category> -- <reason>")`);
        continue;
      }

      const [, category, reasonRaw] = match;
      const reason = reasonRaw.trim();
      if (!CATEGORIES.has(category)) {
        errors.push(
          `${file}:${commentLine} [annotation] Unknown design-gate category "${category}" (allowed: ${Array.from(CATEGORIES).join(', ')})`,
        );
        continue;
      }
      if (!reason) {
        errors.push(`${file}:${commentLine} [annotation] Missing mandatory reason after "--" in design-gate`);
        continue;
      }

      let anchorLine = comment.hasCodeBefore ? comment.startLine : comment.endLine + 1;
      if (!comment.hasCodeBefore) {
        while (anchorLine <= codeLines.length && !codeLines[anchorLine - 1].trim()) {
          anchorLine++;
        }
      }

      annotations.push({ file, commentLine, anchorLine, category, reason, matched: false });
    }
  }
  return annotations;
}

function isHrefAnchor(codeLine, matchIndex) {
  const prefix = codeLine.slice(0, matchIndex + 1);
  return /(?:href|xlink:href)\s*=\s*['"]$/i.test(prefix);
}

function findSites(file, codeLines) {
  const sites = [];
  for (let idx = 0; idx < codeLines.length; idx++) {
    const lineNo = idx + 1;
    const line = codeLines[idx];
    if (!line.trim()) continue;

    for (const m of line.matchAll(COLOR_FN_RE)) {
      sites.push({ file, line: lineNo, rule: 'raw-color', snippet: m[0] });
    }
    for (const m of line.matchAll(HEX_COLOR_RE)) {
      const hashOffset = m.index + m[0].indexOf('#');
      if (isHrefAnchor(line, hashOffset)) continue;
      sites.push({ file, line: lineNo, rule: 'raw-color', snippet: m[1] });
    }
    for (const m of line.matchAll(TW_COLOR_RE)) {
      sites.push({ file, line: lineNo, rule: 'raw-color', snippet: m[0] });
    }

    for (const re of [CSS_WEIGHT_RE, CSS_FONT_SHORTHAND_RE, JS_WEIGHT_RE, TW_WEIGHT_RE]) {
      for (const m of line.matchAll(re)) {
        sites.push({ file, line: lineNo, rule: 'heavy-weight', snippet: m[0].trim() });
      }
    }

    for (const re of [CSS_TRANSITION_ALL_RE, TW_TRANSITION_ALL_RE]) {
      for (const m of line.matchAll(re)) {
        sites.push({ file, line: lineNo, rule: 'transition-all', snippet: m[0].trim() });
      }
    }
  }
  return sites;
}

const files = TARGET_DIRS.flatMap((dir) => walk(resolve(ROOT, dir)));
const errors = [];
const allAnnotations = [];

for (const absPath of files) {
  const relPath = relative(ROOT, absPath).replaceAll('\\', '/');
  const source = readFileSync(absPath, 'utf8');
  const { codeLines, comments } = lexLines(source);
  const annotations = parseAnnotations(relPath, codeLines, comments, errors);
  const sites = findSites(relPath, codeLines);

  const byLine = new Map();
  for (const ann of annotations) {
    const bucket = byLine.get(ann.anchorLine) ?? [];
    bucket.push(ann);
    byLine.set(ann.anchorLine, bucket);
  }

  for (const site of sites) {
    const bucket = byLine.get(site.line);
    const matching = bucket?.find((ann) => ann.category === 'brand-artwork' && site.rule === 'raw-color');
    if (matching) {
      matching.matched = true;
    } else {
      errors.push(`${site.file}:${site.line} [${site.rule}] Forbidden ${site.rule}: "${site.snippet}"`);
    }
  }

  for (const ann of annotations) {
    if (!ann.matched) {
      errors.push(
        `${ann.file}:${ann.commentLine} [stale-annotation] Stale design-gate (${ann.category}) anchored to line ${ann.anchorLine} with no matching violation — delete it`,
      );
    }
  }
  allAnnotations.push(...annotations);
}

if (process.argv.includes('--review')) {
  console.log(`Design gate annotations (${allAnnotations.length}):`);
  for (const ann of allAnnotations) {
    console.log(`  [${ann.category}] ${ann.file}:${ann.anchorLine} — ${ann.reason}`);
  }
}

if (errors.length > 0) {
  console.error(`Design gate failed with ${errors.length} issue(s):`);
  for (const err of errors) console.error(`  ${err}`);
  process.exit(1);
}

console.log(
  `Design gate passed: ${files.length} files checked, 0 unannotated violations, ${allAnnotations.length} verified brand-artwork annotation(s).`,
);
