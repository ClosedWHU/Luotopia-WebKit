import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

/**
 * Multi-viewport real-browser responsive & container-containment gate for apps/demo/out.
 *
 * Verifies `/`, `/design/`, and `/marketing/` across 11 small, medium, and large viewports
 * (320px–1440px), multiple locales (including CJK, Russian, and Arabic RTL), light/dark themes,
 * and interactive portaled popups:
 * 1. Zero horizontal document overflow (scrollWidth <= clientWidth + 1)
 * 2. Zero viewport horizontal bleed
 * 3. Zero container bleed outside cards, surfaces, stages, sections, or contrast cards
 * 4. Zero unscrollable clipped overflow inside badges, buttons, tabs, or cards
 * 5. Zero 1-char-per-line vertical squished text columns
 * 6. Zero SVG text clipping outside SVG bounds
 * 7. Zero floating popup overflow on narrow mobile viewports
 */

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT_DIR = path.join(ROOT, 'apps', 'demo', 'out');
const SHOTS_DIR = process.env.RESPONSIVE_SHOTS_DIR || '';

if (!fs.existsSync(path.join(OUT_DIR, 'index.html'))) {
  console.error('apps/demo/out/index.html not found. Run `pnpm build` before `pnpm check:responsive`.');
  process.exit(1);
}
if (SHOTS_DIR) {
  fs.mkdirSync(SHOTS_DIR, { recursive: true });
}

async function loadPlaywright() {
  if (process.env.PLAYWRIGHT_MODULE_PATH) {
    const req = createRequire(process.env.PLAYWRIGHT_MODULE_PATH);
    return req('playwright');
  }
  return import('playwright');
}

function resolveExecutablePath() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }
  const candidates = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ];
  return candidates.find((p) => fs.existsSync(p));
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

function startServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath = path.join(rootDir, urlPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      } else if (!fs.existsSync(filePath) && fs.existsSync(`${filePath}.html`)) {
        filePath = `${filePath}.html`;
      }
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath);
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });
}

const VIEWPORTS = [
  ['320x568', 320, 568],
  ['360x800', 360, 800],
  ['375x812', 375, 812],
  ['390x844', 390, 844],
  ['430x932', 430, 932],
  ['600x900', 600, 900],
  ['768x1024', 768, 1024],
  ['900x900', 900, 900],
  ['1024x768', 1024, 768],
  ['1280x800', 1280, 800],
  ['1440x900', 1440, 900],
];

const ROUTES = ['/', '/design/', '/marketing/'];

const AUDIT_FN = () => {
  const vw = document.documentElement.clientWidth;
  const docScrollW = document.documentElement.scrollWidth;
  const bodyScrollW = document.body ? document.body.scrollWidth : vw;
  const findings = [];

  if (docScrollW > vw + 1 || bodyScrollW > vw + 1) {
    findings.push({
      kind: 'doc-overflow',
      detail: `docScrollW=${docScrollW}, bodyScrollW=${bodyScrollW}, vw=${vw}`,
    });
  }

  function describe(el) {
    const tag = el.tagName.toLowerCase();
    const id = el.id ? `#${el.id}` : '';
    const cls =
      typeof el.className === 'string' && el.className.trim()
        ? `.${el.className.trim().split(/\s+/).slice(0, 3).join('.')}`
        : '';
    const slot = el.getAttribute('data-slot') ? `[${el.getAttribute('data-slot')}]` : '';
    const txt = (el.innerText || el.textContent || '')
      .trim()
      .replace(/\s+/g, ' ')
      .slice(0, 36);
    return `${tag}${id}${cls}${slot}${txt ? ` ("${txt}")` : ''}`;
  }

  function hasHorizontalScrollAncestor(el, stopAt) {
    let cur = el.parentElement;
    while (cur && cur !== stopAt && cur !== document.body && cur !== document.documentElement) {
      const st = getComputedStyle(cur);
      if (
        (st.overflowX === 'auto' || st.overflowX === 'scroll') &&
        cur.scrollWidth >= cur.clientWidth
      ) {
        return cur;
      }
      cur = cur.parentElement;
    }
    return null;
  }

  const boxSelectors =
    '.lt-card, .lt-surface, .stage, section, article, header, nav, .lt-dialog, .lt-drawer, .lt-tabs-list, .lt-segmented, .lt-form-row, .lt-table-wrap, pre, figure, .contrast-card';

  for (const el of document.querySelectorAll('*')) {
    if (el.closest('.lt-sr-only, .sr-only, .lt-skeleton-label, .lt-table-caption')) continue;
    const st = getComputedStyle(el);
    if (st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity) === 0) {
      continue;
    }
    if (
      st.clip === 'rect(0px, 0px, 0px, 0px)' ||
      (parseFloat(st.width) <= 1 && parseFloat(st.height) <= 1 && st.overflow === 'hidden')
    ) {
      continue;
    }

    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;

    if ((r.right > vw + 1.5 || r.left < -1.5) && !hasHorizontalScrollAncestor(el, null)) {
      findings.push({
        kind: 'viewport-bleed',
        el: describe(el),
        left: Math.round(r.left),
        right: Math.round(r.right),
        width: Math.round(r.width),
        vw,
      });
    }

    const box = el.parentElement ? el.parentElement.closest(boxSelectors) : null;
    if (box && !hasHorizontalScrollAncestor(el, box)) {
      const br = box.getBoundingClientRect();
      const bst = getComputedStyle(box);
      const boxScrollX = bst.overflowX === 'auto' || bst.overflowX === 'scroll';
      if (!boxScrollX && br.width > 0 && (r.right > br.right + 2 || r.left < br.left - 2)) {
        findings.push({
          kind: 'container-bleed',
          el: describe(el),
          container: describe(box),
          overflowPx: Math.round(Math.max(r.right - br.right, br.left - r.left)),
          elRect: [Math.round(r.left), Math.round(r.right), Math.round(r.width)],
          boxRect: [Math.round(br.left), Math.round(br.right), Math.round(br.width)],
        });
      }
    }

    if (
      (el.matches(boxSelectors) ||
        el.matches(
          "button, a, [role='tab'], [role='radio'], [role='combobox'], .lt-badge, .lt-pagination, .lt-breadcrumbs, table, pre, code",
        )) &&
      el.scrollWidth > el.clientWidth + 2 &&
      st.overflowX !== 'auto' &&
      st.overflowX !== 'scroll' &&
      st.textOverflow !== 'ellipsis'
    ) {
      findings.push({
        kind: 'clipped-overflow',
        el: describe(el),
        scrollW: el.scrollWidth,
        clientW: el.clientWidth,
        overflowX: st.overflowX,
      });
    }

    const directText = Array.from(el.childNodes)
      .filter((n) => n.nodeType === Node.TEXT_NODE)
      .map((n) => (n.textContent || '').trim())
      .join('');
    if (directText.length >= 3 && r.width > 0 && r.width < 44 && r.height > r.width * 2.2) {
      findings.push({
        kind: 'vertical-squished-text',
        el: describe(el),
        w: Math.round(r.width),
        h: Math.round(r.height),
        text: directText.slice(0, 24),
      });
    }

    if (el.tagName.toLowerCase() === 'svg' && r.width > 40 && r.height > 40) {
      for (const t of el.querySelectorAll('text')) {
        const tr = t.getBoundingClientRect();
        if (
          tr.width > 0 &&
          (tr.left < r.left - 2 ||
            tr.right > r.right + 2 ||
            tr.top < r.top - 2 ||
            tr.bottom > r.bottom + 2)
        ) {
          findings.push({
            kind: 'svg-text-clipped',
            svg: describe(el),
            text: (t.textContent || '').trim(),
            textRect: [
              Math.round(tr.left),
              Math.round(tr.right),
              Math.round(tr.top),
              Math.round(tr.bottom),
            ],
            svgRect: [
              Math.round(r.left),
              Math.round(r.right),
              Math.round(r.top),
              Math.round(r.bottom),
            ],
          });
        }
      }
    }
  }

  return { vw, docScrollW, bodyScrollW, findings };
};

async function main() {
  const { chromium } = await loadPlaywright();
  const executablePath = resolveExecutablePath();
  const { server, port } = await startServer(OUT_DIR);
  const browser = await chromium.launch({
    ...(executablePath ? { executablePath } : {}),
    headless: true,
  });

  const failures = [];

  try {
    for (const route of ROUTES) {
      for (const [label, w, h] of VIEWPORTS) {
        const ctx = await browser.newContext({
          viewport: { width: w, height: h },
          deviceScaleFactor: 2,
        });
        const page = await ctx.newPage();
        await page.goto(`http://127.0.0.1:${port}${route}`, { waitUntil: 'networkidle' });

        const res = await page.evaluate(AUDIT_FN);
        if (res.findings.length > 0) {
          failures.push({ route, viewport: label, locale: 'default', issues: res.findings });
        }

        if (SHOTS_DIR && ['320x568', '375x812', '768x1024', '1024x768', '1280x800'].includes(label)) {
          const slug = route.replace(/\//g, '') || 'home';
          await page.screenshot({
            path: path.join(SHOTS_DIR, `after_${slug}_${label}.png`),
            fullPage: true,
          });
          if (label === '375x812' && (route === '/' || route === '/design/')) {
            const totalH = await page.evaluate(() => document.documentElement.scrollHeight);
            let idx = 0;
            for (let y = 0; y < totalH && idx < 6; y += 760, idx++) {
              await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
              await page.screenshot({
                path: path.join(SHOTS_DIR, `after_slice_${slug}_375_part${idx}.png`),
              });
            }
            await page.evaluate(() => window.scrollTo(0, 0));
          }
        }

        // Stress-test multi-locale & RTL + dark mode on mobile (320px & 375px) for /design/ and /
        if ((route === '/design/' || route === '/') && ['320x568', '375x812'].includes(label)) {
          for (const locale of ['zh-CN', 'ru', 'ar']) {
            await page.evaluate((loc) => {
              localStorage.setItem('webkit.guide.locale', loc);
              localStorage.setItem('webkit.guide.theme', 'dark');
            }, locale);
            await page.reload({ waitUntil: 'networkidle' });
            const locRes = await page.evaluate(AUDIT_FN);
            if (locRes.findings.length > 0) {
              failures.push({ route, viewport: label, locale: `${locale}/dark`, issues: locRes.findings });
            }
          }
        }

        // Test interactive popups on narrow mobile viewports
        if (route === '/' && ['320x568', '375x812'].includes(label)) {
          await page.evaluate(() => {
            localStorage.setItem('webkit.guide.locale', 'en');
            localStorage.setItem('webkit.guide.theme', 'light');
          });
          await page.reload({ waitUntil: 'networkidle' });
          const triggers = await page
            .locator("[aria-haspopup='listbox'], [aria-haspopup='menu'], [data-slot='lt-popover-trigger']")
            .all();
          for (let i = 0; i < Math.min(triggers.length, 10); i++) {
            const trig = triggers[i];
            if (!(await trig.isVisible())) continue;
            await trig.scrollIntoViewIfNeeded();
            await trig.click({ force: true });
            const bad = await page.evaluate((vw) => {
              const openEls = document.querySelectorAll(
                "[role='listbox'], [role='menu'], [data-slot='lt-popover-content'], [data-slot='lt-select-popover'], [data-slot='lt-combobox-popover'], .lt-choice-list",
              );
              const out = [];
              for (const el of openEls) {
                const st = getComputedStyle(el);
                if (st.display === 'none' || st.visibility === 'hidden') continue;
                const r = el.getBoundingClientRect();
                if (r.width > 0 && (r.left < -1.5 || r.right > vw + 1.5)) {
                  out.push({
                    slot: el.getAttribute('data-slot') || el.className,
                    left: Math.round(r.left),
                    right: Math.round(r.right),
                    vw,
                  });
                }
              }
              return out;
            }, w);
            if (bad.length > 0) {
              failures.push({ route, viewport: label, locale: `popup#${i}`, issues: bad });
            }
            await page.keyboard.press('Escape');
          }
        }

        await ctx.close();
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  if (failures.length > 0) {
    console.error(`Responsive gate failed with ${failures.length} viewport/route failure(s):`);
    for (const f of failures) {
      console.error(`  [${f.route} @ ${f.viewport} (${f.locale})] ${f.issues.length} issue(s):`);
      for (const issue of f.issues.slice(0, 10)) {
        console.error(`    - ${JSON.stringify(issue)}`);
      }
    }
    process.exit(1);
  }

  console.log(
    `Responsive gate passed: ${ROUTES.length} routes × ${VIEWPORTS.length} viewports (320px–1440px) + multi-locale (zh-CN, ru, ar RTL, dark) + popup containment — 0 overflow or clipping issues.`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
