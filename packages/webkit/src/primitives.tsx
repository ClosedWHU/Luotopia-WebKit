import type { ComponentProps, ReactNode } from 'react';
import { cx } from './cx.js';

export type ButtonVariant = 'primary' | 'soft' | 'subtle' | 'danger';
export type ControlSize = 'sm' | 'md' | 'lg';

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
    />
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
  size?: 'sm' | 'md';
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
      {!busy && (
        <span className="lt-icon-glyph" data-slot="lt-icon-button-glyph" aria-hidden="true">
          {children}
        </span>
      )}
    </button>
  );
}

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

export type SkeletonVariant = 'list' | 'detail' | 'form' | 'table' | 'card';
export interface SkeletonProps extends ComponentProps<'div'> {
  label: string;
  variant?: SkeletonVariant;
  rows?: number;
}
export function Skeleton({ label, variant = 'list', rows = 3, className, ...props }: SkeletonProps) {
  const count = Math.max(1, Math.min(12, rows));
  const indices = Array.from({ length: count }, (_, idx) => idx);
  return (
    <div
      {...props}
      data-slot="lt-skeleton"
      className={cx('lt-skeleton', className)}
      role="status"
      data-variant={variant}
    >
      <span className="lt-skeleton-label" data-slot="lt-skeleton-label">
        {label}
      </span>
      <div className="lt-skeleton-layout" data-slot="lt-skeleton-layout" aria-hidden="true">
        {variant === 'list' &&
          indices.map((row) => (
            <div className="lt-skeleton-row" key={row}>
              <span />
              <span />
              <span />
            </div>
          ))}
        {variant === 'detail' && (
          <>
            <span />
            <span />
            <span />
            <span />
          </>
        )}
        {variant === 'form' && (
          <>
            <div className="lt-skeleton-field">
              <span />
              <span />
            </div>
            <div className="lt-skeleton-field">
              <span />
              <span />
            </div>
            <span />
          </>
        )}
        {variant === 'table' && (
          <div className="lt-skeleton-table">
            <div className="lt-skeleton-table-head">
              <span />
              <span />
              <span />
              <span />
            </div>
            {indices.map((row) => (
              <div className="lt-skeleton-table-row" key={row}>
                <span />
                <span />
                <span />
                <span />
              </div>
            ))}
          </div>
        )}
        {variant === 'card' && (
          <div className="lt-skeleton-card">
            <span />
            <span />
            <span />
          </div>
        )}
      </div>
    </div>
  );
}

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
      <table className="lt-table" data-slot="lt-table">
        {caption && <caption className="lt-table-caption">{caption}</caption>}
        {children}
      </table>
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

export interface EmptyStateProps extends Omit<ComponentProps<'div'>, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
}
export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div {...props} data-slot="lt-empty-state" className={cx('lt-empty-state', className)}>
      {icon && (
        <div className="lt-empty-state-icon" data-slot="lt-empty-state-icon" aria-hidden="true">
          {icon}
        </div>
      )}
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
  const code = `(()=>{try{const r=document.documentElement,k=${JSON.stringify(storageKey ?? '')},c=${JSON.stringify(cookieName ?? '')},d=${JSON.stringify(defaultTheme)};let v='';if(k){try{v=localStorage.getItem(k)||''}catch{}}if(!v&&c){const m=document.cookie.split('; ').find(p=>p.startsWith(c+'='));if(m)v=decodeURIComponent(m.slice(c.length+1))}if(!v){const s=r.dataset.theme;if(s==='light'||s==='dark')v=s}const pref=(v==='light'||v==='dark')?v:(d==='light'||d==='dark')?d:'auto';const res=pref==='auto'?(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):pref;r.dataset.theme=res;r.classList.toggle('dark',res==='dark');r.style.colorScheme=res}catch{}})()`;
  return <script nonce={nonce} dangerouslySetInnerHTML={{ __html: code }} />;
}
