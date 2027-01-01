import { Code, Index } from './guide';
import { Buttons, DemoLocale, Density, Dialogs, Field, FormControls, Language, Loading, Preferences, Profile, Retry, ThemeSample } from './examples';

function Landscape() {
  return <svg aria-hidden="true" className="landscape" viewBox="0 0 880 235" preserveAspectRatio="xMidYMax slice">
    <circle cx="652" cy="108" r="61" fill="#ffc972" />
    <path fill="#86c7df" d="M0 164 Q150 92 330 146 T600 134 T880 68 V235 H0Z" />
    <path fill="#4287b0" d="M0 122 Q130 114 244 157 T522 166 T730 126 T880 79 V235 H0Z" />
    <path fill="#154e79" d="M0 194 Q138 138 332 183 T640 175 T880 144 V235 H0Z" />
    <g fill="none" stroke="#d3efff" strokeWidth="1" opacity=".6">
      {Array.from({ length: 18 }, (_, n) => <path key={n}
        d={`M0 ${150 + n * 6} C180 ${36 + n * 13} 276 ${247 + n * 3} 484 ${167 + n * 6} S752 ${202 + n * 3} 880 ${93 + n * 8}`} />)}
    </g>
    <g fill="none" stroke="#123f65" strokeWidth="2" strokeLinecap="round">
      <path d="M505 75q10 -2 16 6q5 -10 15 -11M551 53q8 0 11 5q4 -8 11 -8M550 98q7 -1 11 4q4 -7 11 -7" />
    </g>
  </svg>;
}

export default function Page() {
  return <DemoLocale>
    <a className="skip" href="#overview">Skip to demo</a>
    <header className="mast"><div className="wrap">
      <a href="#overview">Luotopia <strong>WebKit</strong></a>
      <Preferences />
    </div></header>
    <div className="wrap layout">
      <Index />
      <main>
        <section id="overview" tabIndex={-1}>
          <div className="cover">
            <Landscape />
            <span className="eyebrow">Luotopia · React 19</span>
            <h1>WebKit Demo</h1>
          </div>
          <p className="lead">Try React components for forms, feedback and preferences. Copy the examples into your project.</p>
          <nav className="links" aria-label="Quick links">
            <a className="lt-link-button" href="#setup">Set up WebKit</a>
            <a className="lt-link-button" data-variant="soft" href="#button">Explore components</a>
            <a href="/marketing/">Marketing demo</a>
          </nav>
        </section>
        <section id="setup" tabIndex={-1}>
          <h2>Setup</h2>
          <p>Start with React 19 and React DOM 19. Install WebKit in your app and use a bundler that resolves CSS package imports.</p>
          <Code language="shell">pnpm add @closedwhu/luotopia-webkit</Code>
          <p>Load the stylesheet once at the application entry. In a React Server Components project, put event handlers and hooks in client components. The shorter examples below show JSX fragments with state and callbacks supplied by your component.</p>
          <Code>{`'use client';

import '@closedwhu/luotopia-webkit/styles.css';
import { Button } from '@closedwhu/luotopia-webkit';

export function PrintGuide() {
  return <Button onClick={() => window.print()}>Print guide</Button>;
}`}</Code>
        </section>
        <section id="tokens" tabIndex={-1}>
          <h2>Color &amp; type</h2>
          <p>Change the theme at the top of the page to compare semantic colors. Pair accent with contrast for filled controls, and ink with surface for text.</p>
          <div className="palette">{['surface', 'canvas', 'ink', 'muted', 'accent', 'contrast', 'tint', 'stroke', 'success', 'error'].map(name =>
            <div key={name}><span style={{ background: `var(--lt-${name})` }} /><code>--lt-{name}</code></div>)}</div>
          <div className="type-sheet">
            <div><strong>Lake trail</strong><small>32 / 700</small></div>
            <div><b>North shore</b><small>20 / 600</small></div>
            <div><span>Follow the water to the second bridge.</span><small>16 / 400</small></div>
          </div>
          <p>This sample scale uses <code>--lt-font</code>, a stack of locally available fonts. WebKit includes the product tokens. For CSS alone, install <code>@closedwhu/luotopia-tokens</code> and import <code>product.css</code>. Choose <code>brand.css</code> for color references and the font stack alone.</p>
          <Code language="css">{`@import '@closedwhu/luotopia-tokens/product.css';

.guide {
  font: 1rem/1.6 var(--lt-font);
  color: var(--lt-ink);
  background: var(--lt-surface);
}`}</Code>
        </section>
        <section id="button" tabIndex={-1}>
          <h2>Button</h2>
          <p>Pick a variant, then add a marker with Enter or Space. Switch on <code>busy</code> to block repeat presses. The default type is <code>button</code>. Use <code>type="submit"</code> inside a form to submit it.</p>
          <Buttons />
        </section>
        <section id="profile" tabIndex={-1}>
          <h2>Avatar &amp; Card</h2>
          <p>Card accepts native div props. Avatar uses the first character of <code>name</code> while an optional <code>src</code> loads or if it fails. Supply images you own or have permission to use. Size defaults to 40 pixels.</p>
          <Profile />
        </section>
        <section id="field" tabIndex={-1}>
          <h2>TextField</h2>
          <p>Clear the name to trigger an error. The field links its label, hint and validation message to the input. Native input props and refs pass through.</p>
          <Field />
          <Code>{`import { TextField } from '@closedwhu/luotopia-webkit';

<TextField label="Trail name" value={name}
  onChange={event => setName(event.target.value)}
  hint="Use up to 24 characters."
  error={!name.trim() ? 'Enter a name.' : name.length > 24
    ? 'Shorten the name to 24 characters.' : undefined} />`}</Code>
        </section>
        <section id="controls" tabIndex={-1}>
          <h2>Form controls</h2>
          <p>Choose a route and switch units. The password field uses sample text so you can try the visibility toggle without entering a password.</p>
          <FormControls />
          <p>Use a link for navigation. Links and buttons hide the browser tap highlight by default. Set <code>data-lt-tap-highlight="native"</code> on a control or container to restore it, or choose a color with <code>--lt-tap-highlight</code>. Keyboard focus stays visible.</p>
          <div className="row"><a className="lt-link-button" href="#button">Buttons</a><a className="lt-link-button" data-variant="soft" data-lt-tap-highlight="native" href="#field">Text fields</a></div>
          <Code>{`<a className="lt-link-button" data-variant="soft"
  data-lt-tap-highlight="native" href="#field">Text fields</a>`}</Code>
        </section>
        <section id="dialog" tabIndex={-1}>
          <h2>Dialog &amp; ConfirmDialog</h2>
          <p>Rename the marker or clear its name. Tab and Shift+Tab cycle inside the dialog. Escape requests cancellation and focus returns to the opener. Confirmation starts on Cancel.</p>
          <Dialogs />
          <p>Control <code>open</code> from the parent. Close after a successful action and keep the dialog open on error. Set <code>busy</code> during submission to prevent cancellation.</p>
          <Code>{`import { Button, Dialog, ConfirmDialog, TextField }
  from '@closedwhu/luotopia-webkit';

<>
  <Dialog open={editing} title="Rename marker" cancel={close}>
    <form onSubmit={save}>
      <TextField label="Marker name" name="marker" data-autofocus="" />
      <Button type="submit">Save name</Button>
    </form>
  </Dialog>
  <ConfirmDialog open={clearing} title="Clear marker name?"
    label="Clear name" prompt="The marker will appear as Untitled."
    cancel={close} action={clearName} />
</>`}</Code>
        </section>
        <section id="loading" tabIndex={-1}>
          <h2>LoadingIndicator &amp; Skeleton</h2>
          <p>Use the inline ring for a short wait or choose a skeleton that matches the incoming content. Each component exposes one status message. For a button action, set <code>busy</code> on the button.</p>
          <Loading />
        </section>
        <section id="feedback" tabIndex={-1}>
          <h2>Feedback &amp; RetryNotice</h2>
          <p>Retry this simulated failure. Keep Feedback mounted and change its message so assistive technology can announce updates. The <code>success</code> and <code>info</code> tones use status, while <code>error</code> uses alert.</p>
          <Retry />
          <Code>{`import { Feedback, RetryNotice } from '@closedwhu/luotopia-webkit';

<>
  {!loaded && <RetryNotice message="The trail map didn’t load."
    retry={() => setLoaded(true)} />}
  <Feedback message={loaded ? 'Trail map loaded.' : ''} />
</>`}</Code>
        </section>
        <section id="choices" tabIndex={-1}>
          <h2>ChoiceMenu</h2>
          <p>Try the theme and language controls here or in the header. At 760px and below, each menu opens in a centered dialog. Use the arrow keys to move, Enter to select and Escape to close.</p>
          <div className="stage"><Preferences /></div>
          <Code>{`import { ChoiceMenu } from '@closedwhu/luotopia-webkit';
import { useLocale } from '@closedwhu/luotopia-webkit/i18n';

function LanguageMenu() {
  const { locale, locales, setLocale } = useLocale();
  const language = locales.find(item => item.value === locale)!;
  return <ChoiceMenu title="Choose language" closeLabel="Close"
    label={\`Language: \${language.label}\`} value={locale} onSelect={setLocale}
    options={locales.map(item => ({ ...item, lang: item.value }))}>
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2Q4 12 12 22Q20 12 12 2" />
    </svg>
    <span lang={locale}>{language.label}</span>
  </ChoiceMenu>;
}`}</Code>
        </section>
        <section id="theme" tabIndex={-1}>
          <h2>ThemeSelector</h2>
          <p>Both theme selectors share one provider. <code>theme</code> stores the choice and <code>resolvedTheme</code> gives the active light or dark palette. System mode tracks device changes.</p>
          <ThemeSample />
          <Code>{`import { Button } from '@closedwhu/luotopia-webkit';
import { ThemeProvider, ThemeSelector, useTheme }
  from '@closedwhu/luotopia-webkit/theme';

function Appearance() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  return <>
    <ThemeSelector />
    <output>Preference: {theme}. Active palette: <strong>{resolvedTheme}</strong></output>
    <Button variant="subtle" onClick={() => setTheme('auto')}>Follow system</Button>
  </>;
}

export function Settings() {
  return <ThemeProvider storageKey="webkit.guide.theme">
    <Appearance />
  </ThemeProvider>;
}`}</Code>
        </section>
        <section id="language" tabIndex={-1}>
          <h2>LanguageSelector</h2>
          <p>Choose a language to see its tag and update the header menu. The examples share a locale. The guide stays in English. LocaleProvider sets the document language and accepts an optional <code>dir</code> per language.</p>
          <Language />
          <Code>{`import { LocaleProvider, LanguageSelector, useLocale }
  from '@closedwhu/luotopia-webkit/i18n';

const locales = [
  { value: 'en', label: 'English' },
  { value: 'zh-CN', label: '简体中文' },
  { value: 'fr', label: 'Français' },
];

function LanguageTag() {
  const { locale } = useLocale();
  return <><LanguageSelector /><output>{locale}</output></>;
}

export function Languages() {
  return <LocaleProvider locales={locales}><LanguageTag /></LocaleProvider>;
}`}</Code>
        </section>
        <section id="hooks" tabIndex={-1}>
          <h2>Hooks</h2>
          <h3>usePreference</h3>
          <p>Change the list spacing and reload to see the saved choice. The hook accepts a storage key, initial value and allowed values. Pass <code>undefined</code> for in-memory state. Theme and locale providers also accept a <code>storageKey</code> for persistence and cross-tab updates.</p>
          <Density />
          <Code>{`import { usePreference } from '@closedwhu/luotopia-webkit/hooks';

const [density, select] = usePreference(
  'app.density', 'roomy', ['roomy', 'compact'] as const
);`}</Code>
          <h3>useDialog</h3>
          <p>For a custom dialog, attach the returned ref to a native dialog. Pass the open state to the hook and handle cancellation in React. Mark the starting control with <code>data-autofocus</code>.</p>
          <Code>{`import { useDialog } from '@closedwhu/luotopia-webkit/hooks';

function Help({ close }: { close: () => void }) {
  const ref = useDialog();
  return <dialog ref={ref} aria-label="Map help"
    onCancel={event => { event.preventDefault(); close(); }}>
    Select a marker to edit its name.
    <button data-autofocus="" onClick={close}>Close</button>
  </dialog>;
}`}</Code>
        </section>
        <footer>Luotopia WebKit · MIT <a href="#overview">Back to top</a></footer>
      </main>
    </div>
  </DemoLocale>;
}
