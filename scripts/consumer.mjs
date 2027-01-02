import { execFileSync, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { setTimeout as delay } from 'node:timers/promises';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const registry = process.argv.includes('--registry');
const peers = { react: '19.3.1', 'react-dom': '19.3.1' };
const tokens = '@closedwhu/luotopia-tokens';
const webkit = '@closedwhu/luotopia-webkit';
const dependencies = { ...peers, '@types/react': '^19', typescript: '~5.9.3' };
for (const part of ['tokens', 'webkit']) {
  const { name, version } = JSON.parse(readFileSync(`packages/${part}/package.json`));
  dependencies[name] = registry
    ? version
    : `file:${resolve('artifacts', `closedwhu-luotopia-${part}-${version}.tgz`)}`;
}

// The npm CLI can read a different registry replica from the publish job's
// metadata request. Only retry missing versions of the two exact releases.
const runAsync = promisify(execFile);
const pending = [tokens, webkit].map(
  (name) => `No matching version found for ${name}@${dependencies[name]}.`,
);
const deadline = Date.now() + 8 * 60_000;
async function install(cwd) {
  const args = [
    'install',
    '--ignore-scripts',
    '--no-fund',
    '--no-audit',
    '--registry=https://registry.npmjs.org',
  ];
  if (registry) args.push('--prefer-online');
  for (;;) {
    try {
      const { stdout, stderr } = await runAsync('npm', args, {
        cwd,
        shell: process.platform === 'win32',
      });
      process.stdout.write(stdout);
      process.stderr.write(stderr);
      return;
    } catch (error) {
      const missingRelease =
        error.stderr?.includes('ETARGET') &&
        pending.some((message) => error.stderr.includes(message));
      if (!registry || !missingRelease || Date.now() >= deadline) throw error;
      console.log('Waiting for npm install to resolve the published version.');
      await delay(15_000);
    }
  }
}

async function checkConsumer(deps, verify) {
  const cwd = mkdtempSync(join(tmpdir(), 'luotopia-consumer-'));
  const run = (cmd, args) =>
    execFileSync(cmd, args, { cwd, stdio: 'inherit', shell: process.platform === 'win32' });
  try {
    writeFileSync(
      join(cwd, 'package.json'),
      JSON.stringify({ private: true, type: 'module', dependencies: deps }),
    );
    await install(cwd);
    writeFileSync(
      join(cwd, 'entries.mjs'),
      String.raw`
      import assert from 'node:assert/strict';
      import {readFileSync} from 'node:fs';
      import {createRequire} from 'node:module';
      const clientDirective = /^\s*(['"])use client\1[ \t]*(?:;|\r?\n|$)/;
      const checkClient = (suffix) => {
        const entry = new URL(import.meta.resolve('${webkit}' + suffix));
        assert.match(readFileSync(entry, 'utf8'), clientDirective, entry.href);
      };
      const checkServer = (suffix) => {
        const entry = new URL(import.meta.resolve('${webkit}' + suffix));
        assert.doesNotMatch(readFileSync(entry, 'utf8'), clientDirective, entry.href);
      };
      checkClient('/controls');
      checkClient('/choice');
      checkClient('/theme');
      checkClient('/hooks');
      checkClient('/i18n');
      checkClient('/select');
      checkClient('/navigation');
      checkClient('/overlays');
      checkServer('');
      checkServer('/primitives');
      checkServer('/data-viz');
      const styles = import.meta.resolve('${webkit}/styles.css');
      const product = createRequire(styles).resolve('${tokens}/product.css');
      const productCss = readFileSync(product, 'utf8');
      assert.ok(productCss.includes("[data-theme='light']"), 'product.css must bind scoped light theme');
      assert.ok(!productCss.includes('.lt-glass-chrome'), 'product.css must remain pure custom properties');
    `,
    );
    run('node', ['entries.mjs']);
    verify(cwd, run);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}

await checkConsumer(dependencies, (cwd, run) => {
  writeFileSync(
    join(cwd, 'consumer.ts'),
    `
    import {
      Accordion, AccordionContent, AccordionItem, AccordionTrigger,
      AlertDialog, Avatar, AvatarGroup, Badge, BrandMark, BreadcrumbItem, Breadcrumbs,
      Button, Card, CardContent, CardHeader, CardTitle, Checkbox, Collapsible,
      Combobox, ComboboxField, ConfirmDialog, DataTable, DataTableBody, DataTableCell,
      DataTableHead, DataTableHeaderCell, DataTableRow, Dialog, DimensionBar,
      DistributionBars, Drawer, DropdownMenu, DropdownMenuContent, DropdownMenuItem,
      DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, EmptyState,
      Feedback, Field, FilterChips, FormRow, IconButton, ImageLightbox, Input, Kbd, LinkButton,
      LoadingIndicator, MediaGrid, Pagination, PasswordField, Popover, PopoverContent,
      PopoverTrigger, RadarChart, RadioGroup, RadioGroupItem, RatingInput, RatingStars,
      RetryNotice, ScoreHero, SegmentedControl, Select, SelectField, SelectGroup,
      SelectOption, Skeleton, SkeletonAvatar, SkeletonBlock, SkeletonText, StatCard,
      StatusBanner, Surface, Switch, SwitchField, Tabs, TabsContent, TabsList,
      TabsTrigger, TagGroup, TagInput, TextField, TextareaField, ThemeScript,
      Timeline, TimelineItem, Toast, Toaster, Tooltip, Verbatim, toast,
      type BrandMarkProps, type ButtonProps, type ChoiceMenuProps, type ControlTone, type IconButtonProps,
      type InputProps, type RadarChartProps, type SelectFieldProps, type SkeletonProps, type TabsProps,
    } from '@closedwhu/luotopia-webkit';
    import {
      PRODUCT_DURATION_MS,
      PRODUCT_RADIUS_VARS,
      SPACE_PX,
    } from '@closedwhu/luotopia-tokens';
    import {
      BrandMark as PrimitiveBrandMark,
      Button as PrimitiveButton,
      SkeletonBlock as PrimitiveSkeletonBlock,
    } from '@closedwhu/luotopia-webkit/primitives';
    import {
      RadarChart as SubpathRadarChart,
      ScoreHero as SubpathScoreHero,
    } from '@closedwhu/luotopia-webkit/data-viz';
    import {
      Button as CompatControlsButton,
      Card as CompatControlsCard,
      IconButton as CompatControlsIconButton,
      Input as CompatControlsInput,
      LinkButton as CompatControlsLinkButton,
      LoadingIndicator as CompatControlsLoading,
      Skeleton as CompatControlsSkeleton,
    } from '@closedwhu/luotopia-webkit/controls';
    import { Select as SubpathSelect, Combobox as SubpathCombobox } from '@closedwhu/luotopia-webkit/select';
    import { Tabs as SubpathTabs, Pagination as SubpathPagination } from '@closedwhu/luotopia-webkit/navigation';
    import { Drawer as SubpathDrawer, Tooltip as SubpathTooltip } from '@closedwhu/luotopia-webkit/overlays';
    import { ThemeProvider, ThemeSelector, useTheme, ThemeScript as SubpathThemeScript, type ThemeProviderProps } from '@closedwhu/luotopia-webkit/theme';
    import { useDialog, usePreference } from '@closedwhu/luotopia-webkit/hooks';
    import { LanguageSelector, LocaleProvider, useLocale } from '@closedwhu/luotopia-webkit/i18n';

    const choice: ChoiceMenuProps<'en'> = { label:'Language', title:'Choose language', closeLabel:'Close',
      children:'English', options:[{value:'en', label:'English', lang:'en'}], value:'en', onSelect(){} };
    const props: ButtonProps = {busy:true, variant:'soft', size:'sm'};
    const iconProps: IconButtonProps = {'aria-label':'Copy API path', variant:'subtle'};
    const toneSample: ControlTone = 'warning';
    const inputProps: InputProps = {'aria-label':'Search courses', startAdornment:'/', endAdornment:'⌘K', size:'sm', invalid:false, tone: toneSample};
    const themeProvProps: ThemeProviderProps = {children: null, tapHighlight: true};
    const brandProps: BrandMarkProps = {size: 28, variant: 'squircle'};
    const selectProps: SelectFieldProps<'a' | 'b'> = {
      label: 'Sector',
      value: 'a',
      warning: 'Check campus sector',
      tone: 'warning',
      options: [{value: 'a', label: 'Arts'}],
      onValueChange() {},
      onChange(e) { const v: 'a' | 'b' = e.target.value; void v; },
    };
    const skeletonProps: SkeletonProps = {variant: 'card', rows: 2, columns: 2, media: 'none'};
    const tabsProps: TabsProps = {defaultValue: 'one', variant: 'pill'};
    const radarProps: RadarChartProps = {axes: [{label: 'Gain', value: 4.8}, {label: 'Load', value: 4.5}, {label: 'Fun', value: 4.6}, {label: 'Teach', value: 4.7}]};

    void [
      Accordion, AccordionContent, AccordionItem, AccordionTrigger,
      AlertDialog, Avatar, AvatarGroup, Badge, BrandMark, BreadcrumbItem, Breadcrumbs,
      Button, PrimitiveButton, CompatControlsButton, CompatControlsCard, CompatControlsIconButton,
      CompatControlsLinkButton, CompatControlsLoading, CompatControlsSkeleton,
      Card, CardContent, CardHeader, CardTitle, Checkbox, Collapsible,
      Combobox, SubpathCombobox, ComboboxField, ConfirmDialog, DataTable, DataTableBody,
      DataTableCell, DataTableHead, DataTableHeaderCell, DataTableRow, Dialog,
      DimensionBar, DistributionBars, Drawer, SubpathDrawer, DropdownMenu,
      DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator,
      DropdownMenuTrigger, EmptyState, Feedback, Field, FilterChips, FormRow,
      IconButton, ImageLightbox, Input, CompatControlsInput, Kbd, LinkButton, LoadingIndicator, MediaGrid,
      Pagination, SubpathPagination, PasswordField, Popover, PopoverContent, PopoverTrigger,
      PrimitiveBrandMark, PrimitiveSkeletonBlock, RadarChart, SubpathRadarChart,
      RadioGroup, RadioGroupItem, RatingInput, RatingStars, RetryNotice, ScoreHero,
      SubpathScoreHero, SegmentedControl, Select, SubpathSelect, SelectField, SelectGroup,
      SelectOption, Skeleton, SkeletonAvatar, SkeletonBlock, SkeletonText, StatCard,
      StatusBanner, Surface, Switch, SwitchField, Tabs, SubpathTabs, TabsContent,
      TabsList, TabsTrigger, TagGroup, TagInput, TextField, TextareaField, ThemeProvider,
      ThemeScript, SubpathThemeScript, ThemeSelector, Timeline, TimelineItem, Toast,
      Toaster, Tooltip, SubpathTooltip, Verbatim, LanguageSelector, LocaleProvider,
      toast, useTheme, useDialog, usePreference, useLocale, choice, props, iconProps,
      inputProps, themeProvProps, brandProps, selectProps, skeletonProps, tabsProps, radarProps,
      SPACE_PX, PRODUCT_RADIUS_VARS, PRODUCT_DURATION_MS,
    ];
  `,
  );
  run('node', [
    'node_modules/typescript/bin/tsc',
    '--noEmit',
    '--strict',
    '--module',
    'nodenext',
    '--target',
    'es2020',
    'consumer.ts',
  ]);
  writeFileSync(
    join(cwd, 'render.mjs'),
    `
    import assert from 'node:assert/strict';
    import {readFileSync} from 'node:fs';
    import {createElement as h} from 'react';
    import {renderToStaticMarkup} from 'react-dom/server';
    import {
      Accordion, AccordionContent, AccordionItem, AccordionTrigger,
      AvatarGroup, Badge, BrandMark, BreadcrumbItem, Breadcrumbs, Button,
      Card, CardHeader, CardTitle, Checkbox, ChoiceMenu, Collapsible,
      ComboboxField, ConfirmDialog, DataTable, DataTableBody, DataTableCell,
      DataTableRow, DimensionBar, DistributionBars, Drawer, DropdownMenu,
      DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, EmptyState,
      Field, FilterChips, FormRow, IconButton, Input, Kbd, LinkButton, LoadingIndicator,
      MediaGrid, Pagination, Popover, PopoverContent, PopoverTrigger, RadarChart,
      RadioGroup, RadioGroupItem, RatingInput, RatingStars, ScoreHero,
      SegmentedControl, SelectField, Skeleton, SkeletonAvatar, SkeletonBlock,
      SkeletonText, StatCard, StatusBanner, Surface, SwitchField, Tabs,
      TabsContent, TabsList, TabsTrigger, TagInput, TextField, ThemeScript, Timeline,
      TimelineItem, Toaster, Tooltip, Verbatim,
    } from '@closedwhu/luotopia-webkit';
    import {
      PRODUCT_DURATION_MS,
      PRODUCT_RADIUS_VARS,
      SPACE_PX,
    } from '@closedwhu/luotopia-tokens';
    import { ThemeProvider, ThemeSelector } from '@closedwhu/luotopia-webkit/theme';
    import { LocaleProvider, LanguageSelector } from '@closedwhu/luotopia-webkit/i18n';
    import {
      Button as ControlsButton,
      Card as ControlsCard,
      Skeleton as ControlsSkeleton,
    } from '@closedwhu/luotopia-webkit/controls';

    assert.equal(ControlsButton, Button);
    assert.equal(ControlsCard, Card);
    assert.equal(ControlsSkeleton, Skeleton);
    assert.equal(SPACE_PX['4'], 16);
    assert.equal(PRODUCT_RADIUS_VARS.md, 'var(--lt-radius-md)');
    assert.equal(PRODUCT_DURATION_MS.normal, 160);

    const inputHtml = renderToStaticMarkup(h(Input, {
      'aria-label': 'Search courses',
      size: 'sm',
      invalid: true,
      startAdornment: h('span', null, '/'),
      endAdornment: h(Kbd, {keys: ['⌘', 'K']}),
    }));
    assert.ok(
      inputHtml.includes('data-slot="lt-input-group"') &&
      inputHtml.includes('data-slot="lt-input-start"') &&
      inputHtml.includes('data-slot="lt-input-end"') &&
      inputHtml.includes('data-control-focused="false"') &&
      inputHtml.includes('data-invalid="true"') &&
      inputHtml.includes('data-size="sm"'),
      inputHtml,
    );

    const adornedFieldHtml = renderToStaticMarkup(h(TextField, {
      label: 'Webhook',
      startAdornment: 'https://',
      error: 'Invalid host',
    }));
    assert.ok(
      adornedFieldHtml.includes('data-slot="lt-input-start"') &&
      adornedFieldHtml.includes('data-invalid="true"') &&
      adornedFieldHtml.includes('data-tone="danger"'),
      adornedFieldHtml,
    );

    const warningFieldHtml = renderToStaticMarkup(h(TextField, {
      label: 'Callback URI',
      warning: 'Loopback HTTP only',
      tone: 'warning',
    }));
    assert.ok(
      warningFieldHtml.includes('data-tone="warning"') &&
      warningFieldHtml.includes('data-slot="lt-field-warning"'),
      warningFieldHtml,
    );

    const successInputHtml = renderToStaticMarkup(h(Input, {
      'aria-label': 'Verified domain',
      tone: 'success',
    }));
    assert.ok(successInputHtml.includes('data-tone="success"'), successInputHtml);

    const brandHtml = renderToStaticMarkup(h(BrandMark, {size: 28, label: 'Luotopia'}));
    assert.ok(brandHtml.includes('viewBox="151 120 720 720"') && brandHtml.includes('data-slot="lt-brand-mark"'), brandHtml);

    const loadingStatus = renderToStaticMarkup(h(LoadingIndicator, {label:'Loading trail data'}));
    assert.ok(loadingStatus.includes('role="status"') && loadingStatus.includes('Loading trail data'), loadingStatus);

    const listSkeleton = renderToStaticMarkup(h(Skeleton, {label:'Loading list', variant:'list', rows: 4}));
    assert.ok(!listSkeleton.includes('lt-skeleton-avatar'), 'Default list skeleton must not render circular avatars');

    const cardSkeleton = renderToStaticMarkup(h(Skeleton, {label:'Loading cards', variant:'card', rows: 2, columns: 2}));
    assert.ok(cardSkeleton.includes('data-variant="card"') && cardSkeleton.includes('data-grid="true"'), cardSkeleton);

    const atomicSkeleton = renderToStaticMarkup(h('div', null,
      h(SkeletonBlock, {width: 120, height: 16}),
      h(SkeletonText, {lines: 2}),
      h(SkeletonAvatar, {size: 32})));
    assert.ok(atomicSkeleton.includes('data-slot="lt-skeleton-block"') && atomicSkeleton.includes('data-slot="lt-skeleton-text"'), atomicSkeleton);

    const selectHtml = renderToStaticMarkup(h(SelectField, {
      label: 'Campus',
      value: 'info',
      options: [{value: 'info', label: 'Information Campus'}, {value: 'eng', label: 'Engineering'}],
    }));
    assert.ok(selectHtml.includes('role="combobox"') && !selectHtml.includes('<select'), selectHtml);

    const comboHtml = renderToStaticMarkup(h(ComboboxField, {
      label: 'Course',
      value: 'cs3021',
      options: [{value: 'cs3021', label: 'Operating Systems'}],
    }));
    assert.ok(comboHtml.includes('role="combobox"') && !comboHtml.includes('<select'), comboHtml);

    const prefsHtml = renderToStaticMarkup(
      h(ThemeProvider, {storageKey: 'lt-theme', cookieName: 'lt-theme', tapHighlight: true},
        h(LocaleProvider, {locales: [{value: 'zh-CN', label: '简体中文'}, {value: 'en', label: 'English'}], storageKey: 'lt-locale', cookieName: 'lt-locale'},
          h(ThemeSelector, {variant: 'field'}),
          h(ThemeSelector, {variant: 'pill'}),
          h(LanguageSelector, {variant: 'field'}),
          h(LanguageSelector, {variant: 'icon'}))));
    assert.ok(!prefsHtml.includes('<select'), 'ThemeSelector and LanguageSelector must render zero native <select>');

    const tabsHtml = renderToStaticMarkup(
      h(Tabs, {defaultValue: 'a', variant: 'line'},
        h(TabsList, {'aria-label': 'Sections'},
          h(TabsTrigger, {value: 'a', badge: 3}, 'Overview'),
          h(TabsTrigger, {value: 'b', href: '/reviews'}, 'Reviews')),
        h(TabsContent, {value: 'a'}, 'Panel A')));
    assert.ok(tabsHtml.includes('role="tablist"') && tabsHtml.includes('href="/reviews"'), tabsHtml);

    const segHtml = renderToStaticMarkup(h(SegmentedControl, {
      value: 'week',
      onSelect(){},
      options: [{value: 'week', label: 'Week'}, {value: 'month', label: 'Month'}],
    }));
    assert.ok(segHtml.includes('role="radiogroup"') && segHtml.includes('role="radio"'), segHtml);

    const controlsHtml = renderToStaticMarkup(h('div', null,
      h(Surface, {elevation: 'subtle'},
        h(StatusBanner, {variant: 'warning', title: 'Pending', description: 'Under review'}),
        h(FormRow, {columns: 2},
          h(Field, {label: 'Tag'}, h(TagInput, {defaultValue: ['os']})),
          h(SwitchField, {label: 'Notify', defaultChecked: true})),
        h(Checkbox, {label: 'Verified', defaultChecked: true}),
        h(RadioGroup, {label: 'Sort', defaultValue: 'hot'},
          h(RadioGroupItem, {value: 'hot', label: 'Top'})),
        h(FilterChips, {options: [{value: 'all', label: 'All', count: 12}], defaultValue: 'all'}),
        h(RatingInput, {label: 'Score', defaultValue: 5}),
        h(Pagination, {page: 2, totalPages: 8, totalItems: 160, onPageChange(){}}),
        h(Breadcrumbs, null,
          h(BreadcrumbItem, {href: '/'}, 'Home'),
          h(BreadcrumbItem, {current: true}, 'CS3021')),
        h(Collapsible, {title: 'Details', defaultOpen: true}, 'Body'),
        h(Accordion, {defaultValue: 'q1'},
          h(AccordionItem, {value: 'q1'},
            h(AccordionTrigger, null, 'Question'),
            h(AccordionContent, null, 'Answer'))),
        h(AvatarGroup, {items: [{name: 'Alice'}, {name: 'Bob'}, {name: 'Carol'}], max: 2}),
        h(Tooltip, {content: 'Copy'}, h(Button, null, 'Hover')),
        h(Popover, null, h(PopoverTrigger, null, 'Open'), h(PopoverContent, null, 'Info')),
        h(DropdownMenu, null,
          h(DropdownMenuTrigger, null, 'Actions'),
          h(DropdownMenuContent, null,
            h(DropdownMenuItem, null, 'Edit'))),
        h(Drawer, {open: false, onClose(){}, title: 'Inspector'}, 'Body'),
        h(Toaster, {dismissLabel: '关闭通知'}))));
    assert.ok(!controlsHtml.includes('<select') && !controlsHtml.includes('<details'), controlsHtml);

    const vizHtml = renderToStaticMarkup(h('div', null,
      h(ScoreHero, {score: 4.7, count: 186, label: 'Overall'}),
      h(RatingStars, {value: 4.5}),
      h(DimensionBar, {label: 'Gain', value: 4.8}),
      h(DistributionBars, {items: [{key: '5', label: '5 ★', count: 120}]}),
      h(RadarChart, {axes: [
        {label: 'Gain', value: 4.8},
        {label: 'Teach', value: 4.7},
        {label: 'Fun', value: 4.6},
        {label: 'Load', value: 4.5},
      ]}),
      h(StatCard, {label: 'Pass rate', value: '98.6%', delta: '+1.2%', deltaTone: 'success'}),
      h(MediaGrid, {items: [{src: '/icon.svg', alt: 'Icon'}]}),
      h(Timeline, null,
        h(TimelineItem, {status: 'active', time: '14:05', title: 'Next Lab'}))));
    assert.ok(vizHtml.includes('data-slot="lt-radar-chart"') && vizHtml.includes('data-status="active"'), vizHtml);

    const menu = renderToStaticMarkup(h(ChoiceMenu, {label:'Language', title:'Choose language', closeLabel:'Close',
      options:[{value:'en', label:'English', lang:'en'}], value:'en', onSelect(){}}, 'English'));
    assert.ok(menu.includes('aria-checked="true"') && menu.includes('lang="en"') && !menu.includes('title="Language"'), menu);

    const kbd = renderToStaticMarkup(h(Kbd, {keys:['⌘', 'K']}));
    assert.ok(kbd.includes('translate="no"') && kbd.includes('\u00A0'), kbd);

    const verbatim = renderToStaticMarkup(h(Verbatim, {mono:true}, 'X-Api-Key'));
    assert.ok(verbatim.includes('translate="no"') && verbatim.includes('data-mono="true"'), verbatim);

    const iconBtn = renderToStaticMarkup(h(IconButton, {'aria-label':'Copy'}, 'x'));
    assert.ok(iconBtn.includes('aria-label="Copy"') && iconBtn.includes('aria-hidden="true"'), iconBtn);

    const linkBtn = renderToStaticMarkup(h(LinkButton, {href:'/docs', variant:'soft'}, 'Docs'));
    assert.ok(linkBtn.includes('href="/docs"') && linkBtn.includes('data-slot="lt-link-button"'), linkBtn);

    const cardHtml = renderToStaticMarkup(h(Card, null, h(CardHeader, null, h(CardTitle, null, 'Quota'))));
    assert.ok(cardHtml.includes('data-slot="lt-card"') && cardHtml.includes('data-slot="lt-card-title"'), cardHtml);

    const tableHtml = renderToStaticMarkup(
      h(DataTable, {density:'compact'},
        h(DataTableBody, null,
          h(DataTableRow, null,
            h(DataTableCell, {mono:true}, 'GET /api/v1/dining'),
            h(DataTableCell, {numeric:true}, '99.98%')))));
    assert.ok(tableHtml.includes('data-density="compact"') && tableHtml.includes('data-numeric="true"'), tableHtml);

    const emptyHtml = renderToStaticMarkup(h(EmptyState, {title:'No courses', description:'Import timetable'}));
    assert.ok(emptyHtml.includes('data-slot="lt-empty-state"'), emptyHtml);

    const badgeHtml = renderToStaticMarkup(h(Badge, {variant:'success', dot:true}, 'Operational'));
    assert.ok(badgeHtml.includes('data-variant="success"'), badgeHtml);

    const alertHtml = renderToStaticMarkup(h(ConfirmDialog, {
      open:true, title:'Revoke key?', confirmLabel:'Revoke', prompt:'Irreversible.',
      cancel(){}, action(){},
    }));
    assert.ok(alertHtml.includes('role="alertdialog"'), alertHtml);

    const scriptHtml = renderToStaticMarkup(h(ThemeScript, {storageKey:'lt-theme', cookieName:'lt-theme', defaultTheme:'dark'}));
    assert.ok(
      scriptHtml.includes('lt-theme') &&
      scriptHtml.includes("v==='system'") &&
      scriptHtml.includes("(v==='auto'||v==='light'||v==='dark')?v"),
      scriptHtml,
    );

    const checkAsset = (file) => {
      assert.ok(readFileSync(new URL(import.meta.resolve('@closedwhu/luotopia-' + file))).length > 0, file);
    };
    checkAsset('tokens/product.css');
    checkAsset('tokens/product-tailwind.css');
    checkAsset('tokens/brand.css');
    checkAsset('tokens/marketing.css');
    checkAsset('tokens/marketing-tailwind.css');
    checkAsset('webkit/styles.css');
    checkAsset('webkit/marketing/PageHeader.astro');
    checkAsset('webkit/marketing/AuroraBackground.astro');
    checkAsset('webkit/marketing/FeatureCard.astro');

    const html = renderToStaticMarkup(h(Button, {busy:true}, 'Confirm'));
    const marketing = await import('@closedwhu/luotopia-webkit/marketing');
    assert.equal(typeof marketing.setupGlassLight, 'function');
    assert.equal(typeof marketing.setupReveals, 'function');
    assert.ok(html.includes('disabled') && html.includes('Confirm') && html.includes('lt-button-spinner'), html);
    console.log('Consumer verified RSC boundaries, CSS, declarations, zero-native controls, data-viz and React SSR:', html);
  `,
  );
  run('node', ['render.mjs']);
});

// Marketing-only projects must be able to install and load effects without React.
await checkConsumer(
  { [webkit]: dependencies[webkit], [tokens]: dependencies[tokens] },
  (cwd, run) => {
    writeFileSync(
      join(cwd, 'marketing.mjs'),
      `
    import assert from 'node:assert/strict';
    import {setupGlassLight, setupReveals, setupTabs, setupImageLightbox, setupDrawerGroup, createHeightAnimator} from '@closedwhu/luotopia-webkit/marketing';
    assert.throws(() => import.meta.resolve('react'), {code:'ERR_MODULE_NOT_FOUND'});
    assert.throws(() => import.meta.resolve('react-dom'), {code:'ERR_MODULE_NOT_FOUND'});
    assert.equal(typeof setupGlassLight, 'function');
    assert.equal(typeof setupReveals, 'function');
    assert.equal(typeof setupTabs, 'function');
    assert.equal(typeof setupImageLightbox, 'function');
    assert.equal(typeof setupDrawerGroup, 'function');
    assert.equal(typeof createHeightAnimator, 'function');
  `,
    );
    run('node', ['marketing.mjs']);
  },
);

// Only after publication can npm resolve the unmodified dependency range on its own.
if (registry) {
  await checkConsumer({ ...peers, [webkit]: dependencies[webkit] }, (cwd, run) => {
    run('npm', ['ls', '--all', tokens]);
  });
}
