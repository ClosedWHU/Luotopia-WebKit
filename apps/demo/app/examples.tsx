'use client';

import { useState } from 'react';
import { Avatar, Button, Card, ConfirmDialog, Dialog, Feedback, RetryNotice, TextField } from '@closedwhu/luotopia-webkit';
import { usePreference } from '@closedwhu/luotopia-webkit/hooks';
import { ThemeSelector, useTheme } from '@closedwhu/luotopia-webkit/theme';
import { LanguageSelector, LocaleProvider, useLocale } from '@closedwhu/luotopia-webkit/i18n';
import { Code } from './guide';

export function Buttons() {
  const [variant, choose] = useState<'primary' | 'soft' | 'subtle' | 'danger'>('primary');
  const [busy, setBusy] = useState(false);
  const [count, setCount] = useState(0);
  return <>
    <div className="stage">
      <div className="row">
        <Button variant={variant} busy={busy} onClick={() => setCount(count + 1)}>Add marker</Button>
        <output>{count} {count === 1 ? 'marker' : 'markers'}</output>
      </div>
      <fieldset className="row"><legend>Variant</legend>
        {(['primary', 'soft', 'subtle', 'danger'] as const).map(value =>
          <label key={value}><input type="radio" name="variant" checked={variant === value}
            onChange={() => choose(value)} /> {value}</label>)}
        <label><input type="checkbox" checked={busy} onChange={() => setBusy(!busy)} /> busy</label>
      </fieldset>
    </div>
    <Code>{`import { Button } from '@closedwhu/luotopia-webkit';

<Button variant="${variant}"${busy ? ' busy' : ''} onClick={addMarker}>Add marker</Button>`}</Code>
  </>;
}

export function Profile() {
  const [size, setSize] = useState(52);
  return <>
    <div className="stage">
      <Card className="row sample-card">
        <Avatar name="Mira Chen" size={size} />
        <div><strong>Mira Chen</strong><br />Field illustrator</div>
      </Card>
      <label className="row">Size <input type="range" min="24" max="80" step="4" value={size}
        onChange={event => setSize(Number(event.target.value))} /> <output>{size} px</output></label>
    </div>
    <Code>{`import { Avatar, Card } from '@closedwhu/luotopia-webkit';

<Card>
  <Avatar name="Mira Chen" size={${size}} />
  <strong>Mira Chen</strong>
</Card>`}</Code>
  </>;
}

export function Field() {
  const [name, setName] = useState('Lake trail');
  return <div className="stage">
    <TextField label="Trail name" value={name} onChange={event => setName(event.target.value)}
      hint="Use up to 24 characters." error={!name.trim() ? 'Enter a name.' : name.length > 24 ? 'Shorten the name to 24 characters.' : undefined} />
  </div>;
}

export function Dialogs() {
  const [mode, setMode] = useState<'edit' | 'reset' | null>(null);
  const [name, setName] = useState('North shore');
  const [draft, setDraft] = useState('');
  const close = () => setMode(null);
  return <div className="stage">
    <output>Marker name · <strong>{name}</strong></output>
    <div className="row">
      <Button onClick={() => { setDraft(name); setMode('edit'); }}>Rename marker</Button>
      <Button variant="soft" onClick={() => setMode('reset')}>Clear name</Button>
    </div>
    <Dialog open={mode === 'edit'} title="Rename marker" cancel={close}>
      <form onSubmit={event => {
        event.preventDefault();
        if (draft.trim()) { setName(draft.trim()); close(); }
      }}>
        <TextField label="Marker name" data-autofocus="" value={draft} maxLength={32}
          onChange={event => setDraft(event.target.value)} />
        <Button type="submit" disabled={!draft.trim()}>Save name</Button>
      </form>
    </Dialog>
    <ConfirmDialog open={mode === 'reset'} title="Clear marker name?" label="Clear name"
      prompt="The marker will appear as Untitled." cancel={close}
      action={() => { setName('Untitled'); close(); }} />
  </div>;
}

export function Retry() {
  const [loaded, setLoaded] = useState(false);
  return <div className="stage">
    {!loaded && <RetryNotice message="The trail map didn’t load." retry={() => setLoaded(true)} />}
    <Feedback message={loaded ? 'Trail map loaded.' : ''} />
    {loaded && <Button variant="soft" onClick={() => setLoaded(false)}>Simulate failure</Button>}
  </div>;
}

export function ThemeSample() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  return <div className="stage"><div className="row">
    <ThemeSelector />
    <output>{theme} → {resolvedTheme}</output>
    <Button variant="subtle" onClick={() => setTheme('auto')}>Follow system</Button>
  </div></div>;
}

const locales = [{ value: 'en', label: 'English' }, { value: 'zh-CN', label: '简体中文' }, { value: 'fr', label: 'Français' }];
function Greeting() {
  const { locale } = useLocale();
  return <div className="row"><LanguageSelector />
    <output lang={locale}>{locale === 'fr' ? 'Bonjour, Mira' : locale === 'zh-CN' ? '你好，Mira' : 'Hello, Mira'}</output>
  </div>;
}
export function Language() {
  return <div className="stage"><LocaleProvider locales={locales}><Greeting /></LocaleProvider></div>;
}

export function Density() {
  const [density, select] = usePreference('webkit.guide.density', 'roomy', ['roomy', 'compact'] as const);
  return <div className="stage">
    <div className="row">{(['roomy', 'compact'] as const).map(value =>
      <Button key={value} aria-pressed={density === value} variant={density === value ? 'primary' : 'soft'}
        onClick={() => select(value)}>{value === 'roomy' ? 'Roomy' : 'Compact'}</Button>)}</div>
    <ul className="routes" data-density={density}><li>Lake trail</li><li>North shore</li><li>Forest loop</li></ul>
  </div>;
}
