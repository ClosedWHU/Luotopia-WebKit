'use client';

import {
  Children,
  isValidElement,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { cx } from './cx.js';
import { useFloatingPosition } from './hooks.js';
import { Field, type ControlTone } from './primitives.js';

export interface SelectOptionItem<T extends string = string> {
  value: T;
  label: string;
  description?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  group?: string;
  keywords?: readonly string[];
}

export interface SelectOptionGroup<T extends string = string> {
  label: string;
  options: readonly SelectOptionItem<T>[];
}

export type SelectItemOrGroup<T extends string = string> =
  | SelectOptionItem<T>
  | SelectOptionGroup<T>;

export interface SelectChangeEvent<T extends string = string> {
  target: { value: T; name?: string };
  currentTarget: { value: T; name?: string };
}

export interface SelectOptionProps<T extends string = string> {
  value: T;
  disabled?: boolean;
  description?: ReactNode;
  icon?: ReactNode;
  children: ReactNode;
}

/** Declarative option item for `<Select>` and `<SelectField>`. */
export function SelectOption<T extends string = string>(_props: SelectOptionProps<T>): ReactElement | null {
  return null;
}

export interface SelectGroupProps {
  label: string;
  children: ReactNode;
}

/** Declarative option group for `<Select>` and `<SelectField>`. */
export function SelectGroup(_props: SelectGroupProps): ReactElement | null {
  return null;
}

function isOptionGroup<T extends string>(
  entry: SelectItemOrGroup<T>,
): entry is SelectOptionGroup<T> {
  return 'options' in entry && Array.isArray(entry.options);
}

function extractTextLabel(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractTextLabel).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractTextLabel(node.props.children);
  }
  return '';
}

function normalizeOptions<T extends string>(
  optionsProp: readonly SelectItemOrGroup<T>[] | undefined,
  children: ReactNode,
): SelectOptionItem<T>[] {
  const flat: SelectOptionItem<T>[] = [];
  if (optionsProp?.length) {
    for (const entry of optionsProp) {
      if (isOptionGroup(entry)) {
        for (const opt of entry.options) {
          flat.push({ ...opt, group: opt.group ?? entry.label });
        }
      } else {
        flat.push(entry);
      }
    }
  }
  if (children) {
    const walk = (nodes: ReactNode, groupLabel?: string) => {
      Children.forEach(nodes, (child) => {
        if (!isValidElement<Record<string, unknown>>(child)) return;
        const p = child.props;
        if (typeof p.label === 'string' && p.children !== undefined && p.value === undefined) {
          walk(p.children as ReactNode, p.label);
          return;
        }
        if (p.value !== undefined) {
          flat.push({
            value: String(p.value) as T,
            label:
              typeof p.label === 'string'
                ? p.label
                : extractTextLabel(p.children as ReactNode) || String(p.value),
            description: p.description as ReactNode | undefined,
            icon: p.icon as ReactNode | undefined,
            disabled: Boolean(p.disabled),
            group: groupLabel,
          });
        }
      });
    };
    walk(children);
  }
  return flat;
}

function groupFlatOptions<T extends string>(items: readonly SelectOptionItem<T>[]) {
  const buckets: { group?: string; items: { item: SelectOptionItem<T>; flatIndex: number }[] }[] = [];
  items.forEach((item, flatIndex) => {
    const last = buckets[buckets.length - 1];
    if (last && last.group === item.group) {
      last.items.push({ item, flatIndex });
    } else {
      buckets.push({ group: item.group, items: [{ item, flatIndex }] });
    }
  });
  return buckets;
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      className="lt-select-chevron"
      data-open={open ? 'true' : undefined}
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
      <path d="m4 6 4 4 4-4" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      className="lt-select-check"
      aria-hidden="true"
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2.5 8.2 6.2 12 13.5 4.5" />
    </svg>
  );
}

/* ── Custom Accessible Select (Zero Native <select>, Portal + Collision Auto-Flip) ── */

export interface SelectProps<T extends string = string>
  extends Omit<ComponentProps<'button'>, 'value' | 'defaultValue' | 'onChange'> {
  options?: readonly SelectItemOrGroup<T>[];
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  onChange?: (event: SelectChangeEvent<T>) => void;
  placeholder?: string;
  name?: string;
  invalid?: boolean;
  tone?: ControlTone;
  align?: 'start' | 'end';
  size?: 'sm' | 'md' | 'lg';
  children?: ReactNode;
}

export function Select<T extends string = string>({
  options: optionsProp,
  value: controlledValue,
  defaultValue,
  onValueChange,
  onChange,
  placeholder = 'Select…',
  name,
  invalid,
  tone,
  align = 'start',
  size = 'md',
  disabled,
  id,
  className,
  children,
  ...buttonProps
}: SelectProps<T>) {
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const listboxId = `${generatedId}-listbox`;

  const flatOptions = useMemo(
    () => normalizeOptions(optionsProp, children),
    [optionsProp, children],
  );
  const grouped = useMemo(() => groupFlatOptions(flatOptions), [flatOptions]);

  const firstEnabled = flatOptions.find((opt) => !opt.disabled)?.value;
  const [uncontrolled, setUncontrolled] = useState<T | undefined>(
    defaultValue ?? firstEnabled,
  );
  const isControlled = controlledValue !== undefined;
  const currentValue = isControlled ? controlledValue : uncontrolled;
  const selectedOption = flatOptions.find((opt) => opt.value === currentValue);

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const typeaheadRef = useRef<{ buffer: string; timer: number }>({ buffer: '', timer: 0 });

  const { style: floatingStyle, placedSide, portalTarget } = useFloatingPosition(
    triggerRef,
    panelRef,
    open,
    { align, side: 'bottom', matchTriggerWidth: true, offset: 6 },
  );

  const findEnabledIndex = (start: number, step: 1 | -1): number => {
    const len = flatOptions.length;
    if (!len) return -1;
    for (let i = 0; i < len; i++) {
      const idx = (((start + i * step) % len) + len) % len;
      if (!flatOptions[idx]?.disabled) return idx;
    }
    return -1;
  };

  const commitValue = (nextValue: T) => {
    if (!isControlled) setUncontrolled(nextValue);
    onValueChange?.(nextValue);
    const payload = { value: nextValue, name };
    onChange?.({ target: payload, currentTarget: payload });
  };

  const openMenu = (edge: 'selected' | 'first' | 'last' = 'selected') => {
    if (disabled || !flatOptions.length) return;
    const selectedIdx = flatOptions.findIndex((o) => o.value === currentValue && !o.disabled);
    let nextIdx = selectedIdx;
    if (edge === 'first' || (edge === 'selected' && selectedIdx < 0)) {
      nextIdx = findEnabledIndex(0, 1);
    } else if (edge === 'last') {
      nextIdx = findEnabledIndex(flatOptions.length - 1, -1);
    }
    setActiveIndex(nextIdx);
    setOpen(true);
  };

  const closeMenu = (restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const node = event.target as Node | null;
      if (!node) return;
      if (triggerRef.current?.contains(node) || panelRef.current?.contains(node)) return;
      setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open || activeIndex < 0) return;
    const optionEl = listRef.current?.querySelector<HTMLElement>(
      `[data-option-index="${activeIndex}"]`,
    );
    optionEl?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex]);

  const handleTypeahead = (char: string) => {
    window.clearTimeout(typeaheadRef.current.timer);
    typeaheadRef.current.buffer += char.toLowerCase();
    typeaheadRef.current.timer = window.setTimeout(() => {
      typeaheadRef.current.buffer = '';
    }, 500);
    const query = typeaheadRef.current.buffer;
    const startFrom = open && activeIndex >= 0 ? (activeIndex + 1) % flatOptions.length : 0;
    for (let i = 0; i < flatOptions.length; i++) {
      const idx = (startFrom + i) % flatOptions.length;
      const opt = flatOptions[idx];
      if (!opt.disabled && opt.label.toLowerCase().startsWith(query)) {
        if (open) setActiveIndex(idx);
        else commitValue(opt.value);
        return;
      }
    }
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    buttonProps.onKeyDown?.(event);
    if (event.defaultPrevented || disabled) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!open) openMenu('selected');
        else setActiveIndex((prev) => findEnabledIndex(prev < 0 ? 0 : prev + 1, 1));
        return;
      case 'ArrowUp':
        event.preventDefault();
        if (!open) openMenu('last');
        else
          setActiveIndex((prev) =>
            findEnabledIndex(prev < 0 ? flatOptions.length - 1 : prev - 1, -1),
          );
        return;
      case 'Home':
        if (open) {
          event.preventDefault();
          setActiveIndex(findEnabledIndex(0, 1));
        }
        return;
      case 'End':
        if (open) {
          event.preventDefault();
          setActiveIndex(findEnabledIndex(flatOptions.length - 1, -1));
        }
        return;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (!open) {
          openMenu('selected');
        } else if (activeIndex >= 0 && !flatOptions[activeIndex]?.disabled) {
          commitValue(flatOptions[activeIndex].value);
          closeMenu(true);
        }
        return;
      case 'Escape':
        if (open) {
          event.preventDefault();
          event.stopPropagation();
          closeMenu(true);
        }
        return;
      case 'Tab':
        if (open) setOpen(false);
        return;
      default:
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          event.preventDefault();
          handleTypeahead(event.key);
        }
    }
  };

  const activeOptionId =
    open && activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined;
  const ariaInvalid = buttonProps['aria-invalid'];
  const isInvalid =
    Boolean(invalid) ||
    (ariaInvalid !== undefined && ariaInvalid !== false && ariaInvalid !== 'false');
  const resolvedTone = isInvalid
    ? 'danger'
    : tone && tone !== 'default'
      ? tone
      : undefined;

  return (
    <>
      {name && (
        <input
          type="hidden"
          name={name}
          value={currentValue ?? ''}
          disabled={disabled}
        />
      )}
      <button
        {...buttonProps}
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={activeOptionId}
        aria-invalid={invalid ? true : buttonProps['aria-invalid']}
        disabled={disabled}
        data-slot="lt-select-trigger"
        data-size={size}
        data-tone={resolvedTone}
        data-placeholder={!selectedOption ? 'true' : undefined}
        className={cx('lt-select-trigger', className)}
        onClick={(event) => {
          buttonProps.onClick?.(event);
          if (event.defaultPrevented) return;
          if (open) closeMenu(false);
          else openMenu('selected');
        }}
        onKeyDown={handleKeyDown}
      >
        <span className="lt-select-value" data-slot="lt-select-value">
          {selectedOption?.icon}
          <span className="lt-select-value-text">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronIcon open={open} />
      </button>

      {open &&
        portalTarget &&
        createPortal(
          <div
            ref={panelRef}
            popover="manual"
            data-slot="lt-select-popover"
            data-side={placedSide}
            className="lt-floating-panel lt-select-popover"
            style={floatingStyle}
            onMouseDown={(event) => {
              // Keep focus on the combobox trigger while clicking options or scrollbar
              event.preventDefault();
            }}
          >
            <div
              ref={listRef}
              id={listboxId}
              role="listbox"
              tabIndex={-1}
              data-slot="lt-select-listbox"
              className="lt-floating-scroll lt-scroll-area"
            >
              {grouped.map((bucket, groupIdx) => (
                <div
                  key={bucket.group ?? groupIdx}
                  role={bucket.group ? 'group' : undefined}
                  aria-label={bucket.group}
                  className="lt-select-group-section"
                >
                  {bucket.group && (
                    <div className="lt-floating-group-label" data-slot="lt-select-group-label">
                      {bucket.group}
                    </div>
                  )}
                  {bucket.items.map(({ item, flatIndex }) => {
                    const isSelected = item.value === currentValue;
                    const isActive = flatIndex === activeIndex;
                    return (
                      <div
                        key={item.value}
                        id={`${listboxId}-opt-${flatIndex}`}
                        role="option"
                        data-slot="lt-select-option"
                        data-option-index={flatIndex}
                        data-active={isActive ? 'true' : undefined}
                        aria-selected={isSelected}
                        aria-disabled={item.disabled ? 'true' : undefined}
                        className="lt-floating-option"
                        onPointerMove={() => {
                          if (!item.disabled && activeIndex !== flatIndex) {
                            setActiveIndex(flatIndex);
                          }
                        }}
                        onClick={() => {
                          if (item.disabled) return;
                          commitValue(item.value);
                          closeMenu(true);
                        }}
                      >
                        {item.icon && (
                          <span className="lt-floating-option-icon" aria-hidden="true">
                            {item.icon}
                          </span>
                        )}
                        <span className="lt-floating-option-body">
                          <span className="lt-floating-option-label">{item.label}</span>
                          {item.description && (
                            <span className="lt-floating-option-desc">{item.description}</span>
                          )}
                        </span>
                        {isSelected && <CheckIcon />}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>,
          portalTarget,
        )}
    </>
  );
}

/* ── SelectField (Drop-In Accessible Field Wrapper over Custom <Select>) ── */

export interface SelectFieldProps<T extends string = string>
  extends Omit<SelectProps<T>, 'invalid'> {
  label: ReactNode;
  floating?: boolean;
  hint?: ReactNode;
  warning?: ReactNode;
  error?: ReactNode;
  wrapperClassName?: string;
}

export function SelectField<T extends string = string>({
  label,
  floating: _floating,
  hint,
  warning,
  error,
  tone,
  id,
  wrapperClassName,
  ...selectProps
}: SelectFieldProps<T>) {
  const generated = useId();
  const fieldId = id ?? generated;
  const showWarning = Boolean(warning) && !error;
  const resolvedTone: ControlTone | undefined = error
    ? 'danger'
    : tone && tone !== 'default'
      ? tone
      : warning
        ? 'warning'
        : undefined;
  const hintId = hint ? `${generated}-hint` : undefined;
  const warningId = showWarning ? `${generated}-warning` : undefined;
  const errorId = error ? `${generated}-error` : undefined;
  const describedBy = [selectProps['aria-describedby'], hintId, warningId, errorId]
    .filter(Boolean)
    .join(' ');

  return (
    <Field
      data-slot="lt-select-field"
      label={label}
      htmlFor={fieldId}
      hint={hint}
      warning={warning}
      error={error}
      tone={resolvedTone}
      hintId={hintId}
      warningId={warningId}
      errorId={errorId}
      className={cx('lt-select-field', wrapperClassName)}
    >
      <Select<T>
        {...selectProps}
        id={fieldId}
        tone={resolvedTone}
        invalid={Boolean(error)}
        aria-describedby={describedBy || undefined}
      />
    </Field>
  );
}

/* ── Searchable Combobox & ComboboxField ── */

export interface ComboboxProps<T extends string = string> {
  options: readonly SelectItemOrGroup<T>[];
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: ReactNode;
  clearable?: boolean;
  clearLabel?: string;
  disabled?: boolean;
  invalid?: boolean;
  tone?: ControlTone;
  name?: string;
  id?: string;
  className?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
}

export function Combobox<T extends string = string>({
  options: optionsProp,
  value: controlledValue,
  defaultValue,
  onValueChange,
  placeholder = 'Select…',
  searchPlaceholder = 'Search…',
  emptyMessage = 'No matches',
  clearable = false,
  clearLabel = 'Clear selection',
  disabled,
  invalid,
  tone,
  name,
  id,
  className,
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedBy,
}: ComboboxProps<T>) {
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const listboxId = `${generatedId}-combobox-list`;

  const allOptions = useMemo(() => normalizeOptions(optionsProp, null), [optionsProp]);
  const [uncontrolled, setUncontrolled] = useState<T | undefined>(defaultValue);
  const isControlled = controlledValue !== undefined;
  const currentValue = isControlled ? controlledValue : uncontrolled;
  const selectedOption = allOptions.find((opt) => opt.value === currentValue);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allOptions;
    return allOptions.filter((opt) => {
      if (opt.label.toLowerCase().includes(q)) return true;
      if (opt.group?.toLowerCase().includes(q)) return true;
      if (opt.keywords?.some((kw) => kw.toLowerCase().includes(q))) return true;
      return false;
    });
  }, [allOptions, query]);

  const grouped = useMemo(() => groupFlatOptions(filtered), [filtered]);

  const { style: floatingStyle, placedSide, portalTarget } = useFloatingPosition(
    triggerRef,
    panelRef,
    open,
    { align: 'start', side: 'bottom', matchTriggerWidth: true, offset: 6 },
  );

  const commitValue = (next: T) => {
    if (!isControlled) setUncontrolled(next);
    onValueChange?.(next);
  };

  const closeMenu = (restoreFocus = true) => {
    setOpen(false);
    setQuery('');
    if (restoreFocus) triggerRef.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!open) return;
    const raf = window.requestAnimationFrame(() => {
      searchInputRef.current?.focus({ preventScroll: true });
    });
    const onPointerDown = (event: PointerEvent) => {
      const node = event.target as Node | null;
      if (!node) return;
      if (triggerRef.current?.contains(node) || panelRef.current?.contains(node)) return;
      setOpen(false);
      setQuery('');
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.cancelAnimationFrame(raf);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);

  useEffect(() => {
    const firstEnabled = filtered.findIndex((o) => !o.disabled);
    setActiveIndex(firstEnabled);
  }, [filtered]);

  useEffect(() => {
    if (!open || activeIndex < 0) return;
    const el = listRef.current?.querySelector<HTMLElement>(
      `[data-option-index="${activeIndex}"]`,
    );
    el?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex]);

  const stepActive = (step: 1 | -1) => {
    const len = filtered.length;
    if (!len) return;
    const start = activeIndex < 0 ? (step === 1 ? 0 : len - 1) : activeIndex + step;
    for (let i = 0; i < len; i++) {
      const idx = (((start + i * step) % len) + len) % len;
      if (!filtered[idx]?.disabled) {
        setActiveIndex(idx);
        return;
      }
    }
  };

  const resolvedTone = invalid
    ? 'danger'
    : tone && tone !== 'default'
      ? tone
      : undefined;

  return (
    <>
      {name && (
        <input type="hidden" name={name} value={currentValue ?? ''} disabled={disabled} />
      )}
      <div
        className={cx('lt-combobox-control', className)}
        data-slot="lt-combobox"
        data-tone={resolvedTone}
        data-clearable={clearable && Boolean(selectedOption) && !disabled ? 'true' : undefined}
      >
        <button
          ref={triggerRef}
          id={triggerId}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-label={ariaLabel}
          aria-describedby={ariaDescribedBy}
          aria-invalid={invalid ? true : undefined}
          disabled={disabled}
          data-slot="lt-combobox-trigger"
          data-tone={resolvedTone}
          data-placeholder={!selectedOption ? 'true' : undefined}
          className="lt-select-trigger"
          onClick={() => {
            if (disabled) return;
            if (open) closeMenu(false);
            else setOpen(true);
          }}
          onKeyDown={(event) => {
            if (disabled) return;
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault();
              setOpen(true);
            }
          }}
        >
          <span className="lt-select-value">
            {selectedOption?.icon}
            <span className="lt-select-value-text">
              {selectedOption ? selectedOption.label : placeholder}
            </span>
          </span>
          <ChevronIcon open={open} />
        </button>
        {clearable && selectedOption && !disabled && (
          <button
            type="button"
            className="lt-combobox-clear"
            data-slot="lt-combobox-clear"
            aria-label={clearLabel}
            onClick={(event) => {
              event.stopPropagation();
              commitValue('' as T);
              triggerRef.current?.focus({ preventScroll: true });
            }}
          >
            <svg
              aria-hidden="true"
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            >
              <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
            </svg>
          </button>
        )}
      </div>

      {open &&
        portalTarget &&
        createPortal(
          <div
            ref={panelRef}
            popover="manual"
            data-slot="lt-combobox-popover"
            data-side={placedSide}
            className="lt-floating-panel lt-combobox-popover"
            style={floatingStyle}
          >
            <div
              className="lt-combobox-search-wrap"
              data-slot="lt-combobox-search-wrap"
              data-tone={resolvedTone}
              onMouseDown={(event) => {
                if (
                  event.target !== searchInputRef.current &&
                  document.activeElement === searchInputRef.current
                ) {
                  event.preventDefault();
                }
              }}
              onClick={(event) => {
                if (event.target !== searchInputRef.current) {
                  searchInputRef.current?.focus({ preventScroll: true });
                }
              }}
            >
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
              <input
                ref={searchInputRef}
                type="text"
                role="searchbox"
                aria-autocomplete="list"
                aria-controls={listboxId}
                aria-activedescendant={
                  activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined
                }
                placeholder={searchPlaceholder}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  switch (event.key) {
                    case 'ArrowDown':
                      event.preventDefault();
                      stepActive(1);
                      break;
                    case 'ArrowUp':
                      event.preventDefault();
                      stepActive(-1);
                      break;
                    case 'Home':
                      if (!query) {
                        event.preventDefault();
                        const idx = filtered.findIndex((o) => !o.disabled);
                        setActiveIndex(idx);
                      }
                      break;
                    case 'End':
                      if (!query) {
                        event.preventDefault();
                        for (let i = filtered.length - 1; i >= 0; i--) {
                          if (!filtered[i]?.disabled) {
                            setActiveIndex(i);
                            break;
                          }
                        }
                      }
                      break;
                    case 'Enter':
                      event.preventDefault();
                      if (activeIndex >= 0 && !filtered[activeIndex]?.disabled) {
                        commitValue(filtered[activeIndex].value);
                        closeMenu(true);
                      }
                      break;
                    case 'Escape':
                      event.preventDefault();
                      event.stopPropagation();
                      closeMenu(true);
                      break;
                    case 'Tab':
                      closeMenu(false);
                      break;
                  }
                }}
                className="lt-combobox-search"
                data-slot="lt-combobox-search"
              />
            </div>

            <div
              ref={listRef}
              id={listboxId}
              role="listbox"
              data-slot="lt-combobox-listbox"
              className="lt-floating-scroll lt-scroll-area"
            >
              {filtered.length === 0 ? (
                <div className="lt-combobox-empty" data-slot="lt-combobox-empty">
                  {emptyMessage}
                </div>
              ) : (
                grouped.map((bucket, groupIdx) => (
                  <div
                    key={bucket.group ?? groupIdx}
                    role={bucket.group ? 'group' : undefined}
                    aria-label={bucket.group}
                    className="lt-select-group-section"
                  >
                    {bucket.group && (
                      <div className="lt-floating-group-label">{bucket.group}</div>
                    )}
                    {bucket.items.map(({ item, flatIndex }) => {
                      const isSelected = item.value === currentValue;
                      const isActive = flatIndex === activeIndex;
                      return (
                        <div
                          key={item.value}
                          id={`${listboxId}-opt-${flatIndex}`}
                          role="option"
                          data-slot="lt-combobox-option"
                          data-option-index={flatIndex}
                          data-active={isActive ? 'true' : undefined}
                          aria-selected={isSelected}
                          aria-disabled={item.disabled ? 'true' : undefined}
                          className="lt-floating-option"
                          onMouseDown={(event) => event.preventDefault()}
                          onPointerMove={() => {
                            if (!item.disabled && activeIndex !== flatIndex) {
                              setActiveIndex(flatIndex);
                            }
                          }}
                          onClick={() => {
                            if (item.disabled) return;
                            commitValue(item.value);
                            closeMenu(true);
                          }}
                        >
                          {item.icon && (
                            <span className="lt-floating-option-icon" aria-hidden="true">
                              {item.icon}
                            </span>
                          )}
                          <span className="lt-floating-option-body">
                            <span className="lt-floating-option-label">{item.label}</span>
                            {item.description && (
                              <span className="lt-floating-option-desc">{item.description}</span>
                            )}
                          </span>
                          {isSelected && <CheckIcon />}
                        </div>
                      );
                    })}
                  </div>
                ))
              )}
            </div>
          </div>,
          portalTarget,
        )}
    </>
  );
}

export interface ComboboxFieldProps<T extends string = string>
  extends Omit<ComboboxProps<T>, 'invalid'> {
  label: ReactNode;
  hint?: ReactNode;
  warning?: ReactNode;
  error?: ReactNode;
  wrapperClassName?: string;
}

export function ComboboxField<T extends string = string>({
  label,
  hint,
  warning,
  error,
  tone,
  id,
  wrapperClassName,
  ...comboboxProps
}: ComboboxFieldProps<T>) {
  const generated = useId();
  const fieldId = id ?? generated;
  const showWarning = Boolean(warning) && !error;
  const resolvedTone: ControlTone | undefined = error
    ? 'danger'
    : tone && tone !== 'default'
      ? tone
      : warning
        ? 'warning'
        : undefined;
  const hintId = hint ? `${generated}-hint` : undefined;
  const warningId = showWarning ? `${generated}-warning` : undefined;
  const errorId = error ? `${generated}-error` : undefined;
  const describedBy = [comboboxProps['aria-describedby'], hintId, warningId, errorId]
    .filter(Boolean)
    .join(' ');

  return (
    <Field
      data-slot="lt-combobox-field"
      label={label}
      htmlFor={fieldId}
      hint={hint}
      warning={warning}
      error={error}
      tone={resolvedTone}
      hintId={hintId}
      warningId={warningId}
      errorId={errorId}
      className={cx('lt-combobox-field', wrapperClassName)}
    >
      <Combobox<T>
        {...comboboxProps}
        id={fieldId}
        tone={resolvedTone}
        invalid={Boolean(error)}
        aria-describedby={describedBy || undefined}
      />
    </Field>
  );
}
