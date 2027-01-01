import { LinkButton, Verbatim } from '@closedwhu/luotopia-webkit';
import { Code, DemoHeader, Index } from './guide';
import {
  Buttons,
  DataTableDemo,
  Density,
  Dialogs,
  Field,
  FormControls,
  Language,
  Loading,
  Preferences,
  Profile,
  Retry,
  ThemeSample,
} from './examples';

function Landscape() {
  return (
    <svg
      aria-hidden="true"
      className="landscape"
      viewBox="0 0 880 235"
      preserveAspectRatio="xMidYMax slice"
    >
      <circle cx="652" cy="108" r="56" fill="var(--lt-cat-7)" opacity="0.35" />
      <path
        fill="var(--lt-cat-3)"
        opacity="0.32"
        d="M0 164 Q150 92 330 146 T600 134 T880 68 V235 H0Z"
      />
      <path
        fill="var(--lt-cat-1)"
        opacity="0.38"
        d="M0 122 Q130 114 244 157 T522 166 T730 126 T880 79 V235 H0Z"
      />
      <path
        fill="var(--lt-primary)"
        opacity="0.45"
        d="M0 194 Q138 138 332 183 T640 175 T880 144 V235 H0Z"
      />
    </svg>
  );
}

const SWATCH_TOKENS = [
  'canvas',
  'surface',
  'surface-subtle',
  'surface-inset',
  'ink',
  'muted',
  'primary',
  'accent-link',
  'secondary',
  'tint',
  'border',
  'input',
  'success',
  'warning',
  'error',
  'danger-fill',
] as const;

export default function Page() {
  return (
    <>
      <a className="skip" href="#overview">
        Skip to main content
      </a>
      <DemoHeader active="guide" />
      <div className="wrap layout">
        <Index />
        <main>
          <section id="overview" tabIndex={-1}>
            <div className="cover">
              <Landscape />
              <span className="eyebrow">Luotopia · React 19 · OKLCH Semantic Tokens</span>
              <h1>Luotopia WebKit</h1>
              <p className="lead">
                High-density campus workspace primitives, RSC-safe subpaths, open{' '}
                <code>data-slot</code> styling, and independent Astro marketing components. Right-click
                the top-left brand mark for token quick access.
              </p>
              <nav className="links" aria-label="Quick links">
                <LinkButton href="/design/">
                  Open Living Style Guide (<Verbatim mono>/design</Verbatim>)
                </LinkButton>
                <LinkButton variant="soft" href="#setup">
                  Set up WebKit
                </LinkButton>
                <LinkButton variant="subtle" href="/marketing/">
                  Astro Marketing Demo
                </LinkButton>
              </nav>
            </div>
          </section>

          <section id="setup" tabIndex={-1}>
            <h2>Setup &amp; RSC Boundaries</h2>
            <p>
              Install WebKit with React 19 and React DOM 19. Pure presentational primitives (
              <code>Button</code>, <code>LinkButton</code>, <code>IconButton</code>,{' '}
              <code>Card</code>, <code>Badge</code>, <code>DataTable</code>, <code>Skeleton</code>,{' '}
              <code>EmptyState</code>, <code>Kbd</code>, <code>Verbatim</code>,{' '}
              <code>ThemeScript</code>) carry zero client boundary overhead in React Server
              Components.
            </p>
            <Code language="shell">pnpm add @closedwhu/luotopia-webkit</Code>
            <p>
              Place <code>ThemeScript</code> in <code>&lt;head&gt;</code> alongside{' '}
              <code>suppressHydrationWarning</code> to prevent dark-mode FOUC, and mount{' '}
              <code>Toaster</code> once at the root so transient notifications float in the top
              layer above modal dialogs.
            </p>
            <Code>{`import '@closedwhu/luotopia-webkit/styles.css';
import { ThemeScript, Toaster } from '@closedwhu/luotopia-webkit';
import { ThemeProvider } from '@closedwhu/luotopia-webkit/theme';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head><ThemeScript storageKey="lt-theme" /></head>
      <body>
        <ThemeProvider storageKey="lt-theme">
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}`}</Code>
          </section>

          <section id="tokens" tabIndex={-1}>
            <h2>OKLCH Tokens &amp; Workspace Typography</h2>
            <p>
              Switch between Light, Dark, and System in the top bar. Dark mode redraws the 12-step
              Luojia Slate scale, splits solid button <code>--lt-primary</code> from high-contrast{' '}
              <code>--lt-accent-link</code>, and separates structural <code>--lt-border</code> from{' '}
              <code>&gt;= 3:1</code> <code>--lt-input</code> boundaries. Visit{' '}
              <a href="/design/">/design</a> for live computed WCAG contrast ratios.
            </p>
            <div className="palette">
              {SWATCH_TOKENS.map((name) => (
                <div className="palette-chip" key={name}>
                  <span
                    className="palette-swatch"
                    style={{ backgroundColor: `var(--lt-${name})` }}
                  />
                  <code translate="no">--lt-{name}</code>
                </div>
              ))}
            </div>
            <div className="type-sheet">
              <div>
                <span className="type-h1">珞珈校园工作台 · Campus Workspace</span>
                <small>24px / 32px · 600 cap</small>
              </div>
              <div>
                <span className="type-h2">课程给分评价与开放数据 · Open Data</span>
                <small>18px / 26px · 600 cap</small>
              </div>
              <div>
                <span className="type-body">
                  All UI weights cap at 600 so multi-stroke CJK characters stay crisp at 14px–15px.
                </span>
                <small>14px / 22px · 400</small>
              </div>
              <div>
                <span className="type-meta" translate="no">
                  GET /api/v1/dining/spots · X-Api-Key · 99.98%
                </span>
                <small>12px / 18px · 500 mono</small>
              </div>
            </div>
            <Code language="css">{`@import '@closedwhu/luotopia-tokens/product.css';

.workspace {
  font: 0.875rem/1.5714 var(--lt-font);
  color: var(--lt-canvas-foreground);
  background-color: var(--lt-canvas);
}`}</Code>
          </section>

          <section id="button" tabIndex={-1}>
            <h2>Button, LinkButton &amp; IconButton</h2>
            <p>
              Buttons default to <code>type=&quot;button&quot;</code>, use <code>500</code> medium
              weight, and transition explicit paint properties in <code>160ms</code>.{' '}
              <code>IconButton</code> enforces <code>aria-label</code> in TypeScript and guarantees{' '}
              <code>32px</code> desktop / <code>44px</code> touch hit areas.
            </p>
            <Buttons />
          </section>

          <section id="profile" tabIndex={-1}>
            <h2>Compound Card, Avatar &amp; Badge</h2>
            <p>
              Compose <code>CardHeader</code>, <code>CardTitle</code>, <code>CardDescription</code>,{' '}
              <code>CardAction</code>, <code>CardContent</code>, and <code>CardFooter</code> on an
              opaque <code>12px</code> surface without boolean prop sprawl.
            </p>
            <Profile />
          </section>

          <section id="field" tabIndex={-1}>
            <h2>TextField &amp; Actionable Validation</h2>
            <p>
              Clear the input or exceed 28 characters to inspect multi-channel error feedback (
              <code>role=&quot;alert&quot;</code> + semantic icon + actionable recovery guidance)
              and compound <code>:focus-within</code> double focus rings.
            </p>
            <Field />
            <Code>{`import { TextField } from '@closedwhu/luotopia-webkit';

<TextField label="API credential label" value={label}
  onChange={event => setLabel(event.target.value)}
  hint="Shown in audit logs alongside X-Api-Key prefix."
  error={!label.trim() ? 'Enter a descriptive key label so you can revoke it later.' : undefined} />`}</Code>
          </section>

          <section id="controls" tabIndex={-1}>
            <h2>Form Controls &amp; N-Column SegmentedControl</h2>
            <p>
              All form inputs draw boundaries with <code>--lt-input</code> (<code>&gt;= 3:1</code>{' '}
              WCAG 2.2 AA contrast). <code>SegmentedControl</code> auto-flows 2, 3, or more equal
              columns, and <code>PasswordField</code> centers built-in SVG visibility toggles inside{' '}
              <code>.lt-input-group</code>.
            </p>
            <FormControls />
          </section>

          <section id="table" tabIndex={-1}>
            <h2>DataTable, Verbatim &amp; Kbd</h2>
            <p>
              Toggle between <code>compact</code> (<code>36px</code> rows) and{' '}
              <code>comfortable</code> (<code>48px</code> rows). Outer borders are drawn once,
              numeric columns enable <code>tabular-nums</code>, and <code>Verbatim</code> applies{' '}
              <code>translate=&quot;no&quot;</code>.
            </p>
            <DataTableDemo />
          </section>

          <section id="dialog" tabIndex={-1}>
            <h2>Dialog, AlertDialog &amp; Top-Layer Toaster</h2>
            <p>
              <code>AlertDialog</code> (<code>ConfirmDialog</code>) exposes{' '}
              <code>role=&quot;alertdialog&quot;</code> and focuses Cancel first for destructive
              operations. Lightweight deletions offer a 5-second undo window via the root{' '}
              <code>Toaster</code>.
            </p>
            <Dialogs />
          </section>

          <section id="loading" tabIndex={-1}>
            <h2>LoadingIndicator, Zero-CLS Skeleton &amp; EmptyState</h2>
            <p>
              Match incoming content geometry with <code>table</code>, <code>list</code>,{' '}
              <code>detail</code>, <code>form</code>, or <code>card</code> skeletons, and replace
              dead-end blank views with <code>EmptyState</code> recovery actions.
            </p>
            <Loading />
          </section>

          <section id="feedback" tabIndex={-1}>
            <h2>Feedback &amp; RetryNotice</h2>
            <p>
              Inline status banners pair semantic subtle fills with status icons and actionable
              recovery controls. Empty <code>Feedback</code> mounts stay hidden without adding grid
              gaps.
            </p>
            <Retry />
          </section>

          <section id="choices" tabIndex={-1}>
            <h2>ChoiceMenu (11 Locales + Responsive Sheet)</h2>
            <p>
              Elastic menu sizing prevents truncation across Russian, Spanish, Vietnamese, and CJK,
              while logical CSS properties mirror automatically in Arabic RTL. At{' '}
              <code>&lt;= 760px</code>, choices open in an accessible modal sheet.
            </p>
            <div className="stage">
              <Preferences />
            </div>
          </section>

          <section id="theme" tabIndex={-1}>
            <h2>ThemeProvider &amp; ThemeSelector</h2>
            <p>
              Synchronizes <code>data-theme</code>, <code>.dark</code>, and{' '}
              <code>color-scheme</code> across tabs with optional <code>storageKey</code> and{' '}
              <code>cookieName</code> persistence.
            </p>
            <ThemeSample />
          </section>

          <section id="language" tabIndex={-1}>
            <h2>LocaleProvider &amp; RTL Direction</h2>
            <p>
              Switch to <strong>العربية (RTL)</strong> to verify automatic{' '}
              <code>dir=&quot;rtl&quot;</code> mirroring and clean restoration back to LTR locales.
            </p>
            <Language />
          </section>

          <section id="hooks" tabIndex={-1}>
            <h2>Hooks</h2>
            <h3>usePreference &amp; useDialog</h3>
            <p>
              Persist validated preferences across tabs with <code>usePreference</code>, and manage
              modal top-layer focus trapping and restoration (including{' '}
              <code>details &gt; summary</code>) with <code>useDialog</code>.
            </p>
            <Density />
          </section>

          <footer>
            <span>
              <Verbatim>Luotopia WebKit</Verbatim> · MIT
            </span>
            <div className="row">
              <a href="/design/">Living Style Guide (/design)</a>
              <a href="#overview">Back to top</a>
            </div>
          </footer>
        </main>
      </div>
    </>
  );
}
