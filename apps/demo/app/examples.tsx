'use client';

import { useState, type ReactNode } from 'react';
import {
  AlertDialog,
  Avatar,
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  ChoiceMenu,
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeaderCell,
  DataTableRow,
  Dialog,
  EmptyState,
  Feedback,
  IconButton,
  Kbd,
  LinkButton,
  LoadingIndicator,
  PasswordField,
  RetryNotice,
  SegmentedControl,
  SelectField,
  Skeleton,
  TextField,
  TextareaField,
  Verbatim,
  toast,
  type ButtonVariant,
  type ControlSize,
  type SkeletonVariant,
} from '@closedwhu/luotopia-webkit';
import { usePreference } from '@closedwhu/luotopia-webkit/hooks';
import { ThemeSelector, useTheme, type Theme } from '@closedwhu/luotopia-webkit/theme';
import {
  LanguageSelector,
  LocaleProvider,
  useLocale,
  type LocaleOption,
} from '@closedwhu/luotopia-webkit/i18n';
import { Code } from './guide';

export const DEMO_LOCALES: readonly LocaleOption[] = [
  { value: 'zh-CN', label: '简体中文' },
  { value: 'zh-Hant', label: '繁體中文' },
  { value: 'en', label: 'English' },
  { value: 'ja', label: '日本語' },
  { value: 'ko', label: '한국어' },
  { value: 'es', label: 'Español' },
  { value: 'fr', label: 'Français' },
  { value: 'pt', label: 'Português' },
  { value: 'ru', label: 'Русский' },
  { value: 'vi', label: 'Tiếng Việt' },
  { value: 'ar', label: 'العربية (RTL)', dir: 'rtl' },
];

export function DemoLocale({ children }: { children: ReactNode }) {
  return (
    <LocaleProvider locales={DEMO_LOCALES} defaultLocale="en" storageKey="webkit.guide.locale">
      {children}
    </LocaleProvider>
  );
}

export function Buttons() {
  const [variant, chooseVariant] = useState<ButtonVariant>('primary');
  const [size, chooseSize] = useState<ControlSize>('md');
  const [busy, setBusy] = useState(false);
  const [count, setCount] = useState(12);
  const { locale } = useLocale();
  const formatted = new Intl.NumberFormat(locale).format(count);

  return (
    <>
      <div className="stage">
        <div className="row">
          <Button variant={variant} size={size} busy={busy} onClick={() => setCount(count + 1)}>
            {busy ? 'Saving…' : 'Sync timetable'}
          </Button>
          <LinkButton variant="soft" size={size} href="/design/">
            Open <Verbatim mono>/design</Verbatim>
          </LinkButton>
          <IconButton
            variant="soft"
            aria-label="Reset counter"
            onClick={() => setCount(0)}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <path d="M2.5 8a5.5 5.5 0 1 0 1.4-3.7M2.5 2.5v3h3" />
            </svg>
          </IconButton>
          <output>
            {formatted}
            {'\u00A0'}courses synced
          </output>
        </div>
        <fieldset className="row">
          <legend>Variant &amp; Size</legend>
          {(['primary', 'soft', 'subtle', 'danger'] as const).map((value) => (
            <label key={value}>
              <input
                type="radio"
                name="btn-variant"
                checked={variant === value}
                onChange={() => chooseVariant(value)}
              />
              {value}
            </label>
          ))}
          {(['sm', 'md', 'lg'] as const).map((s) => (
            <label key={s}>
              <input
                type="radio"
                name="btn-size"
                checked={size === s}
                onChange={() => chooseSize(s)}
              />
              {s}
            </label>
          ))}
          <label>
            <input type="checkbox" checked={busy} onChange={() => setBusy(!busy)} /> busy
          </label>
        </fieldset>
      </div>
      <Code>{`import { Button, IconButton, LinkButton } from '@closedwhu/luotopia-webkit';

<Button variant="${variant}" size="${size}"${busy ? ' busy' : ''} onClick={sync}>
  ${busy ? 'Saving…' : 'Sync timetable'}
</Button>
<IconButton aria-label="Reset counter" onClick={reset}><RefreshIcon /></IconButton>
<LinkButton variant="soft" href="/design/">Open /design</LinkButton>`}</Code>
    </>
  );
}

export function Profile() {
  const [size, setSize] = useState(44);
  return (
    <>
      <div className="stage">
        <Card className="sample-card">
          <CardHeader>
            <div className="sample-person">
              <Avatar name="珞珈学子" size={size} />
              <div>
                <CardTitle>陈明远 · Mira Chen</CardTitle>
                <CardDescription>School of Computer Science · Class of 2027</CardDescription>
              </div>
            </div>
            <CardAction>
              <Badge variant="success" dot>
                CAS Verified
              </Badge>
            </CardAction>
          </CardHeader>
          <CardContent>
            Scopes granted: <Verbatim mono>dining:read</Verbatim>,{' '}
            <Verbatim mono>dining:write</Verbatim>
          </CardContent>
          <CardFooter>
            <Button size="sm" variant="soft">
              View contributions
            </Button>
            <Kbd keys={['⌘', 'K']} />
          </CardFooter>
        </Card>
        <label className="row">
          Avatar size
          <input
            type="range"
            min="28"
            max="72"
            step="4"
            value={size}
            onChange={(event) => setSize(Number(event.target.value))}
          />
          <output>
            {size}
            {'\u00A0'}px
          </output>
        </label>
      </div>
      <Code>{`import { Avatar, Badge, Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@closedwhu/luotopia-webkit';

<Card>
  <CardHeader>
    <Avatar name="珞珈学子" size={${size}} />
    <div>
      <CardTitle>陈明远 · Mira Chen</CardTitle>
      <CardDescription>School of Computer Science</CardDescription>
    </div>
    <CardAction><Badge variant="success" dot>CAS Verified</Badge></CardAction>
  </CardHeader>
  <CardContent>Active campus contributor.</CardContent>
</Card>`}</Code>
    </>
  );
}

export function Field() {
  const [keyName, setKeyName] = useState('dining-collector-prod');
  const trimmed = keyName.trim();
  const error = !trimmed
    ? 'Enter a descriptive key label so you can revoke this token individually later.'
    : trimmed.length > 28
      ? 'Shorten the key label to 28 characters or fewer.'
      : undefined;

  return (
    <div className="stage">
      <div className="stage-narrow">
        <TextField
          label="API credential label"
          value={keyName}
          onChange={(event) => setKeyName(event.target.value)}
          hint="Shown in audit logs alongside X-Api-Key prefix."
          error={error}
        />
      </div>
    </div>
  );
}

export function FormControls() {
  const [scope, setScope] = useState<'read' | 'write' | 'admin'>('read');
  const [visible, setVisible] = useState(false);
  const [campus, setCampus] = useState('information');
  const [note, setNote] = useState('Updated window hours for Star Lake Canteen 2F.');
  const [confirmed, setConfirmed] = useState(true);

  return (
    <>
      <div className="stage">
        <div className="stage-narrow form-controls">
          <SegmentedControl
            aria-label="Permission tier"
            options={[
              { value: 'read', label: 'Read-only' },
              { value: 'write', label: 'Contributor' },
              { value: 'admin', label: 'Maintainer' },
            ]}
            value={scope}
            onSelect={setScope}
          />
          <SelectField
            label="Campus sector"
            value={campus}
            onChange={(event) => setCampus(event.target.value)}
            hint="Used to route dining moderation queues."
          >
            <option value="liberal-arts">Faculty of Arts &amp; Sciences (文理学部)</option>
            <option value="engineering">Faculty of Engineering (工学部)</option>
            <option value="information">Faculty of Information Sciences (信息学部)</option>
            <option value="medicine">Faculty of Medical Sciences (医学部)</option>
          </SelectField>
          <PasswordField
            label="Signing secret preview"
            readOnly
            value="lt_sec_9f2a7c4d81e0b3"
            visible={visible}
            onVisibleChange={setVisible}
            showLabel="Reveal signing secret"
            hideLabel="Conceal signing secret"
            hint="Displayed once upon creation. Store in OS keyring."
          />
          <TextareaField
            label="Change summary"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={2}
          />
          <Checkbox
            label={
              <>
                Confirm price &amp; stall photo accuracy for <Verbatim mono>dining:{scope}</Verbatim>
              </>
            }
            checked={confirmed}
            onChange={(event) => setConfirmed(event.target.checked)}
          />
        </div>
      </div>
      <Code>{`import { Checkbox, PasswordField, SegmentedControl, SelectField, TextareaField } from '@closedwhu/luotopia-webkit';

<SegmentedControl aria-label="Permission tier" value={scope} onSelect={setScope}
  options={[{ value: 'read', label: 'Read-only' }, { value: 'write', label: 'Contributor' }, { value: 'admin', label: 'Maintainer' }]} />
<SelectField label="Campus sector" value={campus} onChange={e => setCampus(e.target.value)}>
  <option value="information">Faculty of Information Sciences</option>
</SelectField>
<PasswordField label="Signing secret" value={secret} visible={visible}
  onVisibleChange={setVisible} showLabel="Reveal secret" hideLabel="Conceal secret" />`}</Code>
    </>
  );
}

const API_ROWS = [
  { method: 'GET', path: '/api/v1/dining/spots', scope: 'dining:read', rpm: 120, uptime: '99.98%' },
  { method: 'POST', path: '/api/v1/dining/contributions', scope: 'dining:write', rpm: 30, uptime: '99.95%' },
  { method: 'GET', path: '/api/v1/courses/reviews', scope: 'reviews:read', rpm: 90, uptime: '99.99%' },
  { method: 'DELETE', path: '/api/v1/keys/{key_id}', scope: 'account:keys', rpm: 15, uptime: '100.00%' },
] as const;

export function DataTableDemo() {
  const [density, setDensity] = useState<'compact' | 'comfortable'>('compact');
  return (
    <>
      <div className="stage">
        <div className="workspace-toolbar">
          <div className="row">
            <Badge variant="primary">Open Data v1</Badge>
            <span>
              Press <Kbd keys={['⌘', 'K']} /> to filter endpoints
            </span>
          </div>
          <SegmentedControl
            size="sm"
            aria-label="Table density"
            value={density}
            onSelect={setDensity}
            options={[
              { value: 'compact', label: 'Compact (36px)' },
              { value: 'comfortable', label: 'Comfortable (48px)' },
            ]}
          />
        </div>
        <DataTable density={density} caption="Luotopia Open Data REST endpoints">
          <DataTableHead>
            <DataTableRow>
              <DataTableHeaderCell>Method</DataTableHeaderCell>
              <DataTableHeaderCell>Endpoint</DataTableHeaderCell>
              <DataTableHeaderCell>Scope</DataTableHeaderCell>
              <DataTableHeaderCell numeric>Quota / min</DataTableHeaderCell>
              <DataTableHeaderCell numeric>90d Uptime</DataTableHeaderCell>
            </DataTableRow>
          </DataTableHead>
          <DataTableBody>
            {API_ROWS.map((row) => (
              <DataTableRow key={row.path}>
                <DataTableCell>
                  <Badge
                    mono
                    variant={
                      row.method === 'DELETE'
                        ? 'danger'
                        : row.method === 'POST'
                          ? 'warning'
                          : 'primary'
                    }
                  >
                    {row.method}
                  </Badge>
                </DataTableCell>
                <DataTableCell mono>
                  <Verbatim mono>{row.path}</Verbatim>
                </DataTableCell>
                <DataTableCell mono>
                  <Verbatim mono>{row.scope}</Verbatim>
                </DataTableCell>
                <DataTableCell numeric>{row.rpm}</DataTableCell>
                <DataTableCell numeric>{row.uptime}</DataTableCell>
              </DataTableRow>
            ))}
          </DataTableBody>
        </DataTable>
      </div>
      <Code>{`import { Badge, DataTable, DataTableBody, DataTableCell, DataTableHead, DataTableHeaderCell, DataTableRow, Verbatim } from '@closedwhu/luotopia-webkit';

<DataTable density="${density}">
  <DataTableHead>
    <DataTableRow>
      <DataTableHeaderCell>Endpoint</DataTableHeaderCell>
      <DataTableHeaderCell numeric>Quota / min</DataTableHeaderCell>
    </DataTableRow>
  </DataTableHead>
  <DataTableBody>
    <DataTableRow>
      <DataTableCell mono><Verbatim mono>/api/v1/dining/spots</Verbatim></DataTableCell>
      <DataTableCell numeric>120</DataTableCell>
    </DataTableRow>
  </DataTableBody>
</DataTable>`}</Code>
    </>
  );
}

export function Dialogs() {
  const [mode, setMode] = useState<'edit' | 'revoke' | null>(null);
  const [name, setName] = useState('dining-collector-prod');
  const [draft, setDraft] = useState('');
  const [withdrawn, setWithdrawn] = useState(false);
  const close = () => setMode(null);

  return (
    <div className="stage">
      <div className="row">
        <output>
          Active key: <Verbatim mono>{name}</Verbatim>
        </output>
        {withdrawn && <Badge variant="warning">Draft withdrawn</Badge>}
      </div>
      <div className="row">
        <Button
          onClick={() => {
            setDraft(name);
            setMode('edit');
          }}
        >
          Rename key
        </Button>
        <Button
          variant="soft"
          onClick={() => {
            setWithdrawn(true);
            toast({
              message: 'Pending dining draft withdrawn.',
              tone: 'info',
              actionLabel: 'Undo',
              onAction: () => {
                setWithdrawn(false);
                toast({ message: 'Dining draft restored.', tone: 'success', duration: 2600 });
              },
            });
          }}
        >
          Withdraw draft (5s Undo)
        </Button>
        <Button variant="danger" onClick={() => setMode('revoke')}>
          Revoke API key
        </Button>
      </div>
      <Dialog
        open={mode === 'edit'}
        title="Rename API credential"
        description="Updates the human-readable label without rotating the secret."
        cancel={close}
      >
        <form
          className="form-controls"
          onSubmit={(event) => {
            event.preventDefault();
            if (draft.trim()) {
              setName(draft.trim());
              close();
              toast({ message: 'Credential label updated.', tone: 'success' });
            }
          }}
        >
          <TextField
            label="Credential label"
            data-autofocus=""
            value={draft}
            maxLength={32}
            onChange={(event) => setDraft(event.target.value)}
          />
          <div className="lt-actions">
            <Button variant="soft" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" disabled={!draft.trim()}>
              Save label
            </Button>
          </div>
        </form>
      </Dialog>
      <AlertDialog
        open={mode === 'revoke'}
        title="Revoke dining-collector-prod?"
        confirmLabel="Revoke permanently"
        prompt="Requests signed with X-Api-Key lt_pk_49c1 will immediately fail with 401 Unauthorized. This action cannot be undone."
        cancel={close}
        action={() => {
          setName('revoked-key');
          close();
          toast({ message: 'API key lt_pk_49c1 revoked.', tone: 'warning' });
        }}
      />
    </div>
  );
}

const loadingLabels: Record<'inline' | SkeletonVariant | 'empty', string> = {
  inline: 'Syncing academic calendar…',
  list: 'Loading course evaluations…',
  detail: 'Loading post thread…',
  form: 'Loading CAS binding form…',
  table: 'Loading Open Data endpoints…',
  card: 'Loading E-Card summary…',
  empty: 'No timetable imported',
};

export function Loading() {
  const [layout, choose] = useState<keyof typeof loadingLabels>('table');
  const label = loadingLabels[layout];
  return (
    <>
      <div className="stage">
        <fieldset className="row">
          <legend>State preview</legend>
          {(['table', 'list', 'detail', 'form', 'card', 'inline', 'empty'] as const).map(
            (value) => (
              <label key={value}>
                <input
                  type="radio"
                  name="loading-layout"
                  checked={layout === value}
                  onChange={() => choose(value)}
                />
                {value}
              </label>
            ),
          )}
        </fieldset>
        {layout === 'inline' ? (
          <LoadingIndicator label={label} />
        ) : layout === 'empty' ? (
          <EmptyState
            title="No timetable courses imported yet"
            description="Import your current semester schedule from WHU Academic Affairs or subscribe to calendar.whu.sb."
            icon={
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                <rect x="3" y="4" width="18" height="17" rx="3" />
                <path d="M8 2v4M16 2v4M3 10h18" />
              </svg>
            }
            action={
              <Button
                size="sm"
                onClick={() =>
                  toast({ message: 'Opened timetable import wizard.', tone: 'info' })
                }
              >
                Import WHU timetable
              </Button>
            }
          />
        ) : (
          <Skeleton label={label} variant={layout} />
        )}
      </div>
      <Code>
        {layout === 'empty'
          ? `import { Button, EmptyState } from '@closedwhu/luotopia-webkit';

<EmptyState title="No timetable courses imported yet"
  description="Import your semester schedule from WHU Academic Affairs."
  action={<Button size="sm">Import WHU timetable</Button>} />`
          : layout === 'inline'
            ? `import { LoadingIndicator } from '@closedwhu/luotopia-webkit';

<LoadingIndicator label="${label}" />`
            : `import { Skeleton } from '@closedwhu/luotopia-webkit';

<Skeleton label="${label}" variant="${layout}" />`}
      </Code>
    </>
  );
}

export function Retry() {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="stage">
      {!loaded && (
        <RetryNotice
          message="WHU Library seat reservation upstream timed out (504). Check /status/ or retry."
          retry={() => setLoaded(true)}
        />
      )}
      <Feedback
        tone="success"
        message={loaded ? 'Library seat availability synchronized (142 seats free).' : ''}
      />
      {loaded && (
        <div>
          <Button variant="soft" size="sm" onClick={() => setLoaded(false)}>
            Simulate upstream timeout
          </Button>
        </div>
      )}
    </div>
  );
}

export function ThemeSample() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  return (
    <div className="stage">
      <div className="row">
        <ThemeSelector />
        <output>
          Preference: <Verbatim mono>{theme}</Verbatim> · Active palette:{' '}
          <Badge variant="primary">{resolvedTheme}</Badge>
        </output>
        <Button variant="subtle" size="sm" onClick={() => setTheme('auto')}>
          Follow system
        </Button>
      </div>
    </div>
  );
}

const modes = [
  { value: 'auto', label: 'System', path: 'M3 4h18v13H3z M12 17v3 M8 20h8' },
  {
    value: 'light',
    label: 'Light',
    path: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  },
  { value: 'dark', label: 'Dark', path: 'M10 3a9 9 0 1 0 11 11A8 8 0 0 1 10 3Z' },
] as const;

function icon(path: string) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}

export function Preferences() {
  const { theme, setTheme } = useTheme();
  const { locale, locales, setLocale } = useLocale();
  const mode = modes.find((option) => option.value === theme) ?? modes[0];
  const language = locales.find((option) => option.value === locale) ?? locales[0];
  return (
    <div className="preferences">
      <ChoiceMenu<Theme>
        title="Appearance"
        closeLabel="Close"
        label={`Theme: ${mode.label}`}
        options={modes.map(({ value, label, path }) => ({ value, label, icon: icon(path) }))}
        value={theme}
        onSelect={setTheme}
      >
        {icon(mode.path)}
      </ChoiceMenu>
      <ChoiceMenu
        title="Choose language (11 locales)"
        closeLabel="Close"
        label={`Language: ${language.label}`}
        options={locales.map((item) => ({ ...item, lang: item.value }))}
        value={locale}
        onSelect={setLocale}
      >
        {icon('M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2Q4 12 12 22Q20 12 12 2')}
        <span className="language-name" lang={locale}>
          {language.label}
        </span>
      </ChoiceMenu>
    </div>
  );
}

export function Language() {
  const { locale, locales } = useLocale();
  const active = locales.find((item) => item.value === locale);
  return (
    <div className="stage">
      <div className="row">
        <LanguageSelector />
        <output>
          Tag: <Verbatim mono>{locale}</Verbatim> · Direction:{' '}
          <Badge variant="outline" mono>
            {active?.dir ?? 'ltr'}
          </Badge>
        </output>
      </div>
    </div>
  );
}

export function Density() {
  const [density, select] = usePreference(
    'webkit.guide.density',
    'roomy',
    ['roomy', 'compact'] as const,
  );
  return (
    <div className="stage">
      <div className="row">
        {(['roomy', 'compact'] as const).map((value) => (
          <Button
            key={value}
            size="sm"
            aria-pressed={density === value}
            variant={density === value ? 'primary' : 'soft'}
            onClick={() => select(value)}
          >
            {value === 'roomy' ? 'Comfortable' : 'Compact'}
          </Button>
        ))}
      </div>
      <ul className="routes" data-density={density}>
        <li>Computer Architecture · 3.0 credits</li>
        <li>Operating Systems · 3.5 credits</li>
        <li>Distributed Systems · 2.0 credits</li>
      </ul>
    </div>
  );
}
