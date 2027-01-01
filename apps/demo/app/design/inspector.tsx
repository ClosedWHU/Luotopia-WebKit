'use client';

import { useEffect, useState } from 'react';
import {
  AlertDialog,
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
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeaderCell,
  DataTableRow,
  EmptyState,
  Feedback,
  IconButton,
  Kbd,
  LinkButton,
  PasswordField,
  RetryNotice,
  SegmentedControl,
  SelectField,
  Skeleton,
  TextField,
  Verbatim,
  toast,
} from '@closedwhu/luotopia-webkit';
import { useTheme } from '@closedwhu/luotopia-webkit/theme';
import { useLocale } from '@closedwhu/luotopia-webkit/i18n';

const SLATE_ROLES = [
  '1 · App canvas',
  '2 · Subtle / Dark card',
  '3 · UI fill / Inset',
  '4 · Hover fill',
  '5 · Active / Selected',
  '6 · Hairline --lt-border',
  '7 · Strong border',
  '8 · Hover border',
  '9 · >=3:1 AA --lt-input',
  '10 · Subtle ink (>=5.9:1)',
  '11 · Muted ink (>=8.2:1)',
  '12 · Primary ink (>=17:1)',
] as const;

interface ContrastSpec {
  id: string;
  label: string;
  fgVar: string;
  bgVar: string;
  minRatio: number;
  kind: 'text' | 'ui';
}

const CONTRAST_SPECS: readonly ContrastSpec[] = [
  {
    id: 'canvas-ink',
    label: 'Primary Ink on Canvas',
    fgVar: '--lt-canvas-foreground',
    bgVar: '--lt-canvas',
    minRatio: 4.5,
    kind: 'text',
  },
  {
    id: 'surface-muted',
    label: 'Muted Text on Card',
    fgVar: '--lt-muted',
    bgVar: '--lt-surface',
    minRatio: 4.5,
    kind: 'text',
  },
  {
    id: 'surface-subtle-ink',
    label: 'Subtle Text (Step 10) on Canvas',
    fgVar: '--lt-ink-subtle',
    bgVar: '--lt-canvas',
    minRatio: 4.5,
    kind: 'text',
  },
  {
    id: 'primary-cta',
    label: 'Primary CTA Button',
    fgVar: '--lt-primary-foreground',
    bgVar: '--lt-primary',
    minRatio: 4.5,
    kind: 'text',
  },
  {
    id: 'accent-link',
    label: 'Dual-Track Accent Link on Canvas',
    fgVar: '--lt-accent-link',
    bgVar: '--lt-canvas',
    minRatio: 4.5,
    kind: 'text',
  },
  {
    id: 'secondary-btn',
    label: 'Soft / Secondary Control',
    fgVar: '--lt-secondary-foreground',
    bgVar: '--lt-secondary',
    minRatio: 4.5,
    kind: 'text',
  },
  {
    id: 'danger-cta',
    label: 'Destructive CTA Button',
    fgVar: '--lt-danger-foreground',
    bgVar: '--lt-danger-fill',
    minRatio: 4.5,
    kind: 'text',
  },
  {
    id: 'success-notice',
    label: 'Success Subtle Surface',
    fgVar: '--lt-success-subtle-foreground',
    bgVar: '--lt-success-subtle',
    minRatio: 4.5,
    kind: 'text',
  },
  {
    id: 'warning-notice',
    label: 'Warning Subtle Surface',
    fgVar: '--lt-warning-subtle-foreground',
    bgVar: '--lt-warning-subtle',
    minRatio: 4.5,
    kind: 'text',
  },
  {
    id: 'error-notice',
    label: 'Error Subtle Surface',
    fgVar: '--lt-error-subtle-foreground',
    bgVar: '--lt-error-subtle',
    minRatio: 4.5,
    kind: 'text',
  },
  {
    id: 'input-border',
    label: 'Form Input Border (--lt-input vs Card)',
    fgVar: '--lt-input',
    bgVar: '--lt-surface',
    minRatio: 3.0,
    kind: 'ui',
  },
  {
    id: 'focus-ring',
    label: 'Double Focus Ring (--lt-ring vs Offset)',
    fgVar: '--lt-ring',
    bgVar: '--lt-ring-offset',
    minRatio: 3.0,
    kind: 'ui',
  },
];

const CATEGORICAL_COURSES = [
  { step: 1, code: 'CS3021', name: 'Operating Systems · 操作系统', gpa: '3.84', share: '42.6%' },
  { step: 2, code: 'MA2104', name: 'Linear Algebra · 线性代数', gpa: '3.62', share: '36.1%' },
  { step: 3, code: 'CS3054', name: 'Computer Networks · 计算机网络', gpa: '3.79', share: '40.8%' },
  { step: 4, code: 'PH1012', name: 'University Physics · 大学物理', gpa: '3.41', share: '28.5%' },
  { step: 5, code: 'GE1108', name: 'Luojia Lectures · 珞珈讲坛', gpa: '3.95', share: '64.0%' },
  { step: 6, code: 'SE3109', name: 'Distributed Systems · 分布式系统', gpa: '3.88', share: '47.2%' },
  { step: 7, code: 'EC2015', name: 'Microeconomics · 微观经济学', gpa: '3.56', share: '33.4%' },
  { step: 8, code: 'BI1020', name: 'Ecology & East Lake · 生态导论', gpa: '3.91', share: '53.9%' },
] as const;

interface CopyBundle {
  heading: string;
  subtitle: string;
  apiTitle: string;
  apiDesc: string;
  formTitle: string;
  formDesc: string;
  stallLabel: string;
  campusLabel: string;
  casError: string;
  casFix: string;
  submitLabel: string;
  revokeLabel: string;
}

const COPY: Record<string, CopyBundle> = {
  'zh-CN': {
    heading: 'Luotopia 活体样式指南与对比度验收台',
    subtitle: '实时读取浏览器计算的 OKLCH 语义令牌，在浅色与深色双模式下核验 WCAG 2.2 AA/AAA 对比度、高密度数据表与 11 语种弹性排版。',
    apiTitle: '珞珈开放数据平台 · 端点配额与可用率',
    apiDesc: '紧凑密度（36px 行高）、单次绘边、tabular-nums 数值对齐与免翻译标识符保护。',
    formTitle: '餐饮众包提交与武大身份核验',
    formDesc: '常驻标签、>= 3:1 输入框描边与“原因 + 修复出口”多通道报错。',
    stallLabel: '食堂档口名称',
    campusLabel: '所属学部',
    casError: '尚未绑定武汉大学统一身份认证，无法提交 dining:write 餐饮编辑。',
    casFix: '前往账户设置完成 CAS 绑定',
    submitLabel: '提交价格更新',
    revokeLabel: '吊销密钥',
  },
  ru: {
    heading: 'Живое руководство по стилю и проверка контрастности Luotopia',
    subtitle: 'Проверка семантических токенов OKLCH, таблиц высокой плотности и устойчивости интерфейса на 11 языках без переполнения контейнеров.',
    apiTitle: 'Открытые данные · Квоты и доступность API',
    apiDesc: 'Компактная плотность (36 пикселей), моноширинные пути и выравнивание цифр tabular-nums.',
    formTitle: 'Проверка учётной записи WHU CAS и отправка данных',
    formDesc: 'Постоянные подписи полей, граница >= 3:1 и понятные инструкции по устранению ошибок.',
    stallLabel: 'Название окна столовой',
    campusLabel: 'Кампус факультета',
    casError: 'Учётная запись WHU CAS ещё не привязана для разрешения dining:write.',
    casFix: 'Привязать учётную запись CAS',
    submitLabel: 'Отправить обновление',
    revokeLabel: 'Отозвать ключ',
  },
  es: {
    heading: 'Guía de estilo viva y verificación WCAG de Luotopia',
    subtitle: 'Inspección en tiempo real de tokens semánticos OKLCH, tablas compactas y resiliencia multilingüe en modos claro y oscuro.',
    apiTitle: 'Plataforma de Datos Abiertos · Cuotas y disponibilidad',
    apiDesc: 'Densidad compacta de 36px, rutas en fuente monoespaciada y cifras tabulares alineadas.',
    formTitle: 'Vinculación de identidad WHU CAS y envío gastronómico',
    formDesc: 'Etiquetas persistentes, bordes >= 3:1 y mensajes de error con salida de recuperación.',
    stallLabel: 'Nombre del puesto del comedor',
    campusLabel: 'Sector del campus',
    casError: 'Identidad WHU CAS sin vincular; se requiere permiso dining:write.',
    casFix: 'Vincular identidad CAS ahora',
    submitLabel: 'Enviar actualización',
    revokeLabel: 'Revocar clave',
  },
  ar: {
    heading: 'دليل الأنماط الحي وفحص التباين لنظام Luotopia',
    subtitle: 'قياس مباشر لتباين ألوان OKLCH وفق معيار WCAG 2.2 مع دعم كامل لتخطيط RTL من اليمين إلى اليسار.',
    apiTitle: 'منصة البيانات المفتوحة · حصص الواجهات البرمجية',
    apiDesc: 'جدول عالي الكثافة مع محاذاة رقمية tabular-nums وحماية المعرفات التقنية.',
    formTitle: 'توثيق هوية الجامعة وإرسال بيانات المطاعم',
    formDesc: 'تسميات دائمة وحدود حقول بتباين لا يقل عن 3:1 مع مسار إصلاح واضح للأخطاء.',
    stallLabel: 'اسم نافذة المطعم',
    campusLabel: 'قطاع الحرم الجامعي',
    casError: 'لم يتم ربط هوية الجامعة الموحدة CAS المطلوبة لصلاحية dining:write.',
    casFix: 'ربط هوية CAS الآن',
    submitLabel: 'إرسال التحديث',
    revokeLabel: 'إلغاء المفتاح',
  },
};

const DEFAULT_COPY: CopyBundle = {
  heading: 'Luotopia Living Style Guide & WCAG Contrast Inspector',
  subtitle:
    'Live browser-computed WCAG 2.2 AA/AAA contrast telemetry across the 12-step OKLCH Luojia Slate scale, paired semantic surfaces, compact workspace tables, and 11-locale stress scenarios.',
  apiTitle: 'Open Data Platform · Endpoint Quotas & 90d Uptime',
  apiDesc: 'Compact 36px row density, single hairline border, tabular-nums counters, and translate="no" identifiers.',
  formTitle: 'WHU CAS Identity Binding & Dining Submission',
  formDesc: 'Persistent labels, >= 3:1 --lt-input boundaries, and actionable error recovery paths.',
  stallLabel: 'Canteen stall name',
  campusLabel: 'Campus sector',
  casError: 'WHU CAS academic identity is not bound yet; dining:write submissions are blocked.',
  casFix: 'Bind WHU CAS identity',
  submitLabel: 'Submit price update',
  revokeLabel: 'Revoke key',
};

function srgbChannelToLinear(channel255: number): number {
  const c = channel255 / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function measureContrastMap(specs: readonly ContrastSpec[], catSteps: readonly number[]) {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return { pairs: {} as Record<string, number>, cats: {} as Record<number, number> };

  const styles = getComputedStyle(document.documentElement);
  const sampleLuminance = (cssVar: string): number => {
    const raw = styles.getPropertyValue(cssVar).trim();
    if (!raw) return 0;
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = raw;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    return (
      0.2126 * srgbChannelToLinear(r) +
      0.7152 * srgbChannelToLinear(g) +
      0.0722 * srgbChannelToLinear(b)
    );
  };

  const ratio = (l1: number, l2: number) => {
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
  };

  const pairs: Record<string, number> = {};
  for (const spec of specs) {
    pairs[spec.id] = ratio(sampleLuminance(spec.fgVar), sampleLuminance(spec.bgVar));
  }
  const cats: Record<number, number> = {};
  for (const step of catSteps) {
    cats[step] = ratio(
      sampleLuminance(`--lt-cat-${step}`),
      sampleLuminance(`--lt-cat-${step}-subtle`),
    );
  }
  return { pairs, cats };
}

export function LivingStyleGuide() {
  const { resolvedTheme } = useTheme();
  const { locale, setLocale, locales } = useLocale();
  const copy = COPY[locale] ?? DEFAULT_COPY;

  const [ratios, setRatios] = useState<Record<string, number>>({});
  const [catRatios, setCatRatios] = useState<Record<number, number>>({});
  const [density, setDensity] = useState<'compact' | 'comfortable'>('compact');
  const [viewState, setViewState] = useState<'loaded' | 'loading' | 'empty' | 'error'>('loaded');
  const [casBound, setCasBound] = useState(false);
  const [stallName, setStallName] = useState('桂园餐厅二楼 · 自选砂锅');
  const [sector, setSector] = useState('liberal-arts');
  const [secretVisible, setSecretVisible] = useState(false);
  const [revoking, setRevoking] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const measured = measureContrastMap(
        CONTRAST_SPECS,
        CATEGORICAL_COURSES.map((c) => c.step),
      );
      setRatios(measured.pairs);
      setCatRatios(measured.cats);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [resolvedTheme]);

  return (
    <main id="design-main" className="wrap design-shell" tabIndex={-1}>
      <div className="design-hero">
        <div>
          <span className="eyebrow">
            <Verbatim>Luotopia DESIGN.md</Verbatim> · Active Palette: {resolvedTheme.toUpperCase()} ·
            Locale: {locale}
          </span>
          <h1>{copy.heading}</h1>
          <p>{copy.subtitle}</p>
        </div>
        <div className="row">
          {(['zh-CN', 'en', 'ru', 'es', 'ja', 'ar'] as const).map((tag) => {
            const item = locales.find((l) => l.value === tag);
            return (
              <Button
                key={tag}
                size="sm"
                variant={locale === tag ? 'primary' : 'soft'}
                onClick={() => setLocale(tag)}
              >
                {item?.label ?? tag}
              </Button>
            );
          })}
        </div>
      </div>

      {/* 1. 12-Step Cool Luojia Slate Scale & Live WCAG 2.2 Telemetry */}
      <section id="brand-tokens" className="design-section" aria-labelledby="heading-tokens">
        <div className="design-section-head">
          <h2 id="heading-tokens">1. OKLCH 12-Step Cool Luojia Slate &amp; Live WCAG Contrast</h2>
          <p>
            Hue 253.6° anchored on <Verbatim mono>Luotopia Blue</Verbatim>; independently redrawn in
            dark mode.
          </p>
        </div>
        <div className="slate-grid">
          {SLATE_ROLES.map((role, index) => {
            const step = index + 1;
            return (
              <div className="slate-step" key={step}>
                <span
                  className="slate-bar"
                  style={{ backgroundColor: `var(--lt-neutral-${step})` }}
                />
                <div className="slate-meta">
                  <Verbatim mono>--lt-neutral-{step}</Verbatim>
                </div>
                <span className="slate-role">{role}</span>
              </div>
            );
          })}
        </div>

        <div className="contrast-grid">
          {CONTRAST_SPECS.map((spec) => {
            const value = ratios[spec.id];
            const pass = value === undefined || value >= spec.minRatio - 0.05;
            const grade =
              value === undefined
                ? '…'
                : spec.kind === 'ui'
                  ? `${value.toFixed(2)}:1 ${pass ? 'AA >=3:1' : 'LOW'}`
                  : `${value.toFixed(2)}:1 ${value >= 7 ? 'AAA' : pass ? 'AA' : 'LOW'}`;
            return (
              <div
                key={spec.id}
                className="contrast-card"
                style={{
                  backgroundColor:
                    spec.kind === 'text' ? `var(${spec.bgVar})` : 'var(--lt-surface)',
                  color:
                    spec.kind === 'text' ? `var(${spec.fgVar})` : 'var(--lt-surface-foreground)',
                  borderColor:
                    spec.kind === 'ui' ? `var(${spec.fgVar})` : 'var(--lt-border)',
                }}
              >
                <div className="contrast-card-info">
                  <span className="contrast-card-title">{spec.label}</span>
                  <span className="contrast-card-tokens" translate="no">
                    {spec.fgVar} / {spec.bgVar}
                  </span>
                </div>
                <Badge numeric variant={pass ? 'success' : 'danger'}>
                  {grade}
                </Badge>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Equal-Perceptual-Weight 8-Hue Timetable & Course Distribution */}
      <section className="design-section" aria-labelledby="heading-categorical">
        <div className="design-section-head">
          <h2 id="heading-categorical">
            2. Equal-Perceptual-Weight Timetable &amp; Grade Categories (8 OKLCH Hues)
          </h2>
          <p>
            Consistent lightness prevents yellow/cyan blocks from overpowering blue/purple courses.
          </p>
        </div>
        <div className="cat-grid">
          {CATEGORICAL_COURSES.map((course) => {
            const r = catRatios[course.step];
            return (
              <div
                key={course.code}
                className="cat-pill"
                style={{
                  backgroundColor: `var(--lt-cat-${course.step}-subtle)`,
                  color: `var(--lt-cat-${course.step})`,
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div>
                    <Verbatim mono>{course.code}</Verbatim> ·{' '}
                    <span className="lt-tabular">GPA {course.gpa}</span>
                  </div>
                  <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>{course.name}</div>
                </div>
                <span className="lt-tabular" style={{ fontSize: '0.75rem' }}>
                  {r ? `${r.toFixed(1)}:1` : course.share}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. High-Density Workspace Composition: DataTable + CAS Form + States + AlertDialog */}
      <section className="design-section" aria-labelledby="heading-workspace">
        <div className="design-section-head">
          <h2 id="heading-workspace">
            3. High-Density Workspace Composition (DataTable + Form Recovery + Zero-CLS States)
          </h2>
          <p>Maximum two bordered container levels; calm neutral surfaces; single brand voltage.</p>
        </div>

        <div className="workspace-grid">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>{copy.apiTitle}</CardTitle>
                <CardDescription>{copy.apiDesc}</CardDescription>
              </div>
              <CardAction>
                <SegmentedControl
                  size="sm"
                  aria-label="Workspace state"
                  value={viewState}
                  onSelect={setViewState}
                  options={[
                    { value: 'loaded', label: 'Data' },
                    { value: 'loading', label: 'Skeleton' },
                    { value: 'empty', label: 'Empty' },
                    { value: 'error', label: 'Error' },
                  ]}
                />
              </CardAction>
            </CardHeader>
            <CardContent>
              <div className="workspace-toolbar">
                <div className="row">
                  <Badge variant="success" dot>
                    All systems operational
                  </Badge>
                  <span>
                    Filter <Kbd keys={['⌘', 'K']} />
                  </span>
                </div>
                <SegmentedControl
                  size="sm"
                  aria-label="Row density"
                  value={density}
                  onSelect={setDensity}
                  options={[
                    { value: 'compact', label: 'Compact' },
                    { value: 'comfortable', label: 'Comfortable' },
                  ]}
                />
              </div>

              {viewState === 'loading' && (
                <Skeleton label="Loading Open Data endpoints…" variant="table" rows={4} />
              )}
              {viewState === 'empty' && (
                <EmptyState
                  title="No API credentials provisioned"
                  description="Generate a scoped X-Api-Key token to query Luotopia Open Data endpoints."
                  action={
                    <Button
                      size="sm"
                      onClick={() => {
                        setViewState('loaded');
                        toast({ message: 'Provisioned default read-only key.', tone: 'success' });
                      }}
                    >
                      Create API key
                    </Button>
                  }
                />
              )}
              {viewState === 'error' && (
                <RetryNotice
                  message="Open Data telemetry gateway unreachable (502). Verify /status/ or retry."
                  retry={() => setViewState('loaded')}
                />
              )}
              {viewState === 'loaded' && (
                <DataTable density={density} caption="Open Data endpoint quota and uptime">
                  <DataTableHead>
                    <DataTableRow>
                      <DataTableHeaderCell>Verb</DataTableHeaderCell>
                      <DataTableHeaderCell>Path</DataTableHeaderCell>
                      <DataTableHeaderCell>Scope</DataTableHeaderCell>
                      <DataTableHeaderCell numeric>Remaining</DataTableHeaderCell>
                      <DataTableHeaderCell numeric>90d SLA</DataTableHeaderCell>
                    </DataTableRow>
                  </DataTableHead>
                  <DataTableBody>
                    <DataTableRow>
                      <DataTableCell>
                        <Badge variant="primary" mono>
                          GET
                        </Badge>
                      </DataTableCell>
                      <DataTableCell mono>
                        <Verbatim mono>/api/v1/dining/spots</Verbatim>
                      </DataTableCell>
                      <DataTableCell mono>
                        <Verbatim mono>dining:read</Verbatim>
                      </DataTableCell>
                      <DataTableCell numeric>118 / 120</DataTableCell>
                      <DataTableCell numeric>99.98%</DataTableCell>
                    </DataTableRow>
                    <DataTableRow>
                      <DataTableCell>
                        <Badge variant="warning" mono>
                          POST
                        </Badge>
                      </DataTableCell>
                      <DataTableCell mono>
                        <Verbatim mono>/api/v1/dining/contributions</Verbatim>
                      </DataTableCell>
                      <DataTableCell mono>
                        <Verbatim mono>dining:write</Verbatim>
                      </DataTableCell>
                      <DataTableCell numeric>29 / 30</DataTableCell>
                      <DataTableCell numeric>99.95%</DataTableCell>
                    </DataTableRow>
                    <DataTableRow>
                      <DataTableCell>
                        <Badge variant="primary" mono>
                          GET
                        </Badge>
                      </DataTableCell>
                      <DataTableCell mono>
                        <Verbatim mono>/api/v1/courses/grades</Verbatim>
                      </DataTableCell>
                      <DataTableCell mono>
                        <Verbatim mono>courses:read</Verbatim>
                      </DataTableCell>
                      <DataTableCell numeric>84 / 90</DataTableCell>
                      <DataTableCell numeric>99.99%</DataTableCell>
                    </DataTableRow>
                    <DataTableRow>
                      <DataTableCell>
                        <Badge variant="danger" mono>
                          DELETE
                        </Badge>
                      </DataTableCell>
                      <DataTableCell mono>
                        <Verbatim mono>/api/v1/keys/lt_pk_49c1</Verbatim>
                      </DataTableCell>
                      <DataTableCell mono>
                        <Verbatim mono>account:keys</Verbatim>
                      </DataTableCell>
                      <DataTableCell numeric>15 / 15</DataTableCell>
                      <DataTableCell numeric>100.00%</DataTableCell>
                    </DataTableRow>
                  </DataTableBody>
                </DataTable>
              )}
            </CardContent>
            <CardFooter>
              <div className="kv-list" style={{ width: '100%' }}>
                <div className="kv-row">
                  <span>Active key prefix</span>
                  <Verbatim mono>lt_pk_49c1_whu_2027</Verbatim>
                </div>
                <div className="kv-row">
                  <span>Daily quota remaining</span>
                  <span className="lt-tabular">
                    9,840{'\u00A0'}/{'\u00A0'}10,000{'\u00A0'}req
                  </span>
                </div>
              </div>
              <Button size="sm" variant="danger" onClick={() => setRevoking(true)}>
                {copy.revokeLabel}
              </Button>
              <Button
                size="sm"
                variant="soft"
                onClick={() =>
                  toast({
                    message: 'Withdrew pending dining edit ID\u00A01048.',
                    tone: 'info',
                    actionLabel: 'Undo',
                    onAction: () =>
                      toast({ message: 'Restored dining edit ID\u00A01048.', tone: 'success' }),
                  })
                }
              >
                Withdraw draft (Undo toast)
              </Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>{copy.formTitle}</CardTitle>
                <CardDescription>{copy.formDesc}</CardDescription>
              </div>
              <CardAction>
                <IconButton
                  aria-label="Copy curl command"
                  variant="soft"
                  onClick={() =>
                    toast({
                      message: 'Copied curl request with X-Api-Key header.',
                      tone: 'success',
                    })
                  }
                >
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <rect x="5" y="5" width="9" height="9" rx="2" />
                    <path d="M3 11H2V3Q2 2 3 2H11V3" />
                  </svg>
                </IconButton>
              </CardAction>
            </CardHeader>
            <CardContent>
              <form
                style={{ display: 'grid', gap: '14px' }}
                onSubmit={(event) => {
                  event.preventDefault();
                  toast({
                    message: 'Dining contribution submitted for peer review.',
                    tone: 'success',
                  });
                }}
              >
                <TextField
                  label={copy.stallLabel}
                  value={stallName}
                  onChange={(event) => setStallName(event.target.value)}
                  error={
                    !casBound ? (
                      <>
                        {copy.casError}{' '}
                        <a
                          href="#heading-workspace"
                          onClick={(event) => {
                            event.preventDefault();
                            setCasBound(true);
                            toast({ message: 'WHU CAS identity verified.', tone: 'success' });
                          }}
                        >
                          {copy.casFix}
                        </a>
                      </>
                    ) : undefined
                  }
                />
                <SelectField
                  label={copy.campusLabel}
                  value={sector}
                  onChange={(event) => setSector(event.target.value)}
                >
                  <option value="liberal-arts">文理学部 · Arts &amp; Sciences</option>
                  <option value="engineering">工学部 · Engineering</option>
                  <option value="information">信息学部 · Information Sciences</option>
                  <option value="medicine">医学部 · Medical Sciences</option>
                </SelectField>
                <PasswordField
                  label="X-Api-Secret"
                  readOnly
                  value="lt_sec_whu_82b104e9c7a3"
                  visible={secretVisible}
                  onVisibleChange={setSecretVisible}
                  showLabel="Reveal X-Api-Secret"
                  hideLabel="Conceal X-Api-Secret"
                  hint="Never forward WHU academic CAS cookies to cloud /api/v1/* endpoints."
                />
                <Checkbox
                  label={
                    casBound
                      ? 'WHU CAS academic identity verified (dining:write active)'
                      : 'Simulate WHU CAS identity bound'
                  }
                  checked={casBound}
                  onChange={(event) => setCasBound(event.target.checked)}
                />
                {casBound && (
                  <Feedback
                    tone="success"
                    message="WHU CAS session verified locally; dining:write scope unlocked."
                  />
                )}
                <div className="row">
                  <Button type="submit" disabled={!casBound || !stallName.trim()}>
                    {copy.submitLabel}
                  </Button>
                  <LinkButton variant="soft" href="/">
                    Component API docs
                  </LinkButton>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>

      <AlertDialog
        open={revoking}
        title="Revoke lt_pk_49c1_whu_2027?"
        confirmLabel="Revoke API key"
        prompt="Services authenticating with lt_pk_49c1_whu_2027 will immediately lose Open Data access. Generate a replacement key before revoking production credentials."
        cancel={() => setRevoking(false)}
        action={() => {
          setRevoking(false);
          toast({
            message: 'Revoked API key lt_pk_49c1_whu_2027.',
            tone: 'warning',
          });
        }}
      />
    </main>
  );
}
