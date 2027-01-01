'use client';

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type ReactNode,
} from 'react';
import { cx } from './cx.js';
import { useDialog } from './hooks.js';
import { Button, IconButton } from './primitives.js';

export type StatusTone = 'success' | 'error' | 'info' | 'warning';

function StatusIcon({ tone }: { tone: StatusTone }) {
  return (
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
      {tone === 'success' && <path d="M13.2 4.8 6.5 11.5 2.8 7.8" />}
      {tone === 'error' && (
        <>
          <circle cx="8" cy="8" r="6.2" />
          <path d="M8 5v3.4M8 11h.01" />
        </>
      )}
      {tone === 'warning' && (
        <>
          <path d="M8 2.2 14.3 13H1.7L8 2.2Z" />
          <path d="M8 6.3v3M8 11.3h.01" />
        </>
      )}
      {tone === 'info' && (
        <>
          <circle cx="8" cy="8" r="6.2" />
          <path d="M8 7.4V11M8 5h.01" />
        </>
      )}
    </svg>
  );
}

function DefaultEyeIcon({ open }: { open: boolean }) {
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
      {open ? (
        <>
          <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" />
          <path d="M9.9 5.1A10.6 10.6 0 0 1 12 5c5.4 0 9.4 4.1 10.5 7-.5 1.3-1.4 2.8-2.8 4.1M6.3 6.3C4.3 7.7 2.9 9.7 2 12c1.1 2.9 5.1 7 10 7 1.8 0 3.5-.5 5-1.3" />
        </>
      ) : (
        <>
          <path d="M2 12c1.1-2.9 5.1-7 10-7s8.9 4.1 10 7c-1.1 2.9-5.1 7-10 7S3.1 14.9 2 12Z" />
          <circle cx="12" cy="12" r="3" />
        </>
      )}
    </svg>
  );
}

export interface AvatarProps extends ComponentProps<'span'> {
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
  return (
    <img
      ref={image}
      src={src}
      alt=""
      referrerPolicy="no-referrer"
      style={{ opacity: loaded ? 1 : 0 }}
      onLoad={() => setLoaded(true)}
      onError={() => setLoaded(false)}
    />
  );
}
export function Avatar({ name, src, size = 40, className, style, ...props }: AvatarProps) {
  return (
    <span
      {...props}
      data-slot="lt-avatar"
      className={cx('lt-avatar', className)}
      role="img"
      aria-label={name}
      style={{ width: size, height: size, fontSize: size * 0.41, ...style }}
    >
      <span translate="no" aria-hidden="true">
        {Array.from(name.trim())[0]}
      </span>
      {src && <PortraitImage key={src} src={src} />}
    </span>
  );
}

export interface TextFieldProps extends ComponentProps<'input'> {
  label: ReactNode;
  floating?: boolean;
  hint?: ReactNode;
  error?: ReactNode;
  wrapperClassName?: string;
  startAdornment?: ReactNode;
  endAdornment?: ReactNode;
}
export function TextField({
  label,
  floating,
  hint,
  error,
  id,
  className,
  wrapperClassName,
  startAdornment,
  endAdornment,
  ...input
}: TextFieldProps) {
  const generated = useId();
  const field = id ?? generated;
  const describedBy = [
    input['aria-describedby'],
    hint ? `${generated}-hint` : undefined,
    error ? `${generated}-error` : undefined,
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <div
      data-slot="lt-field"
      className={cx('lt-field', wrapperClassName)}
      data-floating={floating ? 'true' : undefined}
      data-invalid={error ? 'true' : undefined}
    >
      <label data-slot="lt-field-label" htmlFor={field}>
        {label}
      </label>
      <div className="lt-input-group" data-slot="lt-input-group">
        {startAdornment}
        <input
          {...input}
          id={field}
          data-slot="lt-input"
          className={cx('lt-input', className)}
          aria-invalid={error ? true : input['aria-invalid']}
          aria-describedby={describedBy || undefined}
        />
        {endAdornment}
      </div>
      {hint && (
        <span className="lt-field-hint" data-slot="lt-field-hint" id={`${generated}-hint`}>
          {hint}
        </span>
      )}
      {error && (
        <span
          className="lt-field-error"
          data-slot="lt-field-error"
          role="alert"
          id={`${generated}-error`}
        >
          <StatusIcon tone="error" />
          <span>{error}</span>
        </span>
      )}
    </div>
  );
}

export interface TextareaFieldProps extends ComponentProps<'textarea'> {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  wrapperClassName?: string;
}
export function TextareaField({
  label,
  hint,
  error,
  id,
  className,
  wrapperClassName,
  rows = 3,
  ...textarea
}: TextareaFieldProps) {
  const generated = useId();
  const field = id ?? generated;
  const describedBy = [
    textarea['aria-describedby'],
    hint ? `${generated}-hint` : undefined,
    error ? `${generated}-error` : undefined,
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <div
      data-slot="lt-textarea-field"
      className={cx('lt-field', wrapperClassName)}
      data-invalid={error ? 'true' : undefined}
    >
      <label data-slot="lt-field-label" htmlFor={field}>
        {label}
      </label>
      <div className="lt-input-group" data-slot="lt-input-group">
        <textarea
          {...textarea}
          id={field}
          rows={rows}
          data-slot="lt-textarea"
          className={cx('lt-textarea', className)}
          aria-invalid={error ? true : textarea['aria-invalid']}
          aria-describedby={describedBy || undefined}
        />
      </div>
      {hint && (
        <span className="lt-field-hint" data-slot="lt-field-hint" id={`${generated}-hint`}>
          {hint}
        </span>
      )}
      {error && (
        <span
          className="lt-field-error"
          data-slot="lt-field-error"
          role="alert"
          id={`${generated}-error`}
        >
          <StatusIcon tone="error" />
          <span>{error}</span>
        </span>
      )}
    </div>
  );
}

export interface CheckboxProps extends Omit<ComponentProps<'input'>, 'type'> {
  label: ReactNode;
  compact?: boolean;
  hint?: ReactNode;
  error?: ReactNode;
  wrapperClassName?: string;
}
export function Checkbox({
  label,
  compact,
  hint,
  error,
  id,
  className,
  wrapperClassName,
  ...input
}: CheckboxProps) {
  const generated = useId();
  const field = id ?? generated;
  const describedBy = [
    input['aria-describedby'],
    hint ? `${generated}-hint` : undefined,
    error ? `${generated}-error` : undefined,
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <div data-slot="lt-checkbox-wrapper" className={cx('lt-checkbox-field', wrapperClassName)}>
      <label
        data-slot="lt-checkbox"
        className="lt-checkbox"
        data-compact={compact ? 'true' : undefined}
        htmlFor={field}
      >
        <input
          {...input}
          id={field}
          type="checkbox"
          data-slot="lt-checkbox-input"
          className={className}
          aria-invalid={error ? true : input['aria-invalid']}
          aria-describedby={describedBy || undefined}
        />
        <span className="lt-checkbox-label" data-slot="lt-checkbox-label">
          {label}
        </span>
      </label>
      {hint && (
        <span className="lt-field-hint" data-slot="lt-field-hint" id={`${generated}-hint`}>
          {hint}
        </span>
      )}
      {error && (
        <span
          className="lt-field-error"
          data-slot="lt-field-error"
          role="alert"
          id={`${generated}-error`}
        >
          <StatusIcon tone="error" />
          <span>{error}</span>
        </span>
      )}
    </div>
  );
}

export interface SegmentedControlProps<T extends string> {
  value: T;
  options: readonly { value: T; label: ReactNode }[];
  onSelect: (value: T) => void;
  disabled?: boolean;
  size?: 'sm' | 'md';
  'aria-label'?: string;
  className?: string;
}
export function SegmentedControl<T extends string>({
  value,
  options,
  onSelect,
  disabled,
  size = 'md',
  'aria-label': ariaLabel,
  className,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      data-slot="lt-segmented"
      data-size={size}
      className={cx('lt-segmented', className)}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          data-slot="lt-segmented-item"
          disabled={disabled}
          aria-pressed={option.value === value}
          onClick={() => onSelect(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export interface SelectFieldProps extends ComponentProps<'select'> {
  label: ReactNode;
  floating?: boolean;
  hint?: ReactNode;
  error?: ReactNode;
  wrapperClassName?: string;
}
export function SelectField({
  label,
  floating,
  hint,
  error,
  id,
  className,
  wrapperClassName,
  ...select
}: SelectFieldProps) {
  const generated = useId();
  const field = id ?? generated;
  const describedBy = [
    select['aria-describedby'],
    hint ? `${generated}-hint` : undefined,
    error ? `${generated}-error` : undefined,
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <div
      data-slot="lt-select-field"
      className={cx('lt-field lt-select-field', wrapperClassName)}
      data-floating={floating ? 'true' : undefined}
      data-invalid={error ? 'true' : undefined}
    >
      <label data-slot="lt-field-label" htmlFor={field}>
        {label}
      </label>
      <div className="lt-input-group lt-select-group" data-slot="lt-input-group">
        <select
          {...select}
          id={field}
          data-slot="lt-select"
          className={cx('lt-select', className)}
          aria-invalid={error ? true : select['aria-invalid']}
          aria-describedby={describedBy || undefined}
        />
      </div>
      {hint && (
        <span className="lt-field-hint" data-slot="lt-field-hint" id={`${generated}-hint`}>
          {hint}
        </span>
      )}
      {error && (
        <span
          className="lt-field-error"
          data-slot="lt-field-error"
          role="alert"
          id={`${generated}-error`}
        >
          <StatusIcon tone="error" />
          <span>{error}</span>
        </span>
      )}
    </div>
  );
}

export interface PasswordFieldProps
  extends Omit<TextFieldProps, 'type' | 'endAdornment' | 'startAdornment'> {
  visible: boolean;
  onVisibleChange: (visible: boolean) => void;
  showLabel: string;
  hideLabel: string;
  showIcon?: ReactNode;
  hideIcon?: ReactNode;
}
export function PasswordField({
  visible,
  onVisibleChange,
  showLabel,
  hideLabel,
  showIcon,
  hideIcon,
  wrapperClassName,
  ...input
}: PasswordFieldProps) {
  return (
    <TextField
      {...input}
      wrapperClassName={cx('lt-password-field', wrapperClassName)}
      type={visible ? 'text' : 'password'}
      endAdornment={
        <button
          type="button"
          data-slot="lt-password-toggle"
          className="lt-password-toggle"
          disabled={input.disabled}
          aria-label={visible ? hideLabel : showLabel}
          onClick={() => onVisibleChange(!visible)}
        >
          {visible ? (hideIcon ?? <DefaultEyeIcon open />) : (showIcon ?? <DefaultEyeIcon open={false} />)}
        </button>
      }
    />
  );
}

export interface FeedbackProps extends ComponentProps<'div'> {
  message: string;
  tone?: StatusTone;
  action?: ReactNode;
}
export function Feedback({ message, tone = 'success', action, className, ...props }: FeedbackProps) {
  const status = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (message && document.activeElement === document.body) status.current?.focus();
  }, [message]);
  return (
    <div
      {...props}
      ref={status}
      data-slot="lt-feedback"
      className={cx('lt-feedback', className)}
      tabIndex={-1}
      role={tone === 'error' ? 'alert' : 'status'}
      aria-atomic="true"
    >
      {message && (
        <div className="lt-notice" data-slot="lt-notice" data-tone={tone}>
          <StatusIcon tone={tone} />
          <span data-slot="lt-notice-message">{message}</span>
          {action}
        </div>
      )}
    </div>
  );
}

export interface RetryNoticeProps extends ComponentProps<'div'> {
  message: string;
  retry: () => void;
  retryLabel?: string;
  busy?: boolean;
}
export function RetryNotice({
  message,
  retry,
  retryLabel = 'Retry',
  busy,
  className,
  ...props
}: RetryNoticeProps) {
  return (
    <div
      {...props}
      data-slot="lt-retry-notice"
      className={cx('lt-notice', className)}
      data-tone="error"
      role="alert"
    >
      <StatusIcon tone="error" />
      <span data-slot="lt-notice-message">{message}</span>
      <Button variant="soft" size="sm" busy={busy} onClick={retry}>
        {retryLabel}
      </Button>
    </div>
  );
}

export interface DialogProps {
  title: ReactNode;
  children: ReactNode;
  cancel: () => void;
  open?: boolean;
  busy?: boolean;
  description?: ReactNode;
  closeLabel?: string;
  size?: 'sm' | 'md' | 'lg';
  role?: 'dialog' | 'alertdialog';
  className?: string;
}
export function Dialog({
  title,
  description,
  children,
  cancel,
  open = true,
  busy,
  closeLabel = 'Close',
  size = 'md',
  role,
  className,
}: DialogProps) {
  const id = useId();
  const ref = useDialog(open);
  if (!open) return null;
  return (
    <div className="lt-dialog-layer" data-slot="lt-dialog-layer">
      <dialog
        ref={ref}
        role={role}
        data-slot="lt-dialog"
        data-size={size}
        className={cx('lt-dialog', className)}
        aria-labelledby={id}
        aria-modal="true"
        aria-describedby={description ? `${id}-description` : undefined}
        aria-busy={busy}
        onCancel={(event) => {
          event.preventDefault();
          if (!busy) cancel();
        }}
      >
        <header data-slot="lt-dialog-header">
          <h2 id={id} data-slot="lt-dialog-title">
            {title}
          </h2>
          {role !== 'alertdialog' && (
            <IconButton
              variant="subtle"
              disabled={busy}
              onClick={cancel}
              aria-label={closeLabel}
            >
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M5 5l10 10M15 5L5 15" />
              </svg>
            </IconButton>
          )}
        </header>
        {description && (
          <p id={`${id}-description`} data-slot="lt-dialog-description">
            {description}
          </p>
        )}
        {children}
      </dialog>
    </div>
  );
}

export interface ConfirmDialogProps
  extends Omit<DialogProps, 'title' | 'children' | 'description' | 'role'> {
  label?: string;
  confirmLabel?: string;
  prompt: ReactNode;
  action: () => void;
  cancelLabel?: string;
  error?: string;
  title?: ReactNode;
  variant?: 'danger' | 'primary';
}
export function ConfirmDialog({
  label,
  confirmLabel,
  title,
  prompt,
  action,
  error,
  cancelLabel = 'Cancel',
  variant = 'danger',
  ...dialog
}: ConfirmDialogProps) {
  const actionText = confirmLabel ?? label ?? 'Confirm';
  const heading = title ?? actionText;
  return (
    <Dialog {...dialog} role="alertdialog" title={heading} description={prompt}>
      {error && <Feedback tone="error" message={error} />}
      <div className="lt-actions" data-slot="lt-dialog-actions">
        <Button
          variant="soft"
          data-autofocus=""
          disabled={dialog.busy}
          onClick={dialog.cancel}
        >
          {cancelLabel}
        </Button>
        <Button variant={variant} busy={dialog.busy} onClick={action}>
          {actionText}
        </Button>
      </div>
    </Dialog>
  );
}

export type AlertDialogProps = ConfirmDialogProps;
export const AlertDialog = ConfirmDialog;

/* ── Root Top-Layer Transient Feedback (Toaster) ── */

export interface ToastItem {
  id: string;
  message: string;
  tone: StatusTone;
  actionLabel?: string;
  onAction?: () => void;
  duration: number;
}

export interface ToastOptions {
  id?: string;
  message: string;
  tone?: StatusTone;
  actionLabel?: string;
  onAction?: () => void;
  duration?: number;
}

let toastSeq = 0;
let toastQueue: readonly ToastItem[] = [];
const toastListeners = new Set<() => void>();

function emitToasts() {
  for (const listener of toastListeners) listener();
}

export function toast(options: string | ToastOptions): string {
  const normalized: ToastOptions = typeof options === 'string' ? { message: options } : options;
  const id = normalized.id ?? `lt-toast-${++toastSeq}`;
  const item: ToastItem = {
    id,
    message: normalized.message,
    tone: normalized.tone ?? 'info',
    actionLabel: normalized.actionLabel,
    onAction: normalized.onAction,
    duration: normalized.duration ?? 5000,
  };
  toastQueue = [...toastQueue.filter((entry) => entry.id !== id), item].slice(-4);
  emitToasts();
  return id;
}

export function dismissToast(id: string) {
  const next = toastQueue.filter((entry) => entry.id !== id);
  if (next.length !== toastQueue.length) {
    toastQueue = next;
    emitToasts();
  }
}

export function clearToasts() {
  if (!toastQueue.length) return;
  toastQueue = [];
  emitToasts();
}

function subscribeToasts(listener: () => void) {
  toastListeners.add(listener);
  return () => {
    toastListeners.delete(listener);
  };
}

function getToastSnapshot() {
  return toastQueue;
}

const SERVER_TOASTS: readonly ToastItem[] = [];
function getServerToastSnapshot() {
  return SERVER_TOASTS;
}

export function useToasts(): readonly ToastItem[] {
  return useSyncExternalStore(subscribeToasts, getToastSnapshot, getServerToastSnapshot);
}

function ToastCard({ item, paused }: { item: ToastItem; paused: boolean }) {
  useEffect(() => {
    if (paused || item.duration <= 0) return;
    const timer = window.setTimeout(() => dismissToast(item.id), item.duration);
    return () => window.clearTimeout(timer);
  }, [item.id, item.duration, paused]);

  return (
    <div
      data-slot="lt-toast"
      className="lt-toast"
      data-tone={item.tone}
      role={item.tone === 'error' ? 'alert' : 'status'}
    >
      <StatusIcon tone={item.tone} />
      <span className="lt-toast-message" data-slot="lt-toast-message">
        {item.message}
      </span>
      {item.actionLabel && item.onAction && (
        <Button
          variant="soft"
          size="sm"
          onClick={() => {
            item.onAction?.();
            dismissToast(item.id);
          }}
        >
          {item.actionLabel}
        </Button>
      )}
      <IconButton
        size="sm"
        aria-label="Dismiss notification"
        onClick={() => dismissToast(item.id)}
      >
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M4 4l8 8M12 4l-8 8" />
        </svg>
      </IconButton>
    </div>
  );
}

export interface ToasterProps extends ComponentProps<'aside'> {
  label?: string;
}
export function Toaster({ label = 'Notifications', className, ...props }: ToasterProps) {
  const items = useToasts();
  const host = useRef<HTMLElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = host.current as (HTMLElement & {
      showPopover?: () => void;
      hidePopover?: () => void;
    }) | null;
    if (!el || typeof el.showPopover !== 'function') return;
    try {
      if (items.length > 0) {
        // Re-promote to the top of the browser Top Layer even if a <dialog> opened later.
        if (el.matches(':popover-open')) el.hidePopover?.();
        el.showPopover();
      } else if (el.matches(':popover-open')) {
        el.hidePopover?.();
      }
    } catch {
      /* Fallback to fixed z-index positioning. */
    }
  }, [items]);

  return (
    <aside
      {...props}
      ref={host}
      popover="manual"
      aria-label={label}
      data-slot="lt-toaster"
      data-empty={items.length === 0 ? 'true' : undefined}
      className={cx('lt-toaster', className)}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
      }}
    >
      {items.map((item) => (
        <ToastCard key={item.id} item={item} paused={paused} />
      ))}
    </aside>
  );
}
