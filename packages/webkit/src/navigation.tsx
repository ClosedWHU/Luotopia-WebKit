'use client';

import {
  createContext,
  useContext,
  useId,
  useState,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react';
import { cx } from './cx.js';

/* ── Tabs (Pill Recessed Track & Line Indicator Variants, RTL Arrow Navigation, Link Support) ── */

export type TabsVariant = 'pill' | 'line';

interface TabsContextValue {
  baseId: string;
  value: string;
  variant: TabsVariant;
  select: (next: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

export interface TabsProps extends Omit<ComponentProps<'div'>, 'defaultValue'> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  variant?: TabsVariant;
}

export function Tabs({
  value: controlledValue,
  defaultValue = '',
  onValueChange,
  variant = 'pill',
  className,
  children,
  ...props
}: TabsProps) {
  const baseId = useId();
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const value = controlledValue !== undefined ? controlledValue : uncontrolled;

  const select = (next: string) => {
    if (controlledValue === undefined) setUncontrolled(next);
    onValueChange?.(next);
  };

  return (
    <TabsContext.Provider value={{ baseId, value, variant, select }}>
      <div
        {...props}
        data-slot="lt-tabs"
        data-variant={variant}
        className={cx('lt-tabs', className)}
      >
        {children}
      </div>
    </TabsContext.Provider>
  );
}

export interface TabsListProps extends ComponentProps<'div'> {}

export function TabsList({ className, onKeyDown, ...props }: TabsListProps) {
  const ctx = useContext(TabsContext);
  const variant = ctx?.variant ?? 'pill';

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const root = event.currentTarget;
    const tabs = Array.from(
      root.querySelectorAll<HTMLElement>('[role="tab"]:not([aria-disabled="true"]):not(:disabled)'),
    );
    if (!tabs.length) return;
    const current = tabs.indexOf(document.activeElement as HTMLElement);
    if (current < 0) return;

    const rtl = window.getComputedStyle(root).direction === 'rtl';
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const backward = rtl ? 'ArrowRight' : 'ArrowLeft';
    let nextIndex = -1;
    if (event.key === forward) nextIndex = (current + 1) % tabs.length;
    else if (event.key === backward) nextIndex = (current + tabs.length - 1) % tabs.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = tabs.length - 1;
    if (nextIndex < 0) return;

    event.preventDefault();
    const target = tabs[nextIndex];
    target.focus({ preventScroll: true });
    if (target.tagName === 'BUTTON') {
      target.click();
    }
  };

  return (
    <div
      {...props}
      role="tablist"
      data-slot="lt-tabs-list"
      data-variant={variant}
      data-surface={variant === 'pill' ? 'inset' : undefined}
      className={cx('lt-tabs-list', className)}
      onKeyDown={handleKeyDown}
    />
  );
}

export interface TabsTriggerProps extends Omit<ComponentProps<'button'>, 'value'> {
  value: string;
  href?: string;
  icon?: ReactNode;
  badge?: ReactNode;
  render?: (
    props: ComponentProps<'a'> & Record<`data-${string}`, string | undefined>,
  ) => ReactNode;
}

export function TabsTrigger({
  value,
  href,
  icon,
  badge,
  disabled,
  render,
  className,
  children,
  onClick,
  ...props
}: TabsTriggerProps) {
  const ctx = useContext(TabsContext);
  const active = ctx ? ctx.value === value : false;
  const tabId = ctx ? `${ctx.baseId}-tab-${value}` : undefined;
  const panelId = ctx ? `${ctx.baseId}-panel-${value}` : undefined;

  const content = (
    <>
      {icon && (
        <span className="lt-tabs-trigger-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="lt-tabs-trigger-label">{children}</span>
      {badge !== undefined && badge !== null && (
        <span className="lt-tabs-trigger-badge" data-numeric="true">
          {badge}
        </span>
      )}
    </>
  );

  if (href || render) {
    const linkProps: ComponentProps<'a'> & Record<`data-${string}`, string | undefined> = {
      id: tabId,
      role: 'tab',
      href: disabled ? undefined : href,
      tabIndex: disabled ? -1 : active ? 0 : -1,
      'aria-selected': active,
      'aria-controls': panelId,
      'aria-disabled': disabled ? 'true' : undefined,
      'data-slot': 'lt-tabs-trigger',
      'data-state': active ? 'active' : 'inactive',
      className: cx('lt-tabs-trigger', className),
      onClick: (event) => {
        if (disabled) {
          event.preventDefault();
          return;
        }
        ctx?.select(value);
      },
      children: content,
    };
    if (render) return <>{render(linkProps)}</>;
    return <a {...linkProps} />;
  }

  return (
    <button
      {...props}
      id={tabId}
      type="button"
      role="tab"
      tabIndex={active ? 0 : -1}
      aria-selected={active}
      aria-controls={panelId}
      disabled={disabled}
      data-slot="lt-tabs-trigger"
      data-state={active ? 'active' : 'inactive'}
      className={cx('lt-tabs-trigger', className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && !disabled) {
          ctx?.select(value);
        }
      }}
    >
      {content}
    </button>
  );
}

export interface TabsContentProps extends ComponentProps<'div'> {
  value: string;
  keepMounted?: boolean;
}

export function TabsContent({
  value,
  keepMounted = false,
  className,
  children,
  ...props
}: TabsContentProps) {
  const ctx = useContext(TabsContext);
  const active = ctx ? ctx.value === value : false;
  if (!active && !keepMounted) return null;

  return (
    <div
      {...props}
      id={ctx ? `${ctx.baseId}-panel-${value}` : props.id}
      role="tabpanel"
      aria-labelledby={ctx ? `${ctx.baseId}-tab-${value}` : undefined}
      hidden={!active}
      tabIndex={0}
      data-slot="lt-tabs-content"
      data-state={active ? 'active' : 'inactive'}
      className={cx('lt-tabs-content', className)}
    >
      {children}
    </div>
  );
}

/* ── Pagination (Accessible Page Window, Prev/Next & Total Count Summary) ── */

function buildPageWindow(page: number, totalPages: number, siblings: number): (number | 'ellipsis')[] {
  const totalNumbers = siblings * 2 + 5;
  if (totalPages <= totalNumbers) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const leftSibling = Math.max(page - siblings, 1);
  const rightSibling = Math.min(page + siblings, totalPages);
  const showLeftDots = leftSibling > 2;
  const showRightDots = rightSibling < totalPages - 1;

  if (!showLeftDots && showRightDots) {
    const leftCount = 3 + 2 * siblings;
    return [
      ...Array.from({ length: leftCount }, (_, i) => i + 1),
      'ellipsis',
      totalPages,
    ];
  }
  if (showLeftDots && !showRightDots) {
    const rightCount = 3 + 2 * siblings;
    return [
      1,
      'ellipsis',
      ...Array.from({ length: rightCount }, (_, i) => totalPages - rightCount + i + 1),
    ];
  }
  return [
    1,
    'ellipsis',
    ...Array.from({ length: rightSibling - leftSibling + 1 }, (_, i) => leftSibling + i),
    'ellipsis',
    totalPages,
  ];
}

export interface PaginationProps extends Omit<ComponentProps<'nav'>, 'onChange'> {
  page: number;
  totalPages: number;
  onPageChange?: (page: number) => void;
  totalItems?: number;
  pageSize?: number;
  siblingCount?: number;
  prevLabel?: string;
  nextLabel?: string;
  summary?: ReactNode;
  getPageHref?: (page: number) => string;
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  totalItems,
  pageSize,
  siblingCount = 1,
  prevLabel = 'Previous',
  nextLabel = 'Next',
  summary,
  getPageHref,
  'aria-label': ariaLabel = 'Pagination',
  className,
  ...props
}: PaginationProps) {
  const safeTotal = Math.max(1, Math.floor(totalPages));
  const safePage = Math.max(1, Math.min(safeTotal, Math.floor(page)));
  const windowItems = buildPageWindow(safePage, safeTotal, siblingCount);

  const defaultSummary =
    summary !== undefined
      ? summary
      : typeof totalItems === 'number'
        ? pageSize && totalItems > 0
          ? `${Math.min(totalItems, (safePage - 1) * pageSize + 1)}–${Math.min(totalItems, safePage * pageSize)} / ${totalItems.toLocaleString()}`
          : `${totalItems.toLocaleString()}`
        : undefined;

  const go = (target: number) => {
    const clamped = Math.max(1, Math.min(safeTotal, target));
    if (clamped !== safePage) onPageChange?.(clamped);
  };

  const renderStep = (
    targetPage: number,
    content: ReactNode,
    opts: { disabled?: boolean; current?: boolean; ariaLabel?: string; rel?: string },
  ) => {
    if (getPageHref && !opts.disabled) {
      return (
        <a
          href={getPageHref(targetPage)}
          rel={opts.rel}
          aria-label={opts.ariaLabel}
          aria-current={opts.current ? 'page' : undefined}
          data-slot="lt-pagination-button"
          data-current={opts.current ? 'true' : undefined}
          className="lt-pagination-btn"
          onClick={(event) => {
            if (onPageChange && !event.metaKey && !event.ctrlKey && !event.shiftKey) {
              event.preventDefault();
              go(targetPage);
            }
          }}
        >
          {content}
        </a>
      );
    }
    return (
      <button
        type="button"
        disabled={opts.disabled}
        aria-label={opts.ariaLabel}
        aria-current={opts.current ? 'page' : undefined}
        data-slot="lt-pagination-button"
        data-current={opts.current ? 'true' : undefined}
        className="lt-pagination-btn"
        onClick={() => go(targetPage)}
      >
        {content}
      </button>
    );
  };

  return (
    <nav
      {...props}
      aria-label={ariaLabel}
      data-slot="lt-pagination"
      className={cx('lt-pagination', className)}
    >
      {defaultSummary !== undefined && (
        <span
          className="lt-pagination-summary"
          data-slot="lt-pagination-summary"
          data-numeric="true"
        >
          {defaultSummary}
        </span>
      )}
      <div className="lt-pagination-controls" data-slot="lt-pagination-controls">
        {renderStep(
          safePage - 1,
          <>
            <svg
              className="lt-pagination-chevron"
              aria-hidden="true"
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M10 3.5 5.5 8l4.5 4.5" />
            </svg>
            <span className="lt-pagination-step-label">{prevLabel}</span>
          </>,
          { disabled: safePage <= 1, rel: 'prev', ariaLabel: prevLabel },
        )}

        {windowItems.map((entry, idx) =>
          entry === 'ellipsis' ? (
            <span
              key={`dots-${idx}`}
              className="lt-pagination-ellipsis"
              data-slot="lt-pagination-ellipsis"
              aria-hidden="true"
            >
              …
            </span>
          ) : (
            <span key={entry}>
              {renderStep(entry, entry, {
                current: entry === safePage,
              })}
            </span>
          ),
        )}

        {renderStep(
          safePage + 1,
          <>
            <span className="lt-pagination-step-label">{nextLabel}</span>
            <svg
              className="lt-pagination-chevron"
              aria-hidden="true"
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m6 3.5 4.5 4.5L6 12.5" />
            </svg>
          </>,
          { disabled: safePage >= safeTotal, rel: 'next', ariaLabel: nextLabel },
        )}
      </div>
    </nav>
  );
}

/* ── Collapsible & Accordion (Replaces Native <details>/<summary>) ── */

export interface CollapsibleProps extends Omit<ComponentProps<'div'>, 'title'> {
  title: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  meta?: ReactNode;
  disabled?: boolean;
}

export function Collapsible({
  title,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  meta,
  disabled,
  className,
  children,
  ...props
}: CollapsibleProps) {
  const panelId = useId();
  const triggerId = useId();
  const [uncontrolled, setUncontrolled] = useState(defaultOpen);
  const isOpen = controlledOpen !== undefined ? controlledOpen : uncontrolled;

  const toggle = () => {
    if (disabled) return;
    const next = !isOpen;
    if (controlledOpen === undefined) setUncontrolled(next);
    onOpenChange?.(next);
  };

  return (
    <div
      {...props}
      data-slot="lt-collapsible"
      data-state={isOpen ? 'open' : 'closed'}
      className={cx('lt-collapsible', className)}
    >
      <button
        id={triggerId}
        type="button"
        disabled={disabled}
        aria-expanded={isOpen}
        aria-controls={panelId}
        data-slot="lt-collapsible-trigger"
        className="lt-collapsible-trigger"
        onClick={toggle}
      >
        <span className="lt-collapsible-title">{title}</span>
        {meta && <span className="lt-collapsible-meta">{meta}</span>}
        <svg
          className="lt-collapsible-chevron"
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
      </button>
      <div
        id={panelId}
        role="region"
        aria-labelledby={triggerId}
        data-slot="lt-collapsible-content"
        data-state={isOpen ? 'open' : 'closed'}
        className="lt-collapsible-grid"
        inert={!isOpen ? true : undefined}
      >
        <div className="lt-collapsible-inner">{children}</div>
      </div>
    </div>
  );
}

interface AccordionContextValue {
  baseId: string;
  openValues: readonly string[];
  toggleItem: (itemValue: string) => void;
}

const AccordionContext = createContext<AccordionContextValue | null>(null);
const AccordionItemContext = createContext<{ value: string; open: boolean; disabled?: boolean } | null>(
  null,
);

export interface AccordionProps extends Omit<ComponentProps<'div'>, 'defaultValue'> {
  type?: 'single' | 'multiple';
  value?: string | readonly string[];
  defaultValue?: string | readonly string[];
  onValueChange?: (value: string | string[]) => void;
  collapsible?: boolean;
}

function toValueArray(v: string | readonly string[] | undefined): string[] {
  if (!v) return [];
  return typeof v === 'string' ? [v] : [...v];
}

export function Accordion({
  type = 'single',
  value: controlledValue,
  defaultValue,
  onValueChange,
  collapsible = true,
  className,
  children,
  ...props
}: AccordionProps) {
  const baseId = useId();
  const [uncontrolled, setUncontrolled] = useState<string[]>(() => toValueArray(defaultValue));
  const openValues =
    controlledValue !== undefined ? toValueArray(controlledValue) : uncontrolled;

  const toggleItem = (itemValue: string) => {
    const exists = openValues.includes(itemValue);
    let next: string[];
    if (type === 'single') {
      if (exists) {
        next = collapsible ? [] : [itemValue];
      } else {
        next = [itemValue];
      }
      if (controlledValue === undefined) setUncontrolled(next);
      onValueChange?.(next[0] ?? '');
    } else {
      next = exists ? openValues.filter((v) => v !== itemValue) : [...openValues, itemValue];
      if (controlledValue === undefined) setUncontrolled(next);
      onValueChange?.(next);
    }
  };

  return (
    <AccordionContext.Provider value={{ baseId, openValues, toggleItem }}>
      <div
        {...props}
        data-slot="lt-accordion"
        className={cx('lt-accordion', className)}
      >
        {children}
      </div>
    </AccordionContext.Provider>
  );
}

export interface AccordionItemProps extends ComponentProps<'div'> {
  value: string;
  disabled?: boolean;
}

export function AccordionItem({
  value,
  disabled,
  className,
  children,
  ...props
}: AccordionItemProps) {
  const ctx = useContext(AccordionContext);
  const open = Boolean(ctx?.openValues.includes(value));

  return (
    <AccordionItemContext.Provider value={{ value, open, disabled }}>
      <div
        {...props}
        data-slot="lt-accordion-item"
        data-state={open ? 'open' : 'closed'}
        className={cx('lt-accordion-item', className)}
      >
        {children}
      </div>
    </AccordionItemContext.Provider>
  );
}

export interface AccordionTriggerProps extends ComponentProps<'button'> {}

export function AccordionTrigger({
  className,
  children,
  onClick,
  ...props
}: AccordionTriggerProps) {
  const root = useContext(AccordionContext);
  const item = useContext(AccordionItemContext);
  const open = item?.open ?? false;
  const triggerId = root && item ? `${root.baseId}-trig-${item.value}` : props.id;
  const panelId = root && item ? `${root.baseId}-panel-${item.value}` : undefined;

  return (
    <h3 className="lt-accordion-header" data-slot="lt-accordion-header">
      <button
        {...props}
        id={triggerId}
        type="button"
        disabled={item?.disabled || props.disabled}
        aria-expanded={open}
        aria-controls={panelId}
        data-slot="lt-accordion-trigger"
        className={cx('lt-collapsible-trigger lt-accordion-trigger', className)}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented && item && !item.disabled) {
            root?.toggleItem(item.value);
          }
        }}
      >
        <span className="lt-collapsible-title">{children}</span>
        <svg
          className="lt-collapsible-chevron"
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
      </button>
    </h3>
  );
}

export interface AccordionContentProps extends ComponentProps<'div'> {}

export function AccordionContent({ className, children, ...props }: AccordionContentProps) {
  const root = useContext(AccordionContext);
  const item = useContext(AccordionItemContext);
  const open = item?.open ?? false;
  const triggerId = root && item ? `${root.baseId}-trig-${item.value}` : undefined;
  const panelId = root && item ? `${root.baseId}-panel-${item.value}` : props.id;

  return (
    <div
      {...props}
      id={panelId}
      role="region"
      aria-labelledby={triggerId}
      data-slot="lt-accordion-content"
      data-state={open ? 'open' : 'closed'}
      className={cx('lt-collapsible-grid lt-accordion-content', className)}
      inert={!open ? true : undefined}
    >
      <div className="lt-collapsible-inner">{children}</div>
    </div>
  );
}
