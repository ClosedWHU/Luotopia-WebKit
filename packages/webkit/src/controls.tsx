'use client';

import { useEffect, useId, useRef, useState, type ComponentPropsWithRef, type ReactNode } from 'react';
import { useDialog } from './hooks.js';

export interface ButtonProps extends ComponentPropsWithRef<'button'> {
  variant?: 'primary' | 'soft' | 'subtle' | 'danger';
  busy?: boolean;
}
export function Button({ variant = 'primary', busy, disabled, type = 'button', className = '', ...props }: ButtonProps) {
  return <button {...props} type={type} className={`lt-button ${className}`} data-variant={variant}
    disabled={busy || disabled} aria-busy={busy ?? props['aria-busy']} />;
}

export interface LoadingIndicatorProps {
  label: string;
}
export function LoadingIndicator({ label }: LoadingIndicatorProps) {
  return <span className="lt-loading" role="status">{label}</span>;
}

export interface SkeletonProps {
  label: string;
  variant?: 'list' | 'detail' | 'form';
}
export function Skeleton({ label, variant = 'list' }: SkeletonProps) {
  return <div className="lt-skeleton" role="status" data-variant={variant}>
    <span className="lt-skeleton-label">{label}</span>
    <div className="lt-skeleton-layout" aria-hidden="true">
      {variant === 'list' && [0, 1, 2].map(row =>
        <div className="lt-skeleton-row" key={row}><span /><span /><span /></div>)}
      {variant === 'detail' && <><span /><span /><span /><span /></>}
      {variant === 'form' && <>
        <div className="lt-skeleton-field"><span /><span /></div>
        <div className="lt-skeleton-field"><span /><span /></div>
        <span />
      </>}
    </div>
  </div>;
}

export interface CardProps extends ComponentPropsWithRef<'div'> {}
export function Card({ className = '', ...props }: CardProps) {
  return <div {...props} className={`lt-card ${className}`} />;
}

export interface AvatarProps {
  name: string;
  src?: string;
  size?: number;
}
function PortraitImage({ src }: { src: string }) {
  const [loaded, setLoaded] = useState(false);
  const image = useRef<HTMLImageElement>(null);
  useEffect(() => {
    // Cached images can finish loading before React hydrates the page.
    const node = image.current;
    if (node?.complete) setLoaded(node.naturalWidth > 0);
  }, []);
  return <img ref={image} src={src} alt="" referrerPolicy="no-referrer" style={{ opacity: loaded ? 1 : 0 }}
    onLoad={() => setLoaded(true)} onError={() => setLoaded(false)} />;
}
export function Avatar({ name, src, size = 40 }: AvatarProps) {
  return <span className="lt-avatar" role="img" aria-label={name}
    style={{ width: size, height: size, fontSize: size * .41 }}>
    {Array.from(name.trim())[0]}
    {src && <PortraitImage key={src} src={src} />}
  </span>;
}

export interface TextFieldProps extends ComponentPropsWithRef<'input'> {
  label: ReactNode;
  floating?: boolean;
  hint?: string;
  error?: string;
}
export function TextField({ label, floating, hint, error, id, ...input }: TextFieldProps) {
  const generated = useId();
  const field = id ?? generated;
  const describedBy = [input['aria-describedby'], hint && `${generated}-hint`, error && `${generated}-error`]
    .filter(Boolean).join(' ');
  return <div className="lt-field" data-floating={floating}>
    <label htmlFor={field}>{label}</label>
    <input {...input} id={field} aria-invalid={error ? true : input['aria-invalid']}
      aria-describedby={describedBy || undefined} />
    {hint && <span id={`${generated}-hint`}>{hint}</span>}
    {error && <span role="alert" id={`${generated}-error`}>{error}</span>}
  </div>;
}

export interface CheckboxProps extends Omit<ComponentPropsWithRef<'input'>, 'type'> {
  label: ReactNode;
  compact?: boolean;
}
export function Checkbox({ label, compact, ...input }: CheckboxProps) {
  return <label className="lt-checkbox" data-compact={compact}>
    <input {...input} type="checkbox" />
    {compact ? label : <span>{label}</span>}
  </label>;
}

export interface SegmentedControlProps<T extends string> {
  value: T;
  options: readonly { value: T; label: ReactNode }[];
  onSelect: (value: T) => void;
  disabled?: boolean;
  className?: string;
}
export function SegmentedControl<T extends string>({ value, options, onSelect, disabled, className = '' }: SegmentedControlProps<T>) {
  return <div className={`lt-segmented ${className}`}>
    {options.map(option => <button key={option.value} type="button" disabled={disabled}
      aria-pressed={option.value === value} onClick={() => onSelect(option.value)}>{option.label}</button>)}
  </div>;
}

export interface SelectFieldProps extends ComponentPropsWithRef<'select'> {
  label: ReactNode;
}
export function SelectField({ label, ...select }: SelectFieldProps) {
  return <label className="lt-select-field"><span>{label}</span><select {...select} /></label>;
}

export interface PasswordFieldProps extends Omit<TextFieldProps, 'type' | 'floating'> {
  visible: boolean;
  onVisibleChange: (visible: boolean) => void;
  showLabel: string;
  hideLabel: string;
  showIcon: ReactNode;
  hideIcon: ReactNode;
}
export function PasswordField({ visible, onVisibleChange, showLabel, hideLabel, showIcon, hideIcon,
  ...input }: PasswordFieldProps) {
  return <div className="lt-password-field">
    <TextField {...input} floating type={visible ? 'text' : 'password'} />
    <button type="button" disabled={input.disabled} aria-label={visible ? hideLabel : showLabel}
      onClick={() => onVisibleChange(!visible)}>{visible ? hideIcon : showIcon}</button>
  </div>;
}

export interface FeedbackProps {
  message: string;
  tone?: 'success' | 'error' | 'info';
}
export function Feedback({ message, tone = 'success' }: FeedbackProps) {
  const status = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (message && document.activeElement === document.body) status.current?.focus();
  }, [message]);
  return <div ref={status} tabIndex={-1} role={tone === 'error' ? 'alert' : 'status'} aria-atomic="true">
    {message && <div className="lt-notice" data-tone={tone}>{message}</div>}
  </div>;
}

export interface RetryNoticeProps {
  message: string;
  retry: () => void;
  retryLabel?: string;
  busy?: boolean;
}
export function RetryNotice({ message, retry, retryLabel = 'Retry', busy }: RetryNoticeProps) {
  return <div className="lt-notice" data-tone="error" role="alert">
    <span>{message}</span>
    <Button variant="soft" busy={busy} onClick={retry}>{retryLabel}</Button>
  </div>;
}

export interface DialogProps {
  title: ReactNode;
  children: ReactNode;
  cancel: () => void;
  open?: boolean;
  busy?: boolean;
  description?: ReactNode;
  closeLabel?: string;
}
export function Dialog({ title, description, children, cancel, open = true, busy, closeLabel = 'Close' }: DialogProps) {
  const id = useId();
  const ref = useDialog(open);
  if (!open) return null;
  return <div className="lt-dialog-layer"><dialog ref={ref} className="lt-dialog" aria-labelledby={id} aria-modal="true"
    aria-describedby={description ? `${id}-description` : undefined} aria-busy={busy}
    onCancel={event => { event.preventDefault(); if (!busy) cancel(); }}>
    <header>
      <h2 id={id}>{title}</h2>
      <Button variant="subtle" disabled={busy} onClick={cancel} aria-label={closeLabel}>
        <span aria-hidden="true">×</span>
      </Button>
    </header>
    {description && <p id={`${id}-description`}>{description}</p>}
    {children}
  </dialog></div>;
}

export interface ConfirmDialogProps extends Omit<DialogProps, 'title' | 'children' | 'description'> {
  label: string;
  prompt: ReactNode;
  action: () => void;
  cancelLabel?: string;
  error?: string;
  title?: ReactNode;
  variant?: 'danger' | 'primary';
}
export function ConfirmDialog({ label, title = label, prompt, action, error, cancelLabel = 'Cancel',
  variant = 'danger', ...dialog }: ConfirmDialogProps) {
  return <Dialog {...dialog} title={title} description={prompt}>
    {error && <Feedback tone="error" message={error} />}
    <div className="lt-actions">
      <Button variant="soft" data-autofocus="" disabled={dialog.busy} onClick={dialog.cancel}>{cancelLabel}</Button>
      <Button variant={variant} busy={dialog.busy} onClick={action}>{label}</Button>
    </div>
  </Dialog>;
}
