'use client';

import { useEffect, useState } from 'react';
import {
  AlertDialog,
  Badge,
  BrandMark,
  Button,
  Card,
  CardAction,
  CardContent,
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
  '3 · Inset / Dark subtle',
  '4 · Hover / Dark raised',
  '5 · Active / Selected',
  '6 · Divider (--lt-border)',
  '7 · Strong border',
  '8 · Hover border',
  '9 · Input border (--lt-input)',
  '10 · Subtle text',
  '11 · Muted text',
  '12 · Primary text',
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
    label: 'Subtle Text on Canvas',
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
    label: 'Accent Link on Canvas',
    fgVar: '--lt-accent-link',
    bgVar: '--lt-canvas',
    minRatio: 4.5,
    kind: 'text',
  },
  {
    id: 'warning-fill',
    label: 'Warning Fill',
    fgVar: '--lt-warning-foreground',
    bgVar: '--lt-warning',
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
    label: 'Input Border on Card',
    fgVar: '--lt-input',
    bgVar: '--lt-surface',
    minRatio: 3.0,
    kind: 'ui',
  },
  {
    id: 'focus-ring',
    label: 'Focus Ring',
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

const RADIUS_SPECS = [
  { token: '--lt-radius-none', value: '0px', role: 'Flush table edges' },
  { token: '--lt-radius-xs', value: '4px', role: 'Kbd & checkboxes' },
  { token: '--lt-radius-sm', value: '6px', role: 'Badges & tooltips' },
  { token: '--lt-radius-md', value: '8px', role: '--lt-control · Buttons & inputs' },
  { token: '--lt-radius-lg', value: '12px', role: '--lt-card · Cards & popovers' },
  { token: '--lt-radius-xl', value: '16px', role: '--lt-dialog-radius · Modal dialogs' },
  { token: '--lt-radius-2xl', value: '20px', role: 'Hero showcase cards' },
  { token: '--lt-radius-3xl', value: '24px', role: 'Large feature stages' },
  { token: '--lt-radius-full', value: '9999px', role: 'Avatars, pills & switches' },
  { token: '--lt-radius-segment', value: '5px', role: 'Concentric pill segments' },
  { token: '--lt-radius-medallion', value: '10px', role: 'EmptyState 40px medallion' },
  { token: '--lt-radius-squircle', value: '28%', role: 'BrandMark squircle plate' },
] as const;

const SPACE_SPECS = [
  { token: '--lt-space-0', px: '0px', usage: 'Reset' },
  { token: '--lt-space-0-5', px: '2px', usage: 'Switch & password toggle inset' },
  { token: '--lt-space-1', px: '4px', usage: 'Floating menu & segment track padding' },
  { token: '--lt-space-1-5', px: '6px', usage: 'Field label stack & badge gap' },
  { token: '--lt-space-2', px: '8px', usage: 'Button icon gap & compact stack' },
  { token: '--lt-space-2-5', px: '10px', usage: 'Toast & option inline padding' },
  { token: '--lt-space-3', px: '12px', usage: 'Control inline padding & row gap' },
  { token: '--lt-space-3-5', px: '14px', usage: 'Form row & detail pane gap' },
  { token: '--lt-space-4', px: '16px', usage: 'Compact card & surface padding' },
  { token: '--lt-space-5', px: '20px', usage: 'Standard card & dialog padding' },
  { token: '--lt-space-6', px: '24px', usage: 'Large surface & viewport gutter' },
  { token: '--lt-space-8', px: '32px', usage: 'Section & modal viewport margin' },
  { token: '--lt-space-10', px: '40px', usage: 'Medallion & mobile sheet clearance' },
  { token: '--lt-space-12', px: '48px', usage: 'Major layout column gap' },
  { token: '--lt-space-16', px: '64px', usage: 'Page hero vertical rhythm' },
] as const;

const CONTAINER_SPECS = [
  { token: '--lt-container-narrow', value: '48rem (768px)', usage: 'Focused forms & auth' },
  { token: '--lt-container-reading', value: '56rem (896px)', usage: 'Forum threads & docs' },
  { token: '--lt-container-standard', value: '72rem (1152px)', usage: 'Standard campus views' },
  { token: '--lt-container-workspace', value: '82rem (1312px)', usage: 'Multi-pane data workbench' },
] as const;

const MOTION_SPECS = [
  {
    durationToken: '--lt-duration-instant',
    duration: '0ms',
    easeToken: '--lt-ease-linear',
    role: 'Reduced-motion & instant state snaps',
  },
  {
    durationToken: '--lt-duration-fast',
    duration: '100ms',
    easeToken: '--lt-ease-out',
    role: 'Menu highlights, tabs & active press',
  },
  {
    durationToken: '--lt-duration-normal',
    duration: '160ms',
    easeToken: '--lt-ease',
    role: 'Buttons, inputs, switches & focus rings',
  },
  {
    durationToken: '--lt-duration-overlay',
    duration: '200ms',
    easeToken: '--lt-ease-emphasized',
    role: 'Dialogs, drawers, popovers & collapsibles',
  },
  {
    durationToken: '--lt-duration-moderate',
    duration: '240ms',
    easeToken: '--lt-ease-in-out',
    role: 'Distribution bars & chart fills',
  },
  {
    durationToken: '--lt-duration-slow',
    duration: '320ms',
    easeToken: '--lt-ease-spring',
    role: 'Large layout disclosures & warm handoff',
  },
  {
    durationToken: '--lt-duration-spin',
    duration: '850ms',
    easeToken: '--lt-ease-linear',
    role: 'Busy button & inline loading spinners',
  },
  {
    durationToken: '--lt-duration-pulse',
    duration: '1600ms',
    easeToken: '--lt-ease-in-out',
    role: 'Zero-CLS skeleton shimmer cycle',
  },
] as const;

const CAMPUS_OPTIONS = [
  { value: 'liberal-arts', label: '文理学部 · Arts & Sciences' },
  { value: 'engineering', label: '工学部 · Engineering' },
  { value: 'information', label: '信息学部 · Information Sciences' },
  { value: 'medicine', label: '医学部 · Medical Sciences' },
] as const;

interface CopyBundle {
  heading: string;
  subtitle: string;
  apiTitle: string;
  formTitle: string;
  stallLabel: string;
  campusLabel: string;
  casError: string;
  casFix: string;
  submitLabel: string;
  revokeLabel: string;
}

const COPY: Record<string, CopyBundle> = {
  'zh-CN': {
    heading: '设计令牌与 WCAG 对比度',
    subtitle: '浅色与深色主题下的 OKLCH 色阶、品牌标志样例及实时计算的 WCAG 2.2 对比度。',
    apiTitle: '珞珈开放数据平台 · 端点配额与可用率',
    formTitle: '食堂档口价格更新',
    stallLabel: '食堂档口名称',
    campusLabel: '所属学部',
    casError: '还没绑定武汉大学统一身份认证（CAS），绑定后才可提交修改。',
    casFix: '绑定武大 CAS',
    submitLabel: '提交价格更新',
    revokeLabel: '吊销 API 密钥',
  },
  ja: {
    heading: 'デザイントークンと WCAG コントラスト',
    subtitle:
      'ライト・ダーク両テーマにおける OKLCH カラースケール、ブランドロゴ見本、および WCAG 2.2 コントラスト比。',
    apiTitle: 'オープンデータ API · クォータと稼働率',
    formTitle: '食堂メニュー価格の更新',
    stallLabel: '食堂カウンター名',
    campusLabel: 'キャンパス',
    casError: '変更を送信するには WHU CAS アカウントの連携が必要です。',
    casFix: 'WHU CAS を連携',
    submitLabel: '更新を送信',
    revokeLabel: 'API キーを失効',
  },
  ru: {
    heading: 'Дизайн-токены и контрастность WCAG',
    subtitle:
      'Цветовые шкалы OKLCH, образцы логотипа и расчёт контрастности WCAG 2.2 в светлой и тёмной темах.',
    apiTitle: 'Открытые данные · Квоты и доступность API',
    formTitle: 'Обновление цен столовой',
    stallLabel: 'Название окна столовой',
    campusLabel: 'Кампус',
    casError: 'Привяжите учётную запись WHU CAS для отправки изменений.',
    casFix: 'Привязать WHU CAS',
    submitLabel: 'Отправить обновление',
    revokeLabel: 'Отозвать ключ API',
  },
  es: {
    heading: 'Tokens de diseño y contraste WCAG',
    subtitle:
      'Escalas de color OKLCH, muestras de marca y relaciones de contraste WCAG 2.2 en temas claro y oscuro.',
    apiTitle: 'Plataforma de Datos Abiertos · Cuotas y disponibilidad',
    formTitle: 'Actualización de precios del comedor',
    stallLabel: 'Nombre del puesto del comedor',
    campusLabel: 'Campus',
    casError: 'Vincula tu cuenta WHU CAS para enviar cambios.',
    casFix: 'Vincular WHU CAS',
    submitLabel: 'Enviar actualización',
    revokeLabel: 'Revocar clave API',
  },
  ar: {
    heading: 'رموز التصميم وتباين WCAG',
    subtitle:
      'تدرجات ألوان OKLCH ونماذج الشعار ونسب تباين WCAG 2.2 في الوضعين الفاتح والداكن.',
    apiTitle: 'منصة البيانات المفتوحة · حصص الواجهات البرمجية',
    formTitle: 'تحديث أسعار المطاعم',
    stallLabel: 'اسم نافذة المطعم',
    campusLabel: 'الحرم الجامعي',
    casError: 'اربط حساب WHU CAS لإرسال التحديثات.',
    casFix: 'ربط حساب WHU CAS',
    submitLabel: 'إرسال التحديث',
    revokeLabel: 'إلغاء مفتاح API',
  },
};

const DEFAULT_COPY: CopyBundle = {
  heading: 'Design Tokens & WCAG Contrast',
  subtitle:
    'OKLCH color scales, brand mark specimens, and live WCAG 2.2 contrast ratios in light and dark themes.',
  apiTitle: 'Open Data Platform · Endpoint Quotas & 90d Uptime',
  formTitle: 'Dining Price Update',
  stallLabel: 'Canteen stall name',
  campusLabel: 'Campus',
  casError: 'Link your WHU CAS account to submit dining updates.',
  casFix: 'Link WHU CAS',
  submitLabel: 'Submit price update',
  revokeLabel: 'Revoke API key',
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
  const samplePair = (fgVar: string, bgVar: string): number => {
    const fgRaw = styles.getPropertyValue(fgVar).trim();
    const bgRaw = styles.getPropertyValue(bgVar).trim();
    if (!fgRaw || !bgRaw) return 0;

    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = bgRaw;
    ctx.fillRect(0, 0, 1, 1);
    const [br, bg, bb] = ctx.getImageData(0, 0, 1, 1).data;
    const bgLum =
      0.2126 * srgbChannelToLinear(br) +
      0.7152 * srgbChannelToLinear(bg) +
      0.0722 * srgbChannelToLinear(bb);

    // Composite fg over bg so semi-transparent tokens measure accurately
    ctx.fillStyle = fgRaw;
    ctx.fillRect(0, 0, 1, 1);
    const [fr, fg, fb] = ctx.getImageData(0, 0, 1, 1).data;
    const fgLum =
      0.2126 * srgbChannelToLinear(fr) +
      0.7152 * srgbChannelToLinear(fg) +
      0.0722 * srgbChannelToLinear(fb);

    return (Math.max(fgLum, bgLum) + 0.05) / (Math.min(fgLum, bgLum) + 0.05);
  };

  const pairs: Record<string, number> = {};
  for (const spec of specs) {
    pairs[spec.id] = samplePair(spec.fgVar, spec.bgVar);
  }
  const cats: Record<number, number> = {};
  for (const step of catSteps) {
    cats[step] = samplePair(`--lt-cat-${step}`, `--lt-cat-${step}-subtle`);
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
  const [motionShifted, setMotionShifted] = useState(false);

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
          <div className="workbench-meta" style={{ marginBottom: 6 }}>
            <span>Theme: {resolvedTheme}</span>
            <span>·</span>
            <span>Locale: {locale}</span>
          </div>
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

      {/* 1. BrandMark Specimens & Scoped Light/Dark Theme Verification */}
      <section id="brand-tokens" className="design-section" aria-labelledby="heading-tokens">
        <div className="design-section-head">
          <h2 id="heading-tokens">Brand Mark &amp; Neutral Scale</h2>
          <p>
            Minimum size <Verbatim mono>24px</Verbatim>, shown on light and dark surfaces.
          </p>
        </div>

        <div className="brand-specimen-grid">
          <div className="brand-specimen-box" data-theme="light">
            <div>
              <strong>Light Surface</strong>
              <div className="slate-role">
                <Verbatim mono>data-theme=&quot;light&quot;</Verbatim> · Mountain Blue glyph
              </div>
            </div>
            <div className="brand-specimen-marks">
              <BrandMark size={24} variant="squircle" label="Luotopia 24px squircle" />
              <BrandMark size={36} variant="squircle" label="Luotopia 36px squircle" />
              <BrandMark size={36} variant="glyph" label="Luotopia 36px glyph" />
            </div>
          </div>

          <div className="brand-specimen-box" data-theme="dark">
            <div>
              <strong>Dark Surface</strong>
              <div className="slate-role">
                <Verbatim mono>data-theme=&quot;dark&quot;</Verbatim> · Pure white glyph
              </div>
            </div>
            <div className="brand-specimen-marks">
              <BrandMark size={24} variant="squircle" label="Luotopia 24px dark squircle" />
              <BrandMark size={36} variant="squircle" label="Luotopia 36px dark squircle" />
              <BrandMark size={36} variant="glyph" label="Luotopia 36px dark glyph" />
            </div>
          </div>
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

      {/* 2. Categorical Palette */}
      <section className="design-section" aria-labelledby="heading-categorical">
        <div className="design-section-head">
          <h2 id="heading-categorical">Categorical Palette</h2>
          <p>
            Eight categorical pairs (<Verbatim mono>--lt-cat-1</Verbatim> to{' '}
            <Verbatim mono>--lt-cat-8</Verbatim>) for timetables and charts, each meeting 4.5:1 AA
            contrast.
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
                  <div style={{ fontSize: '0.75rem' }}>{course.name}</div>
                </div>
                <span className="lt-tabular" style={{ fontSize: '0.75rem' }}>
                  {r ? `${r.toFixed(1)}:1` : course.share}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Normalized Shape, Spacing, Container & Motion Tokens */}
      <section
        id="spatial-motion-tokens"
        className="design-section"
        aria-labelledby="heading-spatial-motion"
      >
        <div className="design-section-head">
          <h2 id="heading-spatial-motion">Shape, Spacing &amp; Motion Scales</h2>
          <p>
            Concentric corner radii (<Verbatim mono>--lt-radius-*</Verbatim>), 4px spatial grid (
            <Verbatim mono>--lt-space-*</Verbatim>), and explicit compositor motion curves (
            <Verbatim mono>--lt-duration-*</Verbatim> / <Verbatim mono>--lt-ease-*</Verbatim>).
          </p>
        </div>

        <div className="token-spec-grid">
          {RADIUS_SPECS.map((spec) => (
            <div className="radius-card" key={spec.token}>
              <div
                className="radius-preview"
                style={{ borderRadius: `var(${spec.token})` }}
              >
                {spec.value}
              </div>
              <div className="slate-meta">
                <Verbatim mono>{spec.token}</Verbatim>
              </div>
              <span className="slate-role">{spec.role}</span>
            </div>
          ))}
        </div>

        <div className="workspace-grid">
          <DataTable density="compact" caption="4px spacing scale tokens">
            <DataTableHead>
              <DataTableRow>
                <DataTableHeaderCell>Token</DataTableHeaderCell>
                <DataTableHeaderCell numeric>Size</DataTableHeaderCell>
                <DataTableHeaderCell>Scale</DataTableHeaderCell>
                <DataTableHeaderCell>Primary Role</DataTableHeaderCell>
              </DataTableRow>
            </DataTableHead>
            <DataTableBody>
              {SPACE_SPECS.map((item) => (
                <DataTableRow key={item.token}>
                  <DataTableCell mono>
                    <Verbatim mono>{item.token}</Verbatim>
                  </DataTableCell>
                  <DataTableCell numeric>{item.px}</DataTableCell>
                  <DataTableCell>
                    <span className="space-bar-track" aria-hidden="true">
                      <span
                        className="space-bar-fill"
                        style={{ width: `var(${item.token})` }}
                      />
                    </span>
                  </DataTableCell>
                  <DataTableCell>{item.usage}</DataTableCell>
                </DataTableRow>
              ))}
            </DataTableBody>
          </DataTable>

          <div className="bento-stack">
            <DataTable density="compact" caption="Workspace container width tokens">
              <DataTableHead>
                <DataTableRow>
                  <DataTableHeaderCell>Container Token</DataTableHeaderCell>
                  <DataTableHeaderCell numeric>Max Width</DataTableHeaderCell>
                  <DataTableHeaderCell>Layout Scope</DataTableHeaderCell>
                </DataTableRow>
              </DataTableHead>
              <DataTableBody>
                {CONTAINER_SPECS.map((item) => (
                  <DataTableRow key={item.token}>
                    <DataTableCell mono>
                      <Verbatim mono>{item.token}</Verbatim>
                    </DataTableCell>
                    <DataTableCell numeric>{item.value}</DataTableCell>
                    <DataTableCell>{item.usage}</DataTableCell>
                  </DataTableRow>
                ))}
              </DataTableBody>
            </DataTable>

            <Card density="compact">
              <CardHeader>
                <div>
                  <CardTitle>Motion Durations &amp; Easing Curves</CardTitle>
                </div>
                <CardAction>
                  <Button
                    size="sm"
                    variant="soft"
                    onClick={() => setMotionShifted((prev) => !prev)}
                  >
                    {motionShifted ? 'Reset motion' : 'Replay motion'}
                  </Button>
                </CardAction>
              </CardHeader>
              <CardContent>
                <div className="motion-grid">
                  {MOTION_SPECS.map((spec) => (
                    <div className="motion-card" key={spec.durationToken}>
                      <div className="slate-meta">
                        <Verbatim mono>{spec.durationToken}</Verbatim>
                        <span className="lt-tabular">{spec.duration}</span>
                      </div>
                      <div
                        className="motion-track"
                        data-shifted={motionShifted ? 'true' : undefined}
                        aria-hidden="true"
                      >
                        <span
                          className="motion-puck"
                          style={{
                            transition: `transform var(${spec.durationToken}) var(${spec.easeToken})`,
                          }}
                        />
                      </div>
                      <span className="slate-role">
                        <Verbatim mono>{spec.easeToken}</Verbatim> · {spec.role}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* 4. Workspace Composition */}
      <section className="design-section" aria-labelledby="heading-workspace">
        <div className="design-section-head">
          <h2 id="heading-workspace">Workspace Composition</h2>
        </div>

        <div className="workspace-grid">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>{copy.apiTitle}</CardTitle>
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
                <Skeleton label="Loading Open Data endpoints…" variant="table" rows={4} columns={5} />
              )}
              {viewState === 'empty' && (
                <EmptyState
                  title="No API keys yet"
                  description="Create an API key to query Luotopia Open Data endpoints."
                  action={
                    <Button
                      size="sm"
                      onClick={() => {
                        setViewState('loaded');
                        toast({ message: 'Read-only API key created.', tone: 'success' });
                      }}
                    >
                      Create API key
                    </Button>
                  }
                />
              )}
              {viewState === 'error' && (
                <RetryNotice
                  message="Could not reach Open Data API (502)."
                  retry={() => setViewState('loaded')}
                />
              )}
              {viewState === 'loaded' && (
                <DataTable density={density} caption="Open Data endpoint quota and uptime">
                  <DataTableHead>
                    <DataTableRow>
                      <DataTableHeaderCell>Method</DataTableHeaderCell>
                      <DataTableHeaderCell>Endpoint</DataTableHeaderCell>
                      <DataTableHeaderCell>Scope</DataTableHeaderCell>
                      <DataTableHeaderCell numeric>Remaining</DataTableHeaderCell>
                      <DataTableHeaderCell numeric>90d Uptime</DataTableHeaderCell>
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
                Withdraw draft
              </Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>{copy.formTitle}</CardTitle>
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
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  >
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
                  onValueChange={setSector}
                  options={CAMPUS_OPTIONS}
                />
                <PasswordField
                  label="X-Api-Secret"
                  readOnly
                  value="lt_sec_whu_82b104e9c7a3"
                  visible={secretVisible}
                  onVisibleChange={setSecretVisible}
                  showLabel="Show X-Api-Secret"
                  hideLabel="Hide X-Api-Secret"
                  hint="Never forward WHU academic CAS cookies to cloud /api/v1/* endpoints."
                />
                <Checkbox
                  label="WHU CAS account linked (dining:write)"
                  checked={casBound}
                  onChange={(event) => setCasBound(event.target.checked)}
                />
                <div className="row">
                  <Button type="submit" disabled={!casBound || !stallName.trim()}>
                    {copy.submitLabel}
                  </Button>
                  <LinkButton variant="soft" href="/">
                    Components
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
