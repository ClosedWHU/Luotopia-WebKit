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
                    @closedwhu/luotopia-webkit@0.8.0
                  </Badge>
                  <span>React 19 · OKLCH Four-Tier Elevation · Zero Native Popups</span>
                </div>
                <h1>Luotopia Design System &amp; Data-Viz Workbench</h1>
                <p className="lead">
                  Calibrated campus workspace primitives, top-layer accessible overlays, and zero-dependency
                  SVG data visualization components built for Wuhan University web applications.
                </p>
              </div>
              <nav className="links" aria-label="Quick links">
                <LinkButton href="/design/">
                  Living Style Guide (<Verbatim mono>/design</Verbatim>)
                </LinkButton>
                <LinkButton variant="soft" href="#setup">
                  Setup &amp; RSC
                </LinkButton>
                <LinkButton variant="subtle" href="/marketing/">
                  Astro Marketing Demo
                </LinkButton>
              </nav>
            </div>
            <WorkbenchBento />
          </section>

          <section id="setup" tabIndex={-1}>
            <h2>Setup, RSC Boundaries &amp; Cross-Subdomain Sync</h2>
            <p>
              Pure presentational primitives and SVG data-viz components (<code>BrandMark</code>,{' '}
              <code>Surface</code>, <code>Button</code>, <code>Card</code>, <code>Badge</code>,{' '}
              <code>StatusBanner</code>, <code>DataTable</code>, <code>Skeleton</code>,{' '}
              <code>EmptyState</code>, <code>ScoreHero</code>, <code>RadarChart</code>,{' '}
              <code>DimensionBar</code>, <code>DistributionBars</code>, <code>Timeline</code>,{' '}
              <code>ThemeScript</code>) execute cleanly in React Server Components without{' '}
              <code>&apos;use client&apos;</code> serialization overhead.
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
            <h2>Four-Tier OKLCH Elevation &amp; Workspace Typography</h2>
            <p>
              Light mode lifts pure white <code>--lt-surface</code> cards cleanly off mineral cool-slate{' '}
              <code>--lt-canvas</code>, while dark mode steps strictly across{' '}
              <code>
                --lt-surface-inset → --lt-canvas → --lt-surface → --lt-surface-subtle →
                --lt-surface-raised
              </code>{' '}
              with optical hairline borders and crisp <code>3.1:1–3.35:1</code>{' '}
              <code>--lt-input</code> boundaries. Visit <a href="/design/">/design</a> for live WCAG
              contrast ratios and scoped theme containers.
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
                <span className="type-h2">选课评价与四维雷达 · Evaluation Analytics</span>
                <small>18px / 26px · 600 cap</small>
              </div>
              <div>
                <span className="type-body">
                  All UI font weights cap at 600 so multi-stroke CJK characters remain sharp at 14px–15px.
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
            <h2>Data-Viz Primitives, MediaGrid &amp; Lightbox</h2>
            <p>
              Render multi-axis course radars, half-star ratings, grade interval histograms, session
              timelines, and keyboard-navigable photo lightboxes with zero third-party chart bundles.
            </p>
            <DataVizShowcase />
          </section>

          <section id="selects" tabIndex={-1}>
            <h2>Custom Select &amp; Searchable Combobox (Zero Native &lt;select&gt;)</h2>
            <p>
              Top-layer portaled listboxes automatically flip on viewport collision, reserve 12px end
              padding around a rotating 16px vector chevron, and support grouped options, descriptions,
              and keyboard typeahead.
            </p>
            <SelectAndComboboxDemo />
          </section>

          <section id="tabs-nav" tabIndex={-1}>
            <h2>Tabs (Pill &amp; Line), Pagination, Breadcrumbs &amp; Accordion</h2>
            <p>
              Use <code>variant=&quot;pill&quot;</code> for local view/chart switches and{' '}
              <code>variant=&quot;line&quot;</code> for section navigation, paired with accessible{' '}
              <code>Pagination</code>, RTL-aware <code>Breadcrumbs</code>, and zero-<code>&lt;details&gt;</code>{' '}
              <code>Accordion</code> disclosures.
            </p>
            <TabsAndNavigationDemo />
          </section>

          <section id="overlays" tabIndex={-1}>
            <h2>DropdownMenu, Popover, Tooltip, Collapsible &amp; Drawer</h2>
            <p>
              Consecutive hover triggers share a warm-handoff timer on <code>Tooltip</code>, while{' '}
              <code>Drawer</code> slides over a <code>blur(8px)</code> backdrop with focus restoration.
            </p>
            <OverlaysDemo />
          </section>

          <section id="button" tabIndex={-1}>
            <h2>Button, LinkButton &amp; IconButton (Constant-Width Busy State)</h2>
            <p>
              <code>Button</code> and <code>IconButton</code> share flush <code>32px / 36px / 44px</code>{' '}
              control heights and center their <code>busy</code> loading spinner in an overlay without
              shifting button width.
            </p>
            <Buttons />
          </section>

          <section id="profile" tabIndex={-1}>
            <h2>Compound Card, Avatar, AvatarGroup &amp; Badge</h2>
            <p>
              Compose <code>CardHeader</code>, <code>CardTitle</code>, <code>CardDescription</code>,{' '}
              <code>CardAction</code>, <code>CardContent</code>, and <code>CardFooter</code> on an
              opaque <code>12px</code> surface.
            </p>
            <Profile />
          </section>

          <section id="field" tabIndex={-1}>
            <h2>TextField &amp; Actionable Validation</h2>
            <p>
              Clear the input or exceed 28 characters to inspect multi-channel error feedback (
              <code>role=&quot;alert&quot;</code> + semantic icon + recovery guidance).
            </p>
            <FieldDemo />
          </section>

          <section id="controls" tabIndex={-1}>
            <h2>Switch, RadioGroup, Custom Checkbox, TagInput &amp; SegmentedControl</h2>
            <p>
              Every selection control resets browser native appearance in favor of crisp vector marks
              and roving WAI-ARIA keyboard navigation.
            </p>
            <FormControls />
          </section>

          <section id="table" tabIndex={-1}>
            <h2>DataTable, Verbatim &amp; Kbd</h2>
            <p>
              Outer rounded container clips horizontal scrollbars cleanly, numeric columns enforce{' '}
              <code>tabular-nums</code>, and <code>Verbatim</code> protects identifiers from machine
              translation.
            </p>
            <DataTableDemo />
          </section>

          <section id="dialog" tabIndex={-1}>
            <h2>Dialog, AlertDialog &amp; Top-Layer Toaster</h2>
            <p>
              <code>html &#123; scrollbar-gutter: stable &#125;</code> prevents 15px horizontal layout
              shifts when modal dialogs lock page scroll, and root <code>Toaster</code> stays promoted
              above newly opened dialogs without stealing keyboard focus.
            </p>
            <Dialogs />
          </section>

          <section id="loading" tabIndex={-1}>
            <h2>Composable Skeleton System &amp; Wireframe-Free EmptyState</h2>
            <p>
              <code>Skeleton</code> honors <code>rows</code> and <code>columns</code> across all five
              variants with <code>media=&quot;none&quot;</code> by default, and <code>EmptyState</code>{' '}
              replaces dashed placeholder wireframes with a calm dual-tone medallion tray.
            </p>
            <Loading />
          </section>

          <section id="feedback" tabIndex={-1}>
            <h2>StatusBanner, Feedback &amp; RetryNotice</h2>
            <p>
              Pair persistent <code>StatusBanner</code> notices for moderation or account alerts with
              actionable <code>RetryNotice</code> recovery buttons.
            </p>
            <Retry />
          </section>

          <section id="choices" tabIndex={-1}>
            <h2>ChoiceMenu (11 Locales + Viewport Collision Flip)</h2>
            <p>
              Elastic menu sizing prevents truncation across Russian, Spanish, Vietnamese, and CJK,
              keeps open while dragging scrollbars, and mirrors automatically in Arabic RTL.
            </p>
            <div className="stage">
              <Preferences />
            </div>
          </section>

          <section id="theme" tabIndex={-1}>
            <h2>ThemeProvider &amp; Zero-Native ThemeSelector</h2>
            <p>
              Synchronizes <code>auto | light | dark</code> across <code>localStorage</code> and
              cross-subdomain cookies with zero first-frame hydration flash.
            </p>
            <ThemeSample />
          </section>

          <section id="language" tabIndex={-1}>
            <h2>LocaleProvider, LanguageSelector &amp; RTL Direction</h2>
            <p>
              Switch to <strong>العربية (RTL)</strong> to verify automatic{' '}
              <code>dir=&quot;rtl&quot;</code> mirroring across tabs, switches, breadcrumbs, and drawers.
            </p>
            <Language />
          </section>

          <section id="hooks" tabIndex={-1}>
            <h2>Hooks</h2>
            <h3>usePreference, useDialog &amp; useFloatingPosition</h3>
            <p>
              Synchronize validated preferences with <code>useSyncExternalStore</code>, trap modal focus
              with <code>useDialog</code>, and anchor collision-aware popovers with{' '}
              <code>useFloatingPosition</code>.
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
