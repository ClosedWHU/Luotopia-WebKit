import type { ComponentProps, CSSProperties, ReactNode } from 'react';
import { cx } from './cx.js';

/* ── Read-Only Half-Star Precision Vector RatingStars ── */

const STAR_POLYGON =
  'M8 1.35l1.98 4.02 4.44.65-3.21 3.13.76 4.42L8 11.48l-3.97 2.09.76-4.42-3.21-3.13 4.44-.65L8 1.35z';

export interface RatingStarsProps extends ComponentProps<'span'> {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg' | number;
}

export function RatingStars({
  value,
  max = 5,
  size = 'md',
  'aria-label': ariaLabel,
  className,
  ...props
}: RatingStarsProps) {
  const starCount = Math.max(1, Math.min(10, Math.round(max)));
  const clamped = Math.max(0, Math.min(starCount, Number.isFinite(value) ? value : 0));
  const px =
    typeof size === 'number' ? size : size === 'sm' ? 14 : size === 'lg' ? 20 : 16;

  return (
    <span
      {...props}
      role="img"
      aria-label={ariaLabel ?? `${clamped.toFixed(1)} out of ${starCount}`}
      data-slot="lt-rating-stars"
      className={cx('lt-rating-stars', className)}
    >
      {Array.from({ length: starCount }, (_, index) => {
        // Snap fractional fill to clean 0.1 steps (supports exact 0.5 half-stars and decimals)
        const rawFill = Math.max(0, Math.min(1, clamped - index));
        const fillPct = Math.round(rawFill * 20) * 5;
        return (
          <span
            key={index}
            className="lt-rating-star"
            data-slot="lt-rating-star"
            style={{ width: px, height: px }}
            aria-hidden="true"
          >
            <svg
              className="lt-rating-star-track"
              width={px}
              height={px}
              viewBox="0 0 16 16"
            >
              <path d={STAR_POLYGON} fill="currentColor" />
            </svg>
            {fillPct > 0 && (
              <svg
                className="lt-rating-star-fill"
                width={px}
                height={px}
                viewBox="0 0 16 16"
                style={{ clipPath: `inset(0 ${100 - fillPct}% 0 0)` }}
              >
                <path d={STAR_POLYGON} fill="currentColor" />
              </svg>
            )}
          </span>
        );
      })}
    </span>
  );
}

/* ── ScoreHero (Hero Tabular Score + Half-Star Rating + Sample Subtitle) ── */

export interface ScoreHeroProps extends Omit<ComponentProps<'div'>, 'title'> {
  score: number | null | undefined;
  maxScore?: number;
  count?: number;
  label?: ReactNode;
  subtitle?: ReactNode;
  badge?: ReactNode;
  emptyLabel?: ReactNode;
  ratingLabel?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function ScoreHero({
  score,
  maxScore = 5,
  count,
  label,
  subtitle,
  badge,
  emptyLabel = '—',
  ratingLabel,
  size = 'md',
  className,
  ...props
}: ScoreHeroProps) {
  const hasScore = typeof score === 'number' && Number.isFinite(score);
  const formatted = hasScore ? score.toFixed(1) : emptyLabel;
  const caption =
    subtitle ?? (typeof count === 'number' ? `${count.toLocaleString()} reviews` : undefined);

  return (
    <div
      {...props}
      data-slot="lt-score-hero"
      data-size={size}
      className={cx('lt-score-hero', className)}
    >
      <div className="lt-score-hero-value" data-slot="lt-score-hero-value" data-numeric="true">
        {formatted}
      </div>
      <div className="lt-score-hero-meta" data-slot="lt-score-hero-meta">
        <div className="lt-score-hero-row">
          <RatingStars
            value={hasScore ? score : 0}
            max={maxScore}
            size={size === 'lg' ? 'lg' : size === 'sm' ? 'sm' : 'md'}
            aria-label={ratingLabel}
          />
          {badge}
        </div>
        {(label || caption) && (
          <div className="lt-score-hero-caption" data-slot="lt-score-hero-caption">
            {label && <span className="lt-score-hero-label">{label}</span>}
            {caption && (
              <span className="lt-score-hero-count" data-numeric="true">
                {caption}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── DimensionBar (Label + Proportional Fill Track + Right-Aligned Tabular Value) ── */

export type DataVizTone =
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'auto'
  | 'cat-1'
  | 'cat-2'
  | 'cat-3'
  | 'cat-4'
  | 'cat-5'
  | 'cat-6'
  | 'cat-7'
  | 'cat-8';

export interface DimensionBarProps extends ComponentProps<'div'> {
  label: ReactNode;
  value: number;
  max?: number;
  displayValue?: ReactNode;
  tone?: DataVizTone;
  size?: 'sm' | 'md';
}

export function DimensionBar({
  label,
  value,
  max = 5,
  displayValue,
  tone = 'primary',
  size = 'md',
  className,
  ...props
}: DimensionBarProps) {
  const safeMax = max > 0 ? max : 5;
  const safeVal = Number.isFinite(value) ? Math.max(0, Math.min(safeMax, value)) : 0;
  const ratio = safeVal / safeMax;
  const resolvedTone =
    tone === 'auto'
      ? ratio >= 0.78
        ? 'success'
        : ratio >= 0.52
          ? 'primary'
          : ratio >= 0.34
            ? 'warning'
            : 'danger'
      : tone;

  return (
    <div
      {...props}
      data-slot="lt-dimension-bar"
      data-tone={resolvedTone}
      data-size={size}
      className={cx('lt-dimension-bar', className)}
    >
      <span className="lt-dimension-bar-label" data-slot="lt-dimension-bar-label">
        {label}
      </span>
      <span
        className="lt-dimension-bar-track"
        data-slot="lt-dimension-bar-track"
        aria-hidden="true"
      >
        <span
          className="lt-dimension-bar-fill"
          data-slot="lt-dimension-bar-fill"
          style={{ width: `${(ratio * 100).toFixed(1)}%` } as CSSProperties}
        />
      </span>
      <span
        className="lt-dimension-bar-value"
        data-slot="lt-dimension-bar-value"
        data-numeric="true"
      >
        {displayValue ?? safeVal.toFixed(1)}
      </span>
    </div>
  );
}

/* ── DistributionBars (Multi-Bucket Horizontal Histogram for Star or Grade Distributions) ── */

export interface DistributionBarItem {
  key?: string;
  label: ReactNode;
  count: number;
  percentage?: number;
  tone?: Exclude<DataVizTone, 'auto'>;
}

export interface DistributionBarsProps extends ComponentProps<'div'> {
  items: readonly DistributionBarItem[];
  total?: number;
  showCount?: boolean;
  showPercentage?: boolean;
}

export function DistributionBars({
  items,
  total,
  showCount = false,
  showPercentage = true,
  className,
  ...props
}: DistributionBarsProps) {
  const computedTotal =
    total ?? items.reduce((acc, item) => acc + Math.max(0, item.count || 0), 0);

  return (
    <div
      {...props}
      data-slot="lt-distribution-bars"
      className={cx('lt-distribution-bars', className)}
    >
      {items.map((item, idx) => {
        const pct =
          item.percentage !== undefined
            ? Math.max(0, Math.min(100, item.percentage))
            : computedTotal > 0
              ? Math.max(0, Math.min(100, (Math.max(0, item.count) / computedTotal) * 100))
              : 0;
        return (
          <div
            key={item.key ?? idx}
            className="lt-distribution-row"
            data-slot="lt-distribution-row"
            data-tone={item.tone ?? 'primary'}
          >
            <span className="lt-distribution-label" data-slot="lt-distribution-label">
              {item.label}
            </span>
            <span
              className="lt-distribution-track"
              data-slot="lt-distribution-track"
              aria-hidden="true"
            >
              <span
                className="lt-distribution-fill"
                data-slot="lt-distribution-fill"
                style={{ width: `${pct.toFixed(1)}%` } as CSSProperties}
              />
            </span>
            {(showPercentage || showCount) && (
              <span
                className="lt-distribution-stat"
                data-slot="lt-distribution-stat"
                data-numeric="true"
              >
                {showPercentage && `${Math.round(pct)}%`}
                {showPercentage && showCount && ' · '}
                {showCount && item.count.toLocaleString()}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ── RadarChart (Pure SVG 4-6 Axis Polygon Radar Chart) ── */

export interface RadarAxis {
  label: string;
  value: number;
  max?: number;
  displayValue?: string;
}

export interface RadarChartProps extends ComponentProps<'div'> {
  axes: readonly RadarAxis[];
  size?: number;
  levels?: number;
  showValues?: boolean;
}

function estimateRadarLabelPx(text: string): number {
  let units = 0;
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    units += code > 0x2e7f ? 1.05 : ch === ' ' || ch === '·' ? 0.44 : 0.64;
  }
  return units * 12;
}

export function RadarChart({
  axes,
  size = 240,
  levels = 4,
  showValues = true,
  'aria-label': ariaLabel = 'Radar chart',
  className,
  ...props
}: RadarChartProps) {
  const count = axes.length;
  if (count < 3) return null;

  const angleFor = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / count;
  const maxSideLabelPx = axes.reduce((maxPx, axis, i) => {
    const cos = Math.cos(angleFor(i));
    if (Math.abs(cos) < 0.25) return maxPx;
    return Math.max(maxPx, estimateRadarLabelPx(axis.label));
  }, 0);
  const maxCenterHalfPx = axes.reduce((maxHalf, axis, i) => {
    const cos = Math.cos(angleFor(i));
    if (Math.abs(cos) >= 0.25) return maxHalf;
    const formatted = axis.displayValue ?? axis.value.toFixed(1);
    const full = estimateRadarLabelPx(axis.label) + (showValues ? estimateRadarLabelPx(formatted) + 10 : 0);
    return Math.max(maxHalf, full / 2);
  }, 0);

  const padY = 42;
  const radius = Math.max(46, (size - padY * 2) / 2);
  const sidePad = Math.max(108, Math.ceil(maxSideLabelPx + 28));
  const padX = Math.max(sidePad, Math.ceil(maxCenterHalfPx - radius + 16));
  const vbWidth = radius * 2 + padX * 2;
  const vbHeight = radius * 2 + padY * 2;
  const cxPt = vbWidth / 2;
  const cyPt = vbHeight / 2;
  const ringCount = Math.max(2, Math.min(6, levels));

  const pointAt = (i: number, r: number) => {
    const theta = angleFor(i);
    return [cxPt + r * Math.cos(theta), cyPt + r * Math.sin(theta)] as const;
  };

  const gridRings = Array.from({ length: ringCount }, (_, step) => {
    const r = ((step + 1) / ringCount) * radius;
    return axes
      .map((_, i) => {
        const [x, y] = pointAt(i, r);
        return `${x.toFixed(2)},${y.toFixed(2)}`;
      })
      .join(' ');
  });

  const dataVertices = axes.map((axis, i) => {
    const max = axis.max && axis.max > 0 ? axis.max : 5;
    const norm = Math.max(0, Math.min(1, (Number.isFinite(axis.value) ? axis.value : 0) / max));
    const [x, y] = pointAt(i, norm * radius);
    return { x, y, axis, formatted: axis.displayValue ?? axis.value.toFixed(1) };
  });

  const dataPolygon = dataVertices
    .map((pt) => `${pt.x.toFixed(2)},${pt.y.toFixed(2)}`)
    .join(' ');

  return (
    <div
      {...props}
      data-slot="lt-radar-chart"
      className={cx('lt-radar-chart', className)}
    >
      <svg
        className="lt-radar-svg"
        data-slot="lt-radar-svg"
        viewBox={`0 0 ${vbWidth} ${vbHeight}`}
        role="img"
        aria-label={ariaLabel}
      >
        {/* Concentric polygon grid rings */}
        {gridRings.map((points, idx) => (
          <polygon
            key={idx}
            points={points}
            className="lt-radar-grid"
            data-outer={idx === ringCount - 1 ? 'true' : undefined}
          />
        ))}
        {/* Radial spokes */}
        {axes.map((_, i) => {
          const [x, y] = pointAt(i, radius);
          return (
            <line
              key={i}
              x1={cxPt}
              y1={cyPt}
              x2={x}
              y2={y}
              className="lt-radar-spoke"
            />
          );
        })}
        {/* Filled brand polygon */}
        <polygon points={dataPolygon} className="lt-radar-area" />
        {/* Vertex dots */}
        {dataVertices.map((pt, i) => (
          <circle
            key={i}
            cx={pt.x}
            cy={pt.y}
            r="3.8"
            className="lt-radar-vertex"
          />
        ))}
        {/* Axis labels & optional tabular scores */}
        {dataVertices.map((pt, i) => {
          const theta = angleFor(i);
          const cos = Math.cos(theta);
          const sin = Math.sin(theta);
          const isCenter = Math.abs(cos) < 0.25;
          const [lx, ly] = pointAt(i, radius + (isCenter ? 15 : 13));
          const anchor = isCenter ? 'middle' : cos > 0 ? 'start' : 'end';
          const dyOffset = sin < -0.55 ? -4 : sin > 0.55 ? 8 : showValues ? -3 : 3;
          return (
            <text
              key={i}
              x={lx}
              y={ly + dyOffset}
              textAnchor={anchor}
              className="lt-radar-label"
            >
              <tspan>{pt.axis.label}</tspan>
              {showValues &&
                (isCenter ? (
                  <tspan className="lt-radar-score" dx="4">
                    {pt.formatted}
                  </tspan>
                ) : (
                  <tspan className="lt-radar-score" x={lx} dy="1.28em">
                    {pt.formatted}
                  </tspan>
                ))}
            </text>
          );
        })}
      </svg>
      <dl className="lt-sr-only">
        {dataVertices.map((pt, i) => (
          <div key={i}>
            <dt>{pt.axis.label}</dt>
            <dd>{pt.formatted}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ── StatCard (High-Density Metric Card) ── */

export interface StatCardProps extends Omit<ComponentProps<'div'>, 'title'> {
  label: ReactNode;
  value: ReactNode;
  delta?: ReactNode;
  deltaTone?: 'neutral' | 'success' | 'warning' | 'danger';
  hint?: ReactNode;
  icon?: ReactNode;
  density?: 'comfortable' | 'compact';
}

export function StatCard({
  label,
  value,
  delta,
  deltaTone = 'neutral',
  hint,
  icon,
  density = 'comfortable',
  className,
  ...props
}: StatCardProps) {
  return (
    <div
      {...props}
      data-slot="lt-stat-card"
      data-density={density}
      className={cx('lt-card lt-stat-card', className)}
    >
      <div className="lt-stat-head" data-slot="lt-stat-head">
        <span className="lt-stat-label" data-slot="lt-stat-label">
          {label}
        </span>
        {icon && (
          <span className="lt-stat-icon" data-slot="lt-stat-icon" aria-hidden="true">
            {icon}
          </span>
        )}
      </div>
      <div className="lt-stat-main" data-slot="lt-stat-main">
        <span className="lt-stat-value" data-slot="lt-stat-value" data-numeric="true">
          {value}
        </span>
        {delta && (
          <span
            className="lt-badge lt-stat-delta"
            data-slot="lt-stat-delta"
            data-variant={deltaTone}
            data-numeric="true"
          >
            {delta}
          </span>
        )}
      </div>
      {hint && (
        <div className="lt-stat-hint" data-slot="lt-stat-hint">
          {hint}
        </div>
      )}
    </div>
  );
}

/* ── Timeline & TimelineItem (Supports "completed" | "active" | "upcoming" Nodes) ── */

export interface TimelineProps extends ComponentProps<'ol'> {}

export function Timeline({ className, ...props }: TimelineProps) {
  return (
    <ol
      {...props}
      data-slot="lt-timeline"
      className={cx('lt-timeline', className)}
    />
  );
}

export type TimelineStatus = 'completed' | 'active' | 'upcoming';

export interface TimelineItemProps extends Omit<ComponentProps<'li'>, 'title'> {
  status?: TimelineStatus;
  time?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  badge?: ReactNode;
  meta?: ReactNode;
}

export function TimelineItem({
  status = 'upcoming',
  time,
  title,
  description,
  badge,
  meta,
  className,
  children,
  ...props
}: TimelineItemProps) {
  return (
    <li
      {...props}
      data-slot="lt-timeline-item"
      data-status={status}
      aria-current={status === 'active' ? 'step' : undefined}
      className={cx('lt-timeline-item', className)}
    >
      <span className="lt-timeline-rail" data-slot="lt-timeline-rail" aria-hidden="true">
        <span className="lt-timeline-node" data-slot="lt-timeline-node" />
      </span>
      <div className="lt-timeline-content" data-slot="lt-timeline-content">
        <div className="lt-timeline-header" data-slot="lt-timeline-header">
          {time && (
            <span className="lt-timeline-time" data-slot="lt-timeline-time" data-numeric="true">
              {time}
            </span>
          )}
          {badge}
        </div>
        <div className="lt-timeline-title" data-slot="lt-timeline-title">
          {title}
        </div>
        {description && (
          <div className="lt-timeline-description" data-slot="lt-timeline-description">
            {description}
          </div>
        )}
        {meta && (
          <div className="lt-timeline-meta" data-slot="lt-timeline-meta">
            {meta}
          </div>
        )}
        {children}
      </div>
    </li>
  );
}
