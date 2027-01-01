'use client';

import { useState } from 'react';
import {
  Avatar, Button, Card, Checkbox, ChoiceMenu, ConfirmDialog, Dialog, Feedback, LoadingIndicator,
  PasswordField, RetryNotice, SegmentedControl, SelectField, Skeleton, TextField,
} from '@closedwhu/luotopia-webkit';
import { usePreference } from '@closedwhu/luotopia-webkit/hooks';
import { ThemeSelector, useTheme, type Theme } from '@closedwhu/luotopia-webkit/theme';
import { LanguageSelector, LocaleProvider, useLocale } from '@closedwhu/luotopia-webkit/i18n';
import { Code } from './guide';

export function FormControls() {
  const [unit, setUnit] = useState('km');
  const [visible, setVisible] = useState(false);
  const [distance, setDistance] = useState('5');
  const [roundTrip, setRoundTrip] = useState(false);
  const total = Number(distance) * (roundTrip ? 2 : 1);
  return <>
    <div className="stage">
      <div className="routes form-controls">
        <SegmentedControl options={[{value:'km', label:'Kilometers'}, {value:'mi', label:'Miles'}]} value={unit} onSelect={setUnit} />
        <SelectField label="Route" value={distance} onChange={e => setDistance(e.target.value)}>
          <option value="5">Lake trail</option><option value="12">North shore</option>
        </SelectField>
        <Checkbox label="Round trip" checked={roundTrip} onChange={e => setRoundTrip(e.target.checked)} />
        <output>{unit === 'km' ? total : (total / 1.609344).toFixed(1)} {unit}</output>
        <PasswordField label="Sample password" readOnly value="lake-trail" visible={visible} onVisibleChange={setVisible}
          showLabel="Show sample password" hideLabel="Hide sample password" showIcon="Show" hideIcon="Hide" />
      </div>
    </div>
    <Code>{`import { Checkbox, SegmentedControl, SelectField, PasswordField } from '@closedwhu/luotopia-webkit';

const total = Number(distance) * (roundTrip ? 2 : 1);

<>
  <SegmentedControl value={unit} onSelect={setUnit}
    options={[{value:'km', label:'Kilometers'}, {value:'mi', label:'Miles'}]} />
  <SelectField label="Route" value={distance} onChange={e => setDistance(e.target.value)}>
    <option value="5">Lake trail</option><option value="12">North shore</option>
  </SelectField>
  <Checkbox label="Round trip" checked={roundTrip} onChange={e => setRoundTrip(e.target.checked)} />
  <output>{unit === 'km' ? total : (total / 1.609344).toFixed(1)} {unit}</output>
  <PasswordField label="Sample password" readOnly value="lake-trail"
    visible={visible} onVisibleChange={setVisible} showIcon="Show" hideIcon="Hide"
    showLabel="Show sample password" hideLabel="Hide sample password" />
</>`}</Code>
  </>;
}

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

const loadingLabels = {
  inline: 'Loading the trail map',
  list: 'Loading nearby trails',
  detail: 'Loading trail details',
  form: 'Loading route settings',
};

export function Loading() {
  const [layout, choose] = useState<keyof typeof loadingLabels>('inline');
  const label = loadingLabels[layout];
  return <>
    <div className="stage">
      <fieldset className="row"><legend>Loading layout</legend>
        {(['inline', 'list', 'detail', 'form'] as const).map(value =>
          <label key={value}><input type="radio" name="loading-layout" checked={layout === value}
            onChange={() => choose(value)} /> {value}</label>)}
      </fieldset>
      <div className="routes form-controls">
        {layout === 'inline' ? <LoadingIndicator label={label} /> : <Skeleton label={label} variant={layout} />}
      </div>
    </div>
    <Code>{layout === 'inline' ? `import { LoadingIndicator } from '@closedwhu/luotopia-webkit';

<LoadingIndicator label="${label}" />` : `import { Skeleton } from '@closedwhu/luotopia-webkit';

<Skeleton label="${label}" variant="${layout}" />`}</Code>
  </>;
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
    <output>Preference: {theme}. Active palette: <strong>{resolvedTheme}</strong></output>
    <Button variant="subtle" onClick={() => setTheme('auto')}>Follow system</Button>
  </div></div>;
}

const locales = [{ value: 'en', label: 'English' }, { value: 'zh-CN', label: '简体中文' }, { value: 'fr', label: 'Français' }];
export function DemoLocale({ children }: { children: React.ReactNode }) {
  return <LocaleProvider locales={locales}>{children}</LocaleProvider>;
}

const modes = [
  { value: 'auto', label: 'System', path: 'M3 4h18v13H3z M12 17v3 M8 20h8' },
  { value: 'light', label: 'Light', path: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5' },
  { value: 'dark', label: 'Dark', path: 'M10 3a9 9 0 1 0 11 11A8 8 0 0 1 10 3Z' },
] as const;

function icon(path: string) {
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={path} /></svg>;
}

export function Preferences() {
  const { theme, setTheme } = useTheme();
  const { locale, locales, setLocale } = useLocale();
  const mode = modes.find(option => option.value === theme)!;
  const language = locales.find(option => option.value === locale)!;
  return <div className="preferences">
    <ChoiceMenu<Theme> title="Change theme" closeLabel="Close" label={`Theme: ${mode.label}`}
      options={modes.map(({ value, label, path }) => ({ value, label, icon: icon(path) }))}
      value={theme} onSelect={setTheme}>{icon(mode.path)}</ChoiceMenu>
    <ChoiceMenu title="Choose language" closeLabel="Close" label={`Language: ${language.label}`}
      options={locales.map(item => ({ ...item, lang: item.value }))} value={locale} onSelect={setLocale}>
      {icon('M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2Q4 12 12 22Q20 12 12 2')}
      <span className="language-name" lang={locale}>{language.label}</span>
    </ChoiceMenu>
  </div>;
}

export function Language() {
  const { locale } = useLocale();
  return <div className="stage"><div className="row"><LanguageSelector /><output>{locale}</output></div></div>;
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
