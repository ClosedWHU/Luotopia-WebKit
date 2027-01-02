import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const tokensDir = join(rootDir, 'packages', 'tokens');
const srcDir = join(tokensDir, 'src');

const errors = [];
function fail(message) {
  errors.push(message);
}

// ── Color Science Helpers (sRGB <-> Linear RGB <-> OKLab <-> OKLCH & WCAG 2.2) ──

function srgbToLinear(c) {
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function linearToSrgb(c) {
  const clamped = Math.max(0, Math.min(1, c));
  return clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * clamped ** (1 / 2.4) - 0.055;
}

function relativeLuminance([r, g, b]) {
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
}

function contrastRatio(rgbA, rgbB) {
  const l1 = relativeLuminance(rgbA);
  const l2 = relativeLuminance(rgbB);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function composite(fgRgba, bgRgb) {
  const [fr, fg, fb, a = 1] = fgRgba;
  const [br, bg, bb] = bgRgb;
  return [fr * a + br * (1 - a), fg * a + bg * (1 - a), fb * a + bb * (1 - a), 1];
}

function rgbToOklab([r, g, b]) {
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function oklabToRgba(L, a, b, alpha = 1) {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;
  const lr = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const lg = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const lb = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
  const inGamut =
    lr >= -0.002 && lr <= 1.002 && lg >= -0.002 && lg <= 1.002 && lb >= -0.002 && lb <= 1.002;
  return {
    rgba: [linearToSrgb(lr), linearToSrgb(lg), linearToSrgb(lb), alpha],
    inGamut,
  };
}

function hslToRgba(h, sPct, lPct, alpha = 1) {
  const hNorm = (((h % 360) + 360) % 360) / 360;
  const s = sPct / 100;
  const l = lPct / 100;
  if (s === 0) return [l, l, l, alpha];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue2rgb = (t) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  return [hue2rgb(hNorm + 1 / 3), hue2rgb(hNorm), hue2rgb(hNorm - 1 / 3), alpha];
}

function parseAlpha(raw) {
  if (raw === undefined) return 1;
  const t = raw.trim();
  return t.endsWith('%') ? parseFloat(t) / 100 : parseFloat(t);
}

function parseColorLiteral(raw) {
  const value = raw.trim();
  if (value === 'transparent') return { rgba: [0, 0, 0, 0], inGamut: true };
  if (value === '#fff' || value === '#ffffff') return { rgba: [1, 1, 1, 1], inGamut: true };

  const hexMatch = value.match(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/);
  if (hexMatch) {
    let h = hexMatch[1];
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const r = parseInt(h.slice(0, 2), 16) / 255;
    const g = parseInt(h.slice(2, 4), 16) / 255;
    const b = parseInt(h.slice(4, 6), 16) / 255;
    const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
    return { rgba: [r, g, b, a], inGamut: true };
  }

  const rgbComma = value.match(
    /^rgba?\(\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)(?:\s*,\s*([0-9.%]+))?\s*\)$/,
  );
  if (rgbComma) {
    return {
      rgba: [
        parseFloat(rgbComma[1]) / 255,
        parseFloat(rgbComma[2]) / 255,
        parseFloat(rgbComma[3]) / 255,
        parseAlpha(rgbComma[4]),
      ],
      inGamut: true,
    };
  }

  const rgbSpace = value.match(
    /^rgba?\(\s*([0-9.]+)\s+([0-9.]+)\s+([0-9.]+)(?:\s*\/\s*([0-9.%]+))?\s*\)$/,
  );
  if (rgbSpace) {
    return {
      rgba: [
        parseFloat(rgbSpace[1]) / 255,
        parseFloat(rgbSpace[2]) / 255,
        parseFloat(rgbSpace[3]) / 255,
        parseAlpha(rgbSpace[4]),
      ],
      inGamut: true,
    };
  }

  const hslSpace = value.match(
    /^hsla?\(\s*([0-9.]+)\s+([0-9.]+)%\s+([0-9.]+)%(?:\s*\/\s*([0-9.%]+))?\s*\)$/,
  );
  if (hslSpace) {
    return {
      rgba: hslToRgba(
        parseFloat(hslSpace[1]),
        parseFloat(hslSpace[2]),
        parseFloat(hslSpace[3]),
        parseAlpha(hslSpace[4]),
      ),
      inGamut: true,
    };
  }

  const oklchMatch = value.match(
    /^oklch\(\s*([0-9.]+%?)\s+([0-9.]+)\s+([0-9.]+)(?:\s*\/\s*([0-9.%]+))?\s*\)$/,
  );
  if (oklchMatch) {
    const L = oklchMatch[1].endsWith('%')
      ? parseFloat(oklchMatch[1]) / 100
      : parseFloat(oklchMatch[1]);
    const C = parseFloat(oklchMatch[2]);
    const H = (parseFloat(oklchMatch[3]) * Math.PI) / 180;
    return oklabToRgba(L, C * Math.cos(H), C * Math.sin(H), parseAlpha(oklchMatch[4]));
  }

  return null;
}

// ── Scoped CSS Block Parser ──

function stripComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

function parseCssBlocks(cssText) {
  const clean = stripComments(cssText);
  const results = [];
  let index = 0;

  function walk(ancestors) {
    while (index < clean.length) {
      while (index < clean.length && /\s/.test(clean[index])) index++;
      if (index >= clean.length || clean[index] === '}') {
        if (clean[index] === '}') index++;
        return;
      }
      const openBrace = clean.indexOf('{', index);
      const semi = clean.indexOf(';', index);
      if (semi !== -1 && (openBrace === -1 || semi < openBrace)) {
        index = semi + 1;
        continue;
      }
      if (openBrace === -1) break;
      const header = clean.slice(index, openBrace).trim().replace(/\s+/g, ' ');
      index = openBrace + 1;
      if (header.startsWith('@') && !header.startsWith('@property')) {
        walk([...ancestors, header]);
      } else {
        let depth = 1;
        const bodyStart = index;
        while (index < clean.length && depth > 0) {
          if (clean[index] === '{') depth++;
          else if (clean[index] === '}') depth--;
          index++;
        }
        const body = clean.slice(bodyStart, index - 1);
        const props = new Map();
        const nonCustomProps = [];
        const declOrder = [];
        for (const decl of body.split(';')) {
          const colon = decl.indexOf(':');
          if (colon === -1) continue;
          const prop = decl.slice(0, colon).trim();
          const val = decl.slice(colon + 1).trim();
          declOrder.push(prop);
          if (prop.startsWith('--')) props.set(prop, val);
          else if (prop) nonCustomProps.push([prop, val]);
        }
        results.push({ ancestors, selector: header, props, nonCustomProps, declOrder });
      }
    }
  }

  walk([]);
  return results;
}

function checkPrefixOrder(fileLabel, blocks) {
  for (const block of blocks) {
    const bfIdx = block.declOrder.indexOf('backdrop-filter');
    const wbfIdx = block.declOrder.indexOf('-webkit-backdrop-filter');
    if (bfIdx !== -1 && (wbfIdx === -1 || wbfIdx > bfIdx)) {
      fail(
        `${fileLabel} (${block.selector}): -webkit-backdrop-filter must be declared before standard backdrop-filter so LightningCSS retains both`,
      );
    }
    const maskIdx = block.declOrder.indexOf('mask-image');
    const wmaskIdx = block.declOrder.indexOf('-webkit-mask-image');
    if (maskIdx !== -1 && (wmaskIdx === -1 || wmaskIdx > maskIdx)) {
      fail(
        `${fileLabel} (${block.selector}): -webkit-mask-image must be declared before standard mask-image`,
      );
    }
  }
}

function resolveVar(name, map, seen = new Set()) {
  if (seen.has(name)) throw new Error(`Circular var() reference on ${name}`);
  const raw = map.get(name);
  if (raw === undefined) return undefined;
  const varMatch = raw.match(/^var\(\s*(--[a-zA-Z0-9-]+)\s*\)$/);
  if (varMatch) {
    seen.add(name);
    return resolveVar(varMatch[1], map, seen);
  }
  return raw;
}

function resolveColor(name, map) {
  const raw = resolveVar(name, map);
  if (raw === undefined) return null;
  const direct = parseColorLiteral(raw);
  if (direct) return direct;

  const mixMatch = raw.match(
    /^color-mix\(\s*in\s+(oklab|srgb)\s*,\s*(.+?)\s+([0-9.]+)%\s*,\s*(.+)\s*\)$/,
  );
  if (mixMatch) {
    const [, space, leftExpr, pctRaw, rightExpr] = mixMatch;
    const w = parseFloat(pctRaw) / 100;
    const resolveExpr = (expr) => {
      const vm = expr.trim().match(/^var\(\s*(--[a-zA-Z0-9-]+)\s*\)$/);
      return vm ? resolveColor(vm[1], map) : parseColorLiteral(expr.trim());
    };
    const c1 = resolveExpr(leftExpr);
    const c2 = resolveExpr(rightExpr);
    if (!c1 || !c2) return null;
    const a1 = c1.rgba[3];
    const a2 = c2.rgba[3];
    const outAlpha = a1 * w + a2 * (1 - w);
    if (rightExpr.trim() === 'transparent') {
      return { rgba: [c1.rgba[0], c1.rgba[1], c1.rgba[2], outAlpha], inGamut: true };
    }
    if (space === 'oklab') {
      const lab1 = rgbToOklab(c1.rgba);
      const lab2 = rgbToOklab(c2.rgba);
      return oklabToRgba(
        lab1[0] * w + lab2[0] * (1 - w),
        lab1[1] * w + lab2[1] * (1 - w),
        lab1[2] * w + lab2[2] * (1 - w),
        outAlpha,
      );
    }
    return {
      rgba: [
        c1.rgba[0] * w + c2.rgba[0] * (1 - w),
        c1.rgba[1] * w + c2.rgba[1] * (1 - w),
        c1.rgba[2] * w + c2.rgba[2] * (1 - w),
        outAlpha,
      ],
      inGamut: true,
    };
  }
  return null;
}

// ── 1. Package Manifest, Export & Chromium-92 CSS Syntax Verification ──

const pkg = JSON.parse(readFileSync(join(tokensDir, 'package.json'), 'utf8'));
if (pkg.type !== 'module') {
  fail(`packages/tokens/package.json must declare "type": "module"`);
}
const rootExport = pkg.exports?.['.'];
if (
  !rootExport ||
  typeof rootExport !== 'object' ||
  rootExport.types !== './dist/index.d.ts' ||
  rootExport.import !== './dist/index.js'
) {
  fail(
    `packages/tokens/package.json must export "." as { "types": "./dist/index.d.ts", "import": "./dist/index.js" }`,
  );
} else {
  const missingBuild = [rootExport.types, rootExport.import].some(
    (relTarget) => !existsSync(join(tokensDir, relTarget.replace(/^\.\//, ''))),
  );
  if (missingBuild) {
    execFileSync('pnpm', ['--filter', '@closedwhu/luotopia-tokens', 'build'], {
      cwd: rootDir,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    });
  }
  for (const relTarget of [rootExport.types, rootExport.import]) {
    const absTarget = join(tokensDir, relTarget.replace(/^\.\//, ''));
    if (!existsSync(absTarget)) {
      fail(`packages/tokens/package.json "." export target "${relTarget}" is missing (run build first)`);
    }
  }
}

const cssFiles = readdirSync(srcDir).filter((f) => f.endsWith('.css')).sort();
const cssExportEntries = Object.entries(pkg.exports).filter(([subpath]) => subpath !== '.');
const exportedTargets = new Set(
  cssExportEntries
    .filter(([, target]) => typeof target === 'string')
    .map(([, target]) => target.replace(/^\.\/src\//, '')),
);

for (const file of cssFiles) {
  if (!/^[a-z0-9-]+\.css$/.test(file)) {
    fail(`packages/tokens/src/${file} violates scripts/pack.mjs filename regex [a-z0-9-]+.css`);
  }
  if (!exportedTargets.has(file)) {
    fail(`packages/tokens/src/${file} is missing from package.json "exports"`);
  }
  const fileBlocks = parseCssBlocks(readFileSync(join(srcDir, file), 'utf8'));
  checkPrefixOrder(`packages/tokens/src/${file}`, fileBlocks);
  for (const block of fileBlocks) {
    const inColorMixSupports = block.ancestors.some(
      (a) => a.includes('@supports') && a.includes('color-mix'),
    );
    if (!inColorMixSupports) {
      for (const [prop, val] of [...block.props.entries(), ...block.nonCustomProps]) {
        if (val.includes('color-mix(')) {
          fail(
            `packages/tokens/src/${file} (${block.selector}) contains ungated color-mix() in ${prop}: ${val} (breaks Chromium 92)`,
          );
        }
      }
    }
  }
}
for (const [subpath, target] of cssExportEntries) {
  if (typeof target !== 'string') {
    fail(`package.json CSS export "${subpath}" must map to a string path`);
    continue;
  }
  const rel = target.replace(/^\.\/src\//, '');
  if (!cssFiles.includes(rel)) {
    fail(`package.json export "${subpath}" -> "${target}" points to missing file`);
  }
}

// ── 2. Pure Token Boundary & Scoped Light/Dark Verification in brand.css + product.css ──

const brandRaw = readFileSync(join(srcDir, 'brand.css'), 'utf8');
const productRaw = readFileSync(join(srcDir, 'product.css'), 'utf8');
const brandBlocks = parseCssBlocks(brandRaw);
const productBlocks = parseCssBlocks(productRaw);
const productTailwindCss = readFileSync(join(srcDir, 'product-tailwind.css'), 'utf8');
const marketingBlocks = parseCssBlocks(readFileSync(join(srcDir, 'marketing.css'), 'utf8'));

let hasScopedLightBinding = false;
for (const block of productBlocks) {
  if (block.selector.includes("[data-theme='light']") && block.selector.includes('.light')) {
    hasScopedLightBinding = true;
  }
  // REG-WK-06: product.css must remain 100% pure custom properties (+ color-scheme) with zero class/element rule pollution
  if (block.selector.includes('.lt-glass-chrome') || /\bhtml\b/.test(block.selector)) {
    fail(`product.css contains selector pollution "${block.selector}" — move component/element rules to webkit/src/styles.css`);
  }
  for (const [prop] of block.nonCustomProps) {
    if (prop !== 'color-scheme') {
      fail(`product.css (${block.selector}) declares non-token CSS property "${prop}"`);
    }
  }
}
if (!hasScopedLightBinding) {
  fail(`product.css is missing scoped [data-theme='light'] and .light variable bindings (REG-WK-13.2)`);
}

const lightHex = new Map();
const lightOklchOverlay = new Map();
const darkExplicitHex = new Map();
const darkMediaHex = new Map();
const darkExplicitOklch = new Map();
const darkMediaOklch = new Map();
const lightInsetHex = new Map();
const lightInsetOklch = new Map();
const darkInsetHex = new Map();
const darkInsetOklch = new Map();
const darkRaisedExplicitHex = new Map();
const darkRaisedMediaHex = new Map();
const darkRaisedExplicitOklch = new Map();
const darkRaisedMediaOklch = new Map();

for (const block of [...brandBlocks, ...productBlocks]) {
  if (block.props.size === 0) continue;
  const inOklchSupports = block.ancestors.some((a) => a.includes('oklch'));
  const inDarkMedia = block.ancestors.some((a) => a.includes('prefers-color-scheme: dark'));
  const inNoBackdrop = block.ancestors.some((a) => a.includes('backdrop-filter'));
  const inForcedColors = block.ancestors.some((a) => a.includes('forced-colors'));
  const inReducedMotion = block.ancestors.some((a) => a.includes('prefers-reduced-motion'));
  const inReducedTrans = block.ancestors.some((a) => a.includes('prefers-reduced-transparency'));
  const inMoreContrast = block.ancestors.some((a) => a.includes('prefers-contrast'));
  if (inNoBackdrop || inForcedColors || inReducedMotion || inReducedTrans || inMoreContrast) {
    continue;
  }

  if (!inOklchSupports) {
    for (const [k, v] of block.props) {
      if (v.includes('oklch(')) {
        fail(`Ungated oklch() custom property ${k}: ${v} outside @supports (breaks Chrome 66-110 IACVT)`);
      }
    }
  }

  const isInset = block.selector.includes("[data-surface='inset']");
  const isRaised = block.selector.includes("[data-elevation='raised']");
  const isDarkSelector =
    block.selector.includes("[data-theme='dark']") || block.selector.includes('.dark');
  const isRootLight =
    !isInset &&
    !isRaised &&
    !isDarkSelector &&
    !inDarkMedia &&
    (block.selector === ':root' || block.selector.startsWith(':root,'));

  if (isInset) {
    if (isDarkSelector && !inDarkMedia && !inOklchSupports) {
      for (const [k, v] of block.props) darkInsetHex.set(k, v);
    } else if (isDarkSelector && !inDarkMedia && inOklchSupports) {
      for (const [k, v] of block.props) darkInsetOklch.set(k, v);
    } else if (!isDarkSelector && !inDarkMedia && !inOklchSupports) {
      for (const [k, v] of block.props) lightInsetHex.set(k, v);
    } else if (!isDarkSelector && !inDarkMedia && inOklchSupports) {
      for (const [k, v] of block.props) lightInsetOklch.set(k, v);
    }
    continue;
  }

  if (isRaised) {
    if (isDarkSelector && !inDarkMedia && !inOklchSupports) {
      for (const [k, v] of block.props) darkRaisedExplicitHex.set(k, v);
    } else if (inDarkMedia && !inOklchSupports) {
      for (const [k, v] of block.props) darkRaisedMediaHex.set(k, v);
    } else if (isDarkSelector && !inDarkMedia && inOklchSupports) {
      for (const [k, v] of block.props) darkRaisedExplicitOklch.set(k, v);
    } else if (inDarkMedia && inOklchSupports) {
      for (const [k, v] of block.props) darkRaisedMediaOklch.set(k, v);
    }
    continue;
  }

  if (isRootLight && !inOklchSupports) {
    for (const [k, v] of block.props) lightHex.set(k, v);
  } else if (isRootLight && inOklchSupports) {
    for (const [k, v] of block.props) lightOklchOverlay.set(k, v);
  } else if (isDarkSelector && !inDarkMedia && !inOklchSupports) {
    for (const [k, v] of block.props) darkExplicitHex.set(k, v);
  } else if (inDarkMedia && !inOklchSupports) {
    for (const [k, v] of block.props) darkMediaHex.set(k, v);
  } else if (isDarkSelector && !inDarkMedia && inOklchSupports) {
    for (const [k, v] of block.props) darkExplicitOklch.set(k, v);
  } else if (inDarkMedia && inOklchSupports) {
    for (const [k, v] of block.props) darkMediaOklch.set(k, v);
  }
}

// ── 3. Verify Explicit Dark Selector vs. prefers-color-scheme: dark Parity ──

function checkMapParity(label, mapA, mapB) {
  for (const [k, v] of mapA) {
    if (mapB.get(k) !== v) {
      fail(`${label} mismatch for ${k}: explicit="${v}" vs media="${mapB.get(k)}"`);
    }
  }
  for (const [k, v] of mapB) {
    if (mapA.get(k) !== v) {
      fail(`${label} mismatch for ${k}: media="${v}" vs explicit="${mapA.get(k)}"`);
    }
  }
}

checkMapParity('product.css dark sRGB parity', darkExplicitHex, darkMediaHex);
checkMapParity('product.css dark OKLCH parity', darkExplicitOklch, darkMediaOklch);
checkMapParity('product.css dark raised sRGB parity', darkRaisedExplicitHex, darkRaisedMediaHex);
checkMapParity('product.css dark raised OKLCH parity', darkRaisedExplicitOklch, darkRaisedMediaOklch);

const lightOklch = new Map([...lightHex, ...lightOklchOverlay]);
const darkHex = new Map([...lightHex, ...darkExplicitHex]);
const darkOklch = new Map([...lightOklch, ...darkExplicitHex, ...darkExplicitOklch]);

// ── 4. Verify sRGB Fallback <-> OKLCH Consistency, Gamut Bounds & Elevation Monotonicity ──

function verifyOklchConsistency(modeLabel, baseMap, overlayKeys, fullOklchMap) {
  for (const key of overlayKeys) {
    if (!baseMap.has(key)) {
      fail(`[${modeLabel}] ${key} has @supports oklch() override without sRGB fallback`);
      continue;
    }
    const hexColor = resolveColor(key, baseMap);
    const oklchColor = resolveColor(key, fullOklchMap);
    if (!hexColor || !oklchColor) {
      fail(`[${modeLabel}] Could not parse color pair for ${key}`);
      continue;
    }
    if (!oklchColor.inGamut) {
      fail(`[${modeLabel}] ${key} (${fullOklchMap.get(key)}) exceeds sRGB gamut`);
    }
    const labA = rgbToOklab(hexColor.rgba);
    const labB = rgbToOklab(oklchColor.rgba);
    const deltaE = Math.hypot(labA[0] - labB[0], labA[1] - labB[1], labA[2] - labB[2]);
    if (deltaE > 0.012 || Math.abs(hexColor.rgba[3] - oklchColor.rgba[3]) > 0.01) {
      fail(`[${modeLabel}] ${key} sRGB fallback drifts from OKLCH (deltaE_OK=${deltaE.toFixed(4)})`);
    }
  }
}

verifyOklchConsistency('Light', lightHex, lightOklchOverlay.keys(), lightOklch);
verifyOklchConsistency('Dark', darkHex, darkExplicitOklch.keys(), darkOklch);
if (!darkRaisedExplicitHex.has('--lt-input') || !darkRaisedExplicitOklch.has('--lt-input')) {
  fail(`[Dark Raised] Missing contextual --lt-input lift for raised overlays (sRGB + @supports oklch)`);
}
verifyOklchConsistency(
  'Dark Raised',
  new Map([...darkHex, ...darkRaisedExplicitHex]),
  darkRaisedExplicitOklch.keys(),
  new Map([...darkOklch, ...darkRaisedExplicitHex, ...darkRaisedExplicitOklch]),
);

const requiredDualModeOklchTokens = [
  '--lt-tint-border',
  '--lt-success-border',
  '--lt-warning-border',
  '--lt-error-border',
  '--lt-ring-halo',
  '--lt-ring-halo-warning',
  '--lt-ring-halo-danger',
  '--lt-ring-halo-success',
  '--lt-chart-area-fill',
];
for (const token of requiredDualModeOklchTokens) {
  if (!lightHex.has(token)) fail(`[Light sRGB] Missing ${token}`);
  if (!lightOklchOverlay.has(token)) fail(`[Light OKLCH] Missing @supports oklch() override for ${token}`);
  if (!darkExplicitHex.has(token)) fail(`[Dark sRGB] Missing ${token}`);
  if (!darkExplicitOklch.has(token)) fail(`[Dark OKLCH] Missing @supports oklch() override for ${token}`);
}

// Strict deltaE_OK <= 0.002 parity on semantic focus ring & halo tokens
for (const token of [
  '--lt-ring-warning',
  '--lt-ring-halo-warning',
  '--lt-ring-halo-danger',
  '--lt-ring-halo-success',
]) {
  const lHex = resolveColor(token, lightHex);
  const lOk = resolveColor(token, lightOklch);
  if (!lHex || !lOk || !lightOklchOverlay.has(token)) {
    fail(`[Light] Missing sRGB/OKLCH pair for ${token}`);
  } else {
    const labA = rgbToOklab(lHex.rgba);
    const labB = rgbToOklab(lOk.rgba);
    const dE = Math.hypot(labA[0] - labB[0], labA[1] - labB[1], labA[2] - labB[2]);
    if (dE > 0.002 || Math.abs(lHex.rgba[3] - lOk.rgba[3]) > 0.01) {
      fail(`[Light] ${token} exceeds strict deltaE_OK <= 0.002 (${dE.toFixed(5)})`);
    }
  }
  if (token.startsWith('--lt-ring-halo-')) {
    const dHex = resolveColor(token, darkHex);
    const dOk = resolveColor(token, darkOklch);
    if (!dHex || !dOk) {
      fail(`[Dark] Missing sRGB/OKLCH pair for ${token}`);
    } else {
      const labA = rgbToOklab(dHex.rgba);
      const labB = rgbToOklab(dOk.rgba);
      const dE = Math.hypot(labA[0] - labB[0], labA[1] - labB[1], labA[2] - labB[2]);
      if (dE > 0.002 || Math.abs(dHex.rgba[3] - dOk.rgba[3]) > 0.01) {
        fail(`[Dark] ${token} exceeds strict deltaE_OK <= 0.002 (${dE.toFixed(5)})`);
      }
    }
  }
}

// Surface lightness stepping check (FND-12, FND-13)
{
  const lInset = rgbToOklab(resolveColor('--lt-surface-inset', lightOklch).rgba)[0];
  const lCanvas = rgbToOklab(resolveColor('--lt-canvas', lightOklch).rgba)[0];
  const lSubtle = rgbToOklab(resolveColor('--lt-surface-subtle', lightOklch).rgba)[0];
  const lSurface = rgbToOklab(resolveColor('--lt-surface', lightOklch).rgba)[0];
  if (!(lInset < lCanvas && lCanvas < lSubtle && lSubtle < lSurface) || lSurface - lCanvas < 0.025) {
    fail(
      `[Light] Surface elevation collapsed: inset=${lInset.toFixed(3)}, canvas=${lCanvas.toFixed(3)}, subtle=${lSubtle.toFixed(3)}, surface=${lSurface.toFixed(3)}`,
    );
  }

  const dInset = rgbToOklab(resolveColor('--lt-surface-inset', darkOklch).rgba)[0];
  const dCanvas = rgbToOklab(resolveColor('--lt-canvas', darkOklch).rgba)[0];
  const dSurface = rgbToOklab(resolveColor('--lt-surface', darkOklch).rgba)[0];
  const dSubtle = rgbToOklab(resolveColor('--lt-surface-subtle', darkOklch).rgba)[0];
  const dRaised = rgbToOklab(resolveColor('--lt-surface-raised', darkOklch).rgba)[0];
  if (!(dInset < dCanvas && dCanvas < dSurface && dSurface < dSubtle && dSubtle < dRaised)) {
    fail(
      `[Dark] Surface elevation must strictly ascend: inset=${dInset.toFixed(3)} < canvas=${dCanvas.toFixed(3)} < surface=${dSurface.toFixed(3)} < subtle=${dSubtle.toFixed(3)} < raised=${dRaised.toFixed(3)}`,
    );
  }
}

// ── 5. Verify Mandatory -foreground Pairings, Tailwind Semantic Parity & Canonical Contract ──

const pairedRoles = [
  'canvas',
  'surface',
  'surface-subtle',
  'surface-inset',
  'surface-raised',
  'primary',
  'secondary',
  'tint',
  'success',
  'success-subtle',
  'warning',
  'warning-subtle',
  'error',
  'error-subtle',
];

for (const role of pairedRoles) {
  const bg = `--lt-${role}`;
  const fg = `--lt-${role}-foreground`;
  for (const [label, map] of [
    ['Light', lightHex],
    ['Dark', darkExplicitHex],
  ]) {
    if (!map.has(bg)) fail(`[${label}] Missing semantic surface token ${bg}`);
    if (!map.has(fg)) fail(`[${label}] Missing mandatory paired foreground token ${fg}`);
  }
  if (
    !productTailwindCss.includes(`--color-${role}:`) ||
    !productTailwindCss.includes(`--color-${role}-foreground:`)
  ) {
    fail(`product-tailwind.css missing @theme inline pair for --color-${role} / --color-${role}-foreground`);
  }
}

// REG-WK-08: Never invert --color-muted to a near-white background or --color-accent to neutral gray
if (!/--color-muted:\s*var\(--lt-muted\)\s*;/.test(productTailwindCss)) {
  fail(`product-tailwind.css must map --color-muted to var(--lt-muted) (REG-WK-08)`);
}
if (!/--color-accent:\s*var\(--lt-accent\)\s*;/.test(productTailwindCss)) {
  fail(`product-tailwind.css must map --color-accent to var(--lt-accent) (REG-WK-08)`);
}

const requiredProductTailwindBridges = [
  '--color-tint-border',
  '--color-success-border',
  '--color-warning-border',
  '--color-error-border',
  '--color-ring-warning',
  '--color-ring-danger',
  '--color-ring-success',
  '--color-ring-halo',
  '--color-ring-halo-warning',
  '--color-ring-halo-danger',
  '--color-ring-halo-success',
  '--color-chart-area-fill',
  '--radius-none',
  '--radius-2xl',
  '--radius-3xl',
  '--radius-dialog',
  '--radius-segment',
  '--radius-medallion',
  '--radius-squircle',
  '--container-narrow',
  '--container-reading',
  '--container-standard',
  '--container-workspace',
  '--ease-out',
  '--ease-emphasized',
  '--ease-in-out',
  '--ease-in',
  '--ease-spring',
  '--ease-linear',
];
for (const bridge of requiredProductTailwindBridges) {
  if (!productTailwindCss.includes(`${bridge}:`)) {
    fail(`product-tailwind.css missing @theme inline bridge for ${bridge}`);
  }
}

const requiredProductTokens = [
  '--lt-brand-blue',
  '--lt-brand-mountain',
  '--lt-brand-green',
  '--lt-blue',
  '--lt-sky',
  '--lt-navy',
  '--lt-ice',
  '--lt-white',
  '--lt-font',
  '--lt-font-mono',
  ...Array.from({ length: 12 }, (_, i) => `--lt-neutral-${i + 1}`),
  '--lt-ink',
  '--lt-muted',
  '--lt-ink-subtle',
  '--lt-brand-mark-plate',
  '--lt-brand-mark-glyph',
  '--lt-brand-mark-border',
  '--lt-primary-hover',
  '--lt-accent-link',
  '--lt-accent',
  '--lt-contrast',
  '--lt-secondary-hover',
  '--lt-color-success',
  '--lt-warning-ink',
  '--lt-star-fill',
  '--lt-danger-fill',
  '--lt-danger-hover',
  '--lt-danger-foreground',
  ...Array.from({ length: 8 }, (_, i) => `--lt-cat-${i + 1}`),
  ...Array.from({ length: 8 }, (_, i) => `--lt-cat-${i + 1}-subtle`),
  '--lt-border-subtle',
  '--lt-border',
  '--lt-line',
  '--lt-border-strong',
  '--lt-border-hover',
  '--lt-tint-border',
  '--lt-success-border',
  '--lt-warning-border',
  '--lt-error-border',
  '--lt-input',
  '--lt-stroke',
  '--lt-ring',
  '--lt-focus',
  '--lt-ring-warning',
  '--lt-ring-danger',
  '--lt-ring-success',
  '--lt-ring-offset',
  '--lt-focus-ring',
  '--lt-focus-ring-warning',
  '--lt-focus-ring-danger',
  '--lt-focus-ring-success',
  '--lt-ring-halo',
  '--lt-ring-halo-warning',
  '--lt-ring-halo-danger',
  '--lt-ring-halo-success',
  '--lt-tap-highlight',
  '--lt-tap-highlight-color',
  '--lt-chart-area-fill',
  '--lt-scrim',
  '--lt-scrollbar-thumb',
  '--lt-scrollbar-thumb-hover',
  '--lt-shadow-card',
  '--lt-shade-sm',
  '--lt-shadow-overlay',
  '--lt-shade-lg',
  '--lt-border-width',
  '--lt-ring-width',
  '--lt-radius-none',
  '--lt-radius-xs',
  '--lt-radius-sm',
  '--lt-radius-md',
  '--lt-radius-lg',
  '--lt-radius-xl',
  '--lt-radius-2xl',
  '--lt-radius-3xl',
  '--lt-radius-full',
  '--lt-control',
  '--lt-card',
  '--lt-dialog-radius',
  '--lt-radius-segment',
  '--lt-radius-medallion',
  '--lt-radius-squircle',
  '--lt-space-0',
  '--lt-space-px',
  '--lt-space-0-5',
  '--lt-space-1',
  '--lt-space-1-5',
  '--lt-space-2',
  '--lt-space-2-5',
  '--lt-space-3',
  '--lt-space-3-5',
  '--lt-space-4',
  '--lt-space-5',
  '--lt-space-6',
  '--lt-space-7',
  '--lt-space-8',
  '--lt-space-9',
  '--lt-space-10',
  '--lt-space-12',
  '--lt-space-16',
  '--lt-container-narrow',
  '--lt-container-reading',
  '--lt-container-standard',
  '--lt-container-workspace',
  '--lt-weight-regular',
  '--lt-weight-medium',
  '--lt-weight-semibold',
  '--lt-text-xs',
  '--lt-text-sm',
  '--lt-text-base',
  '--lt-text-prose',
  '--lt-text-lg',
  '--lt-text-xl',
  '--lt-leading-ui',
  '--lt-leading-prose',
  '--lt-measure-prose',
  '--lt-duration-instant',
  '--lt-duration-fast',
  '--lt-duration-normal',
  '--lt-duration-overlay',
  '--lt-duration-moderate',
  '--lt-duration-slow',
  '--lt-duration-spin',
  '--lt-duration-pulse',
  '--lt-quick',
  '--lt-normal',
  '--lt-enter',
  '--lt-ease-out',
  '--lt-ease',
  '--lt-ease-emphasized',
  '--lt-ease-in-out',
  '--lt-ease-in',
  '--lt-ease-spring',
  '--lt-ease-linear',
  '--lt-transition-colors',
  '--lt-transition-control',
  '--lt-transition-transform',
  '--lt-glass-bg',
  '--lt-glass-border',
  '--lt-safe-top',
  '--lt-safe-right',
  '--lt-safe-bottom',
  '--lt-safe-left',
  '--lt-header-height',
  '--lt-scroll-offset',
  '--lt-gutter',
];

for (const token of requiredProductTokens) {
  if (!lightHex.has(token)) {
    fail(`Missing canonical product/brand token ${token}`);
  }
}

// ── 6. WCAG 2.2 AA Contrast Verification — Product Theme ──

const productContrastChecks = [
  ...pairedRoles.map((r) => [`--lt-${r}-foreground`, `--lt-${r}`, 4.5, `${r}-foreground on ${r}`]),
  ['--lt-primary-foreground', '--lt-primary-hover', 4.5, 'primary-foreground on primary-hover'],
  ['--lt-danger-foreground', '--lt-danger-fill', 4.5, 'danger-foreground on danger-fill'],
  ['--lt-danger-foreground', '--lt-danger-hover', 4.5, 'danger-foreground on danger-hover'],
  ['--lt-contrast', '--lt-accent', 4.5, 'legacy contrast on accent'],
  ['--lt-muted', '--lt-canvas', 4.5, 'muted text on canvas'],
  ['--lt-muted', '--lt-surface', 4.5, 'muted text on surface'],
  ['--lt-muted', '--lt-surface-subtle', 4.5, 'muted text on surface-subtle'],
  ['--lt-muted', '--lt-surface-inset', 4.5, 'muted text on surface-inset'],
  ['--lt-ink-subtle', '--lt-canvas', 4.5, 'ink-subtle text on canvas'],
  ['--lt-ink-subtle', '--lt-surface', 4.5, 'ink-subtle text on surface'],
  ['--lt-ink-subtle', '--lt-surface-subtle', 4.5, 'ink-subtle text on surface-subtle'],
  ['--lt-ink-subtle', '--lt-surface-inset', 4.5, 'ink-subtle text on surface-inset'],
  ['--lt-accent-link', '--lt-canvas', 4.5, 'accent-link on canvas'],
  ['--lt-accent-link', '--lt-surface', 4.5, 'accent-link on surface'],
  ['--lt-accent-link', '--lt-surface-subtle', 4.5, 'accent-link on surface-subtle'],
  ['--lt-accent-link', '--lt-tint', 4.5, 'accent-link on tint'],
  ['--lt-success', '--lt-canvas', 4.5, 'success text on canvas'],
  ['--lt-success', '--lt-surface', 4.5, 'success text on surface'],
  ['--lt-warning-ink', '--lt-canvas', 4.5, 'warning-ink text on canvas'],
  ['--lt-warning-ink', '--lt-surface', 4.5, 'warning-ink text on surface'],
  ['--lt-warning-ink', '--lt-warning-subtle', 4.5, 'warning-ink text on warning-subtle'],
  ['--lt-error', '--lt-canvas', 4.5, 'error text on canvas'],
  ['--lt-error', '--lt-surface', 4.5, 'error text on surface'],
  ['--lt-primary', '--lt-canvas', 3.0, 'solid primary CTA boundary vs canvas'],
  ['--lt-primary', '--lt-surface', 3.0, 'solid primary CTA boundary vs surface'],
  ['--lt-danger-fill', '--lt-canvas', 3.0, 'solid danger CTA boundary vs canvas'],
  ['--lt-danger-fill', '--lt-surface', 3.0, 'solid danger CTA boundary vs surface'],
  ['--lt-input', '--lt-canvas', 3.0, 'form control --lt-input border vs canvas'],
  ['--lt-input', '--lt-surface', 3.1, 'form control --lt-input border vs surface'],
  ['--lt-input', '--lt-surface-subtle', 3.0, 'form control --lt-input border vs surface-subtle'],
  ['--lt-star-fill', '--lt-surface', 3.0, 'star-fill glyph vs surface'],
  ['--lt-star-fill', '--lt-tint', 3.0, 'star-fill glyph vs tint'],
  ['--lt-ring', '--lt-ring-offset', 3.0, 'focus ring vs ring-offset'],
  ['--lt-ring', '--lt-canvas', 3.0, 'focus ring vs canvas'],
  ['--lt-ring-warning', '--lt-ring-offset', 3.0, 'warning focus ring vs ring-offset'],
  ['--lt-ring-warning', '--lt-canvas', 3.0, 'warning focus ring vs canvas'],
  ['--lt-ring-danger', '--lt-ring-offset', 3.0, 'danger focus ring vs ring-offset'],
  ['--lt-ring-danger', '--lt-canvas', 3.0, 'danger focus ring vs canvas'],
  ['--lt-ring-success', '--lt-ring-offset', 3.0, 'success focus ring vs ring-offset'],
  ['--lt-ring-success', '--lt-canvas', 3.0, 'success focus ring vs canvas'],
  ...Array.from({ length: 8 }, (_, i) => [
    `--lt-cat-${i + 1}`,
    `--lt-cat-${i + 1}-subtle`,
    4.5,
    `categorical pair cat-${i + 1} on cat-${i + 1}-subtle`,
  ]),
];

let verifiedPairs = 0;
for (const [modeLabel, map, insetOverlay] of [
  ['Product Light (sRGB)', lightHex, lightInsetHex],
  ['Product Light (OKLCH)', lightOklch, new Map([...lightInsetHex, ...lightInsetOklch])],
  ['Product Dark (sRGB)', darkHex, darkInsetHex],
  ['Product Dark (OKLCH)', darkOklch, new Map([...darkInsetHex, ...darkInsetOklch])],
]) {
  for (const [fgName, bgName, minRatio, desc] of productContrastChecks) {
    const fg = resolveColor(fgName, map);
    const bg = resolveColor(bgName, map);
    if (!fg || !bg) {
      fail(`[${modeLabel}] Cannot resolve ${fgName} / ${bgName} (${desc})`);
      continue;
    }
    const ratio = contrastRatio(fg.rgba, bg.rgba);
    verifiedPairs++;
    if (ratio + 1e-6 < minRatio) {
      fail(
        `[${modeLabel}] WCAG contrast FAIL on ${desc} (${fgName} vs ${bgName}): ${ratio.toFixed(2)}:1 < ${minRatio.toFixed(1)}:1`,
      );
    }
  }

  // REG-WK-04: --lt-input on --lt-surface must stay refined (3.10:1 - 3.38:1), never heavy pencil black (>= 3.8:1)
  const inputSurfaceRatio = contrastRatio(
    resolveColor('--lt-input', map).rgba,
    resolveColor('--lt-surface', map).rgba,
  );
  if (inputSurfaceRatio > 3.38) {
    fail(
      `[${modeLabel}] --lt-input on --lt-surface is overly dark/heavy (${inputSurfaceRatio.toFixed(2)}:1 > 3.38:1)`,
    );
  }

  // Contextual [data-surface='inset'] --lt-input lift >= 3.0:1 against --lt-surface-inset
  const insetMap = new Map([...map, ...insetOverlay]);
  const insetInput = resolveColor('--lt-input', insetMap);
  const insetBg = resolveColor('--lt-surface-inset', insetMap);
  const insetRatio = insetInput && insetBg ? contrastRatio(insetInput.rgba, insetBg.rgba) : 0;
  verifiedPairs++;
  if (insetRatio + 1e-6 < 3.0) {
    fail(
      `[${modeLabel}] [data-surface='inset'] --lt-input vs --lt-surface-inset FAIL: ${insetRatio.toFixed(2)}:1 < 3.0:1`,
    );
  }

  if (modeLabel.includes('Dark')) {
    const raisedOverlay = modeLabel.includes('OKLCH')
      ? new Map([...darkRaisedExplicitHex, ...darkRaisedExplicitOklch])
      : darkRaisedExplicitHex;
    const raisedMap = new Map([...map, ...raisedOverlay]);
    const raisedInput = resolveColor('--lt-input', raisedMap);
    const raisedBg = resolveColor('--lt-surface-raised', raisedMap);
    const raisedRatio = raisedInput && raisedBg ? contrastRatio(raisedInput.rgba, raisedBg.rgba) : 0;
    verifiedPairs++;
    if (raisedRatio + 1e-6 < 3.0) {
      fail(
        `[${modeLabel}] [data-elevation='raised'] --lt-input vs --lt-surface-raised FAIL: ${raisedRatio.toFixed(2)}:1 < 3.0:1`,
      );
    }
  }
}

// Verify floating glass chrome >= 80% opacity floor (0.84 target)
for (const [label, map] of [
  ['Light', lightHex],
  ['Dark', darkHex],
]) {
  const glassBg = resolveColor('--lt-glass-bg', map);
  if (!glassBg || glassBg.rgba[3] < 0.8) {
    fail(`[${label}] --lt-glass-bg alpha must be >= 0.80 (got ${glassBg?.rgba[3]})`);
  }
}

// ── 7. Marketing Tokens & WCAG 2.2 AA Verification ──

const mktLight = new Map();
const mktDarkOverrides = new Map();
for (const block of marketingBlocks) {
  if (block.ancestors.length > 0) continue;
  if (block.selector === ':root') {
    for (const [k, v] of block.props) mktLight.set(k, v);
  } else if (block.selector.includes('.dark')) {
    for (const [k, v] of block.props) mktDarkOverrides.set(k, v);
  }
}
const mktDark = new Map([...mktLight, ...mktDarkOverrides]);

const requiredMarketingTokens = [
  '--lt-color-canvas',
  '--lt-color-surface',
  '--lt-color-surface-container',
  '--lt-color-on-surface',
  '--lt-color-on-surface-variant',
  '--lt-color-outline',
  '--lt-color-outline-variant',
  '--lt-color-primary',
  '--lt-color-on-primary',
  '--lt-color-primary-container',
  '--lt-color-on-primary-container',
  '--lt-color-secondary',
  '--lt-color-secondary-container',
  '--lt-color-on-secondary-container',
  '--lt-color-tertiary',
  '--lt-color-tertiary-container',
  '--lt-color-on-tertiary-container',
  '--lt-color-error',
  '--lt-color-error-container',
  '--lt-color-on-error-container',
  '--lt-color-success',
  '--lt-color-success-container',
  '--lt-color-on-success-container',
  '--lt-color-warning',
  '--lt-color-warning-container',
  '--lt-color-on-warning-container',
  '--lt-color-inverse-surface',
  '--lt-color-inverse-on-surface',
  '--lt-modal-scrim',
  '--lt-hero-wash-from',
  '--lt-hero-wash-to',
  '--lt-hero-glow-cyan',
  '--lt-hero-glow-blue',
  '--lt-header-wash',
  '--lt-aurora-grid-line',
  '--lt-aurora-grid-dot',
  '--lt-grid-line',
  '--lt-grid-dot',
  '--lt-aurora-orb-1',
  '--lt-aurora-orb-2',
  '--lt-aurora-orb-3',
  '--lt-mask-solid',
  '--lt-mask-fade-55',
  '--lt-mask-fade-90',
  '--lt-mask-fade-92',
  '--lt-plate-bg',
  '--lt-plate-border',
  '--lt-plate-shadow',
  '--lt-showcase-bg-from',
  '--lt-showcase-bg-to',
  '--lt-showcase-tag-bg',
  '--lt-showcase-tag-fg',
  '--lt-showcase-tag-border',
  '--lt-shot-spinner-track',
  '--lt-btn-filled-base',
  '--lt-btn-filled-bg',
  '--lt-btn-filled-fg',
  '--lt-hairline-glass',
  '--lt-radius-xs',
  '--lt-radius-sm',
  '--lt-radius-md',
  '--lt-radius-control',
  '--lt-radius-nested',
  '--lt-radius-bar',
  '--lt-radius-card',
  '--lt-radius-group',
  '--lt-radius-full',
  '--lt-radius-squircle',
  '--lt-ease-emphasized',
  '--lt-ease-standard',
  '--lt-ease-in',
  '--lt-ease-out',
  '--lt-ease-in-out',
  '--lt-ease-linear',
  '--lt-duration-fast',
  '--lt-duration-normal',
  '--lt-duration-control',
  '--lt-duration-moderate',
  '--lt-duration-morph',
  '--lt-duration-navbar',
  '--lt-duration-lift',
  '--lt-duration-fade',
  '--lt-duration-reveal',
  '--lt-duration-reveal-lift',
  '--lt-state-hover',
  '--lt-tap-highlight',
  '--lt-tap-highlight-color',
];

for (const token of requiredMarketingTokens) {
  if (!mktLight.has(token)) fail(`marketing.css missing required token ${token}`);
}

const auroraBackdrop = {
  light: parseColorLiteral('#cfe0f1').rgba,
  dark: parseColorLiteral('#0d1320').rgba,
};
const auroraPeakStop = {
  light: parseColorLiteral('#bdd6ee').rgba,
  dark: parseColorLiteral('#1a3a52').rgba,
};

for (const [modeLabel, map, aurora, peakStop] of [
  ['Marketing Light', mktLight, auroraBackdrop.light, auroraPeakStop.light],
  ['Marketing Dark', mktDark, auroraBackdrop.dark, auroraPeakStop.dark],
]) {
  const surface = resolveColor('--lt-color-surface', map).rgba;
  const surfaceContainer = resolveColor('--lt-color-surface-container', map).rgba;
  const glassContent = composite(resolveColor('--lt-glass-content', map).rgba, aurora);
  const glassSubtle = composite(resolveColor('--lt-glass-subtle', map).rgba, glassContent);
  const glassNavbar = composite(resolveColor('--lt-glass-navbar', map).rgba, aurora);
  const readingPanel = composite(resolveColor('--lt-reading-panel-bg', map).rgba, aurora);
  const btnFilledBg = composite(resolveColor('--lt-btn-filled-bg', map).rgba, aurora);
  const btnFilledBase = resolveColor('--lt-btn-filled-base', map).rgba;

  const pairs = [
    [resolveColor('--lt-color-on-surface', map).rgba, surface, 4.5, 'on-surface on surface'],
    [resolveColor('--lt-color-on-surface', map).rgba, glassContent, 4.5, 'on-surface on glass-content'],
    [resolveColor('--lt-color-on-surface', map).rgba, readingPanel, 4.5, 'on-surface on reading-panel'],
    [resolveColor('--lt-color-on-surface-variant', map).rgba, surface, 4.5, 'on-surface-variant on surface'],
    [resolveColor('--lt-color-on-surface-variant', map).rgba, surfaceContainer, 4.5, 'on-surface-variant on surface-container'],
    [resolveColor('--lt-color-on-surface-variant', map).rgba, aurora, 4.5, 'on-surface-variant on aurora'],
    [resolveColor('--lt-color-on-surface-variant', map).rgba, glassContent, 4.5, 'on-surface-variant on glass-content'],
    [resolveColor('--lt-color-on-surface-variant', map).rgba, glassNavbar, 4.5, 'on-surface-variant on glass-navbar'],
    [resolveColor('--lt-color-outline', map).rgba, surface, 4.5, 'outline on surface'],
    [resolveColor('--lt-color-outline', map).rgba, aurora, 4.5, 'outline on aurora'],
    [resolveColor('--lt-color-outline', map).rgba, peakStop, 4.5, 'outline on peak aurora stop (#bdd6ee / #1a3a52)'],
    [resolveColor('--lt-color-outline', map).rgba, glassContent, 4.5, 'outline (.lt-flink-off) on glass-content'],
    [resolveColor('--lt-color-primary', map).rgba, surface, 4.5, 'primary on surface'],
    [resolveColor('--lt-color-primary', map).rgba, aurora, 4.5, 'primary on aurora'],
    [resolveColor('--lt-color-primary', map).rgba, peakStop, 4.5, 'primary on peak aurora stop (#bdd6ee / #1a3a52)'],
    [resolveColor('--lt-color-primary', map).rgba, glassContent, 4.5, 'primary on glass-content'],
    [resolveColor('--lt-color-on-primary', map).rgba, resolveColor('--lt-color-primary', map).rgba, 4.5, 'on-primary on primary'],
    [resolveColor('--lt-btn-filled-fg', map).rgba, btnFilledBase, 4.5, 'btn-filled-fg on btn-filled-base'],
    [resolveColor('--lt-btn-filled-fg', map).rgba, btnFilledBg, 4.5, 'btn-filled-fg on btn-filled-bg'],
    [resolveColor('--lt-color-on-primary-container', map).rgba, resolveColor('--lt-color-primary-container', map).rgba, 4.5, 'primary-container pair'],
    [resolveColor('--lt-color-on-secondary-container', map).rgba, resolveColor('--lt-color-secondary-container', map).rgba, 4.5, 'secondary-container pair'],
    [resolveColor('--lt-color-on-tertiary-container', map).rgba, resolveColor('--lt-color-tertiary-container', map).rgba, 4.5, 'tertiary-container pair'],
    [resolveColor('--lt-color-on-error-container', map).rgba, resolveColor('--lt-color-error-container', map).rgba, 4.5, 'error-container pair'],
    [resolveColor('--lt-color-on-success-container', map).rgba, resolveColor('--lt-color-success-container', map).rgba, 4.5, 'success-container pair'],
    [resolveColor('--lt-color-on-warning-container', map).rgba, resolveColor('--lt-color-warning-container', map).rgba, 4.5, 'warning-container pair'],
    [resolveColor('--lt-color-inverse-on-surface', map).rgba, resolveColor('--lt-color-inverse-surface', map).rgba, 4.5, 'inverse-surface pair'],
    [resolveColor('--lt-title-gradient-from', map).rgba, aurora, 3.0, 'title-gradient-from on aurora'],
    [resolveColor('--lt-title-gradient-via', map).rgba, aurora, 3.0, 'title-gradient-via on aurora'],
    [resolveColor('--lt-title-gradient-to', map).rgba, aurora, 3.0, 'title-gradient-to on aurora'],
  ];

  const outlineRgb = resolveColor('--lt-color-outline', map).rgba;
  const inactiveDot = composite([outlineRgb[0], outlineRgb[1], outlineRgb[2], 0.72], glassContent);
  pairs.push([inactiveDot, glassContent, 3.0, 'carousel inactive dot (0.72 outline) vs glass-content']);

  const loadingBg = composite(resolveColor('--lt-shot-loading-bg', map).rgba, glassSubtle);
  const spinnerTrack = composite(resolveColor('--lt-shot-spinner-track', map).rgba, loadingBg);
  pairs.push([spinnerTrack, loadingBg, 3.0, 'carousel spinner track vs loading backdrop']);

  for (const stop of ['--lt-showcase-bg-from', '--lt-showcase-bg-to']) {
    const viewerBg = resolveColor(stop, map).rgba;
    const tagBg = composite(resolveColor('--lt-showcase-tag-bg', map).rgba, viewerBg);
    const tagFg = composite(resolveColor('--lt-showcase-tag-fg', map).rgba, tagBg);
    pairs.push([tagFg, tagBg, 4.5, `showcase tag text over ${stop}`]);
  }

  for (const [fg, bg, minRatio, desc] of pairs) {
    const ratio = contrastRatio(fg, bg);
    verifiedPairs++;
    if (ratio + 1e-6 < minRatio) {
      fail(`[${modeLabel}] WCAG contrast FAIL on ${desc}: ${ratio.toFixed(2)}:1 < ${minRatio.toFixed(1)}:1`);
    }
  }
}

// ── 8. Component Sub-Sheet Raw Color & Legacy WebView Syntax Gate ──

const componentSheets = [
  'interaction.css',
  'marketing-navigation.css',
  'marketing-carousel.css',
  'marketing-comparison.css',
  'marketing-dialog.css',
  'marketing-showcase.css',
  'marketing-actions.css',
];

for (const file of componentSheets) {
  const raw = stripComments(readFileSync(join(srcDir, file), 'utf8'));
  const rawColor = raw.match(/#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch)\s*\(/);
  if (rawColor) {
    fail(`${file} contains hardcoded color literal "${rawColor[0]}" — move to tokens`);
  }
  if (/(?:^|[;{]\s*)inset\s*:/.test(raw)) {
    fail(`${file} uses CSS "inset:" shorthand (breaks Chrome 66-86 baseline)`);
  }
}

// ── 9. TypeScript Runtime Exports & CSS Value Sync Verification ──

const distEntry = join(tokensDir, 'dist', 'index.js');
if (existsSync(distEntry)) {
  const tokenModule = await import(pathToFileURL(distEntry).href);
  const requiredExports = [
    'BRAND_TOKENS',
    'BRAND_VARS',
    'PRODUCT_RADIUS_SCALE',
    'PRODUCT_RADIUS_VARS',
    'MARKETING_RADIUS_SCALE',
    'MARKETING_RADIUS_VARS',
    'SPACE_PX',
    'SPACE_SCALE',
    'SPACE_VARS',
    'CONTAINER_SCALE',
    'CONTAINER_VARS',
    'PRODUCT_DURATION_MS',
    'PRODUCT_DURATION_VARS',
    'PRODUCT_EASE',
    'PRODUCT_EASE_VARS',
    'PRODUCT_TRANSITION_VARS',
    'PRODUCT_FOCUS_VARS',
    'INTERACTION_VARS',
    'MARKETING_DURATION_MS',
    'MARKETING_EASE',
    'MARKETING_MOTION_VARS',
  ];
  for (const exp of requiredExports) {
    if (!tokenModule[exp] || typeof tokenModule[exp] !== 'object') {
      fail(`packages/tokens/src/index.ts is missing object export "${exp}"`);
    }
  }

  const extractVarName = (expr) => expr?.match(/^var\(\s*(--[a-zA-Z0-9-]+)\s*\)$/)?.[1];

  if (tokenModule.BRAND_TOKENS && tokenModule.BRAND_VARS) {
    for (const [key, val] of Object.entries(tokenModule.BRAND_TOKENS)) {
      const varName = extractVarName(tokenModule.BRAND_VARS[key]);
      if (!varName || resolveVar(varName, lightHex)?.toLowerCase() !== String(val).toLowerCase()) {
        fail(`BRAND_TOKENS.${key} ("${val}") is out of sync with CSS ${varName}`);
      }
    }
    for (const [key, expr] of Object.entries(tokenModule.BRAND_VARS)) {
      const varName = extractVarName(expr);
      if (!varName || !lightHex.has(varName)) {
        fail(`BRAND_VARS.${key} ("${expr}") references missing brand/product CSS variable`);
      }
    }
  }

  if (tokenModule.SPACE_SCALE && tokenModule.SPACE_PX && tokenModule.SPACE_VARS) {
    for (const [key, cssVal] of Object.entries(tokenModule.SPACE_SCALE)) {
      const varName = `--lt-space-${key}`;
      if (lightHex.get(varName) !== cssVal) {
        fail(`SPACE_SCALE["${key}"] ("${cssVal}") mismatches product.css ${varName} ("${lightHex.get(varName)}")`);
      }
      if (tokenModule.SPACE_VARS[key] !== `var(${varName})`) {
        fail(`SPACE_VARS["${key}"] must equal "var(${varName})"`);
      }
      const expectedPx = String(cssVal).endsWith('rem')
        ? parseFloat(cssVal) * 16
        : parseFloat(cssVal);
      if (tokenModule.SPACE_PX[key] !== expectedPx) {
        fail(`SPACE_PX["${key}"] (${tokenModule.SPACE_PX[key]}) mismatches ${cssVal} (${expectedPx}px)`);
      }
    }
  }

  if (tokenModule.CONTAINER_SCALE && tokenModule.CONTAINER_VARS) {
    for (const [key, cssVal] of Object.entries(tokenModule.CONTAINER_SCALE)) {
      const varName = `--lt-container-${key}`;
      if (lightHex.get(varName) !== cssVal) {
        fail(`CONTAINER_SCALE.${key} ("${cssVal}") mismatches product.css ${varName}`);
      }
      if (tokenModule.CONTAINER_VARS[key] !== `var(${varName})`) {
        fail(`CONTAINER_VARS.${key} must equal "var(${varName})"`);
      }
    }
  }

  if (tokenModule.PRODUCT_RADIUS_SCALE && tokenModule.PRODUCT_RADIUS_VARS) {
    for (const [key, scaleVal] of Object.entries(tokenModule.PRODUCT_RADIUS_SCALE)) {
      const varName = extractVarName(tokenModule.PRODUCT_RADIUS_VARS[key]);
      if (!varName || !lightHex.has(varName)) {
        fail(`PRODUCT_RADIUS_VARS["${key}"] references missing product.css variable`);
        continue;
      }
      const resolved = resolveVar(varName, lightHex);
      if (key === 'segment') {
        const xsPx = parseFloat(resolveVar('--lt-radius-xs', lightHex));
        const ctrlPx = parseFloat(resolveVar('--lt-control', lightHex));
        const expected = `${Math.max(xsPx, ctrlPx - 3)}px`;
        if (scaleVal !== expected) {
          fail(`PRODUCT_RADIUS_SCALE.segment ("${scaleVal}") mismatches computed ${expected}`);
        }
      } else if (resolved !== scaleVal) {
        fail(`PRODUCT_RADIUS_SCALE["${key}"] ("${scaleVal}") mismatches product.css ${varName} ("${resolved}")`);
      }
    }
  }

  if (tokenModule.MARKETING_RADIUS_SCALE && tokenModule.MARKETING_RADIUS_VARS) {
    for (const [key, scaleVal] of Object.entries(tokenModule.MARKETING_RADIUS_SCALE)) {
      const varName = `--lt-radius-${key}`;
      if (mktLight.get(varName) !== scaleVal) {
        fail(`MARKETING_RADIUS_SCALE.${key} ("${scaleVal}") mismatches marketing.css ${varName}`);
      }
      if (tokenModule.MARKETING_RADIUS_VARS[key] !== `var(${varName})`) {
        fail(`MARKETING_RADIUS_VARS.${key} must equal "var(${varName})"`);
      }
    }
  }

  if (
    tokenModule.PRODUCT_DURATION_MS &&
    tokenModule.PRODUCT_DURATION_VARS &&
    tokenModule.PRODUCT_EASE &&
    tokenModule.PRODUCT_EASE_VARS &&
    tokenModule.PRODUCT_TRANSITION_VARS
  ) {
    for (const [key, ms] of Object.entries(tokenModule.PRODUCT_DURATION_MS)) {
      const varName = `--lt-duration-${key}`;
      if (lightHex.get(varName) !== `${ms}ms`) {
        fail(`PRODUCT_DURATION_MS.${key} (${ms}ms) mismatches product.css ${varName} ("${lightHex.get(varName)}")`);
      }
    }
    for (const [key, expr] of Object.entries(tokenModule.PRODUCT_DURATION_VARS)) {
      const varName = extractVarName(expr);
      if (!varName || !lightHex.has(varName)) {
        fail(`PRODUCT_DURATION_VARS.${key} ("${expr}") references missing product.css variable`);
      }
    }
    for (const [key, curve] of Object.entries(tokenModule.PRODUCT_EASE)) {
      const varName = extractVarName(tokenModule.PRODUCT_EASE_VARS[key]);
      if (!varName || resolveVar(varName, lightHex) !== curve) {
        fail(`PRODUCT_EASE.${key} ("${curve}") mismatches product.css ${varName}`);
      }
    }
    for (const [key, expr] of Object.entries(tokenModule.PRODUCT_TRANSITION_VARS)) {
      const varName = extractVarName(expr);
      if (!varName || !lightHex.has(varName)) {
        fail(`PRODUCT_TRANSITION_VARS.${key} ("${expr}") references missing product.css variable`);
      }
    }
  }

  if (tokenModule.PRODUCT_FOCUS_VARS) {
    for (const [key, expr] of Object.entries(tokenModule.PRODUCT_FOCUS_VARS)) {
      const varName = extractVarName(expr);
      if (!varName || !lightHex.has(varName)) {
        fail(`PRODUCT_FOCUS_VARS.${key} ("${expr}") references missing product.css variable`);
      }
    }
  }

  if (tokenModule.INTERACTION_VARS) {
    for (const [key, expr] of Object.entries(tokenModule.INTERACTION_VARS)) {
      const varName = extractVarName(expr);
      if (!varName || !lightHex.has(varName) || !mktLight.has(varName)) {
        fail(`INTERACTION_VARS.${key} ("${expr}") missing from product.css or marketing.css`);
      }
    }
  }

  if (
    tokenModule.MARKETING_DURATION_MS &&
    tokenModule.MARKETING_EASE &&
    tokenModule.MARKETING_MOTION_VARS
  ) {
    for (const [key, ms] of Object.entries(tokenModule.MARKETING_DURATION_MS)) {
      const varName = extractVarName(tokenModule.MARKETING_MOTION_VARS.duration?.[key]);
      if (!varName || mktLight.get(varName) !== `${ms}ms`) {
        fail(`MARKETING_DURATION_MS.${key} (${ms}ms) mismatches marketing.css ${varName}`);
      }
    }
    for (const [key, curve] of Object.entries(tokenModule.MARKETING_EASE)) {
      const varName = extractVarName(tokenModule.MARKETING_MOTION_VARS.ease?.[key]);
      if (!varName || mktLight.get(varName) !== curve) {
        fail(`MARKETING_EASE.${key} ("${curve}") mismatches marketing.css ${varName}`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`Token lint failed with ${errors.length} violation(s):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}

console.log(
  `Token lint passed: ${cssFiles.length} CSS sheets, ${requiredProductTokens.length} product/brand tokens, ${requiredMarketingTokens.length} marketing tokens, ${verifiedPairs} WCAG 2.2 AA contrast assertions verified.`,
);
