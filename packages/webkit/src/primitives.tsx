import { useId, type ComponentProps, type CSSProperties, type ReactNode } from 'react';
import { cx } from './cx.js';

export * from './data-viz.js';

/* ── Official Luotopia Brand Mark (viewBox="151 120 720 720") ── */

const BRAND_ROOF_PATH =
  'M213 380 369 230 415 273 511 181 607 273 653 230 809 380 732 380 653 306 673 402 609 402 593 337 511 256 417 350 369 306 290 380Z';

const BRAND_WU_CALLIGRAPHY_PATH =
  'M0 0 C9 7.7 17.66 15.54 25.95 24.01 C28.2 26.21 30.45 28.28 32.84 30.34 C38.05 34.85 42.82 39.77 47.64 44.68 C51.66 48.74 55.76 52.58 60.08 56.3 C63.2 59.06 66.09 62.03 69 65 C73.17 69.22 77.38 73.31 81.91 77.14 C86.83 81.52 91.38 86.31 96 91 C99.93 89.67 102.27 88.08 105.14 85.11 C105.52 84.73 105.52 84.73 107.45 82.77 C108.23 81.96 109.01 81.15 109.81 80.31 C114.74 75.25 119.67 70.33 125.04 65.73 C128.51 62.67 131.75 59.36 135 56.06 C135.34 55.72 135.34 55.72 137.06 53.99 C138.71 52.33 140.35 50.66 142 49 C146.94 51.53 150.5 55.31 154.31 59.25 C155.66 60.62 157.01 61.99 158.36 63.36 C158.96 63.97 159.56 64.58 160.18 65.21 C162.63 67.62 165.22 69.85 167.85 72.07 C171.68 75.51 175.24 79.23 178.87 82.88 C182.42 86.46 186.03 89.85 189.88 93.1 C192.87 95.78 195.67 98.64 198.5 101.5 C205.3 108.36 205.3 108.36 208.88 111.38 C213.7 115.46 218.06 120.04 222.51 124.53 C226.19 128.23 229.92 131.77 233.91 135.13 C238.01 138.8 241.81 142.79 245.66 146.72 C248.61 149.61 251.66 152.31 254.79 155.01 C260.17 159.85 265.15 165.11 270.22 170.26 C275.32 175.4 280.52 180.27 286 185 C288.19 187.1 290.36 189.23 292.5 191.38 C293.54 192.41 294.58 193.45 295.66 194.52 C298 197 298 197 298 198 C288.17 198.26 278.34 198.45 268.5 198.57 C263.94 198.63 259.37 198.7 254.8 198.83 C250.39 198.95 245.97 199.02 241.56 199.04 C239.07 199.07 236.58 199.16 234.1 199.25 C225.56 199.25 220.6 198.57 214.16 192.72 C212.41 190.84 210.68 188.94 209 187 C207.47 185.47 205.94 183.96 204.39 182.45 C203.01 181.05 201.63 179.65 200.25 178.25 C195.64 173.56 190.98 169.06 185.99 164.77 C181.79 161.04 177.93 156.97 174 152.96 C170.76 149.68 167.49 146.51 163.98 143.5 C161.21 141.11 158.61 138.64 156.08 136 C155.45 135.34 154.81 134.68 154.16 134 C152.86 132.64 151.57 131.28 150.29 129.9 C148.39 127.94 148.39 127.94 145 125 C141 126 141 126 139 127 C140.63 136.89 143.04 146.54 145.5 156.25 C145.94 158 146.38 159.75 146.82 161.49 C147.74 165.14 148.66 168.78 149.59 172.42 C150.77 177.08 151.94 181.75 153.12 186.42 C154.02 190.02 154.93 193.62 155.84 197.22 C156.28 198.94 156.71 200.67 157.15 202.39 C157.75 204.79 158.36 207.18 158.97 209.58 C159.31 210.95 159.66 212.31 160.01 213.71 C161 217 161 217 163 220 C165.39 220.37 165.39 220.37 168.44 220.36 C169.02 220.36 169.02 220.36 171.94 220.37 C173.22 220.36 174.49 220.35 175.8 220.34 C177.14 220.34 178.48 220.34 179.85 220.34 C184.29 220.34 188.73 220.32 193.16 220.29 C196.23 220.29 199.3 220.28 202.37 220.28 C210.46 220.27 218.55 220.24 226.65 220.21 C234.9 220.18 243.15 220.16 251.4 220.15 C267.6 220.11 283.8 220.06 300 220 C300 239.14 300 258.28 300 278 C259.74 278.33 219.48 278.66 178 279 C178.78 285.21 179.87 290.97 181.43 296.99 C181.68 297.96 181.93 298.94 182.18 299.94 C183 303.16 183.83 306.38 184.66 309.59 C185.24 311.87 185.83 314.15 186.41 316.43 C187.65 321.28 188.89 326.12 190.13 330.96 C193.04 342.31 195.94 353.66 198.84 365.01 C199.8 368.76 200.75 372.51 201.71 376.26 C206.48 394.91 211.17 413.57 215.81 432.25 C223.01 461.22 230.47 490.12 238 519 C238.66 519 239.32 519 240 519 C240.12 518.32 240.24 517.65 240.36 516.95 C241.61 509.83 242.86 502.7 244.11 495.58 C244.57 492.93 245.04 490.28 245.5 487.64 C247.99 473.42 250.49 459.21 253 445 C263.5 445.52 273.92 446.43 284.38 447.5 C285.68 447.63 286.98 447.76 288.32 447.9 C289.54 448.02 290.76 448.15 292.02 448.28 C292.57 448.34 292.57 448.34 295.36 448.63 C298 449 298 449 300 450 C297.11 485.85 292.01 521.52 285.81 556.94 C285.65 557.86 285.49 558.79 285.32 559.75 C283.07 572.54 280.55 585.26 278 598 C256.22 598 234.44 598 212 598 C209.36 592.72 206.72 587.44 204 582 C203.59 581.18 203.59 581.18 201.49 577 C164.87 502.26 148.43 418.04 128.44 337.8 C124.85 323.4 121.25 309 117.56 294.62 C117.38 293.92 117.38 293.92 116.47 290.36 C116.15 289.12 115.83 287.88 115.5 286.6 C115.23 285.55 114.96 284.5 114.69 283.42 C114 281 114 281 113 279 C28.85 279 -55.3 279 -142 279 C-142 365.13 -142 451.26 -142 540 C-132.43 540 -122.86 540 -113 540 C-112.99 536.71 -112.97 533.41 -112.96 530.02 C-112.91 519.07 -112.84 508.12 -112.76 497.18 C-112.72 490.55 -112.68 483.92 -112.65 477.28 C-112.63 470.87 -112.59 464.46 -112.54 458.05 C-112.52 455.62 -112.51 453.18 -112.5 450.75 C-112.45 432.88 -111.85 415.28 -105.81 398.25 C-105.51 397.38 -105.21 396.51 -104.9 395.61 C-94.45 366.42 -73.5 344.77 -46.05 331.02 C-19.54 318.83 9.84 317.52 37.5 326.62 C49.91 331.26 62.02 337.17 72 346 C72.81 346.69 73.61 347.37 74.44 348.08 C97.38 368.08 110.85 395.56 113.79 425.87 C114.23 432.46 114.13 439.05 114.11 445.65 C114.11 447.3 114.11 448.95 114.11 450.65 C114.11 455.15 114.11 459.64 114.1 464.14 C114.1 468.85 114.09 473.56 114.09 478.27 C114.09 487.18 114.08 496.08 114.07 504.99 C114.06 515.13 114.06 525.28 114.05 535.43 C114.04 556.28 114.02 577.14 114 598 C96.51 598 79.02 598 61 598 C61.01 593.19 61.02 588.37 61.03 583.41 C61.06 567.49 61.09 551.57 61.1 535.65 C61.11 525.99 61.13 516.34 61.15 506.69 C61.17 498.28 61.18 489.86 61.19 481.44 C61.19 476.99 61.2 472.54 61.21 468.09 C61.23 463.1 61.23 458.12 61.23 453.14 C61.23 451.68 61.24 450.22 61.25 448.71 C61.21 427.53 55.74 411.42 41.81 395.31 C30.16 384.3 14.78 378.53 -1.14 378.79 C-18.46 380.05 -32.26 387.37 -44 400 C-56.65 415.14 -59.45 432.3 -59.43 451.55 C-59.44 453.17 -59.45 454.79 -59.46 456.45 C-59.49 460.78 -59.5 465.12 -59.51 469.45 C-59.51 473.53 -59.54 477.61 -59.56 481.69 C-59.62 493.59 -59.65 505.48 -59.69 517.38 C-59.79 543.98 -59.89 570.59 -60 598 C-138.87 598 -217.74 598 -299 598 C-299 579.19 -299 560.38 -299 541 C-296.03 540.67 -293.06 540.34 -290 540 C-289.84 505.51 -289.84 505.51 -289 331 C-271.84 331 -254.68 331 -237 331 C-236.97 337.3 -236.95 343.59 -236.92 350.08 C-236.84 370.82 -236.75 391.56 -236.66 412.31 C-236.61 424.89 -236.55 437.47 -236.5 450.06 C-236.46 461.02 -236.41 471.98 -236.36 482.95 C-236.34 488.76 -236.31 494.56 -236.29 500.37 C-236.27 505.83 -236.25 511.29 -236.22 516.76 C-236.21 518.77 -236.2 520.78 -236.2 522.79 C-236.19 525.52 -236.17 528.25 -236.16 530.98 C-236.15 532.52 -236.15 534.05 -236.14 535.63 C-236 539 -236 539 -235 540 C-222.13 540 -209.26 540 -196 540 C-196 453.87 -196 367.74 -196 279 C-229.99 278.67 -263.98 278.34 -299 278 C-299 258.86 -299 239.72 -299 220 C-294.29 220 -289.58 220 -284.73 220.01 C-241.51 220.03 -198.29 220.04 -155.07 220.05 C-149.4 220.05 -143.73 220.05 -138.06 220.05 C-137.5 220.06 -137.5 220.06 -134.64 220.06 C-116.39 220.06 -98.14 220.07 -79.88 220.08 C-61.14 220.09 -42.4 220.09 -23.66 220.09 C-12.1 220.1 -0.55 220.1 11.01 220.11 C18.95 220.11 26.88 220.11 34.82 220.11 C39.39 220.11 43.96 220.11 48.53 220.12 C53.5 220.13 58.47 220.12 63.45 220.12 C64.87 220.12 66.29 220.13 67.76 220.13 C77.87 220.11 87.91 219.65 98 219 C95.73 206.98 92.99 195.1 90.03 183.23 C89.51 181.11 88.99 178.98 88.49 176.86 C87.75 173.75 86.98 170.64 86.2 167.54 C85.99 166.6 85.77 165.66 85.55 164.69 C83.83 158.05 80.87 153.81 76 149 C75.6 148.59 75.6 148.59 73.58 146.51 C70.77 143.64 67.94 140.8 65.1 137.96 C64.06 136.93 63.02 135.89 61.96 134.82 C59.77 132.64 57.59 130.45 55.4 128.27 C52.07 124.95 48.75 121.62 45.42 118.29 C43.29 116.16 41.17 114.03 39.04 111.9 C38.05 110.91 37.06 109.92 36.05 108.91 C31.96 104.84 27.88 100.82 23.52 97.05 C20.33 94.28 17.72 91.47 15.01 88.27 C10.9 83.63 6.41 79.34 2 75 C-1.54 76.77 -3.22 77.98 -5.91 80.7 C-6.67 81.47 -7.44 82.24 -8.23 83.03 C-9.06 83.88 -9.89 84.73 -10.74 85.6 C-11.63 86.49 -12.51 87.38 -13.42 88.29 C-15.33 90.22 -17.24 92.16 -19.15 94.09 C-22.17 97.15 -25.2 100.21 -28.23 103.26 C-36.84 111.93 -45.45 120.61 -54.04 129.31 C-59.29 134.62 -64.56 139.93 -69.83 145.22 C-71.84 147.25 -73.84 149.28 -75.85 151.31 C-78.64 154.15 -81.45 156.97 -84.26 159.79 C-85.09 160.64 -85.92 161.49 -86.77 162.37 C-87.54 163.13 -88.3 163.89 -89.09 164.68 C-89.75 165.35 -90.42 166.02 -91.1 166.71 C-91.73 167.13 -92.35 167.56 -93 168 C-97.24 166.94 -98.12 166.23 -101.05 163.21 C-101.81 162.43 -102.57 161.66 -103.36 160.86 C-104.15 160.04 -104.94 159.22 -105.75 158.38 C-114.63 149.24 -114.63 149.24 -119.03 145.48 C-121.96 142.97 -124.68 140.34 -127.36 137.56 C-128.08 136.81 -128.81 136.06 -129.55 135.29 C-131.04 133.74 -132.52 132.18 -134 130.61 C-134.71 129.87 -135.43 129.14 -136.17 128.38 C-136.81 127.7 -137.45 127.03 -138.11 126.34 C-138.74 125.9 -139.36 125.45 -140 125 C-151.2 127.8 -161.84 142.77 -169.84 150.88 C-174.1 155.18 -178.41 159.28 -183 163.22 C-186.84 166.63 -190.4 170.34 -194 174 C-199.49 179.58 -205.08 184.88 -211 190 C-212.31 191.27 -213.61 192.56 -214.88 193.88 C-218.96 197.96 -218.96 197.96 -223.16 198.12 C-224.53 198.12 -225.89 198.12 -227.3 198.11 C-228.07 198.11 -228.07 198.11 -231.97 198.11 C-233.66 198.11 -235.35 198.1 -237.04 198.1 C-238.76 198.1 -240.49 198.09 -242.21 198.09 C-246.75 198.09 -251.29 198.08 -255.83 198.07 C-260.46 198.06 -265.09 198.05 -269.73 198.05 C-278.82 198.04 -287.91 198.02 -297 198 C-296.62 197.62 -296.62 197.62 -294.67 195.67 C-291.88 192.88 -289.1 190.09 -286.32 187.29 C-284.11 185.07 -281.9 182.85 -279.69 180.62 C-279.14 180.07 -279.14 180.07 -276.35 177.26 C-267.18 168.06 -267.18 168.06 -262.64 164.15 C-258.91 160.92 -255.46 157.52 -252 154 C-244.77 146.68 -244.77 146.68 -241.06 143.56 C-236.98 140.11 -233.26 136.3 -229.5 132.5 C-225.18 128.14 -220.85 123.89 -216.15 119.93 C-212.32 116.49 -208.75 112.77 -205.13 109.11 C-201.6 105.56 -198.01 102.2 -194.19 98.97 C-191 96.1 -188.01 93.04 -185 90 C-177.72 82.64 -177.72 82.64 -174.06 79.56 C-169.98 76.11 -166.26 72.3 -162.5 68.5 C-155.64 61.58 -148.49 55.24 -141 49 C-140.44 49.57 -139.87 50.14 -139.29 50.72 C-136.7 53.34 -134.1 55.95 -131.5 58.56 C-130.61 59.46 -129.73 60.35 -128.81 61.28 C-123.7 66.4 -118.48 71.27 -113 76 C-111.46 77.5 -109.94 79.02 -108.44 80.56 C-104.78 84.27 -101 87.68 -97 91 C-88.43 86.71 -81.98 79.05 -75.34 72.28 C-72.99 69.97 -70.65 67.8 -68.16 65.66 C-63.54 61.66 -59.28 57.35 -55 53 C-50.1 48.02 -45.17 43.2 -39.87 38.65 C-36.94 36.07 -34.23 33.29 -31.5 30.5 C-28.15 27.08 -24.78 23.77 -21.16 20.65 C-16.55 16.67 -12.28 12.39 -8 8.06 C-7.61 7.67 -7.61 7.67 -5.65 5.7 C-3.77 3.8 -1.88 1.9 0 0 Z';

export type BrandMarkVariant = 'squircle' | 'glyph';

export interface BrandMarkProps extends Omit<ComponentProps<'span'>, 'children'> {
  size?: number;
  variant?: BrandMarkVariant;
  label?: string;
}

export function BrandMark({
  size = 28,
  variant = 'squircle',
  label,
  className,
  style,
  ...props
}: BrandMarkProps) {
  const rawId = useId();
  const clipId = `lt-brand-clip-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const resolvedSize = Math.max(24, size);
  // design-gate: brand-artwork -- Official Luotopia Mountain Blue (#0e4675) and white squircle plate fallback
  const fallbackColor = 'var(--lt-brand-mark-glyph, #0e4675)';
  // design-gate: brand-artwork -- Official Luotopia white squircle plate fallback before product.css
  const fallbackPlate = 'var(--lt-brand-mark-plate, #ffffff)';

  return (
    <span
      {...props}
      data-slot="lt-brand-mark"
      data-variant={variant}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cx('lt-brand-mark', className)}
      style={{
        width: resolvedSize,
        height: resolvedSize,
        color: fallbackColor,
        backgroundColor: variant === 'squircle' ? fallbackPlate : undefined,
        ...style,
      }}
    >
      <svg
        className="lt-brand-mark-svg"
        data-slot="lt-brand-mark-svg"
        viewBox="151 120 720 720"
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <rect x="0" y="402" width="1024" height="622" />
            <path d={BRAND_ROOF_PATH} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <path d={BRAND_WU_CALLIGRAPHY_PATH} fill="currentColor" transform="translate(511,182)" />
        </g>
        <path d={BRAND_ROOF_PATH} fill="currentColor" />
      </svg>
    </span>
  );
}

/* ── Surface (4-Tier Elevation Container) ── */

export type SurfaceElevation = 'canvas' | 'surface' | 'subtle' | 'inset' | 'raised';
export type SurfaceRadius = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';

export interface SurfaceProps extends ComponentProps<'div'> {
  elevation?: SurfaceElevation;
  bordered?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  radius?: SurfaceRadius;
  as?: 'div' | 'section' | 'article' | 'aside';
}

export function Surface({
  elevation = 'surface',
  bordered = true,
  padding = 'md',
  radius = 'lg',
  as: Tag = 'div',
  className,
  ...props
}: SurfaceProps) {
  return (
    <Tag
      {...props}
      data-slot="lt-surface"
      data-elevation={elevation}
      data-surface={elevation === 'inset' ? 'inset' : undefined}
      data-bordered={bordered ? 'true' : 'false'}
      data-padding={padding}
      data-radius={radius}
      className={cx('lt-surface', className)}
    />
  );
}

/* ── Buttons, LinkButtons & IconButtons (Zero-Shift Constant Busy Geometry) ── */

export type ButtonVariant = 'primary' | 'soft' | 'subtle' | 'danger';
export type ControlSize = 'sm' | 'md' | 'lg';
export type ControlTone = 'default' | 'warning' | 'danger' | 'success';

export interface ButtonProps extends ComponentProps<'button'> {
  variant?: ButtonVariant;
  size?: ControlSize;
  busy?: boolean;
}
export function Button({
  variant = 'primary',
  size = 'md',
  busy,
  disabled,
  type = 'button',
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      data-slot="lt-button"
      data-variant={variant}
      data-size={size}
      className={cx('lt-button', className)}
      disabled={busy || disabled}
      aria-busy={busy ?? props['aria-busy']}
    >
      <span className="lt-button-content" data-slot="lt-button-content">
        {children}
      </span>
      {busy && (
        <span className="lt-button-spinner" data-slot="lt-button-spinner" aria-hidden="true" />
      )}
    </button>
  );
}

export interface LinkButtonProps extends ComponentProps<'a'> {
  variant?: ButtonVariant;
  size?: ControlSize;
  disabled?: boolean;
  render?: (props: ComponentProps<'a'> & Record<`data-${string}`, string | undefined>) => ReactNode;
}
export function LinkButton({
  variant = 'primary',
  size = 'md',
  disabled,
  className,
  href,
  tabIndex,
  render,
  ...props
}: LinkButtonProps) {
  const merged = {
    ...props,
    href: disabled ? undefined : href,
    tabIndex: disabled ? -1 : tabIndex,
    'aria-disabled': disabled ? ('true' as const) : props['aria-disabled'],
    'data-slot': 'lt-link-button',
    'data-variant': variant,
    'data-size': size,
    className: cx('lt-link-button', className),
  };
  if (render) return <>{render(merged)}</>;
  return <a {...merged} />;
}

export interface IconButtonProps extends Omit<ComponentProps<'button'>, 'aria-label'> {
  'aria-label': string;
  variant?: 'subtle' | 'soft' | 'primary' | 'danger';
  size?: ControlSize;
  busy?: boolean;
}
export function IconButton({
  variant = 'subtle',
  size = 'md',
  busy,
  disabled,
  type = 'button',
  className,
  children,
  ...props
}: IconButtonProps) {
  return (
    <button
      {...props}
      type={type}
      data-slot="lt-icon-button"
      data-variant={variant}
      data-size={size}
      className={cx('lt-icon-button', className)}
      disabled={busy || disabled}
      aria-busy={busy ?? props['aria-busy']}
    >
      <span className="lt-icon-glyph" data-slot="lt-icon-button-glyph" aria-hidden="true">
        {children}
      </span>
      {busy && (
        <span className="lt-button-spinner" data-slot="lt-button-spinner" aria-hidden="true" />
      )}
    </button>
  );
}

/* ── Inline Loading Indicator & Composable Zero-CLS Skeletons ── */

export interface LoadingIndicatorProps extends ComponentProps<'span'> {
  label: string;
}
export function LoadingIndicator({ label, className, ...props }: LoadingIndicatorProps) {
  return (
    <span {...props} data-slot="lt-loading" className={cx('lt-loading', className)} role="status">
      {label}
    </span>
  );
}

export interface SkeletonBlockProps extends ComponentProps<'span'> {
  width?: number | string;
  height?: number | string;
  radius?: 'xs' | 'sm' | 'md' | 'lg' | 'full';
}
export function SkeletonBlock({
  width,
  height,
  radius = 'sm',
  className,
  style,
  ...props
}: SkeletonBlockProps) {
  return (
    <span
      {...props}
      data-slot="lt-skeleton-block"
      data-radius={radius}
      aria-hidden={props['aria-hidden'] ?? true}
      className={cx('lt-skeleton-block', className)}
      style={{ width, height, ...style }}
    />
  );
}

export interface SkeletonTextProps extends ComponentProps<'div'> {
  lines?: number;
  lastLineWidth?: string;
}
export function SkeletonText({
  lines = 3,
  lastLineWidth = '68%',
  className,
  ...props
}: SkeletonTextProps) {
  const count = Math.max(1, Math.min(16, lines));
  const indices = Array.from({ length: count }, (_, i) => i);
  return (
    <div
      {...props}
      data-slot="lt-skeleton-text"
      aria-hidden={props['aria-hidden'] ?? true}
      className={cx('lt-skeleton-text', className)}
    >
      {indices.map((i) => (
        <SkeletonBlock
          key={i}
          width={i === count - 1 && count > 1 ? lastLineWidth : '100%'}
        />
      ))}
    </div>
  );
}

export interface SkeletonAvatarProps extends ComponentProps<'span'> {
  size?: number;
  shape?: 'circle' | 'rounded';
}
export function SkeletonAvatar({
  size = 36,
  shape = 'circle',
  className,
  style,
  ...props
}: SkeletonAvatarProps) {
  return (
    <SkeletonBlock
      {...props}
      data-slot="lt-skeleton-avatar"
      radius={shape === 'circle' ? 'full' : 'md'}
      width={size}
      height={size}
      className={cx('lt-skeleton-avatar', className)}
      style={style}
    />
  );
}

export type SkeletonVariant = 'list' | 'detail' | 'form' | 'table' | 'card';
export type SkeletonMedia = 'none' | 'avatar' | 'thumbnail';

export interface SkeletonProps extends ComponentProps<'div'> {
  label?: string;
  variant?: SkeletonVariant;
  rows?: number;
  columns?: number;
  media?: SkeletonMedia;
}
export function Skeleton({
  label = 'Loading…',
  variant = 'list',
  rows = 3,
  columns,
  media = 'none',
  className,
  ...props
}: SkeletonProps) {
  const rowCount = Math.max(1, Math.min(16, rows));
  const colCount = Math.max(1, Math.min(8, columns ?? (variant === 'table' ? 4 : 1)));
  const rowIndices = Array.from({ length: rowCount }, (_, idx) => idx);
  const colIndices = Array.from({ length: colCount }, (_, idx) => idx);
  const gridStyle =
    colCount > 1 && variant !== 'table'
      ? ({ '--lt-skeleton-cols': String(colCount) } as CSSProperties)
      : undefined;

  return (
    <div
      {...props}
      data-slot="lt-skeleton"
      className={cx('lt-skeleton', className)}
      role="status"
      data-variant={variant}
      data-media={media}
    >
      <span className="lt-skeleton-label" data-slot="lt-skeleton-label">
        {label}
      </span>
      <div
        className="lt-skeleton-layout"
        data-slot="lt-skeleton-layout"
        data-grid={colCount > 1 && variant !== 'table' ? 'true' : undefined}
        style={gridStyle}
        aria-hidden="true"
      >
        {variant === 'list' &&
          rowIndices.map((row) => (
            <div className="lt-skeleton-row" data-media={media} key={row}>
              {media === 'avatar' && <SkeletonAvatar size={36} shape="circle" />}
              {media === 'thumbnail' && <SkeletonAvatar size={56} shape="rounded" />}
              <div className="lt-skeleton-row-lines">
                <SkeletonBlock width="48%" height="0.875rem" />
                <SkeletonBlock width="84%" />
              </div>
            </div>
          ))}
        {variant === 'detail' &&
          (colCount > 1 ? (
            colIndices.map((col) => (
              <div className="lt-skeleton-detail-pane" key={col}>
                <SkeletonBlock width={col === 0 ? '62%' : '45%'} height="1.25rem" />
                <SkeletonText lines={rowCount} />
              </div>
            ))
          ) : (
            <div className="lt-skeleton-detail-pane">
              <SkeletonBlock width="58%" height="1.375rem" />
              <SkeletonText lines={rowCount} lastLineWidth="72%" />
            </div>
          ))}
        {variant === 'form' && (
          <>
            {rowIndices.map((row) => (
              <div className="lt-skeleton-field" key={row}>
                <SkeletonBlock width="28%" />
                <SkeletonBlock height={38} radius="md" />
              </div>
            ))}
            <SkeletonBlock width="7.5rem" height={36} radius="md" />
          </>
        )}
        {variant === 'table' && (
          <div className="lt-skeleton-table">
            <div
              className="lt-skeleton-table-head"
              style={{ gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))` } as CSSProperties}
            >
              {colIndices.map((col) => (
                <SkeletonBlock key={col} width={col === 0 ? '70%' : '56%'} />
              ))}
            </div>
            {rowIndices.map((row) => (
              <div
                className="lt-skeleton-table-row"
                key={row}
                style={{ gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))` } as CSSProperties}
              >
                {colIndices.map((col) => (
                  <SkeletonBlock key={col} width={col === 1 ? '85%' : '64%'} />
                ))}
              </div>
            ))}
          </div>
        )}
        {variant === 'card' &&
          (colCount > 1
            ? colIndices.map((col) => (
                <div className="lt-skeleton-card" key={col}>
                  <SkeletonBlock width="46%" height="1rem" />
                  <SkeletonText lines={Math.max(1, rowCount - 1)} />
                </div>
              ))
            : (
                <div className="lt-skeleton-card">
                  <SkeletonBlock width="46%" height="1rem" />
                  <SkeletonText lines={Math.max(1, rowCount)} />
                </div>
              ))}
      </div>
    </div>
  );
}

/* ── Card & Compound Sub-Slots ── */

export interface CardProps extends ComponentProps<'div'> {
  density?: 'comfortable' | 'compact';
}
export function Card({ density, className, ...props }: CardProps) {
  return (
    <div
      {...props}
      data-slot="lt-card"
      data-density={density}
      className={cx('lt-card', className)}
    />
  );
}

export interface CardHeaderProps extends ComponentProps<'div'> {}
export function CardHeader({ className, ...props }: CardHeaderProps) {
  return <div {...props} data-slot="lt-card-header" className={cx('lt-card-header', className)} />;
}

export interface CardTitleProps extends ComponentProps<'h3'> {}
export function CardTitle({ className, ...props }: CardTitleProps) {
  return <h3 {...props} data-slot="lt-card-title" className={cx('lt-card-title', className)} />;
}

export interface CardDescriptionProps extends ComponentProps<'p'> {}
export function CardDescription({ className, ...props }: CardDescriptionProps) {
  return (
    <p
      {...props}
      data-slot="lt-card-description"
      className={cx('lt-card-description', className)}
    />
  );
}

export interface CardActionProps extends ComponentProps<'div'> {}
export function CardAction({ className, ...props }: CardActionProps) {
  return <div {...props} data-slot="lt-card-action" className={cx('lt-card-action', className)} />;
}

export interface CardContentProps extends ComponentProps<'div'> {}
export function CardContent({ className, ...props }: CardContentProps) {
  return (
    <div {...props} data-slot="lt-card-content" className={cx('lt-card-content', className)} />
  );
}

export interface CardFooterProps extends ComponentProps<'div'> {}
export function CardFooter({ className, ...props }: CardFooterProps) {
  return <div {...props} data-slot="lt-card-footer" className={cx('lt-card-footer', className)} />;
}

/* ── Badge & Semantic StatusBanner ── */

export type BadgeVariant = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'outline';
export interface BadgeProps extends ComponentProps<'span'> {
  variant?: BadgeVariant;
  dot?: boolean;
  mono?: boolean;
  numeric?: boolean;
}
export function Badge({
  variant = 'neutral',
  dot,
  mono,
  numeric,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      {...props}
      data-slot="lt-badge"
      data-variant={variant}
      data-mono={mono ? 'true' : undefined}
      data-numeric={numeric ? 'true' : undefined}
      className={cx('lt-badge', className)}
    >
      {dot && <span className="lt-badge-dot" data-slot="lt-badge-dot" aria-hidden="true" />}
      {children}
    </span>
  );
}

export type StatusBannerVariant = 'info' | 'success' | 'warning' | 'danger';
export interface StatusBannerProps extends Omit<ComponentProps<'div'>, 'title'> {
  variant?: StatusBannerVariant;
  title?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
}
export function StatusBanner({
  variant = 'info',
  title,
  description,
  icon,
  action,
  role,
  className,
  children,
  ...props
}: StatusBannerProps) {
  const body = description ?? children;
  return (
    <div
      {...props}
      role={role ?? (variant === 'danger' ? 'alert' : 'status')}
      data-slot="lt-status-banner"
      data-variant={variant}
      className={cx('lt-status-banner', className)}
    >
      <span className="lt-status-banner-icon" data-slot="lt-status-banner-icon" aria-hidden="true">
        {icon ?? (
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {variant === 'success' && <path d="M13.2 4.8 6.5 11.5 2.8 7.8" />}
            {variant === 'danger' && (
              <>
                <circle cx="8" cy="8" r="6.2" />
                <path d="M8 5v3.4M8 11h.01" />
              </>
            )}
            {variant === 'warning' && (
              <>
                <path d="M8 2.2 14.3 13H1.7L8 2.2Z" />
                <path d="M8 6.3v3M8 11.3h.01" />
              </>
            )}
            {variant === 'info' && (
              <>
                <circle cx="8" cy="8" r="6.2" />
                <path d="M8 7.4V11M8 5h.01" />
              </>
            )}
          </svg>
        )}
      </span>
      <div className="lt-status-banner-body" data-slot="lt-status-banner-body">
        {title && (
          <div className="lt-status-banner-title" data-slot="lt-status-banner-title">
            {title}
          </div>
        )}
        {body && (
          <div className="lt-status-banner-description" data-slot="lt-status-banner-description">
            {body}
          </div>
        )}
      </div>
      {action && (
        <div className="lt-status-banner-action" data-slot="lt-status-banner-action">
          {action}
        </div>
      )}
    </div>
  );
}

/* ── DataTable ── */

export interface DataTableProps extends ComponentProps<'div'> {
  density?: 'compact' | 'comfortable';
  caption?: ReactNode;
}
export function DataTable({
  density = 'compact',
  caption,
  className,
  children,
  ...props
}: DataTableProps) {
  return (
    <div
      {...props}
      data-slot="lt-data-table"
      data-density={density}
      className={cx('lt-table-wrap', className)}
    >
      <div className="lt-table-scroll lt-scroll-area" data-slot="lt-table-scroll">
        <table className="lt-table" data-slot="lt-table">
          {caption && <caption className="lt-table-caption">{caption}</caption>}
          {children}
        </table>
      </div>
    </div>
  );
}

export interface DataTableHeadProps extends ComponentProps<'thead'> {}
export function DataTableHead({ className, ...props }: DataTableHeadProps) {
  return <thead {...props} data-slot="lt-table-head" className={cx('lt-table-head', className)} />;
}

export interface DataTableBodyProps extends ComponentProps<'tbody'> {}
export function DataTableBody({ className, ...props }: DataTableBodyProps) {
  return <tbody {...props} data-slot="lt-table-body" className={cx('lt-table-body', className)} />;
}

export interface DataTableRowProps extends ComponentProps<'tr'> {}
export function DataTableRow({ className, ...props }: DataTableRowProps) {
  return <tr {...props} data-slot="lt-table-row" className={cx('lt-table-row', className)} />;
}

export interface DataTableHeaderCellProps extends ComponentProps<'th'> {
  numeric?: boolean;
}
export function DataTableHeaderCell({ numeric, className, ...props }: DataTableHeaderCellProps) {
  return (
    <th
      {...props}
      data-slot="lt-table-head-cell"
      data-numeric={numeric ? 'true' : undefined}
      className={cx('lt-table-th', className)}
    />
  );
}

export interface DataTableCellProps extends ComponentProps<'td'> {
  numeric?: boolean;
  mono?: boolean;
}
export function DataTableCell({ numeric, mono, className, ...props }: DataTableCellProps) {
  return (
    <td
      {...props}
      data-slot="lt-table-cell"
      data-numeric={numeric ? 'true' : undefined}
      data-mono={mono ? 'true' : undefined}
      className={cx('lt-table-td', className)}
    />
  );
}

/* ── EmptyState (Clean Tray / Plain Centered Composition, Zero Dashed Wireframe) ── */

export interface EmptyStateProps extends Omit<ComponentProps<'div'>, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  variant?: 'subtle' | 'plain';
}
export function EmptyState({
  title,
  description,
  icon,
  action,
  variant = 'subtle',
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      {...props}
      data-slot="lt-empty-state"
      data-variant={variant}
      className={cx('lt-empty-state', className)}
    >
      <div className="lt-empty-state-icon" data-slot="lt-empty-state-icon" aria-hidden="true">
        {icon ?? (
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="5" width="18" height="14" rx="3" />
            <path d="M8 12h8M8 9h5" />
          </svg>
        )}
      </div>
      <h3 className="lt-empty-state-title" data-slot="lt-empty-state-title">
        {title}
      </h3>
      {description && (
        <p className="lt-empty-state-description" data-slot="lt-empty-state-description">
          {description}
        </p>
      )}
      {action && (
        <div className="lt-empty-state-action" data-slot="lt-empty-state-action">
          {action}
        </div>
      )}
    </div>
  );
}

/* ── Breadcrumbs ── */

export interface BreadcrumbsProps extends ComponentProps<'nav'> {}
export function Breadcrumbs({
  'aria-label': ariaLabel = 'Breadcrumb',
  className,
  children,
  ...props
}: BreadcrumbsProps) {
  return (
    <nav
      {...props}
      aria-label={ariaLabel}
      data-slot="lt-breadcrumbs"
      className={cx('lt-breadcrumbs', className)}
    >
      <ol className="lt-breadcrumbs-list" data-slot="lt-breadcrumbs-list">
        {children}
      </ol>
    </nav>
  );
}

export interface BreadcrumbItemProps extends ComponentProps<'li'> {
  href?: string;
  current?: boolean;
  icon?: ReactNode;
  render?: (props: ComponentProps<'a'>) => ReactNode;
}
export function BreadcrumbItem({
  href,
  current,
  icon,
  render,
  className,
  children,
  ...props
}: BreadcrumbItemProps) {
  const linkProps: ComponentProps<'a'> = {
    href,
    className: 'lt-breadcrumb-link',
    'aria-current': current ? 'page' : undefined,
    children: (
      <>
        {icon}
        <span>{children}</span>
      </>
    ),
  };

  return (
    <li
      {...props}
      data-slot="lt-breadcrumb-item"
      data-current={current ? 'true' : undefined}
      className={cx('lt-breadcrumb-item', className)}
    >
      {href && !current ? (
        render ? (
          render(linkProps)
        ) : (
          <a {...linkProps} />
        )
      ) : (
        <span
          className="lt-breadcrumb-current"
          data-slot="lt-breadcrumb-current"
          aria-current={current ? 'page' : undefined}
        >
          {icon}
          <span>{children}</span>
        </span>
      )}
      {!current && (
        <svg
          className="lt-breadcrumb-sep"
          aria-hidden="true"
          width="14"
          height="14"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 3.5 4.5 4.5L6 12.5" />
        </svg>
      )}
    </li>
  );
}

/* ── Composable Field & FormRow Layout Primitives ── */

export interface FieldProps extends Omit<ComponentProps<'div'>, 'title'> {
  label?: ReactNode;
  htmlFor?: string;
  hint?: ReactNode;
  warning?: ReactNode;
  error?: ReactNode;
  tone?: ControlTone;
  action?: ReactNode;
  hintId?: string;
  warningId?: string;
  errorId?: string;
}
export function Field({
  label,
  htmlFor,
  hint,
  warning,
  error,
  tone,
  action,
  hintId,
  warningId,
  errorId,
  className,
  children,
  ...props
}: FieldProps) {
  const generated = useId();
  const resolvedTone = error
    ? 'danger'
    : tone && tone !== 'default'
      ? tone
      : warning
        ? 'warning'
        : undefined;
  return (
    <div
      {...props}
      data-slot="lt-field"
      data-invalid={error ? 'true' : undefined}
      data-tone={resolvedTone}
      className={cx('lt-field', className)}
    >
      {(label || action) && (
        <div className="lt-field-head" data-slot="lt-field-head">
          {label && (
            <label data-slot="lt-field-label" htmlFor={htmlFor}>
              {label}
            </label>
          )}
          {action && (
            <div className="lt-field-action" data-slot="lt-field-action">
              {action}
            </div>
          )}
        </div>
      )}
      {children}
      {hint && (
        <span
          className="lt-field-hint"
          data-slot="lt-field-hint"
          id={hintId ?? `${generated}-hint`}
        >
          {hint}
        </span>
      )}
      {warning && !error && (
        <span
          className="lt-field-warning"
          data-slot="lt-field-warning"
          id={warningId ?? `${generated}-warning`}
        >
          <svg
            className="lt-status-icon"
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M8 2.2 14.3 13H1.7L8 2.2Z" />
            <path d="M8 6.3v3M8 11.3h.01" />
          </svg>
          <span>{warning}</span>
        </span>
      )}
      {error && (
        <span
          className="lt-field-error"
          data-slot="lt-field-error"
          role="alert"
          id={errorId ?? `${generated}-error`}
        >
          <svg
            className="lt-status-icon"
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="8" cy="8" r="6.2" />
            <path d="M8 5v3.4M8 11h.01" />
          </svg>
          <span>{error}</span>
        </span>
      )}
    </div>
  );
}

export interface FormRowProps extends ComponentProps<'div'> {
  columns?: 2 | 3 | 4;
}
export function FormRow({ columns = 2, className, style, ...props }: FormRowProps) {
  return (
    <div
      {...props}
      data-slot="lt-form-row"
      data-columns={columns}
      className={cx('lt-form-row', className)}
      style={{ '--lt-form-cols': String(columns), ...style } as CSSProperties}
    />
  );
}

/* ── Verbatim, Kbd & Pre-Hydration ThemeScript ── */

export interface VerbatimProps extends ComponentProps<'span'> {
  mono?: boolean;
}
export function Verbatim({ mono, translate = 'no', className, ...props }: VerbatimProps) {
  return (
    <span
      {...props}
      translate={translate}
      data-slot="lt-verbatim"
      data-mono={mono ? 'true' : undefined}
      className={cx('lt-verbatim', className)}
    />
  );
}

export interface KbdProps extends ComponentProps<'kbd'> {
  keys?: readonly string[];
}
export function Kbd({ keys, translate = 'no', className, children, ...props }: KbdProps) {
  return (
    <kbd
      {...props}
      translate={translate}
      data-slot="lt-kbd"
      className={cx('lt-kbd', className)}
    >
      {keys ? keys.join('\u00A0') : children}
    </kbd>
  );
}

export interface ThemeScriptProps {
  storageKey?: string;
  cookieName?: string;
  defaultTheme?: 'auto' | 'light' | 'dark';
  nonce?: string;
}
export function ThemeScript({
  storageKey,
  cookieName,
  defaultTheme = 'auto',
  nonce,
}: ThemeScriptProps) {
  // REG-WK-02: Normalize legacy 'system' -> 'auto' and preserve explicit 'auto' choice even when defaultTheme is 'light' or 'dark'.
  const code = `(()=>{try{const r=document.documentElement,k=${JSON.stringify(storageKey ?? '')},c=${JSON.stringify(cookieName ?? '')},d=${JSON.stringify(defaultTheme)};let v='';if(k){try{v=localStorage.getItem(k)||''}catch{}}if(!v&&c){const m=document.cookie.split(/;\\s*/).find(p=>p.startsWith(c+'='));if(m)v=decodeURIComponent(m.slice(c.length+1))}if(v==='system')v='auto';if(!v){const s=r.dataset.theme;if(s==='light'||s==='dark'||s==='auto')v=s}const pref=(v==='auto'||v==='light'||v==='dark')?v:(d==='light'||d==='dark')?d:'auto';const res=pref==='auto'?(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):pref;r.dataset.theme=res;r.dataset.themePreference=pref;r.classList.toggle('dark',res==='dark');r.style.colorScheme=res}catch{}})()`;
  return <script nonce={nonce} dangerouslySetInnerHTML={{ __html: code }} />;
}

export interface LocaleScriptOption {
  value: string;
  dir?: 'ltr' | 'rtl';
}

export interface LocaleScriptProps {
  locales: readonly LocaleScriptOption[];
  defaultLocale?: string;
  detectBrowserLocale?: boolean;
  storageKey?: string;
  cookieName?: string;
  fallbackCookieNames?: readonly string[];
  nonce?: string;
}

export function LocaleScript({
  locales,
  defaultLocale,
  detectBrowserLocale = false,
  storageKey,
  cookieName,
  fallbackCookieNames,
  nonce,
}: LocaleScriptProps) {
  const entries = locales.map((item) => [item.value, item.dir ?? ''] as const);
  const cookies = [cookieName, ...(fallbackCookieNames ?? [])].filter(
    (item): item is string => Boolean(item),
  );
  const code = `(()=>{try{const r=document.documentElement,L=${JSON.stringify(entries)},V=L.map(x=>x[0]),k=${JSON.stringify(storageKey ?? '')},C=${JSON.stringify(cookies)},d=${JSON.stringify(defaultLocale ?? '')},auto=${detectBrowserLocale ? 'true' : 'false'};const match=raw=>{if(!raw||!V.length)return'';const t=String(raw).trim().replace(/_/g,'-'),lo=t.toLowerCase();for(let i=0;i<V.length;i++)if(V[i].toLowerCase()===lo)return V[i];if(/^zh-(hant|tw|hk|mo)/.test(lo)){for(let i=0;i<V.length;i++)if(/^zh-(hant|tw|hk)$/i.test(V[i]))return V[i]}if(lo==='zh'||/^zh-(hans|cn|sg|my)/.test(lo)){for(let i=0;i<V.length;i++)if(/^(zh-hans|zh-cn|zh)$/i.test(V[i]))return V[i]}const seg=lo.split('-');while(seg.length>1){seg.pop();const p=seg.join('-');for(let i=0;i<V.length;i++)if(V[i].toLowerCase()===p)return V[i]}const b=lo.split('-')[0];for(let i=0;i<V.length;i++)if(V[i].toLowerCase().split('-')[0]===b)return V[i];return''};let chosen='';if(k){try{chosen=match(localStorage.getItem(k))}catch{}}if(!chosen&&C.length){const parts=document.cookie.split(/;\\s*/);for(let i=0;i<C.length&&!chosen;i++){const pref=C[i]+'=';const hit=parts.find(p=>p.startsWith(pref));if(hit)chosen=match(decodeURIComponent(hit.slice(pref.length)))}}if(!chosen&&auto&&typeof navigator!=='undefined'){const nav=Array.isArray(navigator.languages)&&navigator.languages.length?navigator.languages:navigator.language?[navigator.language]:[];for(let i=0;i<nav.length&&!chosen;i++)chosen=match(nav[i])}if(!chosen)chosen=match(d)||V[0]||'';if(!chosen)return;r.lang=chosen;const entry=L.find(x=>x[0]===chosen);const dir=entry&&entry[1];if(dir)r.dir=dir;else r.removeAttribute('dir')}catch{}})()`;
  return <script nonce={nonce} dangerouslySetInnerHTML={{ __html: code }} />;
}
