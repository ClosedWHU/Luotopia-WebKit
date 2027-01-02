import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';

/**
 * Site-annotated static design gate for @closedwhu/luotopia-webkit, @closedwhu/luotopia-tokens, and apps/demo.
 *
 * Rules enforced across packages/webkit and apps/demo:
 * 1. raw-color            — zero raw #hex, rgb/rgba/hsl/hsla/oklch/oklab/hwb/lab/lch(), or Tailwind palette classes
 * 2. heavy-weight         — zero font-weight >= 650 (650/700/800/900/bold/bolder) or font-(bold|extrabold|black)
 * 3. transition-all       — zero transition: all / transition-property: all / transition-all
 * 4. no-native-select     — zero native <select> or <option> HTML/JSX elements
 * 5. no-native-disclosure — zero native <details> or <summary> HTML/JSX elements
 * 6. no-native-tooltip    — zero native title= attributes on intrinsic HTML elements
 * 7. backdrop-prefix-order — -webkit-backdrop-filter must precede backdrop-filter (and -webkit-mask-image before
 *                            mask-image) across packages/tokens, packages/webkit, apps/demo, and compiled CSS in out/
 * 8. no-color-mix         — zero ungated color-mix() calls across packages/webkit and apps/demo
 * 9. chromium92-selector  — zero :has() or :dir() outside forgiving :where() wrappers across packages/webkit and apps/demo
 * 10. viewport-unit-fallback — every dvh/svh/lvh/dvw/svw/lvw declaration must be immediately preceded by a matching vh/vw fallback line
 *
 * Exceptions live at the code site:
 *   /* design-gate: brand-artwork -- <mandatory reason> *\/
 *   // design-gate: brand-artwork -- <mandatory reason>
 *   <!-- design-gate: marketing-disclosure -- <mandatory reason> -->
 *
 * Reconciles bidirectionally: fails on unannotated violations, stale annotations,
 * categories outside CATEGORIES, and missing reasons.
 */

const ROOT = resolve(import.meta.dirname, '..');
const TARGET_DIRS = ['packages/webkit', 'apps/demo'];
const PREFIX_ONLY_DIRS = ['packages/tokens'];
const EXTENSIONS = new Set(['.css', '.ts', '.tsx', '.astro', '.svg']);
const SKIP_DIRS = new Set(['node_modules', 'dist', '.next', 'out', '.astro']);
const CATEGORY_RULES = new Map([
  ['brand-artwork', 'raw-color'],
  ['marketing-disclosure', 'no-native-disclosure'],
]);
const CATEGORIES = new Set(CATEGORY_RULES.keys());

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

const NATIVE_SELECT_RE = /<(?:select|option)(?=[\s/>]|$)/g;
const NATIVE_DISCLOSURE_RE = /<(?:details|summary)(?=[\s/>]|$)/g;
const NATIVE_TOOLTIP_RE =
  /<(?:button|a|div|span|p|label|input|textarea|img|li|th|td|section|header|footer|nav|aside)\b[^>]*\btitle\s*=/g;
const COLOR_MIX_RE = /\bcolor-mix\s*\(/gi;
const DYNAMIC_VP_RE = /(?:\d+|\d*\.\d+)(dvh|svh|lvh|dvw|svw|lvw)\b/gi;
const INLINE_DYNAMIC_VP_RE = /(?:^|['"`\s:(+-])((?:\d+|\d*\.\d+)(?:dvh|svh|lvh|dvw|svw|lvw))\b/gi;

function walk(dir, out = [], allowOut = false) {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!allowOut && SKIP_DIRS.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out, allowOut);
    else if (EXTENSIONS.has(extname(entry.name))) out.push(full);
  }
  return out;
}

/**
 * Splits source into:
 * - codeLines: per-line non-comment code text (including string literals, for CSS/color/weight scanning)
 * - syntaxLines: per-line non-comment AND non-string-literal syntax text (for HTML/JSX tag scanning)
 * - comments: structured comment spans for bidirectional design-gate reconciliation
 */
function lexLines(source) {
  const lineCount = source.split('\n').length;
  const codeChars = Array.from({ length: lineCount }, () => []);
  const syntaxChars = Array.from({ length: lineCount }, () => []);
  const comments = [];
  let line = 1;
  let i = 0;
  let quote = '';
  const templateBraceStack = [];

  while (i < source.length) {
    const ch = source[i];
    const next = source[i + 1];

    if (quote) {
      codeChars[line - 1].push(ch);
      if (ch === '\\' && i + 1 < source.length) {
        syntaxChars[line - 1].push(' ');
        i++;
        if (source[i] === '\n') {
          line++;
        } else {
          codeChars[line - 1].push(source[i]);
          syntaxChars[line - 1].push(' ');
        }
      } else if (quote === '`' && ch === '$' && next === '{') {
        codeChars[line - 1].push('{');
        syntaxChars[line - 1].push(' ', '{');
        templateBraceStack.push(0);
        quote = '';
        i += 2;
        continue;
      } else if (ch === quote) {
        syntaxChars[line - 1].push(ch);
        quote = '';
      } else if (ch === '\n') {
        line++;
      } else {
        syntaxChars[line - 1].push(' ');
      }
      i++;
      continue;
    }

    if (templateBraceStack.length > 0) {
      if (ch === '{') {
        templateBraceStack[templateBraceStack.length - 1]++;
      } else if (ch === '}') {
        if (templateBraceStack[templateBraceStack.length - 1] === 0) {
          templateBraceStack.pop();
          codeChars[line - 1].push('}');
          syntaxChars[line - 1].push('}');
          quote = '`';
          i++;
          continue;
        }
        templateBraceStack[templateBraceStack.length - 1]--;
      }
    }

    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch;
      codeChars[line - 1].push(ch);
      syntaxChars[line - 1].push(ch);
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
      syntaxChars[line - 1].push(ch);
    }
    i++;
  }

  return {
    codeLines: codeChars.map((chars) => chars.join('')),
    syntaxLines: syntaxChars.map((chars) => chars.join('')),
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
        errors.push(
          `${file}:${commentLine} [annotation] Malformed design-gate annotation (expected "design-gate: <category> -- <reason>")`,
        );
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

/**
 * Extracts CSS chunks from .css files or <style> blocks inside .astro files, preserving line numbers.
 */
function extractCssChunks(file, source) {
  const ext = extname(file);
  if (ext === '.css') {
    return [{ startLine: 1, css: source }];
  }
  if (ext === '.astro') {
    const chunks = [];
    const styleRe = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
    for (const m of source.matchAll(styleRe)) {
      const before = source.slice(0, m.index + m[0].indexOf('>') + 1);
      const startLine = before.split('\n').length;
      chunks.push({ startLine, css: m[1] });
    }
    return chunks;
  }
  return [];
}

/**
 * Strips CSS block comments while preserving newlines so line offsets remain exact.
 */
function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '));
}

/**
 * Scans a CSS selector prelude and reports any `:has(` or `:dir(` that is not nested inside `:where(...)`.
 */
function checkSelectorCompat(file, rawPrelude, startLine, sites) {
  let selLine = startLine;
  let quote = '';
  const parenStack = [];

  for (let i = 0; i < rawPrelude.length; i++) {
    const ch = rawPrelude[i];
    if (quote) {
      if (ch === '\\') {
        i++;
        if (rawPrelude[i] === '\n') selLine++;
      } else if (ch === quote) {
        quote = '';
      } else if (ch === '\n') {
        selLine++;
      }
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      continue;
    }
    if (ch === '\n') {
      selLine++;
      continue;
    }
    if (ch === ':') {
      const rest = rawPrelude.slice(i);
      const whereMatch = /^:where(\s*)\(/i.exec(rest);
      if (whereMatch) {
        for (const ws of whereMatch[1]) if (ws === '\n') selLine++;
        parenStack.push('where');
        i += whereMatch[0].length - 1;
        continue;
      }
      const unsafeMatch = /^:(has|dir)(\s*)\(/i.exec(rest);
      if (unsafeMatch) {
        const hitLine = selLine;
        for (const ws of unsafeMatch[2]) if (ws === '\n') selLine++;
        if (!parenStack.includes('where')) {
          sites.push({
            file,
            line: hitLine,
            rule: 'chromium92-selector',
            snippet: `":${unsafeMatch[1]}()" outside forgiving :where() poisons Chromium 92 selector lists`,
          });
        }
        parenStack.push('other');
        i += unsafeMatch[0].length - 1;
        continue;
      }
    }
    if (ch === '(') {
      parenStack.push('other');
    } else if (ch === ')' && parenStack.length > 0) {
      parenStack.pop();
    }
  }
}

/**
 * Walks CSS declaration blocks `{ ... }` and verifies:
 * - vendor prefix ordering (`-webkit-backdrop-filter` before `backdrop-filter`, `-webkit-mask-image` before `mask-image`)
 * - Chromium 92 baseline rules when `checkCompat` is true (zero ungated `color-mix()`, zero non-`:where()` `:has()`/`:dir()`,
 *   and mandatory preceding `vh`/`vw` fallback line before any `dvh`/`svh`/`lvh`/`dvw`/`svw`/`lvw` declaration)
 */
function checkCssBlocks(file, source, { isCompiledOutput = false, checkCompat = false } = {}) {
  const sites = [];
  for (const chunk of extractCssChunks(file, source)) {
    const clean = stripCssComments(chunk.css);
    const stack = [];
    let tokenStart = 0;
    let line = chunk.startLine;
    let quote = '';
    let parenDepth = 0;

    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      if (quote) {
        if (ch === '\\') {
          i++;
          if (clean[i] === '\n') line++;
        } else if (ch === quote) {
          quote = '';
        } else if (ch === '\n') {
          line++;
        }
        continue;
      }
      if (ch === "'" || ch === '"') {
        quote = ch;
        continue;
      }
      if (ch === '\n') {
        line++;
        continue;
      }
      if (ch === '(') {
        parenDepth++;
        continue;
      }
      if (ch === ')') {
        if (parenDepth > 0) parenDepth--;
        continue;
      }
      if (parenDepth > 0) continue;

      if (ch === '{') {
        const rawPrelude = clean.slice(tokenStart, i);
        const preludeTrimmed = rawPrelude.trim();
        const preludeLine = chunk.startLine + clean.slice(0, tokenStart).split('\n').length - 1;
        const inKeyframes = stack.some((b) => /^@(?:-[a-z]+-)?keyframes\b/i.test(b.prelude));
        if (checkCompat && preludeTrimmed && !preludeTrimmed.startsWith('@') && !inKeyframes) {
          checkSelectorCompat(file, rawPrelude, preludeLine, sites);
        }
        stack.push({ declarations: [], startLine: line, prelude: preludeTrimmed });
        tokenStart = i + 1;
      } else if (ch === ';' && stack.length > 0) {
        const rawDecl = clean.slice(tokenStart, i).trim();
        if (rawDecl) {
          const declLine = chunk.startLine + clean.slice(0, tokenStart).split('\n').length - 1;
          stack[stack.length - 1].declarations.push({ raw: rawDecl, line: declLine });
        }
        tokenStart = i + 1;
      } else if (ch === '}' && stack.length > 0) {
        const rawDecl = clean.slice(tokenStart, i).trim();
        if (rawDecl) {
          const declLine = chunk.startLine + clean.slice(0, tokenStart).split('\n').length - 1;
          stack[stack.length - 1].declarations.push({ raw: rawDecl, line: declLine });
        }
        const enclosingPreludes = stack.map((b) => b.prelude);
        const block = stack.pop();
        tokenStart = i + 1;
        validateDeclarationBlock(file, block.declarations, enclosingPreludes, sites, {
          isCompiledOutput,
          checkCompat,
        });
      }
    }
  }
  return sites;
}

function validateDeclarationBlock(
  file,
  declarations,
  enclosingPreludes,
  sites,
  { isCompiledOutput = false, checkCompat = false } = {},
) {
  const props = [];
  for (const decl of declarations) {
    const colon = decl.raw.indexOf(':');
    if (colon === -1) continue;
    const prop = decl.raw.slice(0, colon).trim().toLowerCase();
    if (!prop || prop.startsWith('@') || prop.includes('{')) continue;
    const val = decl.raw.slice(colon + 1).trim();
    props.push({ prop, val, line: decl.line, raw: decl.raw });
  }

  const requireDualVendorPair = !isCompiledOutput || !file.includes('/marketing/');

  for (const [prefixed, standard] of [
    ['-webkit-backdrop-filter', 'backdrop-filter'],
    ['-webkit-mask-image', 'mask-image'],
  ]) {
    const prefixedIdx = props.findIndex((p) => p.prop === prefixed);
    const standardIdx = props.findIndex((p) => p.prop === standard);

    if (standardIdx !== -1 && prefixedIdx === -1 && requireDualVendorPair) {
      sites.push({
        file,
        line: props[standardIdx].line,
        rule: 'backdrop-prefix-order',
        snippet: `"${standard}" missing preceding "${prefixed}"`,
      });
    } else if (standardIdx !== -1 && prefixedIdx > standardIdx) {
      sites.push({
        file,
        line: props[standardIdx].line,
        rule: 'backdrop-prefix-order',
        snippet: `"${prefixed}" must come BEFORE "${standard}" (preventing LightningCSS property drop)`,
      });
    } else if (prefixedIdx !== -1 && standardIdx === -1) {
      sites.push({
        file,
        line: props[prefixedIdx].line,
        rule: 'backdrop-prefix-order',
        snippet: `CSS block retained "${prefixed}" without standard "${standard}"`,
      });
    }
  }

  if (!checkCompat) return;

  const colorMixSupported = enclosingPreludes.some(
    (p) => /^@supports\b/i.test(p) && !/^@supports\s+not\b/i.test(p) && /\bcolor-mix\s*\(/i.test(p),
  );
  const dynamicVpSupported = enclosingPreludes.some(
    (p) =>
      /^@supports\b/i.test(p) &&
      !/^@supports\s+not\b/i.test(p) &&
      /\b(?:\d+|\d*\.\d+)(?:dvh|svh|lvh|dvw|svw|lvw)\b/i.test(p),
  );

  for (let idx = 0; idx < props.length; idx++) {
    const curr = props[idx];
    if (!colorMixSupported) {
      for (const m of curr.val.matchAll(COLOR_MIX_RE)) {
        sites.push({
          file,
          line: curr.line,
          rule: 'no-color-mix',
          snippet: `Ungated "${m[0]}...)" in "${curr.prop}"`,
        });
      }
    }

    if (!dynamicVpSupported) {
      const vpHits = [...curr.val.matchAll(DYNAMIC_VP_RE)];
      if (vpHits.length > 0) {
        const needsVh = vpHits.some((m) => m[1].toLowerCase().endsWith('vh'));
        const needsVw = vpHits.some((m) => m[1].toLowerCase().endsWith('vw'));
        const prev = idx > 0 ? props[idx - 1] : null;
        const prevHasDynamic =
          prev !== null && /(?:\d+|\d*\.\d+)(?:dvh|svh|lvh|dvw|svw|lvw)\b/i.test(prev.val);
        const hasFallback =
          prev !== null &&
          prev.prop === curr.prop &&
          !prevHasDynamic &&
          (!needsVh || /(?:\d+|\d*\.\d+)vh\b/i.test(prev.val)) &&
          (!needsVw || /(?:\d+|\d*\.\d+)vw\b/i.test(prev.val));
        if (!hasFallback) {
          sites.push({
            file,
            line: curr.line,
            rule: 'viewport-unit-fallback',
            snippet: `"${curr.prop}: ${curr.val}" missing preceding vh/vw fallback declaration`,
          });
        }
      }
    }
  }
}

function findSites(file, source, codeLines, syntaxLines) {
  const sites = [];
  const isMarkupOrCode = /\.(?:tsx|ts|astro)$/.test(file);

  for (let idx = 0; idx < codeLines.length; idx++) {
    const lineNo = idx + 1;
    const line = codeLines[idx];
    const syntaxLine = syntaxLines[idx];

    if (line.trim()) {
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

      if (/\.(?:ts|tsx)$/.test(file)) {
        for (const m of line.matchAll(COLOR_MIX_RE)) {
          sites.push({ file, line: lineNo, rule: 'no-color-mix', snippet: m[0] });
        }
        for (const m of line.matchAll(INLINE_DYNAMIC_VP_RE)) {
          sites.push({ file, line: lineNo, rule: 'viewport-unit-fallback', snippet: m[1] });
        }
      }
    }

    if (isMarkupOrCode && syntaxLine.trim()) {
      for (const m of syntaxLine.matchAll(NATIVE_SELECT_RE)) {
        sites.push({ file, line: lineNo, rule: 'no-native-select', snippet: m[0] });
      }
      for (const m of syntaxLine.matchAll(NATIVE_DISCLOSURE_RE)) {
        sites.push({ file, line: lineNo, rule: 'no-native-disclosure', snippet: m[0] });
      }
      for (const m of syntaxLine.matchAll(NATIVE_TOOLTIP_RE)) {
        sites.push({ file, line: lineNo, rule: 'no-native-tooltip', snippet: m[0].trim() });
      }
    }
  }

  sites.push(...checkCssBlocks(file, source, { isCompiledOutput: false, checkCompat: true }));
  return sites;
}

const files = TARGET_DIRS.flatMap((dir) => walk(resolve(ROOT, dir)));
const prefixOnlyFiles = PREFIX_ONLY_DIRS.flatMap((dir) => walk(resolve(ROOT, dir))).filter((f) =>
  f.endsWith('.css'),
);
const compiledOutFiles = walk(resolve(ROOT, 'apps/demo/out'), [], true).filter((f) =>
  f.endsWith('.css'),
);

const errors = [];
const allAnnotations = [];

for (const absPath of files) {
  const relPath = relative(ROOT, absPath).replaceAll('\\', '/');
  const source = readFileSync(absPath, 'utf8');
  const { codeLines, syntaxLines, comments } = lexLines(source);
  const annotations = parseAnnotations(relPath, codeLines, comments, errors);
  const sites = findSites(relPath, source, codeLines, syntaxLines);

  const byLine = new Map();
  for (const ann of annotations) {
    const bucket = byLine.get(ann.anchorLine) ?? [];
    bucket.push(ann);
    byLine.set(ann.anchorLine, bucket);
  }

  for (const site of sites) {
    const bucket = byLine.get(site.line);
    const matching = bucket?.find((ann) => CATEGORY_RULES.get(ann.category) === site.rule);
    if (matching) {
      matching.matched = true;
    } else {
      errors.push(`${site.file}:${site.line} [${site.rule}] Forbidden ${site.rule}: ${site.snippet}`);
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

for (const absPath of prefixOnlyFiles) {
  const relPath = relative(ROOT, absPath).replaceAll('\\', '/');
  const source = readFileSync(absPath, 'utf8');
  for (const site of checkCssBlocks(relPath, source, { isCompiledOutput: false, checkCompat: false })) {
    errors.push(`${site.file}:${site.line} [${site.rule}] Forbidden ${site.rule}: ${site.snippet}`);
  }
}

for (const absPath of compiledOutFiles) {
  const relPath = relative(ROOT, absPath).replaceAll('\\', '/');
  const source = readFileSync(absPath, 'utf8');
  for (const site of checkCssBlocks(relPath, source, { isCompiledOutput: true, checkCompat: false })) {
    errors.push(`${site.file}:${site.line} [${site.rule}] ${site.snippet}`);
  }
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
  `Design gate passed: ${files.length} source files + ${prefixOnlyFiles.length} token CSS files${compiledOutFiles.length ? ` + ${compiledOutFiles.length} compiled CSS files` : ''} checked, 0 unannotated violations, ${allAnnotations.length} verified annotation(s).`,
);
