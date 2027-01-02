'use client';

import { useEffect } from 'react';
import { Badge, LinkButton, Verbatim } from '@closedwhu/luotopia-webkit';
import { formatNodes, useDemoCopy } from '../i18n/client';
import type { BuildInfo } from '../lib/build-info';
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
import { DemoFooter } from './footer';
import { Code, DemoHeader, Index, SkipLink } from './guide';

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

const INSTALL_SNIPPET = `import '@closedwhu/luotopia-webkit/styles.css';
import { LocaleScript, ThemeScript, Toaster } from '@closedwhu/luotopia-webkit';
import { ThemeProvider } from '@closedwhu/luotopia-webkit/theme';
import { LocaleProvider } from '@closedwhu/luotopia-webkit/i18n';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hans" suppressHydrationWarning>
      <head>
        <ThemeScript storageKey="lt-theme" cookieName="lt-theme" />
        <LocaleScript locales={LOCALES} defaultLocale="zh-Hans" detectBrowserLocale storageKey="lt-locale" cookieName="lt-locale" />
      </head>
      <body>
        <ThemeProvider storageKey="lt-theme" cookieName="lt-theme" cookieDomain=".whu.sb">
          <LocaleProvider
            locales={LOCALES}
            defaultLocale="zh-Hans"
            detectBrowserLocale
            storageKey="lt-locale"
            cookieName="lt-locale"
            cookieDomain=".whu.sb"
          >
            {children}
            <Toaster />
          </LocaleProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}`;

function inlineCode(text: string) {
  return <code translate="no">{text}</code>;
}

export function GuideView({ build }: { build: BuildInfo }) {
  const { copy } = useDemoCopy();
  const g = copy.guide;

  useEffect(() => {
    document.title = copy.common.guidePageTitle;
  }, [copy.common.guidePageTitle]);

  return (
    <>
      <SkipLink href="#overview" />
      <DemoHeader active="guide" />
      <div className="wrap layout">
        <Index />
        <main>
          <section id="overview" tabIndex={-1}>
            <div className="workbench-header">
              <div className="workbench-intro">
                <div className="workbench-meta">
                  <Badge variant="primary" mono>
                    <Verbatim mono>@closedwhu/luotopia-webkit@0.9.3</Verbatim>
                  </Badge>
                  <Verbatim>React 19 · Astro</Verbatim>
                </div>
                <h1>
                  <Verbatim>Luotopia WebKit</Verbatim>
                </h1>
                <p className="lead">{g.heroLead}</p>
              </div>
              <nav className="links" aria-label={g.quickLinksAria}>
                <LinkButton href="/design/">{copy.common.navDesignTokens}</LinkButton>
                <LinkButton variant="soft" href="#setup">
                  {g.installationBtn}
                </LinkButton>
                <LinkButton variant="subtle" href="/marketing/">
                  {copy.common.marketingSurfaces}
                </LinkButton>
              </nav>
            </div>
            <WorkbenchBento />
          </section>

          <section id="setup" tabIndex={-1}>
            <h2>{g.setupHeading}</h2>
            <p>
              {formatNodes(g.setupDesc, {
                theme: inlineCode('ThemeProvider'),
                locale: inlineCode('LocaleProvider'),
                toaster: inlineCode('Toaster'),
                useClient: inlineCode("'use client'"),
              })}
            </p>
            <Code language="shell">pnpm add @closedwhu/luotopia-webkit @closedwhu/luotopia-tokens</Code>
            <Code>{INSTALL_SNIPPET}</Code>
          </section>

          <section id="tokens" tabIndex={-1}>
            <h2>{g.tokensHeading}</h2>
            <p>
              {formatNodes(g.tokensDesc, {
                designLink: <a href="/design/">{copy.common.navDesignTokens}</a>,
              })}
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
                <span className="type-h1">{g.typeH1}</span>
                <small translate="no">24px / 32px · 600</small>
              </div>
              <div>
                <span className="type-h2">{g.typeH2}</span>
                <small translate="no">18px / 26px · 600</small>
              </div>
              <div>
                <span className="type-body">{g.typeBody}</span>
                <small translate="no">14px / 22px · 400</small>
              </div>
              <div>
                <span className="type-meta" translate="no">
                  GET /api/v1/courses/CS3021 · X-Api-Key · 99.98%
                </span>
                <small translate="no">12px / 18px · 500 mono</small>
              </div>
            </div>
          </section>

          <section id="dataviz" tabIndex={-1}>
            <h2>{g.datavizHeading}</h2>
            <DataVizShowcase />
          </section>

          <section id="selects" tabIndex={-1}>
            <h2>{g.selectsHeading}</h2>
            <p>
              {formatNodes(g.selectsDesc, {
                select: inlineCode('Select'),
                combobox: inlineCode('Combobox'),
              })}
            </p>
            <SelectAndComboboxDemo />
          </section>

          <section id="tabs-nav" tabIndex={-1}>
            <h2>{g.tabsNavHeading}</h2>
            <p>
              {formatNodes(g.tabsNavDesc, {
                pill: inlineCode('variant="pill"'),
                line: inlineCode('variant="line"'),
              })}
            </p>
            <TabsAndNavigationDemo />
          </section>

          <section id="overlays" tabIndex={-1}>
            <h2>{g.overlaysHeading}</h2>
            <p>
              {formatNodes(g.overlaysDesc, {
                dropdown: inlineCode('DropdownMenu'),
                popover: inlineCode('Popover'),
                tooltip: inlineCode('Tooltip'),
                drawer: inlineCode('Drawer'),
              })}
            </p>
            <OverlaysDemo />
          </section>

          <section id="button" tabIndex={-1}>
            <h2>{g.buttonHeading}</h2>
            <p>
              {formatNodes(g.buttonDesc, {
                button: inlineCode('Button'),
                linkButton: inlineCode('LinkButton'),
                iconButton: inlineCode('IconButton'),
                ariaLabel: inlineCode('aria-label'),
              })}
            </p>
            <Buttons />
          </section>

          <section id="profile" tabIndex={-1}>
            <h2>{g.profileHeading}</h2>
            <Profile />
          </section>

          <section id="field" tabIndex={-1}>
            <h2>{g.fieldHeading}</h2>
            <p>
              {formatNodes(g.fieldDesc, {
                defaultTone: inlineCode('default'),
                warningTone: inlineCode('warning'),
                dangerTone: inlineCode('danger'),
                successTone: inlineCode('success'),
              })}
            </p>
            <FieldDemo />
          </section>

          <section id="controls" tabIndex={-1}>
            <h2>{g.controlsHeading}</h2>
            <FormControls />
          </section>

          <section id="table" tabIndex={-1}>
            <h2>{g.tableHeading}</h2>
            <p>
              {formatNodes(g.tableDesc, {
                numeric: inlineCode('numeric'),
                verbatim: inlineCode('Verbatim'),
              })}
            </p>
            <DataTableDemo />
          </section>

          <section id="dialog" tabIndex={-1}>
            <h2>{g.dialogHeading}</h2>
            <p>
              {formatNodes(g.dialogDesc, {
                dialog: inlineCode('Dialog'),
                alertDialog: inlineCode('AlertDialog'),
                toastFn: inlineCode('toast()'),
              })}
            </p>
            <Dialogs />
          </section>

          <section id="loading" tabIndex={-1}>
            <h2>{g.loadingHeading}</h2>
            <p>
              {formatNodes(g.loadingDesc, {
                skeleton: inlineCode('Skeleton'),
                list: inlineCode('list'),
                card: inlineCode('card'),
                detail: inlineCode('detail'),
                table: inlineCode('table'),
                form: inlineCode('form'),
                emptyState: inlineCode('EmptyState'),
              })}
            </p>
            <Loading />
          </section>

          <section id="feedback" tabIndex={-1}>
            <h2>{g.feedbackHeading}</h2>
            <p>
              {formatNodes(g.feedbackDesc, {
                statusBanner: inlineCode('StatusBanner'),
                feedback: inlineCode('Feedback'),
                retryNotice: inlineCode('RetryNotice'),
              })}
            </p>
            <Retry />
          </section>

          <section id="choices" tabIndex={-1}>
            <h2>{g.choicesHeading}</h2>
            <p>{g.choicesDesc}</p>
            <div className="stage">
              <Preferences />
            </div>
          </section>

          <section id="theme" tabIndex={-1}>
            <h2>{g.themeHeading}</h2>
            <p>
              {formatNodes(g.themeDesc, {
                localStorage: inlineCode('localStorage'),
              })}
            </p>
            <ThemeSample />
          </section>

          <section id="language" tabIndex={-1}>
            <h2>{g.languageHeading}</h2>
            <p>
              {formatNodes(g.languageDesc, {
                arabic: (
                  <strong lang="ar" dir="rtl">
                    العربية
                  </strong>
                ),
              })}
            </p>
            <Language />
          </section>

          <section id="hooks" tabIndex={-1}>
            <h2>{g.hooksHeading}</h2>
            <p>
              {formatNodes(g.hooksDesc, {
                usePreference: inlineCode('usePreference'),
                useDialog: inlineCode('useDialog'),
                dialogEl: inlineCode('<dialog>'),
                useFloatingPosition: inlineCode('useFloatingPosition'),
              })}
            </p>
            <Density />
          </section>

          <DemoFooter active="guide" build={build} />
        </main>
      </div>
    </>
  );
}
