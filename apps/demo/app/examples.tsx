'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  AlertDialog,
  Avatar,
  AvatarGroup,
  Badge,
  BreadcrumbItem,
  Breadcrumbs,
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
  Collapsible,
  ComboboxField,
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeaderCell,
  DataTableRow,
  Dialog,
  DimensionBar,
  DistributionBars,
  Drawer,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  EmptyState,
  Feedback,
  FilterChips,
  FormRow,
  IconButton,
  Input,
  Kbd,
  LinkButton,
  LoadingIndicator,
  MediaGrid,
  Pagination,
  PasswordField,
  Popover,
  PopoverContent,
  PopoverTrigger,
  RadarChart,
  RadioGroup,
  RadioGroupItem,
  RatingInput,
  RetryNotice,
  ScoreHero,
  SegmentedControl,
  SelectField,
  Skeleton,
  StatCard,
  StatusBanner,
  Surface,
  SwitchField,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  TagInput,
  TextField,
  TextareaField,
  Timeline,
  TimelineItem,
  Tooltip,
  Verbatim,
  toast,
  type ButtonVariant,
  type ControlSize,
  type SelectItemOrGroup,
  type SkeletonMedia,
  type SkeletonVariant,
} from '@closedwhu/luotopia-webkit';
import { usePreference } from '@closedwhu/luotopia-webkit/hooks';
import { ThemeSelector, useTheme, type Theme } from '@closedwhu/luotopia-webkit/theme';
import { LanguageSelector, useLocale } from '@closedwhu/luotopia-webkit/i18n';
import { DEMO_LOCALES, formatVars, type DemoCopy } from '../i18n';
import { DemoLocale, formatNodes, useDemoCopy, useLocalizedState } from '../i18n/client';
import { Code } from './guide';

export { DEMO_LOCALES, DemoLocale };

const STAR_DISTRIBUTION = [
  { key: '5', label: '5 ★', count: 128, tone: 'success' as const },
  { key: '4', label: '4 ★', count: 43, tone: 'primary' as const },
  { key: '3', label: '3 ★', count: 11, tone: 'cat-3' as const },
  { key: '2', label: '2 ★', count: 3, tone: 'warning' as const },
  { key: '1', label: '1 ★', count: 1, tone: 'danger' as const },
];

export function buildCampusSectors(copy: DemoCopy): readonly SelectItemOrGroup<string>[] {
  const s = copy.examples.campusSectors;
  return [
    {
      label: s.mainGroup,
      options: [
        {
          value: 'liberal-arts',
          label: s.liberalArts.label,
          description: s.liberalArts.description,
        },
        {
          value: 'engineering',
          label: s.engineering.label,
          description: s.engineering.description,
        },
        {
          value: 'information',
          label: s.information.label,
          description: s.information.description,
        },
      ],
    },
    {
      label: s.medicalGroup,
      options: [
        {
          value: 'medicine',
          label: s.medicine.label,
          description: s.medicine.description,
        },
      ],
    },
  ];
}

function buildCourseCatalog(copy: DemoCopy): readonly SelectItemOrGroup<string>[] {
  const c = copy.examples.courseCatalog;
  return [
    {
      label: c.csGroup,
      options: [
        {
          value: 'cs3021',
          label: `CS3021 · ${c.cs3021.title}`,
          description: c.cs3021.description,
          keywords: ['cs3021', 'os', 'kernel', c.cs3021.title],
        },
        {
          value: 'cs3054',
          label: `CS3054 · ${c.cs3054.title}`,
          description: c.cs3054.description,
          keywords: ['cs3054', 'tcp', 'network', c.cs3054.title],
        },
        {
          value: 'se3109',
          label: `SE3109 · ${c.se3109.title}`,
          description: c.se3109.description,
          keywords: ['se3109', 'raft', 'consensus', c.se3109.title],
        },
      ],
    },
    {
      label: c.mathGroup,
      options: [
        {
          value: 'ma2104',
          label: `MA2104 · ${c.ma2104.title}`,
          description: c.ma2104.description,
          keywords: ['ma2104', 'matrix', 'math', c.ma2104.title],
        },
      ],
    },
  ];
}

/* ── Hero Workbench Bento (Zero Landscape Copy, Real Live Primitives) ── */

export function WorkbenchBento() {
  const { locale, copy } = useDemoCopy();
  const w = copy.examples.workbench;
  const axesCopy = copy.examples.courseAxes;

  const [chartTab, setChartTab] = useState('radar');
  const [controlTab, setControlTab] = useState('course');
  const [selectedCourse, setSelectedCourse] = useState('cs3021');
  const [campus, setCampus] = useState('information');
  const [rating, setRating] = useState(5);
  const [tags, setTags] = useLocalizedState<string[]>([...w.defaultTags]);
  const [autoSync, setAutoSync] = useState(true);
  const [chipFilter, setChipFilter] = useState('verified');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const courseAxes = useMemo(
    () => [
      { label: axesCopy.gain, value: 4.8 },
      { label: axesCopy.teaching, value: 4.7 },
      { label: axesCopy.interest, value: 4.6 },
      { label: axesCopy.workload, value: 4.5 },
    ],
    [axesCopy],
  );
  const campusSectors = useMemo(() => buildCampusSectors(copy), [copy]);
  const courseOptions = useMemo(() => buildCourseCatalog(copy), [copy]);
  const numberFmt = useMemo(() => new Intl.NumberFormat(locale), [locale]);

  return (
    <div className="bento-grid">
      {/* Card 1: Multi-Dimensional Course Evaluation Data-Viz */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>
              <Verbatim mono>CS3021</Verbatim> · {copy.examples.courseCatalog.cs3021.title}
            </CardTitle>
            <CardDescription>{w.courseSubtitle}</CardDescription>
          </div>
          <CardAction>
            <Tabs value={chartTab} onValueChange={setChartTab} variant="pill">
              <TabsList aria-label={w.vizAria}>
                <TabsTrigger value="radar">{w.tabRadar}</TabsTrigger>
                <TabsTrigger value="bars">{w.tabBars}</TabsTrigger>
                <TabsTrigger value="dist">{w.tabDist}</TabsTrigger>
              </TabsList>
            </Tabs>
          </CardAction>
        </CardHeader>
        <CardContent className="bento-stack">
          <ScoreHero
            score={4.7}
            label={w.overallLabel}
            subtitle={formatVars(w.reviewsCount, { count: numberFmt.format(186) })}
            ratingLabel={formatVars(w.ratingAria, { score: '4.7', max: '5' })}
            badge={<Badge variant="success">{w.casVerified}</Badge>}
          />
          {chartTab === 'radar' && (
            <RadarChart axes={courseAxes} size={220} aria-label={w.radarAria} />
          )}
          {chartTab === 'bars' && (
            <div className="bento-stack">
              {courseAxes.map((axis) => (
                <DimensionBar key={axis.label} label={axis.label} value={axis.value} tone="auto" />
              ))}
            </div>
          )}
          {chartTab === 'dist' && (
            <DistributionBars items={STAR_DISTRIBUTION} showPercentage showCount />
          )}
        </CardContent>
      </Card>

      {/* Card 2: Interactive Course Evaluation Form */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>{w.evalTitle}</CardTitle>
          </div>
          <CardAction>
            <Tooltip content={w.labTooltip}>
              <IconButton
                size="sm"
                variant="soft"
                aria-label={w.labTooltip}
                onClick={() => setDrawerOpen(true)}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                >
                  <rect x="2" y="2.5" width="12" height="11" rx="2" />
                  <path d="M9.5 2.5v11" />
                </svg>
              </IconButton>
            </Tooltip>
          </CardAction>
        </CardHeader>
        <CardContent>
          <Tabs value={controlTab} onValueChange={setControlTab} variant="line">
            <TabsList aria-label={w.panelAria}>
              <TabsTrigger value="course">{w.tabSubmit}</TabsTrigger>
              <TabsTrigger value="filters">{w.tabFilters}</TabsTrigger>
            </TabsList>
            <TabsContent value="course">
              <div className="bento-stack">
                <ComboboxField
                  label={w.enrolledCourseLabel}
                  value={selectedCourse}
                  onValueChange={setSelectedCourse}
                  options={courseOptions}
                  placeholder={copy.common.selectPlaceholder}
                  searchPlaceholder={w.courseSearchPlaceholder}
                  emptyMessage={copy.common.noMatches}
                  clearLabel={copy.common.clearSelection}
                />
                <SelectField
                  label={w.campusLabel}
                  value={campus}
                  onValueChange={setCampus}
                  options={campusSectors}
                  placeholder={copy.common.selectPlaceholder}
                />
                <RatingInput
                  label={w.seminarRatingLabel}
                  value={rating}
                  onValueChange={setRating}
                  labels={w.ratingSteps}
                />
              </div>
            </TabsContent>
            <TabsContent value="filters">
              <div className="bento-stack">
                <FilterChips
                  aria-label={w.filterAria}
                  value={chipFilter}
                  onValueChange={setChipFilter}
                  options={[
                    { value: 'all', label: w.filterAll, count: 186 },
                    { value: 'verified', label: w.filterVerified, count: 152 },
                    { value: 'archived', label: w.filterArchived, count: 34 },
                  ]}
                />
                <TagInput
                  label={w.tagsLabel}
                  value={tags}
                  onChange={setTags}
                  placeholder={copy.common.addTagPlaceholder}
                  removeLabel={(tag) => formatVars(copy.common.removeTagLabel, { tag })}
                  maxTags={5}
                />
                <SwitchField
                  label={w.syncIcalLabel}
                  description={w.syncIcalDesc}
                  checked={autoSync}
                  onCheckedChange={setAutoSync}
                />
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Card 3: Academic Timeline + StatusBanner + Teaching Team */}
      <Card className="bento-wide">
        <CardHeader>
          <div>
            <CardTitle>{w.scheduleTitle}</CardTitle>
          </div>
          <CardAction>
            <div className="row">
              <AvatarGroup
                size={28}
                max={3}
                items={w.teamNames.map((name) => ({ name }))}
              />
              <Button size="sm" variant="soft" onClick={() => setDrawerOpen(true)}>
                {w.sessionDetailsBtn}
              </Button>
            </div>
          </CardAction>
        </CardHeader>
        <CardContent className="bento-split">
          <Timeline>
            <TimelineItem
              status="completed"
              time={w.t1Time}
              title={w.t1Title}
              meta={w.t1Meta}
              badge={<Badge variant="neutral">{w.t1Badge}</Badge>}
            />
            <TimelineItem
              status="active"
              time={w.t2Time}
              title={w.t2Title}
              description={w.t2Desc}
              meta={w.t2Meta}
              badge={
                <Badge variant="primary" dot>
                  {w.t2Badge}
                </Badge>
              }
            />
            <TimelineItem
              status="upcoming"
              time={w.t3Time}
              title={w.t3Title}
              meta={w.t3Meta}
            />
          </Timeline>

          <div className="bento-stack">
            <div className="stat-row">
              <StatCard
                density="compact"
                label={w.statMedianLabel}
                value="91.5"
                delta={w.statMedianDelta}
                deltaTone="success"
                hint={w.statMedianHint}
              />
              <StatCard
                density="compact"
                label={w.statPassLabel}
                value="98.6%"
                delta={w.statPassDelta}
                deltaTone="neutral"
                hint={w.statPassHint}
              />
            </div>
            <StatusBanner
              variant="info"
              title={w.icalBannerTitle}
              description={formatNodes(w.icalBannerDesc, {
                host: <Verbatim mono>calendar.whu.sb</Verbatim>,
              })}
            />
          </div>
        </CardContent>
      </Card>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        closeLabel={copy.common.close}
        title={w.drawerTitle}
        description={w.drawerDesc}
        footer={
          <>
            <Button variant="soft" onClick={() => setDrawerOpen(false)}>
              {copy.common.close}
            </Button>
            <Button
              onClick={() => {
                setDrawerOpen(false);
                toast({ message: w.copiedIcalToast, tone: 'success' });
              }}
            >
              {w.copyIcalBtn}
            </Button>
          </>
        }
      >
        <div className="bento-stack">
          <StatusBanner
            variant="warning"
            title={w.envCheckTitle}
            description={formatNodes(w.envCheckDesc, {
              cmd: <Verbatim mono>qemu-system-riscv64 &gt;= 8.2</Verbatim>,
            })}
          />
          <Surface elevation="subtle">
            <strong>{w.gradingTitle}</strong>
            <p style={{ margin: '6px 0 0', color: 'var(--lt-muted)' }}>{w.gradingDesc}</p>
          </Surface>
        </div>
      </Drawer>
    </div>
  );
}

/* ── Dedicated Section Demos ── */

const PHOTO_PALETTES = [
  // design-gate: brand-artwork -- Standalone <img> SVG data-URI specimen requires self-contained brand fills across isolated document boundary
  { bg: '#e6f0fd', card: '#ffffff', stroke: '#005bac', ink: '#0e4675' },
  // design-gate: brand-artwork -- Standalone <img> SVG data-URI specimen requires self-contained brand fills across isolated document boundary
  { bg: '#e6f6f0', card: '#ffffff', stroke: '#0b674e', ink: '#0b674e' },
  // design-gate: brand-artwork -- Standalone <img> SVG data-URI specimen requires self-contained brand fills across isolated document boundary
  { bg: '#f1effd', card: '#ffffff', stroke: '#5c46b8', ink: '#5c46b8' },
] as const;

function escapeXml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function buildSpecimenSvg(
  palette: (typeof PHOTO_PALETTES)[number],
  label: string,
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 320"><rect width="480" height="320" fill="${palette.bg}"/><rect x="36" y="48" width="408" height="224" rx="16" fill="${palette.card}" stroke="${palette.stroke}" stroke-opacity="0.2"/><text x="240" y="166" font-family="system-ui, sans-serif" font-size="18" fill="${palette.ink}" text-anchor="middle">${escapeXml(label)}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function DataVizShowcase() {
  const { copy } = useDemoCopy();
  const dv = copy.examples.dataviz;
  const [gradeMode, setGradeMode] = useState<'grades' | 'stars'>('grades');

  const photos = useMemo(
    () => [
      {
        src: buildSpecimenSvg(PHOTO_PALETTES[0], dv.photo1Label),
        alt: dv.photo1Label,
        caption: dv.photo1Caption,
      },
      {
        src: buildSpecimenSvg(PHOTO_PALETTES[1], dv.photo2Label),
        alt: dv.photo2Label,
        caption: dv.photo2Caption,
      },
      {
        src: buildSpecimenSvg(PHOTO_PALETTES[2], dv.photo3Label),
        alt: dv.photo3Label,
        caption: dv.photo3Caption,
      },
    ],
    [dv],
  );

  return (
    <div className="stage">
      <div className="bento-split">
        <Surface className="bento-stack">
          <div className="workspace-toolbar" style={{ marginBottom: 0 }}>
            <strong>{dv.distTitle}</strong>
            <SegmentedControl
              size="sm"
              aria-label={dv.datasetAria}
              value={gradeMode}
              onSelect={setGradeMode}
              options={[
                { value: 'grades', label: dv.gradeBrackets },
                { value: 'stars', label: dv.starBreakdown },
              ]}
            />
          </div>
          <DistributionBars
            showCount
            showPercentage
            items={
              gradeMode === 'grades'
                ? [
                    { key: '90', label: '90–100 (4.0)', count: 54, tone: 'success' },
                    { key: '85', label: '85–89 (3.7)', count: 48, tone: 'primary' },
                    { key: '80', label: '80–84 (3.3)', count: 29, tone: 'cat-3' },
                    { key: '75', label: '75–79 (2.7)', count: 12, tone: 'warning' },
                    { key: '60', label: '< 75', count: 5, tone: 'danger' },
                  ]
                : STAR_DISTRIBUTION
            }
          />
        </Surface>

        <Surface className="bento-stack">
          <strong>{dv.photosTitle}</strong>
          <MediaGrid
            items={photos}
            closeLabel={dv.lightboxClose}
            prevLabel={dv.lightboxPrev}
            nextLabel={dv.lightboxNext}
            zoomLabel={dv.lightboxZoom}
          />
        </Surface>
      </div>
    </div>
  );
}

export function SelectAndComboboxDemo() {
  const { copy } = useDemoCopy();
  const s = copy.examples.selects;
  const [sector, setSector] = useState('liberal-arts');
  const [course, setCourse] = useState('cs3054');

  const campusSectors = useMemo(() => buildCampusSectors(copy), [copy]);
  const courseOptions = useMemo(() => buildCourseCatalog(copy), [copy]);

  return (
    <>
      <div className="stage">
        <FormRow columns={2}>
          <SelectField
            label={s.campusLabel}
            value={sector}
            onValueChange={setSector}
            options={campusSectors}
            placeholder={copy.common.selectPlaceholder}
          />
          <ComboboxField
            label={s.courseLookupLabel}
            value={course}
            onValueChange={setCourse}
            options={courseOptions}
            clearable
            placeholder={copy.common.selectPlaceholder}
            searchPlaceholder={copy.common.searchPlaceholder}
            emptyMessage={copy.common.noMatches}
            clearLabel={copy.common.clearSelection}
            hint={s.courseLookupHint}
          />
        </FormRow>
      </div>
      <Code>{`import { ComboboxField, SelectField } from '@closedwhu/luotopia-webkit';

<SelectField label="Campus" value={sector} onValueChange={setSector} options={CAMPUS_SECTORS} />
<ComboboxField label="Course lookup" value={course} onValueChange={setCourse} options={COURSES} clearable />`}</Code>
    </>
  );
}

export function TabsAndNavigationDemo() {
  const { locale, copy } = useDemoCopy();
  const tn = copy.examples.tabsNav;
  const [page, setPage] = useState(4);
  const [activeTab, setActiveTab] = useState('posts');

  const fmt = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const pageSize = 20;
  const totalItems = 234;
  const startItem = (page - 1) * pageSize + 1;
  const endItem = Math.min(totalItems, page * pageSize);

  return (
    <div className="stage">
      <Breadcrumbs aria-label={tn.breadcrumbsAria}>
        <BreadcrumbItem href="#overview">
          <Verbatim>{tn.bcHome}</Verbatim>
        </BreadcrumbItem>
        <BreadcrumbItem href="#tabs-nav">{tn.bcSpaces}</BreadcrumbItem>
        <BreadcrumbItem current>{tn.bcCurrent}</BreadcrumbItem>
      </Breadcrumbs>

      <Surface className="bento-stack">
        <Tabs value={activeTab} onValueChange={setActiveTab} variant="line">
          <TabsList aria-label={tn.tabsAria}>
            <TabsTrigger value="posts" badge={18}>
              {tn.tabPosts}
            </TabsTrigger>
            <TabsTrigger value="sessions" badge={2}>
              {tn.tabSessions}
            </TabsTrigger>
            <TabsTrigger value="ical">{tn.tabIcal}</TabsTrigger>
          </TabsList>
          <TabsContent value="posts">
            <p style={{ margin: 0, color: 'var(--lt-muted)' }}>{tn.postsBody}</p>
          </TabsContent>
          <TabsContent value="sessions">
            <p style={{ margin: 0, color: 'var(--lt-muted)' }}>{tn.sessionsBody}</p>
          </TabsContent>
          <TabsContent value="ical">
            <p style={{ margin: 0, color: 'var(--lt-muted)' }}>{tn.icalBody}</p>
          </TabsContent>
        </Tabs>

        <Pagination
          page={page}
          totalPages={12}
          totalItems={totalItems}
          pageSize={pageSize}
          aria-label={tn.paginationAria}
          prevLabel={tn.prevLabel}
          nextLabel={tn.nextLabel}
          summary={`${fmt.format(startItem)}–${fmt.format(endItem)} / ${fmt.format(totalItems)}`}
          onPageChange={setPage}
        />
      </Surface>

      <Accordion type="single" defaultValue="faq-1" collapsible>
        <AccordionItem value="faq-1">
          <AccordionTrigger>{tn.faq1Q}</AccordionTrigger>
          <AccordionContent>
            {formatNodes(tn.faq1A, {
              runner: <Verbatim mono>qemu-system-riscv64</Verbatim>,
            })}
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="faq-2">
          <AccordionTrigger>{tn.faq2Q}</AccordionTrigger>
          <AccordionContent>{tn.faq2A}</AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

export function OverlaysDemo() {
  const { locale, copy } = useDemoCopy();
  const ov = copy.examples.overlays;
  const w = copy.examples.workbench;
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pinned, setPinned] = useState(true);
  const fmt = useMemo(() => new Intl.NumberFormat(locale), [locale]);

  return (
    <div className="stage">
      <div className="row">
        <DropdownMenu>
          <DropdownMenuTrigger className="lt-button" data-variant="soft">
            {ov.threadActions}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuLabel>{ov.moderationSharing}</DropdownMenuLabel>
            <DropdownMenuItem
              checked={pinned}
              onSelect={() => {
                const next = !pinned;
                setPinned(next);
                toast({
                  message: next ? ov.pinnedToast : ov.unpinnedToast,
                  tone: 'info',
                });
              }}
            >
              {ov.pinTop}
            </DropdownMenuItem>
            <DropdownMenuItem
              shortcut="⌘ C"
              onSelect={() => toast({ message: ov.copiedCanonicalToast, tone: 'success' })}
            >
              {ov.copyCanonical}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="danger"
              onSelect={() => toast({ message: ov.reportToast, tone: 'warning' })}
            >
              {ov.reportViolation}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Popover>
          <PopoverTrigger className="lt-button" data-variant="soft">
            {ov.icalSettings}
          </PopoverTrigger>
          <PopoverContent>
            <div className="bento-stack">
              <strong>{ov.reminderOffsetTitle}</strong>
              <p style={{ margin: 0, fontSize: '0.8125rem', color: 'var(--lt-muted)' }}>
                {ov.reminderOffsetDesc}
              </p>
              <Badge variant="primary" mono>
                <Verbatim mono>VALARM: -PT15M</Verbatim>
              </Badge>
            </div>
          </PopoverContent>
        </Popover>

        <Tooltip content={ov.dishTooltip}>
          <Button onClick={() => setDrawerOpen(true)}>{ov.dishBtn}</Button>
        </Tooltip>
      </div>

      <Collapsible
        title={ov.shortcutsTitle}
        meta={<Verbatim>↑ ↓ Enter Esc</Verbatim>}
      >
        <div className="row">
          <span>
            {formatNodes(ov.openSelect, {
              enter: <Kbd keys={['Enter']} />,
              space: <Kbd keys={['Space']} />,
            })}
          </span>
          <span>
            {formatNodes(ov.navigate, {
              arrows: (
                <>
                  <Kbd keys={['↑']} /> <Kbd keys={['↓']} /> <Kbd keys={['Home']} />{' '}
                  <Kbd keys={['End']} />
                </>
              ),
            })}
          </span>
          <span>
            {formatNodes(ov.dismissPopup, {
              esc: <Kbd keys={['Esc']} />,
            })}
          </span>
        </div>
      </Collapsible>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        closeLabel={copy.common.close}
        title={ov.dishDrawerTitle}
        description={ov.dishDrawerDesc}
        footer={
          <Button variant="soft" onClick={() => setDrawerOpen(false)}>
            {copy.common.done}
          </Button>
        }
      >
        <div className="bento-stack">
          <ScoreHero
            score={4.6}
            size="sm"
            label={ov.dishScoreLabel}
            subtitle={formatVars(w.reviewsCount, { count: fmt.format(64) })}
            ratingLabel={formatVars(w.ratingAria, { score: '4.6', max: '5' })}
          />
          <DimensionBar label={ov.axisPortion} value={4.7} />
          <DimensionBar label={ov.axisValue} value={4.8} />
          <DimensionBar label={ov.axisSpeed} value={4.4} />
        </div>
      </Drawer>
    </div>
  );
}

export function Buttons() {
  const { locale, copy } = useDemoCopy();
  const b = copy.examples.buttons;
  const [variant, chooseVariant] = useState<ButtonVariant>('primary');
  const [size, chooseSize] = useState<ControlSize>('md');
  const [busy, setBusy] = useState(false);
  const [count, setCount] = useState(12);
  const formatted = new Intl.NumberFormat(locale).format(count);

  return (
    <>
      <div className="stage">
        <div className="row">
          <Button variant={variant} size={size} busy={busy} onClick={() => setCount(count + 1)}>
            {b.syncTimetable}
          </Button>
          <LinkButton variant="soft" size={size} href="/design/">
            {copy.common.navDesignTokens}
          </LinkButton>
          <Tooltip content={b.resetTooltip}>
            <IconButton
              variant="soft"
              size={size}
              busy={busy}
              aria-label={b.resetAria}
              onClick={() => setCount(0)}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              >
                <path d="M2.5 8a5.5 5.5 0 1 0 1.4-3.7M2.5 2.5v3h3" />
              </svg>
            </IconButton>
          </Tooltip>
          <output>{formatVars(b.syncedCount, { count: formatted })}</output>
        </div>
        <FormRow columns={3}>
          <SegmentedControl
            size="sm"
            aria-label={b.variantAria}
            value={variant}
            onSelect={chooseVariant}
            options={[
              { value: 'primary', label: <Verbatim>primary</Verbatim> },
              { value: 'soft', label: <Verbatim>soft</Verbatim> },
              { value: 'subtle', label: <Verbatim>subtle</Verbatim> },
              { value: 'danger', label: <Verbatim>danger</Verbatim> },
            ]}
          />
          <SegmentedControl
            size="sm"
            aria-label={b.sizeAria}
            value={size}
            onSelect={chooseSize}
            options={[
              { value: 'sm', label: <Verbatim>sm (32px)</Verbatim> },
              { value: 'md', label: <Verbatim>md (36px)</Verbatim> },
              { value: 'lg', label: <Verbatim>lg (44px)</Verbatim> },
            ]}
          />
          <Checkbox
            compact
            label={b.busyLabel}
            checked={busy}
            onChange={(event) => setBusy(event.target.checked)}
          />
        </FormRow>
      </div>
      <Code>{`import { Button, IconButton, LinkButton } from '@closedwhu/luotopia-webkit';

<Button variant="${variant}" size="${size}"${busy ? ' busy' : ''} onClick={sync}>
  Sync timetable
</Button>
<IconButton aria-label="Reset counter" onClick={reset}><RefreshIcon /></IconButton>
<LinkButton variant="soft" href="/design/">Design Tokens</LinkButton>`}</Code>
    </>
  );
}

export function Profile() {
  const { copy } = useDemoCopy();
  const p = copy.examples.profile;
  const [size, setSize] = useState<'36' | '44' | '56'>('44');
  const numericSize = Number(size);

  return (
    <>
      <div className="stage">
        <Card className="sample-card">
          <CardHeader>
            <div className="sample-person">
              <Avatar name={p.avatarName} size={numericSize} />
              <div>
                <CardTitle>{p.personName}</CardTitle>
                <CardDescription>{p.personDept}</CardDescription>
              </div>
            </div>
            <CardAction>
              <Badge variant="success" dot>
                {p.casVerified}
              </Badge>
            </CardAction>
          </CardHeader>
          <CardContent>
            {formatNodes(p.scopesGranted, {
              s1: <Verbatim mono>dining:read</Verbatim>,
              s2: <Verbatim mono>dining:write</Verbatim>,
            })}
          </CardContent>
          <CardFooter>
            <Button size="sm" variant="soft">
              {p.viewContributions}
            </Button>
            <Kbd keys={['⌘', 'K']} />
          </CardFooter>
        </Card>
        <div className="row">
          <SegmentedControl
            size="sm"
            aria-label={p.avatarSizeAria}
            value={size}
            onSelect={setSize}
            options={[
              { value: '36', label: <Verbatim>36 px</Verbatim> },
              { value: '44', label: <Verbatim>44 px</Verbatim> },
              { value: '56', label: <Verbatim>56 px</Verbatim> },
            ]}
          />
        </div>
      </div>
      <Code>{`import { Avatar, Badge, Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@closedwhu/luotopia-webkit';

<Card>
  <CardHeader>
    <Avatar name="Mira Chen" size={${numericSize}} />
    <div>
      <CardTitle>Mira Chen</CardTitle>
      <CardDescription>School of Computer Science</CardDescription>
    </div>
    <CardAction><Badge variant="success" dot>CAS Verified</Badge></CardAction>
  </CardHeader>
  <CardContent>Active campus contributor.</CardContent>
</Card>`}</Code>
    </>
  );
}

export function FieldDemo() {
  const { copy } = useDemoCopy();
  const f = copy.examples.field;
  const [query, setQuery] = useLocalizedState(f.defaultQuery);
  const [callbackUri, setCallbackUri] = useState('http://localhost:3000/api/auth/callback');
  const [keyName, setKeyName] = useState('dining-collector-prod');
  const [verifiedDomain, setVerifiedDomain] = useState('hooks.whu.sb/v1/dining-sync');

  const trimmed = keyName.trim();
  const isHttpCallback = callbackUri.trim().startsWith('http://');
  const error = !trimmed
    ? f.errKeyEmpty
    : trimmed === 'dining-collector-prod'
      ? f.errKeyExists
      : trimmed.length > 28
        ? f.errKeyLong
        : undefined;

  return (
    <>
      <div className="stage">
        <div className="stage-narrow bento-stack">
          <Input
            aria-label={f.searchAria}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={f.searchPlaceholder}
            startAdornment={
              <svg
                aria-hidden="true"
                width="15"
                height="15"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              >
                <circle cx="7" cy="7" r="4.5" />
                <path d="m10.5 10.5 3.2 3.2" />
              </svg>
            }
            endAdornment={<Kbd keys={['⌘', 'K']} />}
          />
          <TextField
            label={f.callbackLabel}
            value={callbackUri}
            onChange={(event) => setCallbackUri(event.target.value)}
            warning={isHttpCallback ? f.httpWarning : undefined}
          />
          <TextField
            label={f.keyNameLabel}
            value={keyName}
            onChange={(event) => setKeyName(event.target.value)}
            hint={formatNodes(f.keyNameHint, {
              header: <Verbatim mono>X-Api-Key</Verbatim>,
            })}
            error={error}
          />
          <TextField
            label={f.webhookLabel}
            value={verifiedDomain}
            onChange={(event) => setVerifiedDomain(event.target.value)}
            tone="success"
            startAdornment={<Verbatim mono>https://</Verbatim>}
            endAdornment={
              <Badge variant="success" dot>
                {f.dnsVerified}
              </Badge>
            }
            hint={formatNodes(f.webhookHint, {
              header: <Verbatim mono>X-Luotopia-Signature</Verbatim>,
            })}
          />
        </div>
      </div>
      <Code>{`import { Badge, Input, Kbd, TextField, Verbatim } from '@closedwhu/luotopia-webkit';

<Input
  aria-label="Search courses or dining stalls"
  startAdornment={<SearchIcon />}
  endAdornment={<Kbd keys={['⌘', 'K']} />}
/>
<TextField
  label="OAuth callback URI"
  value={callbackUri}
  onChange={(e) => setCallbackUri(e.target.value)}
  warning="Loopback HTTP is restricted to local development; production clients require HTTPS."
/>
<TextField label="API key name" value={keyName} onChange={onChange} error={error} />
<TextField
  label="Verified webhook endpoint"
  value={verifiedDomain}
  onChange={(e) => setVerifiedDomain(e.target.value)}
  tone="success"
  startAdornment={<Verbatim mono>https://</Verbatim>}
  endAdornment={<Badge variant="success" dot>DNS Verified</Badge>}
/>`}</Code>
    </>
  );
}

export function FormControls() {
  const { copy } = useDemoCopy();
  const c = copy.examples.controls;
  const [scope, setScope] = useState<'read' | 'write' | 'admin'>('read');
  const [visibility, setVisibility] = useState('campus');
  const [visible, setVisible] = useState(false);
  const [note, setNote] = useLocalizedState(c.defaultNote);
  const [confirmed, setConfirmed] = useState(true);
  const [digest, setDigest] = useState(true);
  const [tags, setTags] = useLocalizedState<string[]>([...c.defaultTags]);

  return (
    <>
      <div className="stage">
        <div className="stage-narrow form-controls">
          <SegmentedControl
            aria-label={c.tierAria}
            options={[
              { value: 'read', label: c.tierRead },
              { value: 'write', label: c.tierWrite },
              { value: 'admin', label: c.tierAdmin },
            ]}
            value={scope}
            onSelect={setScope}
          />
          <RadioGroup
            label={c.visibilityLabel}
            orientation="horizontal"
            value={visibility}
            onValueChange={setVisibility}
          >
            <RadioGroupItem value="campus" label={c.visCampus} />
            <RadioGroupItem value="public" label={c.visPublic} />
          </RadioGroup>
          <TagInput
            label={c.tagsLabel}
            value={tags}
            onChange={setTags}
            placeholder={copy.common.addTagPlaceholder}
            removeLabel={(tag) => formatVars(copy.common.removeTagLabel, { tag })}
            maxTags={5}
          />
          <PasswordField
            label={c.secretLabel}
            readOnly
            value="lt_sec_9f2a7c4d81e0b3"
            visible={visible}
            onVisibleChange={setVisible}
            showLabel={c.showSecret}
            hideLabel={c.hideSecret}
            hint={c.secretHint}
          />
          <TextareaField
            label={c.summaryLabel}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={2}
          />
          <SwitchField
            label={c.moderationUpdates}
            checked={digest}
            onCheckedChange={setDigest}
          />
          <Checkbox
            label={formatNodes(c.confirmAccuracy, {
              scope: <Verbatim mono>dining:{scope}</Verbatim>,
            })}
            checked={confirmed}
            onChange={(event) => setConfirmed(event.target.checked)}
          />
        </div>
      </div>
      <Code>{`import { Checkbox, PasswordField, RadioGroup, RadioGroupItem, SegmentedControl, SwitchField, TagInput } from '@closedwhu/luotopia-webkit';

<SegmentedControl aria-label="Permission tier" value={scope} onSelect={setScope}
  options={[{ value: 'read', label: 'Read-only' }, { value: 'write', label: 'Contributor' }]} />
<RadioGroup label="Profile visibility" value={visibility} onValueChange={setVisibility}>
  <RadioGroupItem value="campus" label="WHU Verified Only" />
</RadioGroup>
<SwitchField label="Moderation notifications" checked={digest} onCheckedChange={setDigest} />`}</Code>
    </>
  );
}

const API_ROWS = [
  { method: 'GET', path: '/api/v1/dining/spots', scope: 'dining:read', rpm: 120, uptime: '99.98%' },
  {
    method: 'POST',
    path: '/api/v1/dining/contributions',
    scope: 'dining:write',
    rpm: 30,
    uptime: '99.95%',
  },
  {
    method: 'GET',
    path: '/api/v1/courses/reviews',
    scope: 'reviews:read',
    rpm: 90,
    uptime: '99.99%',
  },
  {
    method: 'DELETE',
    path: '/api/v1/keys/{key_id}',
    scope: 'account:keys',
    rpm: 15,
    uptime: '100.00%',
  },
] as const;

export function DataTableDemo() {
  const { copy } = useDemoCopy();
  const t = copy.examples.table;
  const [density, setDensity] = useState<'compact' | 'comfortable'>('compact');

  return (
    <div className="stage">
      <div className="workspace-toolbar">
        <div className="row">
          <Badge variant="primary">{t.openDataBadge}</Badge>
          <span>
            {formatNodes(t.filterHint, {
              kbd: <Kbd keys={['⌘', 'K']} />,
            })}
          </span>
        </div>
        <SegmentedControl
          size="sm"
          aria-label={t.densityAria}
          value={density}
          onSelect={setDensity}
          options={[
            { value: 'compact', label: copy.common.compact },
            { value: 'comfortable', label: copy.common.comfortable },
          ]}
        />
      </div>
      <DataTable density={density} caption={t.caption}>
        <DataTableHead>
          <DataTableRow>
            <DataTableHeaderCell>{t.colMethod}</DataTableHeaderCell>
            <DataTableHeaderCell>{t.colEndpoint}</DataTableHeaderCell>
            <DataTableHeaderCell>{t.colScope}</DataTableHeaderCell>
            <DataTableHeaderCell numeric>{t.colQuota}</DataTableHeaderCell>
            <DataTableHeaderCell numeric>{t.colUptime}</DataTableHeaderCell>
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
                  <Verbatim mono>{row.method}</Verbatim>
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
  );
}

export function Dialogs() {
  const { copy } = useDemoCopy();
  const dg = copy.examples.dialogs;
  const [mode, setMode] = useState<'edit' | 'revoke' | null>(null);
  const [name, setName] = useState('dining-collector-prod');
  const [draft, setDraft] = useState('');
  const [withdrawn, setWithdrawn] = useState(false);
  const close = () => setMode(null);

  return (
    <div className="stage">
      <div className="row">
        <output>
          {formatNodes(dg.activeKey, {
            name: <Verbatim mono>{name}</Verbatim>,
          })}
        </output>
        {withdrawn && <Badge variant="warning">{dg.draftWithdrawn}</Badge>}
      </div>
      <div className="row">
        <Button
          onClick={() => {
            setDraft(name);
            setMode('edit');
          }}
        >
          {dg.renameKeyBtn}
        </Button>
        <Button
          variant="soft"
          onClick={() => {
            setWithdrawn(true);
            toast({
              message: dg.withdrawnToast,
              tone: 'info',
              actionLabel: copy.common.undo,
              onAction: () => {
                setWithdrawn(false);
                toast({ message: dg.restoredToast, tone: 'success', duration: 2600 });
              },
            });
          }}
        >
          {dg.withdrawDraftBtn}
        </Button>
        <Button variant="danger" onClick={() => setMode('revoke')}>
          {dg.revokeKeyBtn}
        </Button>
      </div>
      <Dialog
        open={mode === 'edit'}
        title={dg.renameTitle}
        description={dg.renameDesc}
        closeLabel={copy.common.close}
        cancel={close}
      >
        <form
          className="form-controls"
          onSubmit={(event) => {
            event.preventDefault();
            if (draft.trim()) {
              setName(draft.trim());
              close();
              toast({ message: dg.renamedToast, tone: 'success' });
            }
          }}
        >
          <TextField
            label={dg.keyNameLabel}
            data-autofocus=""
            value={draft}
            maxLength={32}
            onChange={(event) => setDraft(event.target.value)}
          />
          <div className="lt-actions">
            <Button variant="soft" onClick={close}>
              {copy.common.cancel}
            </Button>
            <Button type="submit" disabled={!draft.trim()}>
              {copy.common.save}
            </Button>
          </div>
        </form>
      </Dialog>
      <AlertDialog
        open={mode === 'revoke'}
        title={formatVars(dg.revokeTitle, { name })}
        confirmLabel={dg.revokeKeyBtn}
        cancelLabel={copy.common.cancel}
        prompt={dg.revokePrompt}
        cancel={close}
        action={() => {
          setName('revoked-key');
          close();
          toast({ message: dg.revokedToast, tone: 'warning' });
        }}
      />
    </div>
  );
}

type LoadingPreviewMode = 'inline' | SkeletonVariant | 'empty';

export function Loading() {
  const { copy } = useDemoCopy();
  const ld = copy.examples.loading;
  const [layout, choose] = useState<LoadingPreviewMode>('list');
  const [media, setMedia] = useState<SkeletonMedia>('none');

  const loadingLabels: Record<LoadingPreviewMode, string> = {
    inline: ld.lblInline,
    list: ld.lblList,
    detail: ld.lblDetail,
    form: ld.lblForm,
    table: ld.lblTable,
    card: ld.lblCard,
    empty: ld.emptyTitle,
  };
  const label = loadingLabels[layout];

  return (
    <div className="stage">
      <div className="row">
        <SegmentedControl
          size="sm"
          aria-label={ld.stateAria}
          value={layout}
          onSelect={choose}
          options={[
            { value: 'list', label: ld.optList },
            { value: 'card', label: ld.optCard },
            { value: 'detail', label: ld.optDetail },
            { value: 'table', label: ld.optTable },
            { value: 'form', label: ld.optForm },
            { value: 'inline', label: ld.optInline },
            { value: 'empty', label: ld.optEmpty },
          ]}
        />
        {layout === 'list' && (
          <SegmentedControl
            size="sm"
            aria-label={ld.mediaAria}
            value={media}
            onSelect={setMedia}
            options={[
              { value: 'none', label: ld.mediaNone },
              { value: 'avatar', label: ld.mediaAvatar },
              { value: 'thumbnail', label: ld.mediaThumb },
            ]}
          />
        )}
      </div>
      {layout === 'inline' ? (
        <LoadingIndicator label={label} />
      ) : layout === 'empty' ? (
        <EmptyState
          title={ld.emptyTitle}
          description={formatNodes(ld.emptyDesc, {
            host: <Verbatim mono>calendar.whu.sb</Verbatim>,
          })}
          action={
            <Button
              size="sm"
              onClick={() => toast({ message: ld.importToast, tone: 'info' })}
            >
              {ld.importBtn}
            </Button>
          }
        />
      ) : (
        <Skeleton
          label={label}
          variant={layout}
          rows={3}
          columns={layout === 'card' || layout === 'detail' ? 2 : undefined}
          media={media}
        />
      )}
    </div>
  );
}

export function Retry() {
  const { copy } = useDemoCopy();
  const fb = copy.examples.feedback;
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="stage">
      <StatusBanner
        variant="warning"
        title={fb.pendingTitle}
        description={fb.pendingDesc}
      />
      {!loaded && (
        <RetryNotice
          message={fb.retryError}
          retryLabel={copy.common.retry}
          retry={() => setLoaded(true)}
        />
      )}
      <Feedback tone="success" message={loaded ? fb.seatsAvailable : ''} />
      {loaded && (
        <div>
          <Button variant="soft" size="sm" onClick={() => setLoaded(false)}>
            {fb.previewErrorBtn}
          </Button>
        </div>
      )}
    </div>
  );
}

export function ThemeSample() {
  const { copy } = useDemoCopy();
  const ts = copy.examples.theme;
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [tapOn, setTapOn] = useState(false);

  useEffect(() => {
    setTapOn(document.documentElement.dataset.tapHighlight === 'true');
  }, []);

  const handleTapChange = (enabled: boolean) => {
    setTapOn(enabled);
    if (enabled) {
      document.documentElement.dataset.tapHighlight = 'true';
    } else {
      delete document.documentElement.dataset.tapHighlight;
    }
  };

  return (
    <div className="stage">
      <FormRow columns={2}>
        <ThemeSelector
          variant="field"
          label={copy.common.themeLabel}
          closeLabel={copy.common.close}
          labels={copy.common.themeModes}
        />
        <div className="bento-stack">
          <ThemeSelector
            variant="pill"
            label={copy.common.themeLabel}
            closeLabel={copy.common.close}
            labels={copy.common.themeModes}
          />
          <output>
            {formatNodes(ts.statusOutput, {
              theme: <Verbatim mono>{theme}</Verbatim>,
              resolved: (
                <Badge variant="primary">
                  {copy.common.themeModes[resolvedTheme]}
                </Badge>
              ),
            })}
          </output>
        </div>
      </FormRow>
      <SwitchField
        label={ts.tapLabel}
        description={ts.tapDesc}
        checked={tapOn}
        onCheckedChange={handleTapChange}
      />
      <div>
        <Button variant="subtle" size="sm" onClick={() => setTheme('auto')}>
          {ts.resetSystem}
        </Button>
      </div>
    </div>
  );
}

const THEME_ICON_PATHS: Record<Theme, string> = {
  auto: 'M3 4h18v13H3z M12 17v3 M8 20h8',
  light:
    'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  dark: 'M10 3a9 9 0 1 0 11 11A8 8 0 0 1 10 3Z',
};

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
  const { copy } = useDemoCopy();
  const { theme, setTheme } = useTheme();
  const { locale, locales, setLocale } = useLocale();
  const modes = (['auto', 'light', 'dark'] as const).map((value) => ({
    value,
    label: copy.common.themeModes[value],
    path: THEME_ICON_PATHS[value],
  }));
  const mode = modes.find((option) => option.value === theme) ?? modes[0];
  const language = locales.find((option) => option.value === locale) ?? locales[0];

  return (
    <div className="preferences">
      <ChoiceMenu<Theme>
        title={copy.common.themeLabel}
        closeLabel={copy.common.close}
        label={`${copy.common.themeLabel}: ${mode.label}`}
        options={modes.map(({ value, label, path }) => ({ value, label, icon: icon(path) }))}
        value={theme}
        onSelect={setTheme}
      >
        {icon(mode.path)}
      </ChoiceMenu>
      <ChoiceMenu
        title={copy.common.languageLabel}
        closeLabel={copy.common.close}
        label={`${copy.common.languageLabel}: ${language.label}`}
        options={locales.map((item) => ({
          value: item.value,
          label: item.label,
          lang: item.value,
          dir: item.dir,
        }))}
        value={locale}
        onSelect={setLocale}
      >
        {icon('M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2Q4 12 12 22Q20 12 12 2')}
        <span className="language-name" lang={locale} dir={language.dir}>
          {language.label}
        </span>
      </ChoiceMenu>
    </div>
  );
}

export function Language() {
  const { copy } = useDemoCopy();
  const { locale, locales } = useLocale();
  const active = locales.find((item) => item.value === locale);

  return (
    <div className="stage">
      <div className="stage-narrow">
        <LanguageSelector
          label={copy.common.languageLabel}
          closeLabel={copy.common.close}
        />
      </div>
      <output>
        {formatNodes(copy.examples.language.statusOutput, {
          locale: <Verbatim mono>{locale}</Verbatim>,
          dir: (
            <Badge variant="outline" mono>
              <Verbatim mono>{active?.dir ?? 'ltr'}</Verbatim>
            </Badge>
          ),
        })}
      </output>
    </div>
  );
}

export function Density() {
  const { copy } = useDemoCopy();
  const dn = copy.examples.density;
  const [density, select] = usePreference(
    'webkit.guide.density',
    'roomy',
    ['roomy', 'compact'] as const,
  );

  return (
    <div className="stage">
      <div className="row">
        <SegmentedControl
          size="sm"
          aria-label={dn.densityAria}
          value={density}
          onSelect={select}
          options={[
            { value: 'roomy', label: copy.common.comfortable },
            { value: 'compact', label: copy.common.compact },
          ]}
        />
      </div>
      <ul className="routes" data-density={density}>
        <li>{dn.course1}</li>
        <li>{dn.course2}</li>
        <li>{dn.course3}</li>
      </ul>
    </div>
  );
}
