import { Badge, LinkButton, Verbatim } from '@closedwhu/luotopia-webkit';
import { Code, DemoHeader, Index } from './guide';
import {
  Buttons,
  DataTableDemo,
  DataVizShowcase,
  Density,
  Dialogs,
  FieldDemo,
  FormControls,
  Language,
  Loading,
  OverlaysDemo,
  Preferences,
  Profile,
  Retry,
  SelectAndComboboxDemo,
  TabsAndNavigationDemo,
  ThemeSample,
  WorkbenchBento,
} from './examples';

const SWATCH_TOKENS = [
  'canvas',
  'surface',
  'surface-subtle',
  'surface-inset',
  'surface-raised',
  'ink',
  'muted',
  'primary',
  'accent-link',
  'secondary',
  'tint',
  'border-strong',
  'input',
  'success',
  'warning',
  'error',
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
            <div className="workbench-header">
              <div className="workbench-intro">
                <div className="workbench-meta">
                  <Badge variant="primary" mono>
                    @closedwhu/luotopia-webkit@0.9.1
                  </Badge>
                  <span>React 19 · Astro</span>
                </div>
                <h1>Luotopia WebKit</h1>
                <p className="lead">
                  React 19 UI components, SVG charts, and OKLCH design tokens for Wuhan University
                  web applications.
                </p>
              </div>
              <nav className="links" aria-label="Quick links">
                <LinkButton href="/design/">Design Tokens</LinkButton>
                <LinkButton variant="soft" href="#setup">
                  Installation
                </LinkButton>
                <LinkButton variant="subtle" href="/marketing/">
                  Marketing Surfaces
                </LinkButton>
              </nav>
            </div>
            <WorkbenchBento />
          </section>

          <section id="setup" tabIndex={-1}>
            <h2>Installation &amp; Setup</h2>
            <p>
              Import the stylesheet once at the application root and wrap pages with{' '}
              <code>ThemeProvider</code>, <code>LocaleProvider</code>, and <code>Toaster</code>.
              Presentational primitives and charts run in React Server Components; stateful controls
              include <code>&apos;use client&apos;</code>.
            </p>
            <Code language="shell">pnpm add @closedwhu/luotopia-webkit @closedwhu/luotopia-tokens</Code>
            <Code>{`import '@closedwhu/luotopia-webkit/styles.css';
import { ThemeScript, Toaster } from '@closedwhu/luotopia-webkit';
import { ThemeProvider } from '@closedwhu/luotopia-webkit/theme';
import { LocaleProvider } from '@closedwhu/luotopia-webkit/i18n';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <ThemeScript storageKey="lt-theme" cookieName="lt_theme" />
      </head>
      <body>
        <ThemeProvider storageKey="lt-theme" cookieName="lt_theme" cookieDomain=".whu.sb">
          <LocaleProvider locales={LOCALES} storageKey="lt-locale" cookieName="lt_locale" cookieDomain=".whu.sb">
            {children}
            <Toaster />
          </LocaleProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}`}</Code>
          </section>

          <section id="tokens" tabIndex={-1}>
            <h2>Color Tokens &amp; Typography</h2>
            <p>
              Semantic surface, text, border, and status tokens adapt automatically between light
              and dark themes. See <a href="/design/">Design Tokens</a> for the 12-step neutral
              scale and live WCAG contrast ratios.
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
                <small>24px / 32px · 600</small>
              </div>
              <div>
                <span className="type-h2">选课评价与四维雷达 · Evaluation Analytics</span>
                <small>18px / 26px · 600</small>
              </div>
              <div>
                <span className="type-body">
                  武汉大学计算机学院 2026 秋季学期课程评价与选课参考 · Bilingual body copy at 14px.
                </span>
                <small>14px / 22px · 400</small>
              </div>
              <div>
                <span className="type-meta" translate="no">
                  GET /api/v1/courses/CS3021 · X-Api-Key · 99.98%
                </span>
                <small>12px / 18px · 500 mono</small>
              </div>
            </div>
          </section>

          <section id="dataviz" tabIndex={-1}>
            <h2>Data Visualization &amp; MediaGrid</h2>
            <DataVizShowcase />
          </section>

          <section id="selects" tabIndex={-1}>
            <h2>Select &amp; Combobox</h2>
            <p>
              Use <code>Select</code> for fixed option lists and <code>Combobox</code> when users
              need keyword filtering across larger catalogs.
            </p>
            <SelectAndComboboxDemo />
          </section>

          <section id="tabs-nav" tabIndex={-1}>
            <h2>Tabs, Pagination, Breadcrumbs &amp; Accordion</h2>
            <p>
              Use <code>variant=&quot;pill&quot;</code> for local view switches and{' '}
              <code>variant=&quot;line&quot;</code> for content sections.
            </p>
            <TabsAndNavigationDemo />
          </section>

          <section id="overlays" tabIndex={-1}>
            <h2>DropdownMenu, Popover, Tooltip, Collapsible &amp; Drawer</h2>
            <p>
              Use <code>DropdownMenu</code> for action lists, <code>Popover</code> for inline
              settings, <code>Tooltip</code> for icon hints, and <code>Drawer</code> for side detail
              panels.
            </p>
            <OverlaysDemo />
          </section>

          <section id="button" tabIndex={-1}>
            <h2>Button, LinkButton &amp; IconButton</h2>
            <p>
              Use <code>Button</code> for actions, <code>LinkButton</code> for navigation links, and{' '}
              <code>IconButton</code> (requires <code>aria-label</code>) for icon-only actions.
            </p>
            <Buttons />
          </section>

          <section id="profile" tabIndex={-1}>
            <h2>Card, Avatar, AvatarGroup &amp; Badge</h2>
            <Profile />
          </section>

          <section id="field" tabIndex={-1}>
            <h2>Input, TextField &amp; Adaptive Focus Tones</h2>
            <p>
              Focus borders and outer rings adapt automatically to control tone (
              <code>default</code> blue, <code>warning</code> amber, <code>danger</code> red, and{' '}
              <code>success</code> emerald). Focus each field below or rename the duplicate key to
              preview live validation transitions.
            </p>
            <FieldDemo />
          </section>

          <section id="controls" tabIndex={-1}>
            <h2>Switch, RadioGroup, Checkbox, TagInput &amp; SegmentedControl</h2>
            <FormControls />
          </section>

          <section id="table" tabIndex={-1}>
            <h2>DataTable, Verbatim &amp; Kbd</h2>
            <p>
              Pass <code>numeric</code> on number cells for tabular alignment, and wrap paths or
              identifiers in <code>Verbatim</code> to skip browser translation.
            </p>
            <DataTableDemo />
          </section>

          <section id="dialog" tabIndex={-1}>
            <h2>Dialog, AlertDialog &amp; Toaster</h2>
            <p>
              Use <code>Dialog</code> for modal forms, <code>AlertDialog</code> for destructive
              confirmations, and <code>toast()</code> for transient notifications with optional undo
              actions.
            </p>
            <Dialogs />
          </section>

          <section id="loading" tabIndex={-1}>
            <h2>Skeleton, LoadingIndicator &amp; EmptyState</h2>
            <p>
              Match <code>Skeleton</code> variants (<code>list</code>, <code>card</code>,{' '}
              <code>detail</code>, <code>table</code>, <code>form</code>) to the incoming layout,
              and use <code>EmptyState</code> when a view has no items yet.
            </p>
            <Loading />
          </section>

          <section id="feedback" tabIndex={-1}>
            <h2>StatusBanner, Feedback &amp; RetryNotice</h2>
            <p>
              Use <code>StatusBanner</code> for section notices, <code>Feedback</code> for inline
              status changes, and <code>RetryNotice</code> for failed requests.
            </p>
            <Retry />
          </section>

          <section id="choices" tabIndex={-1}>
            <h2>ChoiceMenu</h2>
            <p>
              Single-select menu for toolbar preferences; renders an anchored popover on desktop and
              a modal dialog on narrow screens.
            </p>
            <div className="stage">
              <Preferences />
            </div>
          </section>

          <section id="theme" tabIndex={-1}>
            <h2>ThemeProvider &amp; ThemeSelector</h2>
            <p>
              Persists system, light, and dark theme preferences across <code>localStorage</code>{' '}
              and shared subdomain cookies.
            </p>
            <ThemeSample />
          </section>

          <section id="language" tabIndex={-1}>
            <h2>LocaleProvider &amp; LanguageSelector</h2>
            <p>
              Select <strong>العربية (RTL)</strong> to preview right-to-left layout mirroring.
            </p>
            <Language />
          </section>

          <section id="hooks" tabIndex={-1}>
            <h2>Hooks</h2>
            <p>
              <code>usePreference</code> persists storage and cookie settings,{' '}
              <code>useDialog</code> manages modal <code>&lt;dialog&gt;</code> focus, and{' '}
              <code>useFloatingPosition</code> anchors popovers within the viewport.
            </p>
            <Density />
          </section>

          <footer>
            <span>
              <Verbatim>Luotopia WebKit</Verbatim> · MIT
            </span>
            <div className="row">
              <a href="/design/">Design Tokens</a>
              <a href="#overview">Back to top</a>
            </div>
          </footer>
        </main>
      </div>
    </>
  );
}
