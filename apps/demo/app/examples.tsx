'use client';

import { useEffect, useState, type ReactNode } from 'react';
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

const COURSE_AXES = [
  { label: 'Gain · 收获', value: 4.8 },
  { label: 'Teaching · 教学', value: 4.7 },
  { label: 'Interest · 趣味', value: 4.6 },
  { label: 'Workload · 负载', value: 4.5 },
] as const;

const STAR_DISTRIBUTION = [
  { key: '5', label: '5 ★', count: 128, tone: 'success' as const },
  { key: '4', label: '4 ★', count: 43, tone: 'primary' as const },
  { key: '3', label: '3 ★', count: 11, tone: 'cat-3' as const },
  { key: '2', label: '2 ★', count: 3, tone: 'warning' as const },
  { key: '1', label: '1 ★', count: 1, tone: 'danger' as const },
];

const CAMPUS_SECTORS: readonly SelectItemOrGroup<string>[] = [
  {
    label: 'Main Campus',
    options: [
      {
        value: 'liberal-arts',
        label: '文理学部 · Arts & Sciences',
        description: '桂园 / 枫园 / 梅园 / 湖滨餐厅',
      },
      {
        value: 'engineering',
        label: '工学部 · Engineering',
        description: '田园 / 雅园 / 明珠园餐厅',
      },
      {
        value: 'information',
        label: '信息学部 · Information Sciences',
        description: '星湖园 / 国软餐厅',
      },
    ],
  },
  {
    label: 'Medical Campus',
    options: [
      {
        value: 'medicine',
        label: '医学部 · Medical Sciences',
        description: '杏园 / 白宫餐厅',
      },
    ],
  },
];

const COURSE_CATALOG_OPTIONS: readonly SelectItemOrGroup<string>[] = [
  {
    label: '2026–2027 Autumn · School of CS',
    options: [
      {
        value: 'cs3021',
        label: 'CS3021 · Operating Systems (操作系统)',
        description: 'Prof. Peng · 3.5 credits',
        keywords: ['os', 'kernel', '操作系统'],
      },
      {
        value: 'cs3054',
        label: 'CS3054 · Computer Networks (计算机网络)',
        description: 'Prof. Wang · 3.0 credits',
        keywords: ['tcp', 'network', '计网'],
      },
      {
        value: 'se3109',
        label: 'SE3109 · Distributed Systems (分布式系统)',
        description: 'Prof. Lin · 2.5 credits',
        keywords: ['raft', 'consensus', '分布式'],
      },
    ],
  },
  {
    label: 'University Core Mathematics',
    options: [
      {
        value: 'ma2104',
        label: 'MA2104 · Linear Algebra (线性代数)',
        description: 'Prof. Zhou · 3.0 credits',
        keywords: ['matrix', 'math', '线代'],
      },
    ],
  },
];

/* ── Hero Workbench Bento (Zero Landscape Copy, Real Live Primitives) ── */

export function WorkbenchBento() {
  const [chartTab, setChartTab] = useState('radar');
  const [controlTab, setControlTab] = useState('course');
  const [selectedCourse, setSelectedCourse] = useState('cs3021');
  const [campus, setCampus] = useState('information');
  const [rating, setRating] = useState(5);
  const [tags, setTags] = useState<string[]>(['kernel-lab', 'clear-rubric']);
  const [autoSync, setAutoSync] = useState(true);
  const [chipFilter, setChipFilter] = useState('verified');
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="bento-grid">
      {/* Card 1: Multi-Dimensional Course Evaluation Data-Viz */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>
              <Verbatim mono>CS3021</Verbatim> · Operating Systems (操作系统)
            </CardTitle>
            <CardDescription>
              School of Computer Science · 3.5 credits · 2026 Autumn
            </CardDescription>
          </div>
          <CardAction>
            <Tabs value={chartTab} onValueChange={setChartTab} variant="pill">
              <TabsList aria-label="Evaluation visualization">
                <TabsTrigger value="radar">Radar</TabsTrigger>
                <TabsTrigger value="bars">Dimensions</TabsTrigger>
                <TabsTrigger value="dist">Histogram</TabsTrigger>
              </TabsList>
            </Tabs>
          </CardAction>
        </CardHeader>
        <CardContent className="bento-stack">
          <ScoreHero
            score={4.7}
            count={186}
            label="Overall recommendation"
            badge={<Badge variant="success">CAS Verified</Badge>}
          />
          {chartTab === 'radar' && (
            <RadarChart axes={COURSE_AXES} size={220} aria-label="CS3021 four-axis score radar" />
          )}
          {chartTab === 'bars' && (
            <div className="bento-stack">
              {COURSE_AXES.map((axis) => (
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
            <CardTitle>Course Evaluation</CardTitle>
          </div>
          <CardAction>
            <Tooltip content="View Lab 04 details">
              <IconButton
                size="sm"
                variant="soft"
                aria-label="View Lab 04 details"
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
            <TabsList aria-label="Evaluation panel">
              <TabsTrigger value="course">Submit Review</TabsTrigger>
              <TabsTrigger value="filters">Filters &amp; Alerts</TabsTrigger>
            </TabsList>
            <TabsContent value="course">
              <div className="bento-stack">
                <ComboboxField
                  label="Enrolled course"
                  value={selectedCourse}
                  onValueChange={setSelectedCourse}
                  options={COURSE_CATALOG_OPTIONS}
                  searchPlaceholder="Search course code or title…"
                />
                <SelectField
                  label="Campus"
                  value={campus}
                  onValueChange={setCampus}
                  options={CAMPUS_SECTORS}
                />
                <RatingInput
                  label="Overall seminar rating"
                  value={rating}
                  onValueChange={setRating}
                  labels={['Avoid', 'Weak', 'Fair', 'Recommended', 'Outstanding']}
                />
              </div>
            </TabsContent>
            <TabsContent value="filters">
              <div className="bento-stack">
                <FilterChips
                  aria-label="Review source filter"
                  value={chipFilter}
                  onValueChange={setChipFilter}
                  options={[
                    { value: 'all', label: 'All reviews', count: 186 },
                    { value: 'verified', label: 'CAS Verified', count: 152 },
                    { value: 'archived', label: 'Historical', count: 34 },
                  ]}
                />
                <TagInput
                  label="Course highlight tags"
                  value={tags}
                  onChange={setTags}
                  maxTags={5}
                />
                <SwitchField
                  label="Sync iCal timetable reminders"
                  description="Push 15-minute alerts before active teaching sessions."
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
            <CardTitle>Week 7 Teaching Schedule</CardTitle>
          </div>
          <CardAction>
            <div className="row">
              <AvatarGroup
                size={28}
                max={3}
                items={[
                  { name: '彭教授' },
                  { name: '林助教' },
                  { name: '陈明远' },
                  { name: '周同学' },
                  { name: '王同学' },
                ]}
              />
              <Button size="sm" variant="soft" onClick={() => setDrawerOpen(true)}>
                Session details
              </Button>
            </div>
          </CardAction>
        </CardHeader>
        <CardContent className="bento-split">
          <Timeline>
            <TimelineItem
              status="completed"
              time="Wed 08:00–09:35"
              title="Lecture 13 · Virtual Memory & Page Tables"
              meta="文理学部 教五-203 · Slides archived"
              badge={<Badge variant="neutral">Completed</Badge>}
            />
            <TimelineItem
              status="active"
              time="Fri 14:05–15:40"
              title="Lab 04 · xv6 Copy-on-Write Fork Implementation"
              description="Bring your SSH key; test harness runs on Ubuntu 24.04 RISC-V QEMU."
              meta="信息学部 B302 · Teaching Assistant: 林助教"
              badge={
                <Badge variant="primary" dot>
                  Next session
                </Badge>
              }
            />
            <TimelineItem
              status="upcoming"
              time="Next Wed 08:00–09:35"
              title="Lecture 14 · Journaling File Systems & Crash Recovery"
              meta="文理学部 教五-203"
            />
          </Timeline>

          <div className="bento-stack">
            <div className="stat-row">
              <StatCard
                density="compact"
                label="Grade distribution median"
                value="91.5"
                delta="+2.4 pts"
                deltaTone="success"
                hint="2025–2026 Autumn cohort (n = 148)"
              />
              <StatCard
                density="compact"
                label="Lab submission pass rate"
                value="98.6%"
                delta="On schedule"
                deltaTone="neutral"
                hint="Automated grading pipeline"
              />
            </div>
            <StatusBanner
              variant="info"
              title="iCal subscription active"
              description={
                <>
                  Calendar feed synced via <Verbatim mono>calendar.whu.sb</Verbatim> with 15-minute
                  classroom change notifications.
                </>
              }
            />
          </div>
        </CardContent>
      </Card>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Lab 04 · xv6 Copy-on-Write Fork"
        description="信息学部 B302 · Friday 14:05–15:40"
        footer={
          <>
            <Button variant="soft" onClick={() => setDrawerOpen(false)}>
              Close
            </Button>
            <Button
              onClick={() => {
                setDrawerOpen(false);
                toast({ message: 'Copied iCal session link.', tone: 'success' });
              }}
            >
              Copy iCal link
            </Button>
          </>
        }
      >
        <div className="bento-stack">
          <StatusBanner
            variant="warning"
            title="Lab environment check"
            description="Verify qemu-system-riscv64 >= 8.2 before attending the Friday lab."
          />
          <Surface elevation="subtle">
            <strong>Grading breakdown</strong>
            <p style={{ margin: '6px 0 0', color: 'var(--lt-muted)' }}>
              Page-fault handler (50%), reference counting lock discipline (35%), usertests stress
              run (15%).
            </p>
          </Surface>
        </div>
      </Drawer>
    </div>
  );
}

/* ── Dedicated Section Demos ── */

const SVG_PLACEHOLDER_1 =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    // design-gate: brand-artwork -- Standalone <img> SVG data-URI specimen requires self-contained brand fills across isolated document boundary
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 320"><rect width="480" height="320" fill="#e6f0fd"/><rect x="40" y="48" width="400" height="224" rx="16" fill="#ffffff" stroke="#005bac" stroke-opacity="0.2"/><text x="240" y="166" font-family="sans-serif" font-size="20" fill="#0e4675" text-anchor="middle">Star Lake Canteen 2F · Claypot</text></svg>',
  );
const SVG_PLACEHOLDER_2 =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    // design-gate: brand-artwork -- Standalone <img> SVG data-URI specimen requires self-contained brand fills across isolated document boundary
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 320"><rect width="480" height="320" fill="#e6f6f0"/><rect x="40" y="48" width="400" height="224" rx="16" fill="#ffffff" stroke="#0b674e" stroke-opacity="0.2"/><text x="240" y="166" font-family="sans-serif" font-size="20" fill="#0b674e" text-anchor="middle">Guiyuan Canteen · Roast Duck Noodle</text></svg>',
  );
const SVG_PLACEHOLDER_3 =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    // design-gate: brand-artwork -- Standalone <img> SVG data-URI specimen requires self-contained brand fills across isolated document boundary
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 320"><rect width="480" height="320" fill="#f1effd"/><rect x="40" y="48" width="400" height="224" rx="16" fill="#ffffff" stroke="#5c46b8" stroke-opacity="0.2"/><text x="240" y="166" font-family="sans-serif" font-size="20" fill="#5c46b8" text-anchor="middle">CS Building Lab B302 · Workstation</text></svg>',
  );

export function DataVizShowcase() {
  const [gradeMode, setGradeMode] = useState<'grades' | 'stars'>('grades');
  return (
    <div className="stage">
      <div className="bento-split">
        <Surface className="bento-stack">
          <div className="workspace-toolbar" style={{ marginBottom: 0 }}>
            <strong>Grade &amp; Star Distribution</strong>
            <SegmentedControl
              size="sm"
              aria-label="Histogram dataset"
              value={gradeMode}
              onSelect={setGradeMode}
              options={[
                { value: 'grades', label: 'Grade brackets' },
                { value: 'stars', label: '5-star breakdown' },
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
          <strong>Campus Dining &amp; Lab Photos</strong>
          <MediaGrid
            items={[
              {
                src: SVG_PLACEHOLDER_1,
                alt: 'Star Lake Canteen 2F Claypot',
                caption: '星湖园二楼砂锅窗口实拍',
              },
              {
                src: SVG_PLACEHOLDER_2,
                alt: 'Guiyuan Canteen Noodle',
                caption: '桂园餐厅招牌烧鸭粉',
              },
              {
                src: SVG_PLACEHOLDER_3,
                alt: 'Information Campus Lab B302',
                caption: '信息学部实验楼 B302 机位',
              },
            ]}
          />
        </Surface>
      </div>
    </div>
  );
}

export function SelectAndComboboxDemo() {
  const [sector, setSector] = useState('liberal-arts');
  const [course, setCourse] = useState('cs3054');

  return (
    <>
      <div className="stage">
        <FormRow columns={2}>
          <SelectField
            label="Campus"
            value={sector}
            onValueChange={setSector}
            options={CAMPUS_SECTORS}
          />
          <ComboboxField
            label="Course lookup"
            value={course}
            onValueChange={setCourse}
            options={COURSE_CATALOG_OPTIONS}
            clearable
            hint="Search by course code, title, or abbreviation."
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
  const [page, setPage] = useState(4);
  const [activeTab, setActiveTab] = useState('posts');

  return (
    <div className="stage">
      <Breadcrumbs>
        <BreadcrumbItem href="#overview">Luotopia Web</BreadcrumbItem>
        <BreadcrumbItem href="#tabs-nav">Course Spaces</BreadcrumbItem>
        <BreadcrumbItem current>CS3021 · 2026 Autumn</BreadcrumbItem>
      </Breadcrumbs>

      <Surface className="bento-stack">
        <Tabs value={activeTab} onValueChange={setActiveTab} variant="line">
          <TabsList aria-label="Space sections">
            <TabsTrigger value="posts" badge={18}>
              Class Discussions
            </TabsTrigger>
            <TabsTrigger value="sessions" badge={2}>
              Weekly Sessions
            </TabsTrigger>
            <TabsTrigger value="ical">iCal Subscription</TabsTrigger>
          </TabsList>
          <TabsContent value="posts">
            <p style={{ margin: 0, color: 'var(--lt-muted)' }}>
              18 active threads covering Lab 04 copy-on-write page faults, RISC-V GDB setup, and
              midterm review notes.
            </p>
          </TabsContent>
          <TabsContent value="sessions">
            <p style={{ margin: 0, color: 'var(--lt-muted)' }}>
              16 scheduled lectures across Weeks 1–16 in 文理学部 教五-203.
            </p>
          </TabsContent>
          <TabsContent value="ical">
            <p style={{ margin: 0, color: 'var(--lt-muted)' }}>
              Read-only token URL ready for Apple Calendar, Outlook, and Google Calendar.
            </p>
          </TabsContent>
        </Tabs>

        <Pagination
          page={page}
          totalPages={12}
          totalItems={234}
          pageSize={20}
          onPageChange={setPage}
        />
      </Surface>

      <Accordion type="single" defaultValue="faq-1" collapsible>
        <AccordionItem value="faq-1">
          <AccordionTrigger>How are xv6 lab submissions graded?</AccordionTrigger>
          <AccordionContent>
            Push your branch before Friday 23:59 CST. The grading runner executes{' '}
            <Verbatim mono>qemu-system-riscv64</Verbatim> unit tests and posts score breakdowns
            within two minutes.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="faq-2">
          <AccordionTrigger>Can I sync classroom changes to my phone calendar?</AccordionTrigger>
          <AccordionContent>
            Copy your read-only feed URL from the iCal Subscription tab into Apple Calendar,
            Outlook, or Google Calendar.
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

export function OverlaysDemo() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pinned, setPinned] = useState(true);

  return (
    <div className="stage">
      <div className="row">
        <DropdownMenu>
          <DropdownMenuTrigger className="lt-button" data-variant="soft">
            Thread actions
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuLabel>Moderation &amp; sharing</DropdownMenuLabel>
            <DropdownMenuItem
              checked={pinned}
              onSelect={() => {
                setPinned(!pinned);
                toast({
                  message: !pinned ? 'Pinned thread to board top.' : 'Unpinned thread.',
                  tone: 'info',
                });
              }}
            >
              Pin to board top
            </DropdownMenuItem>
            <DropdownMenuItem
              shortcut="⌘ C"
              onSelect={() => toast({ message: 'Copied canonical thread URL.', tone: 'success' })}
            >
              Copy canonical link
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="danger"
              onSelect={() => toast({ message: 'Opened report dialog.', tone: 'warning' })}
            >
              Report violation
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Popover>
          <PopoverTrigger className="lt-button" data-variant="soft">
            iCal feed settings
          </PopoverTrigger>
          <PopoverContent>
            <div className="bento-stack">
              <strong>Calendar Reminder Offset</strong>
              <p style={{ margin: 0, fontSize: '0.8125rem', color: 'var(--lt-muted)' }}>
                Includes exam rooms, makeup lectures, and TA office hours.
              </p>
              <Badge variant="primary" mono>
                VALARM: -PT15M
              </Badge>
            </div>
          </PopoverContent>
        </Popover>

        <Tooltip content="View dish ratings and portion scores">
          <Button onClick={() => setDrawerOpen(true)}>Dish review</Button>
        </Tooltip>
      </div>

      <Collapsible title="Keyboard shortcuts" meta="↑ ↓ Enter Esc">
        <div className="row">
          <span>
            Open / select: <Kbd keys={['Enter']} /> or <Kbd keys={['Space']} />
          </span>
          <span>
            Navigate: <Kbd keys={['↑']} /> <Kbd keys={['↓']} /> <Kbd keys={['Home']} />{' '}
            <Kbd keys={['End']} />
          </span>
          <span>
            Dismiss popup only: <Kbd keys={['Esc']} />
          </span>
        </div>
      </Collapsible>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="桂园餐厅 · 招牌烧鸭粉"
        description="¥13.0 · Daily supply · 94% positive (142 votes)"
        footer={
          <Button variant="soft" onClick={() => setDrawerOpen(false)}>
            Done
          </Button>
        }
      >
        <div className="bento-stack">
          <ScoreHero score={4.6} count={64} size="sm" label="Dish taste score" />
          <DimensionBar label="Portion · 分量" value={4.7} />
          <DimensionBar label="Value · 性价比" value={4.8} />
          <DimensionBar label="Speed · 出餐" value={4.4} />
        </div>
      </Drawer>
    </div>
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
            Sync timetable
          </Button>
          <LinkButton variant="soft" size={size} href="/design/">
            Design Tokens
          </LinkButton>
          <Tooltip content="Reset synced counter">
            <IconButton
              variant="soft"
              size={size}
              busy={busy}
              aria-label="Reset counter"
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
          <output>
            {formatted}
            {'\u00A0'}courses synced
          </output>
        </div>
        <FormRow columns={3}>
          <SegmentedControl
            size="sm"
            aria-label="Button variant"
            value={variant}
            onSelect={chooseVariant}
            options={[
              { value: 'primary', label: 'primary' },
              { value: 'soft', label: 'soft' },
              { value: 'subtle', label: 'subtle' },
              { value: 'danger', label: 'danger' },
            ]}
          />
          <SegmentedControl
            size="sm"
            aria-label="Control size"
            value={size}
            onSelect={chooseSize}
            options={[
              { value: 'sm', label: 'sm (32px)' },
              { value: 'md', label: 'md (36px)' },
              { value: 'lg', label: 'lg (44px)' },
            ]}
          />
          <Checkbox
            compact
            label="Busy"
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
  const [size, setSize] = useState<'36' | '44' | '56'>('44');
  const numericSize = Number(size);
  return (
    <>
      <div className="stage">
        <Card className="sample-card">
          <CardHeader>
            <div className="sample-person">
              <Avatar name="珞珈学子" size={numericSize} />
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
        <div className="row">
          <SegmentedControl
            size="sm"
            aria-label="Avatar size"
            value={size}
            onSelect={setSize}
            options={[
              { value: '36', label: '36 px' },
              { value: '44', label: '44 px' },
              { value: '56', label: '56 px' },
            ]}
          />
        </div>
      </div>
      <Code>{`import { Avatar, Badge, Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@closedwhu/luotopia-webkit';

<Card>
  <CardHeader>
    <Avatar name="珞珈学子" size={${numericSize}} />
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

export function FieldDemo() {
  const [query, setQuery] = useState('CS3021 Operating Systems');
  const [callbackUri, setCallbackUri] = useState('http://localhost:3000/api/auth/callback');
  const [keyName, setKeyName] = useState('dining-collector-prod');
  const [verifiedDomain, setVerifiedDomain] = useState('hooks.whu.sb/v1/dining-sync');
  const trimmed = keyName.trim();
  const isHttpCallback = callbackUri.trim().startsWith('http://');
  const error = !trimmed
    ? 'Enter an API key name.'
    : trimmed === 'dining-collector-prod'
      ? 'Key prefix "dining-collector-prod" already exists in this workspace.'
      : trimmed.length > 28
        ? 'Use 28 characters or fewer.'
        : undefined;

  return (
    <>
      <div className="stage">
        <div className="stage-narrow bento-stack">
          <Input
            aria-label="Search courses, dining stalls, or API scopes"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search courses, dining stalls, or scopes…"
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
            label="OAuth callback URI"
            value={callbackUri}
            onChange={(event) => setCallbackUri(event.target.value)}
            warning={
              isHttpCallback
                ? 'Loopback HTTP is restricted to local development; production clients require HTTPS.'
                : undefined
            }
          />
          <TextField
            label="API key name"
            value={keyName}
            onChange={(event) => setKeyName(event.target.value)}
            hint="Shown in audit logs alongside X-Api-Key prefix."
            error={error}
          />
          <TextField
            label="Verified webhook endpoint"
            value={verifiedDomain}
            onChange={(event) => setVerifiedDomain(event.target.value)}
            tone="success"
            startAdornment={<Verbatim mono>https://</Verbatim>}
            endAdornment={
              <Badge variant="success" dot>
                DNS Verified
              </Badge>
            }
            hint="Receives signed X-Luotopia-Signature webhook deliveries."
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
  const [scope, setScope] = useState<'read' | 'write' | 'admin'>('read');
  const [visibility, setVisibility] = useState('campus');
  const [visible, setVisible] = useState(false);
  const [note, setNote] = useState('Updated window hours for Star Lake Canteen 2F.');
  const [confirmed, setConfirmed] = useState(true);
  const [digest, setDigest] = useState(true);
  const [tags, setTags] = useState<string[]>(['star-lake', 'hours-update']);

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
          <RadioGroup
            label="Profile visibility"
            orientation="horizontal"
            value={visibility}
            onValueChange={setVisibility}
          >
            <RadioGroupItem value="campus" label="WHU Verified Only" />
            <RadioGroupItem value="public" label="Public Directory" />
          </RadioGroup>
          <TagInput label="Submission tags" value={tags} onChange={setTags} maxTags={5} />
          <PasswordField
            label="Signing secret preview"
            readOnly
            value="lt_sec_9f2a7c4d81e0b3"
            visible={visible}
            onVisibleChange={setVisible}
            showLabel="Show signing secret"
            hideLabel="Hide signing secret"
            hint="Displayed once upon creation. Store in OS keyring."
          />
          <TextareaField
            label="Change summary"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={2}
          />
          <SwitchField
            label="Receive moderation status updates"
            checked={digest}
            onCheckedChange={setDigest}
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
              { value: 'compact', label: 'Compact' },
              { value: 'comfortable', label: 'Comfortable' },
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
          Withdraw draft
        </Button>
        <Button variant="danger" onClick={() => setMode('revoke')}>
          Revoke API key
        </Button>
      </div>
      <Dialog
        open={mode === 'edit'}
        title="Rename API key"
        description="Changes the display name without rotating the key."
        cancel={close}
      >
        <form
          className="form-controls"
          onSubmit={(event) => {
            event.preventDefault();
            if (draft.trim()) {
              setName(draft.trim());
              close();
              toast({ message: 'API key renamed.', tone: 'success' });
            }
          }}
        >
          <TextField
            label="API key name"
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
              Save
            </Button>
          </div>
        </form>
      </Dialog>
      <AlertDialog
        open={mode === 'revoke'}
        title="Revoke dining-collector-prod?"
        confirmLabel="Revoke API key"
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
  const [layout, choose] = useState<keyof typeof loadingLabels>('list');
  const [media, setMedia] = useState<SkeletonMedia>('none');
  const label = loadingLabels[layout];
  return (
    <>
      <div className="stage">
        <div className="row">
          <SegmentedControl
            size="sm"
            aria-label="Skeleton state preview"
            value={layout}
            onSelect={choose}
            options={[
              { value: 'list', label: 'list' },
              { value: 'card', label: 'card' },
              { value: 'detail', label: 'detail' },
              { value: 'table', label: 'table' },
              { value: 'form', label: 'form' },
              { value: 'inline', label: 'inline' },
              { value: 'empty', label: 'empty' },
            ]}
          />
          {layout === 'list' && (
            <SegmentedControl
              size="sm"
              aria-label="List skeleton media"
              value={media}
              onSelect={setMedia}
              options={[
                { value: 'none', label: 'none' },
                { value: 'avatar', label: 'avatar' },
                { value: 'thumbnail', label: 'thumbnail' },
              ]}
            />
          )}
        </div>
        {layout === 'inline' ? (
          <LoadingIndicator label={label} />
        ) : layout === 'empty' ? (
          <EmptyState
            title="No timetable imported"
            description="Import your current semester schedule from WHU Academic Affairs or subscribe to calendar.whu.sb."
            action={
              <Button
                size="sm"
                onClick={() => toast({ message: 'Started timetable import.', tone: 'info' })}
              >
                Import timetable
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
    </>
  );
}

export function Retry() {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="stage">
      <StatusBanner
        variant="warning"
        title="Moderation review pending"
        description="Your CS3021 course evaluation is pending moderation."
      />
      {!loaded && (
        <RetryNotice
          message="Could not load library seat availability (504)."
          retry={() => setLoaded(true)}
        />
      )}
      <Feedback
        tone="success"
        message={loaded ? '142 library seats available.' : ''}
      />
      {loaded && (
        <div>
          <Button variant="soft" size="sm" onClick={() => setLoaded(false)}>
            Preview error state
          </Button>
        </div>
      )}
    </div>
  );
}

export function ThemeSample() {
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
        <ThemeSelector variant="field" />
        <div className="bento-stack">
          <ThemeSelector variant="pill" />
          <output>
            Theme: <Verbatim mono>{theme}</Verbatim> · Resolved:{' '}
            <Badge variant="primary">{resolvedTheme}</Badge>
          </output>
        </div>
      </FormRow>
      <SwitchField
        label="Touch tap highlight (data-tap-highlight)"
        description="Hidden by default across all WebKit controls; enable to show tone-matched touch halos."
        checked={tapOn}
        onCheckedChange={handleTapChange}
      />
      <div>
        <Button variant="subtle" size="sm" onClick={() => setTheme('auto')}>
          Reset to System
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
        title="Theme"
        closeLabel="Close"
        label={`Theme: ${mode.label}`}
        options={modes.map(({ value, label, path }) => ({ value, label, icon: icon(path) }))}
        value={theme}
        onSelect={setTheme}
      >
        {icon(mode.path)}
      </ChoiceMenu>
      <ChoiceMenu
        title="Language"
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
      <div className="stage-narrow">
        <LanguageSelector />
      </div>
      <output>
        Locale: <Verbatim mono>{locale}</Verbatim> · Direction:{' '}
        <Badge variant="outline" mono>
          {active?.dir ?? 'ltr'}
        </Badge>
      </output>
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
        <SegmentedControl
          size="sm"
          aria-label="List spacing density"
          value={density}
          onSelect={select}
          options={[
            { value: 'roomy', label: 'Comfortable' },
            { value: 'compact', label: 'Compact' },
          ]}
        />
      </div>
      <ul className="routes" data-density={density}>
        <li>Computer Architecture · 3.0 credits</li>
        <li>Operating Systems · 3.5 credits</li>
        <li>Distributed Systems · 2.5 credits</li>
      </ul>
    </div>
  );
}
