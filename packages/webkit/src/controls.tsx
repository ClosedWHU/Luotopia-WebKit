'use client';

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react';
import { cx } from './cx.js';
import { useDialog } from './hooks.js';
import {
  Badge,
  BrandMark,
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
  EmptyState,
  Field,
  FormRow,
  IconButton,
  LinkButton,
  LoadingIndicator,
  Skeleton,
  SkeletonAvatar,
  SkeletonBlock,
  SkeletonText,
  StatusBanner,
  Surface,
  type ControlTone,
} from './primitives.js';

// REG-WK-01: Restore 100% backwards-compatible re-exports from ./controls
export {
  Badge,
  BrandMark,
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
  EmptyState,
  Field,
  FormRow,
  IconButton,
  LinkButton,
  LoadingIndicator,
  Skeleton,
  SkeletonAvatar,
  SkeletonBlock,
  SkeletonText,
  StatusBanner,
  Surface,
  type BadgeProps,
  type BadgeVariant,
  type BrandMarkProps,
  type BrandMarkVariant,
  type BreadcrumbItemProps,
  type BreadcrumbsProps,
  type ButtonProps,
  type ButtonVariant,
  type CardActionProps,
  type CardContentProps,
  type CardDescriptionProps,
  type CardFooterProps,
  type CardHeaderProps,
  type CardProps,
  type CardTitleProps,
  type ControlSize,
  type ControlTone,
  type EmptyStateProps,
  type FieldProps,
  type FormRowProps,
  type IconButtonProps,
  type LinkButtonProps,
  type LoadingIndicatorProps,
  type SkeletonAvatarProps,
  type SkeletonBlockProps,
  type SkeletonMedia,
  type SkeletonProps,
  type SkeletonTextProps,
  type SkeletonVariant,
  type StatusBannerProps,
  type StatusBannerVariant,
  type SurfaceElevation,
  type SurfaceProps,
  type SurfaceRadius,
} from './primitives.js';
export * from './select.js';
export * from './navigation.js';
export * from './overlays.js';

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

/* ── Avatar & AvatarGroup ── */

export interface AvatarProps extends ComponentProps<'span'> {
  name: string;
  src?: string;
  size?: number;
}

function PortraitImage({ src }: { src: string }) {
  const [loaded, setLoaded] = useState(false);
  const image = useRef<HTMLImageElement>(null);
  useEffect(() => {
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

export interface AvatarGroupItem {
  name: string;
  src?: string;
}

export interface AvatarGroupProps extends ComponentProps<'div'> {
  items: readonly AvatarGroupItem[];
  max?: number;
  size?: number;
}

export function AvatarGroup({
  items,
  max = 4,
  size = 28,
  className,
  ...props
}: AvatarGroupProps) {
  if (!items.length) return null;
  const limit = Math.max(1, max);
  const visible = items.slice(0, limit);
  const hiddenCount = items.length - visible.length;

  return (
    <div
      {...props}
      data-slot="lt-avatar-group"
      className={cx('lt-avatar-group', className)}
    >
      {visible.map((person, idx) => (
        <Avatar
          key={`${person.name}-${idx}`}
          name={person.name}
          src={person.src}
          size={size}
          className="lt-avatar-group-item"
        />
      ))}
      {hiddenCount > 0 && (
        <span
          className="lt-avatar-group-excess"
          data-slot="lt-avatar-group-excess"
          data-numeric="true"
          style={{ minWidth: size, height: size, fontSize: Math.max(11, size * 0.38) }}
        >
          +{hiddenCount}
        </span>
      )}
    </div>
  );
}

/* ── Input, TextField, TextareaField & PasswordField (Composite Shell Focus Discipline) ── */

export type InputProps = Omit<ComponentProps<'input'>, 'size'> & {
  startAdornment?: ReactNode;
  endAdornment?: ReactNode;
  invalid?: boolean;
  tone?: ControlTone;
  size?: 'sm' | 'md' | 'lg';
  wrapperClassName?: string;
};

export function Input({
  startAdornment,
  endAdornment,
  invalid,
  tone,
  size = 'md',
  wrapperClassName,
  className,
  disabled,
  ref: externalRef,
  onFocus,
  onBlur,
  ...input
}: InputProps) {
  const [focused, setFocused] = useState(false);
  const internalRef = useRef<HTMLInputElement | null>(null);
  const ariaInvalid = input['aria-invalid'];
  const isInvalid =
    Boolean(invalid) ||
    (ariaInvalid !== undefined && ariaInvalid !== false && ariaInvalid !== 'false');
  const resolvedTone = isInvalid
    ? 'danger'
    : tone && tone !== 'default'
      ? tone
      : undefined;
  const hasStart =
    startAdornment !== undefined && startAdornment !== null && startAdornment !== false;
  const hasEnd =
    endAdornment !== undefined && endAdornment !== null && endAdornment !== false;

  const setRefs = (node: HTMLInputElement | null) => {
    internalRef.current = node;
    if (typeof externalRef === 'function') {
      const cleanup = externalRef(node);
      if (typeof cleanup === 'function') {
        return () => {
          internalRef.current = null;
          cleanup();
        };
      }
      return;
    }
    if (externalRef && typeof externalRef === 'object') {
      (externalRef as { current: HTMLInputElement | null }).current = node;
    }
  };

  return (
    <div
      className={cx('lt-input-group', wrapperClassName)}
      data-slot="lt-input-group"
      data-control-focused={focused && !disabled ? 'true' : 'false'}
      data-disabled={disabled ? 'true' : undefined}
      data-invalid={isInvalid ? 'true' : undefined}
      data-tone={resolvedTone}
      data-size={size !== 'md' ? size : undefined}
      data-has-start={hasStart ? 'true' : undefined}
      data-has-end={hasEnd ? 'true' : undefined}
      onMouseDown={(event) => {
        if (disabled) return;
        const target = event.target;
        if (
          target instanceof Element &&
          target.closest('input, textarea, button, a, select, [role="button"]')
        ) {
          return;
        }
        if (document.activeElement === internalRef.current) {
          event.preventDefault();
        }
      }}
      onClick={(event) => {
        if (disabled) return;
        const target = event.target;
        if (
          target instanceof Element &&
          target.closest('input, textarea, button, a, select, [role="button"]')
        ) {
          return;
        }
        internalRef.current?.focus();
      }}
    >
      {hasStart && (
        <span className="lt-input-adornment" data-slot="lt-input-start">
          {startAdornment}
        </span>
      )}
      <input
        {...input}
        ref={setRefs}
        disabled={disabled}
        aria-invalid={invalid ? true : ariaInvalid}
        data-slot="lt-input"
        className={cx('lt-input', className)}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
      />
      {hasEnd && (
        <span className="lt-input-adornment" data-slot="lt-input-end">
          {endAdornment}
        </span>
      )}
    </div>
  );
}

export interface TextFieldProps extends Omit<InputProps, 'wrapperClassName'> {
  label: ReactNode;
  floating?: boolean;
  hint?: ReactNode;
  warning?: ReactNode;
  error?: ReactNode;
  wrapperClassName?: string;
}

export function TextField({
  label,
  floating: _floating,
  hint,
  warning,
  error,
  id,
  invalid,
  tone,
  wrapperClassName,
  ...input
}: TextFieldProps) {
  const generated = useId();
  const field = id ?? generated;
  const showWarning = Boolean(warning) && !error;
  const resolvedTone: ControlTone | undefined =
    error || invalid
      ? 'danger'
      : tone && tone !== 'default'
        ? tone
        : warning
          ? 'warning'
          : undefined;
  const describedBy = [
    input['aria-describedby'],
    hint ? `${generated}-hint` : undefined,
    showWarning ? `${generated}-warning` : undefined,
    error ? `${generated}-error` : undefined,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Field
      label={label}
      htmlFor={field}
      hint={hint}
      warning={warning}
      error={error}
      tone={resolvedTone}
      hintId={hint ? `${generated}-hint` : undefined}
      warningId={showWarning ? `${generated}-warning` : undefined}
      errorId={error ? `${generated}-error` : undefined}
      className={wrapperClassName}
    >
      <Input
        {...input}
        id={field}
        tone={resolvedTone}
        invalid={Boolean(error) || invalid}
        aria-invalid={error ? true : input['aria-invalid']}
        aria-describedby={describedBy || undefined}
      />
    </Field>
  );
}

export interface TextareaFieldProps extends ComponentProps<'textarea'> {
  label: ReactNode;
  hint?: ReactNode;
  warning?: ReactNode;
  error?: ReactNode;
  invalid?: boolean;
  tone?: ControlTone;
  wrapperClassName?: string;
}

export function TextareaField({
  label,
  hint,
  warning,
  error,
  invalid,
  tone,
  id,
  className,
  wrapperClassName,
  rows = 3,
  disabled,
  ref: externalRef,
  onFocus,
  onBlur,
  ...textarea
}: TextareaFieldProps) {
  const generated = useId();
  const field = id ?? generated;
  const [focused, setFocused] = useState(false);
  const internalRef = useRef<HTMLTextAreaElement | null>(null);
  const ariaInvalid = textarea['aria-invalid'];
  const isInvalid =
    Boolean(error) ||
    Boolean(invalid) ||
    (ariaInvalid !== undefined && ariaInvalid !== false && ariaInvalid !== 'false');
  const showWarning = Boolean(warning) && !error;
  const resolvedTone: ControlTone | undefined = isInvalid
    ? 'danger'
    : tone && tone !== 'default'
      ? tone
      : warning
        ? 'warning'
        : undefined;
  const describedBy = [
    textarea['aria-describedby'],
    hint ? `${generated}-hint` : undefined,
    showWarning ? `${generated}-warning` : undefined,
    error ? `${generated}-error` : undefined,
  ]
    .filter(Boolean)
    .join(' ');

  const setRefs = (node: HTMLTextAreaElement | null) => {
    internalRef.current = node;
    if (typeof externalRef === 'function') {
      const cleanup = externalRef(node);
      if (typeof cleanup === 'function') {
        return () => {
          internalRef.current = null;
          cleanup();
        };
      }
      return;
    }
    if (externalRef && typeof externalRef === 'object') {
      (externalRef as { current: HTMLTextAreaElement | null }).current = node;
    }
  };

  return (
    <Field
      data-slot="lt-textarea-field"
      label={label}
      htmlFor={field}
      hint={hint}
      warning={warning}
      error={error}
      tone={resolvedTone}
      hintId={hint ? `${generated}-hint` : undefined}
      warningId={showWarning ? `${generated}-warning` : undefined}
      errorId={error ? `${generated}-error` : undefined}
      className={wrapperClassName}
    >
      <div
        className="lt-input-group"
        data-slot="lt-input-group"
        data-control-focused={focused && !disabled ? 'true' : 'false'}
        data-disabled={disabled ? 'true' : undefined}
        data-invalid={isInvalid ? 'true' : undefined}
        data-tone={resolvedTone}
        onClick={(event) => {
          if (disabled) return;
          const target = event.target;
          if (
            target instanceof Element &&
            target.closest('input, textarea, button, a, select, [role="button"]')
          ) {
            return;
          }
          internalRef.current?.focus();
        }}
      >
        <textarea
          {...textarea}
          ref={setRefs}
          id={field}
          rows={rows}
          disabled={disabled}
          data-slot="lt-textarea"
          className={cx('lt-textarea', className)}
          aria-invalid={error || invalid ? true : ariaInvalid}
          aria-describedby={describedBy || undefined}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
        />
      </div>
    </Field>
  );
}

export interface PasswordFieldProps
  extends Omit<TextFieldProps, 'type' | 'endAdornment'> {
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
          {visible
            ? (hideIcon ?? <DefaultEyeIcon open />)
            : (showIcon ?? <DefaultEyeIcon open={false} />)}
        </button>
      }
    />
  );
}

/* ── Custom Vector Checkbox (appearance: none + Crisp Vector Mark) ── */

export interface CheckboxProps extends Omit<ComponentProps<'input'>, 'type'> {
  label: ReactNode;
  compact?: boolean;
  indeterminate?: boolean;
  hint?: ReactNode;
  error?: ReactNode;
  wrapperClassName?: string;
}

export function Checkbox({
  label,
  compact,
  indeterminate,
  hint,
  error,
  id,
  className,
  wrapperClassName,
  ...input
}: CheckboxProps) {
  const generated = useId();
  const field = id ?? generated;
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = Boolean(indeterminate);
  }, [indeterminate]);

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
        <span className="lt-checkbox-control" data-slot="lt-checkbox-control">
          <input
            {...input}
            ref={inputRef}
            id={field}
            type="checkbox"
            data-slot="lt-checkbox-input"
            className={cx('lt-checkbox-input', className)}
            aria-invalid={error ? true : input['aria-invalid']}
            aria-describedby={describedBy || undefined}
          />
          <svg
            className="lt-checkbox-glyph"
            aria-hidden="true"
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {indeterminate ? (
              <path d="M2.5 6h7" />
            ) : (
              <path d="M2.2 6.2 4.8 8.8 9.8 3.2" />
            )}
          </svg>
        </span>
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

/* ── Switch & SwitchField ── */

export interface SwitchProps extends Omit<ComponentProps<'button'>, 'onChange'> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  name?: string;
  value?: string;
  size?: 'sm' | 'md';
}

export function Switch({
  checked: controlledChecked,
  defaultChecked = false,
  onCheckedChange,
  name,
  value = 'on',
  size = 'md',
  disabled,
  className,
  onClick,
  ...props
}: SwitchProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultChecked);
  const isChecked = controlledChecked !== undefined ? controlledChecked : uncontrolled;

  const toggle = () => {
    if (disabled) return;
    const next = !isChecked;
    if (controlledChecked === undefined) setUncontrolled(next);
    onCheckedChange?.(next);
  };

  return (
    <>
      {name && isChecked && (
        <input type="hidden" name={name} value={value} disabled={disabled} />
      )}
      <button
        {...props}
        type="button"
        role="switch"
        aria-checked={isChecked}
        disabled={disabled}
        data-slot="lt-switch"
        data-size={size}
        data-state={isChecked ? 'checked' : 'unchecked'}
        className={cx('lt-switch', className)}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) toggle();
        }}
      >
        <span className="lt-switch-thumb" data-slot="lt-switch-thumb" aria-hidden="true" />
      </button>
    </>
  );
}

export interface SwitchFieldProps extends SwitchProps {
  label: ReactNode;
  description?: ReactNode;
  wrapperClassName?: string;
}

export function SwitchField({
  label,
  description,
  id,
  wrapperClassName,
  ...switchProps
}: SwitchFieldProps) {
  const generated = useId();
  const switchId = id ?? generated;
  const descId = description ? `${generated}-desc` : undefined;

  return (
    <div
      data-slot="lt-switch-field"
      className={cx('lt-switch-field', wrapperClassName)}
    >
      <div className="lt-switch-copy">
        <label htmlFor={switchId} className="lt-switch-label" data-slot="lt-switch-label">
          {label}
        </label>
        {description && (
          <span id={descId} className="lt-field-hint" data-slot="lt-switch-description">
            {description}
          </span>
        )}
      </div>
      <Switch
        {...switchProps}
        id={switchId}
        aria-describedby={descId ?? switchProps['aria-describedby']}
      />
    </div>
  );
}

/* ── RadioGroup & RadioGroupItem (appearance: none Custom Vector Radio) ── */

interface RadioGroupContextValue {
  name: string;
  value?: string;
  disabled?: boolean;
  select: (next: string) => void;
}

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

export interface RadioGroupProps extends Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  orientation?: 'vertical' | 'horizontal';
  disabled?: boolean;
}

export function RadioGroup({
  value: controlledValue,
  defaultValue,
  onValueChange,
  name,
  label,
  hint,
  error,
  orientation = 'vertical',
  disabled,
  className,
  children,
  ...props
}: RadioGroupProps) {
  const generated = useId();
  const groupName = name ?? generated;
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const value = controlledValue !== undefined ? controlledValue : uncontrolled;

  const select = (next: string) => {
    if (disabled) return;
    if (controlledValue === undefined) setUncontrolled(next);
    onValueChange?.(next);
  };

  return (
    <RadioGroupContext.Provider value={{ name: groupName, value, disabled, select }}>
      <div
        {...props}
        role="radiogroup"
        aria-labelledby={label ? `${generated}-label` : props['aria-labelledby']}
        data-slot="lt-radio-group"
        data-orientation={orientation}
        className={cx('lt-field lt-radio-group-wrap', className)}
      >
        {label && (
          <span id={`${generated}-label`} className="lt-radio-group-label" data-slot="lt-field-label">
            {label}
          </span>
        )}
        <div className="lt-radio-group-items" data-orientation={orientation}>
          {children}
        </div>
        {hint && <span className="lt-field-hint">{hint}</span>}
        {error && (
          <span className="lt-field-error" role="alert">
            <StatusIcon tone="error" />
            <span>{error}</span>
          </span>
        )}
      </div>
    </RadioGroupContext.Provider>
  );
}

export interface RadioGroupItemProps extends Omit<ComponentProps<'input'>, 'type' | 'value'> {
  value: string;
  label: ReactNode;
  description?: ReactNode;
}

export function RadioGroupItem({
  value,
  label,
  description,
  disabled,
  id,
  className,
  ...inputProps
}: RadioGroupItemProps) {
  const ctx = useContext(RadioGroupContext);
  const generated = useId();
  const inputId = id ?? generated;
  const checked = ctx ? ctx.value === value : Boolean(inputProps.checked);
  const isDisabled = Boolean(disabled || ctx?.disabled);

  return (
    <label
      htmlFor={inputId}
      data-slot="lt-radio-item"
      data-checked={checked ? 'true' : undefined}
      className={cx('lt-radio-item', className)}
    >
      <input
        {...inputProps}
        id={inputId}
        type="radio"
        name={ctx?.name ?? inputProps.name}
        value={value}
        checked={checked}
        disabled={isDisabled}
        data-slot="lt-radio-input"
        className="lt-radio-input"
        onChange={(event) => {
          inputProps.onChange?.(event);
          ctx?.select(value);
        }}
      />
      <span className="lt-radio-copy">
        <span className="lt-radio-label" data-slot="lt-radio-label">
          {label}
        </span>
        {description && (
          <span className="lt-field-hint" data-slot="lt-radio-description">
            {description}
          </span>
        )}
      </span>
    </label>
  );
}

/* ── SegmentedControl (role="radiogroup" + Roving Keyboard + Ellipsis, REG-WK-10) ── */

export interface SegmentedControlProps<T extends string> {
  value: T;
  options: readonly { value: T; label: ReactNode; icon?: ReactNode; disabled?: boolean }[];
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
  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const enabled = options.filter((o) => !o.disabled);
    if (!enabled.length) return;
    const root = event.currentTarget;
    const rtl = window.getComputedStyle(root).direction === 'rtl';
    const currentIdx = enabled.findIndex((o) => o.value === value);

    let nextIdx = -1;
    if (event.key === (rtl ? 'ArrowLeft' : 'ArrowRight') || event.key === 'ArrowDown') {
      nextIdx = currentIdx < 0 ? 0 : (currentIdx + 1) % enabled.length;
    } else if (event.key === (rtl ? 'ArrowRight' : 'ArrowLeft') || event.key === 'ArrowUp') {
      nextIdx = currentIdx <= 0 ? enabled.length - 1 : currentIdx - 1;
    } else if (event.key === 'Home') {
      nextIdx = 0;
    } else if (event.key === 'End') {
      nextIdx = enabled.length - 1;
    }
    if (nextIdx < 0) return;

    event.preventDefault();
    const targetValue = enabled[nextIdx].value;
    onSelect(targetValue);
    const allIdx = options.findIndex((o) => o.value === targetValue);
    const buttons = root.querySelectorAll<HTMLButtonElement>('[role="radio"]');
    buttons[allIdx]?.focus({ preventScroll: true });
  };

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      data-slot="lt-segmented"
      data-surface="inset"
      data-size={size}
      className={cx('lt-segmented', className)}
      onKeyDown={handleKeyDown}
    >
      {options.map((option, idx) => {
        const selected = option.value === value;
        const fallbackFocusable = idx === 0 && !options.some((o) => o.value === value);
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            data-slot="lt-segmented-item"
            disabled={disabled || option.disabled}
            aria-checked={selected}
            tabIndex={selected || fallbackFocusable ? 0 : -1}
            onClick={() => onSelect(option.value)}
          >
            {option.icon}
            <span className="lt-segmented-label">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ── FilterChips / TagGroup & TagInput ── */

export interface FilterChipOption<T extends string = string> {
  value: T;
  label: ReactNode;
  count?: number;
  icon?: ReactNode;
  disabled?: boolean;
}

export type FilterChipsProps<T extends string = string> = Omit<
  ComponentProps<'div'>,
  'defaultValue' | 'onChange'
> &
  (
    | {
        multiple?: false;
        options: readonly FilterChipOption<T>[];
        value?: T;
        defaultValue?: T;
        onValueChange?: (value: T) => void;
        onClear?: () => void;
        clearLabel?: ReactNode;
      }
    | {
        multiple: true;
        options: readonly FilterChipOption<T>[];
        value?: readonly T[];
        defaultValue?: readonly T[];
        onValueChange?: (value: T[]) => void;
        onClear?: () => void;
        clearLabel?: ReactNode;
      }
  );

export function FilterChips<T extends string = string>(props: FilterChipsProps<T>) {
  const {
    options,
    multiple,
    value: controlledValue,
    defaultValue,
    onValueChange,
    onClear,
    clearLabel = 'Clear',
    className,
    ...rest
  } = props;

  const [uncontrolledSingle, setUncontrolledSingle] = useState<T | undefined>(
    !multiple ? (defaultValue as T | undefined) : undefined,
  );
  const [uncontrolledMulti, setUncontrolledMulti] = useState<readonly T[]>(
    multiple ? ((defaultValue as readonly T[] | undefined) ?? []) : [],
  );

  const singleValue =
    !multiple && controlledValue !== undefined
      ? (controlledValue as T)
      : uncontrolledSingle;
  const multiValue =
    multiple && controlledValue !== undefined
      ? (controlledValue as readonly T[])
      : uncontrolledMulti;

  const isSelected = (itemVal: T) =>
    multiple ? multiValue.includes(itemVal) : singleValue === itemVal;

  const handleToggle = (itemVal: T) => {
    if (multiple) {
      const next = multiValue.includes(itemVal)
        ? multiValue.filter((v) => v !== itemVal)
        : [...multiValue, itemVal];
      if (controlledValue === undefined) setUncontrolledMulti(next);
      (onValueChange as ((v: T[]) => void) | undefined)?.(next);
    } else {
      if (controlledValue === undefined) setUncontrolledSingle(itemVal);
      (onValueChange as ((v: T) => void) | undefined)?.(itemVal);
    }
  };

  const hasActive = multiple ? multiValue.length > 0 : Boolean(singleValue);

  return (
    <div
      {...rest}
      role="group"
      data-slot="lt-filter-chips"
      className={cx('lt-filter-chips', className)}
    >
      {options.map((opt) => {
        const active = isSelected(opt.value);
        return (
          <button
            key={opt.value}
            type="button"
            disabled={opt.disabled}
            aria-pressed={active}
            data-slot="lt-filter-chip"
            data-active={active ? 'true' : undefined}
            className="lt-filter-chip"
            onClick={() => handleToggle(opt.value)}
          >
            {opt.icon}
            <span>{opt.label}</span>
            {opt.count !== undefined && (
              <span className="lt-filter-chip-count" data-numeric="true">
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
      {onClear && hasActive && (
        <button
          type="button"
          data-slot="lt-filter-chips-clear"
          className="lt-filter-chips-clear"
          onClick={onClear}
        >
          {clearLabel}
        </button>
      )}
    </div>
  );
}

export type TagGroupProps<T extends string = string> = FilterChipsProps<T>;
export const TagGroup = FilterChips;

export interface TagInputProps extends Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> {
  value?: readonly string[];
  defaultValue?: readonly string[];
  onChange?: (tags: string[]) => void;
  onValueChange?: (tags: string[]) => void;
  label?: ReactNode;
  placeholder?: string;
  hint?: ReactNode;
  warning?: ReactNode;
  error?: ReactNode;
  tone?: ControlTone;
  maxTags?: number;
  disabled?: boolean;
  name?: string;
  removeLabel?: (tag: string) => string;
}

export function TagInput({
  value: controlledValue,
  defaultValue = [],
  onChange,
  onValueChange,
  label,
  placeholder = 'Add tag…',
  hint,
  warning,
  error,
  tone,
  maxTags,
  disabled,
  name,
  removeLabel = (tag) => `Remove ${tag}`,
  id,
  className,
  ...props
}: TagInputProps) {
  const generated = useId();
  const inputId = id ?? generated;
  const [uncontrolled, setUncontrolled] = useState<readonly string[]>(defaultValue);
  const tags = controlledValue !== undefined ? controlledValue : uncontrolled;
  const [draft, setDraft] = useState('');
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const ariaInvalid = props['aria-invalid'];
  const isInvalid =
    Boolean(error) ||
    (ariaInvalid !== undefined && ariaInvalid !== false && ariaInvalid !== 'false');
  const showWarning = Boolean(warning) && !error;
  const resolvedTone: ControlTone | undefined = isInvalid
    ? 'danger'
    : tone && tone !== 'default'
      ? tone
      : warning
        ? 'warning'
        : undefined;
  const hintId = hint ? `${generated}-hint` : undefined;
  const warningId = showWarning ? `${generated}-warning` : undefined;
  const errorId = error ? `${generated}-error` : undefined;
  const describedBy = [props['aria-describedby'], hintId, warningId, errorId]
    .filter(Boolean)
    .join(' ');

  const commitTags = (next: string[]) => {
    if (controlledValue === undefined) setUncontrolled(next);
    onChange?.(next);
    onValueChange?.(next);
  };

  const addTag = (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    if (tags.includes(clean)) {
      setDraft('');
      return;
    }
    if (maxTags && tags.length >= maxTags) return;
    commitTags([...tags, clean]);
    setDraft('');
  };

  const removeTag = (target: string) => {
    if (disabled) return;
    commitTags(tags.filter((t) => t !== target));
  };

  const control = (
    <div
      className="lt-input-group lt-tag-input-group"
      data-slot="lt-tag-input"
      data-control-focused={focused && !disabled ? 'true' : 'false'}
      data-disabled={disabled ? 'true' : undefined}
      data-invalid={isInvalid ? 'true' : undefined}
      data-tone={resolvedTone}
      onClick={(event) => {
        if (disabled) return;
        const target = event.target;
        if (
          target instanceof Element &&
          target.closest('button, a, select, [role="button"]')
        ) {
          return;
        }
        inputRef.current?.focus();
      }}
    >
      {name &&
        tags.map((tag) => (
          <input key={tag} type="hidden" name={name} value={tag} disabled={disabled} />
        ))}
      {tags.map((tag) => (
        <span key={tag} className="lt-tag-pill" data-slot="lt-tag-pill">
          <span>{tag}</span>
          {!disabled && (
            <button
              type="button"
              className="lt-tag-remove"
              aria-label={removeLabel(tag)}
              onClick={(event) => {
                event.stopPropagation();
                removeTag(tag);
              }}
            >
              <svg
                aria-hidden="true"
                width="12"
                height="12"
                viewBox="0 0 14 14"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <path d="M3.5 3.5l7 7M10.5 3.5l-7 7" />
              </svg>
            </button>
          )}
        </span>
      ))}
      <input
        ref={inputRef}
        id={inputId}
        type="text"
        value={draft}
        disabled={disabled || Boolean(maxTags && tags.length >= maxTags)}
        placeholder={tags.length === 0 ? placeholder : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className="lt-input lt-tag-text-input"
        data-slot="lt-tag-input-field"
        onChange={(event) => {
          const next = event.target.value;
          if (next.includes(',')) {
            const parts = next.split(',');
            for (const part of parts.slice(0, -1)) addTag(part);
            setDraft(parts[parts.length - 1] ?? '');
          } else {
            setDraft(next);
          }
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            if (draft.trim()) {
              event.preventDefault();
              addTag(draft);
            }
          } else if (event.key === 'Backspace' && !draft && tags.length > 0) {
            removeTag(tags[tags.length - 1]);
          }
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          if (draft.trim()) addTag(draft);
        }}
      />
    </div>
  );

  if (label || hint || warning || error) {
    return (
      <Field
        {...props}
        label={label}
        htmlFor={inputId}
        hint={hint}
        warning={warning}
        error={error}
        tone={resolvedTone}
        hintId={hintId}
        warningId={warningId}
        errorId={errorId}
        className={className}
      >
        {control}
      </Field>
    );
  }
  return (
    <div {...props} className={className}>
      {control}
    </div>
  );
}

/* ── RatingInput (1-5 Interactive Star / Segmented Rating Control with Hover Preview) ── */

const STAR_PATH =
  'M8 1.35l1.98 4.02 4.44.65-3.21 3.13.76 4.42L8 11.48l-3.97 2.09.76-4.42-3.21-3.13 4.44-.65L8 1.35z';

export interface RatingInputProps extends Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  onChange?: (value: number) => void;
  max?: number;
  label?: ReactNode;
  labels?: readonly string[];
  name?: string;
  disabled?: boolean;
  variant?: 'stars' | 'segmented';
  size?: 'md' | 'lg';
}

export function RatingInput({
  value: controlledValue,
  defaultValue = 0,
  onValueChange,
  onChange,
  max = 5,
  label,
  labels,
  name,
  disabled,
  variant = 'stars',
  size = 'md',
  className,
  ...props
}: RatingInputProps) {
  const labelId = useId();
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const value = controlledValue !== undefined ? controlledValue : uncontrolled;
  const [hovered, setHovered] = useState<number | null>(null);
  const count = Math.max(2, Math.min(10, Math.round(max)));
  const activeScore = hovered ?? value;
  const caption =
    activeScore >= 1 && labels && labels[activeScore - 1] ? labels[activeScore - 1] : undefined;

  const commit = (score: number) => {
    if (disabled) return;
    if (controlledValue === undefined) setUncontrolled(score);
    onValueChange?.(score);
    onChange?.(score);
  };

  return (
    <div
      {...props}
      data-slot="lt-rating-input"
      data-variant={variant}
      data-size={size}
      className={cx('lt-field lt-rating-input-wrap', className)}
    >
      {label && (
        <div className="lt-field-head">
          <span id={labelId} data-slot="lt-field-label">
            {label}
          </span>
          {(caption || activeScore > 0) && (
            <span className="lt-rating-caption" data-slot="lt-rating-caption" data-numeric="true">
              {activeScore > 0 && <strong>{activeScore.toFixed(1)}</strong>}
              {caption && <span>{caption}</span>}
            </span>
          )}
        </div>
      )}
      {name && <input type="hidden" name={name} value={value || ''} disabled={disabled} />}
      <div
        role="radiogroup"
        aria-labelledby={label ? labelId : props['aria-labelledby']}
        className="lt-rating-track"
        onPointerLeave={() => setHovered(null)}
        onKeyDown={(event) => {
          if (disabled) return;
          const rtl = window.getComputedStyle(event.currentTarget).direction === 'rtl';
          let next = -1;
          if (event.key === (rtl ? 'ArrowLeft' : 'ArrowRight') || event.key === 'ArrowUp') {
            next = Math.min(count, Math.max(1, (value || 0) + 1));
          } else if (
            event.key === (rtl ? 'ArrowRight' : 'ArrowLeft') ||
            event.key === 'ArrowDown'
          ) {
            next = Math.max(1, (value || 2) - 1);
          } else if (event.key === 'Home') {
            next = 1;
          } else if (event.key === 'End') {
            next = count;
          }
          if (next >= 1) {
            event.preventDefault();
            commit(next);
            const btns = event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]');
            btns[next - 1]?.focus({ preventScroll: true });
          }
        }}
      >
        {Array.from({ length: count }, (_, idx) => {
          const score = idx + 1;
          const filled = score <= activeScore;
          const checked = score === value;
          const stepLabel = labels?.[idx] ? `${score}: ${labels[idx]}` : `${score} / ${count}`;
          return (
            <button
              key={score}
              type="button"
              role="radio"
              disabled={disabled}
              aria-checked={checked}
              aria-label={stepLabel}
              tabIndex={checked || (!value && score === 1) ? 0 : -1}
              data-slot="lt-rating-step"
              data-filled={filled ? 'true' : undefined}
              className="lt-rating-step"
              onPointerEnter={(event) => {
                if (!disabled && event.pointerType !== 'touch') setHovered(score);
              }}
              onClick={() => commit(score)}
            >
              {variant === 'segmented' ? (
                <span data-numeric="true">{score}</span>
              ) : (
                <svg
                  aria-hidden="true"
                  width={size === 'lg' ? 24 : 20}
                  height={size === 'lg' ? 24 : 20}
                  viewBox="0 0 16 16"
                >
                  <path d={STAR_PATH} fill="currentColor" />
                </svg>
              )}
            </button>
          );
        })}
        {!label && (caption || activeScore > 0) && (
          <span className="lt-rating-caption" data-slot="lt-rating-caption" data-numeric="true">
            {activeScore > 0 && <strong>{activeScore.toFixed(1)}</strong>}
            {caption && <span>{caption}</span>}
          </span>
        )}
      </div>
    </div>
  );
}

/* ── Feedback & RetryNotice ── */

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

/* ── Dialog, ConfirmDialog & AlertDialog (blur(8px) Scrim, Rounded Scroll, closeOnBackdrop) ── */

export interface DialogProps {
  title: ReactNode;
  children: ReactNode;
  cancel: () => void;
  open?: boolean;
  busy?: boolean;
  description?: ReactNode;
  closeLabel?: string;
  closeOnBackdrop?: boolean;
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
  closeOnBackdrop,
  size = 'md',
  role,
  className,
}: DialogProps) {
  const id = useId();
  const ref = useDialog(open);
  if (!open) return null;
  const allowBackdropClose = closeOnBackdrop ?? role !== 'alertdialog';

  return (
    <div
      className="lt-dialog-layer"
      data-slot="lt-dialog-layer"
      onClick={(event) => {
        if (!busy && allowBackdropClose && event.target === event.currentTarget) {
          cancel();
        }
      }}
    >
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
        onClick={(event) => {
          if (!busy && allowBackdropClose && event.target === ref.current) {
            cancel();
          }
        }}
      >
        <div className="lt-dialog-scroll lt-scroll-area" data-slot="lt-dialog-scroll">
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
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                >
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
        </div>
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

/* ── Root Top-Layer Transient Feedback (Toast & Toaster, REG-WK-11) ── */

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

export interface ToastProps extends ComponentProps<'div'> {
  message: ReactNode;
  tone?: StatusTone;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss?: () => void;
  dismissLabel?: string;
}

export function Toast({
  message,
  tone = 'info',
  actionLabel,
  onAction,
  onDismiss,
  dismissLabel = 'Dismiss notification',
  className,
  ...props
}: ToastProps) {
  return (
    <div
      {...props}
      data-slot="lt-toast"
      className={cx('lt-toast', className)}
      data-tone={tone}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      <StatusIcon tone={tone} />
      <span className="lt-toast-message" data-slot="lt-toast-message">
        {message}
      </span>
      {actionLabel && onAction && (
        <Button variant="soft" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
      {onDismiss && (
        <IconButton size="sm" aria-label={dismissLabel} onClick={onDismiss}>
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            <path d="M4 4l8 8M12 4l-8 8" />
          </svg>
        </IconButton>
      )}
    </div>
  );
}

function ManagedToastCard({
  item,
  paused,
  dismissLabel,
}: {
  item: ToastItem;
  paused: boolean;
  dismissLabel: string;
}) {
  useEffect(() => {
    if (paused || item.duration <= 0) return;
    const timer = window.setTimeout(() => dismissToast(item.id), item.duration);
    return () => window.clearTimeout(timer);
  }, [item.id, item.duration, paused]);

  return (
    <Toast
      message={item.message}
      tone={item.tone}
      actionLabel={item.actionLabel}
      onAction={
        item.onAction
          ? () => {
              item.onAction?.();
              dismissToast(item.id);
            }
          : undefined
      }
      onDismiss={() => dismissToast(item.id)}
      dismissLabel={dismissLabel}
    />
  );
}

export interface ToasterProps extends ComponentProps<'aside'> {
  label?: string;
  dismissLabel?: string;
}

export function Toaster({
  label = 'Notifications',
  dismissLabel = 'Dismiss notification',
  className,
  ...props
}: ToasterProps) {
  const items = useToasts();
  const host = useRef<HTMLElement>(null);
  const [paused, setPaused] = useState(false);

  // REG-WK-11: Never call hidePopover() on ordinary toast additions (which steals focus from
  // focused Undo/Dismiss buttons inside the Toaster), and listen to 'lt-top-layer-change' so
  // Toaster promotes itself back above any newly opened <Dialog> / <Drawer>.
  useEffect(() => {
    const el = host.current as (HTMLElement & {
      showPopover?: () => void;
      hidePopover?: () => void;
    }) | null;
    if (!el || typeof el.showPopover !== 'function') return;

    try {
      if (items.length > 0) {
        if (!el.matches(':popover-open')) {
          el.showPopover();
        }
      } else if (el.matches(':popover-open')) {
        el.hidePopover?.();
      }
    } catch {
      /* Fallback to fixed z-index positioning. */
    }
  }, [items.length]);

  useEffect(() => {
    const promoteAboveModal = () => {
      const el = host.current as (HTMLElement & {
        showPopover?: () => void;
        hidePopover?: () => void;
      }) | null;
      if (!el || typeof el.showPopover !== 'function' || items.length === 0) return;
      if (el.contains(document.activeElement)) return;
      try {
        if (el.matches(':popover-open')) el.hidePopover?.();
        el.showPopover();
      } catch {
        /* Ignore top-layer errors. */
      }
    };
    window.addEventListener('lt-top-layer-change', promoteAboveModal);
    return () => window.removeEventListener('lt-top-layer-change', promoteAboveModal);
  }, [items.length]);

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
        if (
          event.relatedTarget instanceof Node &&
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          setPaused(false);
        }
      }}
    >
      {items.map((item) => (
        <ManagedToastCard
          key={item.id}
          item={item}
          paused={paused}
          dismissLabel={dismissLabel}
        />
      ))}
    </aside>
  );
}
