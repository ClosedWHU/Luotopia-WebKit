'use client';

import {
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { cx } from './cx.js';
import { useDialog, useFloatingPosition } from './hooks.js';
import { IconButton } from './primitives.js';

/* ── Tooltip (Warm-Handoff Instant Switch, Escape Dismiss, Zero Native title=) ── */

let lastTooltipCloseAt = 0;

export interface TooltipProps {
  content: ReactNode;
  side?: 'top' | 'bottom';
  delay?: number;
  disabled?: boolean;
  children: ReactElement<Record<string, unknown>>;
}

export function Tooltip({
  content,
  side = 'top',
  delay = 240,
  disabled = false,
  children,
}: TooltipProps) {
  const tooltipId = useId();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLElement>(null);
  const floatingRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number>(0);

  const { style, placedSide, portalTarget } = useFloatingPosition(
    triggerRef,
    floatingRef,
    open && !disabled,
    { align: 'center', side, offset: 7 },
  );

  const show = (immediate = false) => {
    if (disabled || !content) return;
    window.clearTimeout(timerRef.current);
    const warm = Date.now() - lastTooltipCloseAt < 320;
    if (immediate || warm || delay <= 0) {
      setOpen(true);
    } else {
      timerRef.current = window.setTimeout(() => setOpen(true), delay);
    }
  };

  const hide = () => {
    window.clearTimeout(timerRef.current);
    if (open) lastTooltipCloseAt = Date.now();
    setOpen(false);
  };

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const child = isValidElement<Record<string, unknown>>(children) ? (
    cloneElement(children, {
      ref: triggerRef,
      'aria-describedby': open ? tooltipId : (children.props['aria-describedby'] as string | undefined),
      onPointerEnter: (event: PointerEvent) => {
        (children.props.onPointerEnter as ((e: PointerEvent) => void) | undefined)?.(event);
        if (event.pointerType !== 'touch') show(false);
      },
      onPointerLeave: (event: PointerEvent) => {
        (children.props.onPointerLeave as ((e: PointerEvent) => void) | undefined)?.(event);
        hide();
      },
      onFocus: (event: FocusEvent) => {
        (children.props.onFocus as ((e: FocusEvent) => void) | undefined)?.(event);
        show(true);
      },
      onBlur: (event: FocusEvent) => {
        (children.props.onBlur as ((e: FocusEvent) => void) | undefined)?.(event);
        hide();
      },
      onKeyDown: (event: KeyboardEvent) => {
        (children.props.onKeyDown as ((e: KeyboardEvent) => void) | undefined)?.(event);
        if (event.key === 'Escape' && open) {
          event.stopPropagation();
          hide();
        }
      },
    })
  ) : (
    <span ref={triggerRef as RefObject<HTMLSpanElement>}>{children}</span>
  );

  return (
    <>
      {child}
      {open &&
        !disabled &&
        portalTarget &&
        createPortal(
          <div
            ref={floatingRef}
            id={tooltipId}
            popover="manual"
            role="tooltip"
            data-slot="lt-tooltip"
            data-side={placedSide}
            className="lt-tooltip"
            style={style}
          >
            {content}
          </div>,
          portalTarget,
        )}
    </>
  );
}

/* ── Popover (Popover, PopoverTrigger, PopoverContent) ── */

interface PopoverContextValue {
  contentId: string;
  open: boolean;
  setOpen: (next: boolean, restoreFocus?: boolean) => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
}

const PopoverContext = createContext<PopoverContextValue | null>(null);

export interface PopoverProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
}

export function Popover({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
}: PopoverProps) {
  const contentId = useId();
  const [uncontrolled, setUncontrolled] = useState(defaultOpen);
  const open = controlledOpen !== undefined ? controlledOpen : uncontrolled;
  const triggerRef = useRef<HTMLButtonElement>(null);

  const setOpen = (next: boolean, restoreFocus = false) => {
    if (controlledOpen === undefined) setUncontrolled(next);
    onOpenChange?.(next);
    if (!next && restoreFocus) {
      triggerRef.current?.focus({ preventScroll: true });
    }
  };

  return (
    <PopoverContext.Provider value={{ contentId, open, setOpen, triggerRef }}>
      {children}
    </PopoverContext.Provider>
  );
}

export interface PopoverTriggerProps extends ComponentProps<'button'> {}

export function PopoverTrigger({ className, onClick, ...props }: PopoverTriggerProps) {
  const ctx = useContext(PopoverContext);
  if (!ctx) throw new Error('PopoverTrigger requires a Popover');
  return (
    <button
      {...props}
      ref={ctx.triggerRef}
      type={props.type ?? 'button'}
      aria-haspopup="dialog"
      aria-expanded={ctx.open}
      aria-controls={ctx.contentId}
      data-slot="lt-popover-trigger"
      className={cx('lt-popover-trigger', className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) ctx.setOpen(!ctx.open);
      }}
    />
  );
}

export interface PopoverContentProps extends ComponentProps<'div'> {
  align?: 'start' | 'end' | 'center';
  side?: 'bottom' | 'top';
}

export function PopoverContent({
  align = 'start',
  side = 'bottom',
  className,
  style: externalStyle,
  children,
  ...props
}: PopoverContentProps) {
  const ctx = useContext(PopoverContext);
  if (!ctx) throw new Error('PopoverContent requires a Popover');
  const panelRef = useRef<HTMLDivElement>(null);

  const { style, placedSide, portalTarget } = useFloatingPosition(
    ctx.triggerRef,
    panelRef,
    ctx.open,
    { align, side, offset: 8 },
  );

  useEffect(() => {
    if (!ctx.open) return;
    const onPointerDown = (event: PointerEvent) => {
      const node = event.target as Node | null;
      if (!node) return;
      if (ctx.triggerRef.current?.contains(node) || panelRef.current?.contains(node)) return;
      ctx.setOpen(false, false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        ctx.setOpen(false, true);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown, true);
    };
  }, [ctx]);

  if (!ctx.open || !portalTarget) return null;

  return createPortal(
    <div
      {...props}
      ref={panelRef}
      id={ctx.contentId}
      popover="manual"
      role="dialog"
      data-slot="lt-popover-content"
      data-side={placedSide}
      className={cx('lt-floating-panel lt-popover-content', className)}
      style={{ ...style, ...externalStyle }}
    >
      <div className="lt-popover-body lt-scroll-area" data-slot="lt-popover-body">
        {children}
      </div>
    </div>,
    portalTarget,
  );
}

/* ── DropdownMenu ── */

interface DropdownMenuContextValue {
  menuId: string;
  open: boolean;
  openEdge: 'first' | 'last';
  openWithEdge: (edge: 'first' | 'last') => void;
  close: (restoreFocus?: boolean) => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
}

const DropdownMenuContext = createContext<DropdownMenuContextValue | null>(null);

export interface DropdownMenuProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
}

export function DropdownMenu({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
}: DropdownMenuProps) {
  const menuId = useId();
  const [uncontrolled, setUncontrolled] = useState(defaultOpen);
  const [openEdge, setOpenEdge] = useState<'first' | 'last'>('first');
  const open = controlledOpen !== undefined ? controlledOpen : uncontrolled;
  const triggerRef = useRef<HTMLButtonElement>(null);

  const setOpen = (next: boolean) => {
    if (controlledOpen === undefined) setUncontrolled(next);
    onOpenChange?.(next);
  };

  const openWithEdge = (edge: 'first' | 'last') => {
    setOpenEdge(edge);
    setOpen(true);
  };

  const close = (restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus({ preventScroll: true });
  };

  return (
    <DropdownMenuContext.Provider
      value={{ menuId, open, openEdge, openWithEdge, close, triggerRef }}
    >
      {children}
    </DropdownMenuContext.Provider>
  );
}

export interface DropdownMenuTriggerProps extends ComponentProps<'button'> {}

export function DropdownMenuTrigger({
  className,
  onClick,
  onKeyDown,
  ...props
}: DropdownMenuTriggerProps) {
  const ctx = useContext(DropdownMenuContext);
  if (!ctx) throw new Error('DropdownMenuTrigger requires a DropdownMenu');

  return (
    <button
      {...props}
      ref={ctx.triggerRef}
      type={props.type ?? 'button'}
      aria-haspopup="menu"
      aria-expanded={ctx.open}
      aria-controls={ctx.menuId}
      data-slot="lt-dropdown-trigger"
      className={cx('lt-dropdown-trigger', className)}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        if (ctx.open) ctx.close(false);
        else ctx.openWithEdge('first');
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          ctx.openWithEdge('first');
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          ctx.openWithEdge('last');
        }
      }}
    />
  );
}

export interface DropdownMenuContentProps extends ComponentProps<'div'> {
  align?: 'start' | 'end' | 'center';
  side?: 'bottom' | 'top';
}

export function DropdownMenuContent({
  align = 'end',
  side = 'bottom',
  className,
  style: externalStyle,
  children,
  onKeyDown,
  ...props
}: DropdownMenuContentProps) {
  const ctx = useContext(DropdownMenuContext);
  if (!ctx) throw new Error('DropdownMenuContent requires a DropdownMenu');
  const panelRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const { style, placedSide, portalTarget } = useFloatingPosition(
    ctx.triggerRef,
    panelRef,
    ctx.open,
    { align, side, offset: 6 },
  );

  useEffect(() => {
    if (!ctx.open) return;
    const raf = window.requestAnimationFrame(() => {
      const items = menuRef.current
        ? Array.from(
            menuRef.current.querySelectorAll<HTMLElement>(
              '[data-slot="lt-dropdown-item"]:not([aria-disabled="true"]):not(:disabled)',
            ),
          )
        : [];
      const target = ctx.openEdge === 'last' ? items[items.length - 1] : items[0];
      target?.focus({ preventScroll: true });
    });

    const onPointerDown = (event: PointerEvent) => {
      const node = event.target as Node | null;
      if (!node) return;
      if (ctx.triggerRef.current?.contains(node) || panelRef.current?.contains(node)) return;
      ctx.close(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.cancelAnimationFrame(raf);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [ctx]);

  if (!ctx.open || !portalTarget) return null;

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const items = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>(
        '[data-slot="lt-dropdown-item"]:not([aria-disabled="true"]):not(:disabled)',
      ),
    );
    let idx = items.indexOf(document.activeElement as HTMLElement);
    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        ctx.close(true);
        return;
      case 'Tab':
        ctx.close(false);
        return;
      case 'ArrowDown':
        idx = idx < 0 ? 0 : (idx + 1) % items.length;
        break;
      case 'ArrowUp':
        idx = idx <= 0 ? items.length - 1 : idx - 1;
        break;
      case 'Home':
        idx = 0;
        break;
      case 'End':
        idx = items.length - 1;
        break;
      default:
        return;
    }
    if (items.length > 0) {
      event.preventDefault();
      items[idx]?.focus({ preventScroll: true });
    }
  };

  return createPortal(
    <div
      ref={panelRef}
      popover="manual"
      data-slot="lt-dropdown-popover"
      data-side={placedSide}
      className={cx('lt-floating-panel lt-dropdown-popover', className)}
      style={{ ...style, ...externalStyle }}
    >
      <div
        {...props}
        ref={menuRef}
        id={ctx.menuId}
        role="menu"
        data-slot="lt-dropdown-content"
        className="lt-floating-scroll lt-scroll-area"
        onKeyDown={handleKeyDown}
      >
        {children}
      </div>
    </div>,
    portalTarget,
  );
}

export interface DropdownMenuItemProps extends Omit<ComponentProps<'button'>, 'onSelect'> {
  variant?: 'default' | 'danger';
  icon?: ReactNode;
  shortcut?: ReactNode;
  checked?: boolean;
  href?: string;
  onSelect?: () => void;
}

export function DropdownMenuItem({
  variant = 'default',
  icon,
  shortcut,
  checked,
  href,
  disabled,
  onSelect,
  onClick,
  className,
  children,
  ...props
}: DropdownMenuItemProps) {
  const ctx = useContext(DropdownMenuContext);

  const body = (
    <>
      {icon && (
        <span className="lt-floating-option-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="lt-floating-option-label">{children}</span>
      {shortcut && <span className="lt-dropdown-shortcut">{shortcut}</span>}
      {checked && (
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
      )}
    </>
  );

  if (href) {
    return (
      <a
        href={disabled ? undefined : href}
        role="menuitem"
        tabIndex={-1}
        aria-disabled={disabled ? 'true' : undefined}
        data-slot="lt-dropdown-item"
        data-variant={variant}
        className={cx('lt-floating-option lt-dropdown-item', className)}
        onClick={(event) => {
          if (disabled) {
            event.preventDefault();
            return;
          }
          onSelect?.();
          ctx?.close(false);
        }}
      >
        {body}
      </a>
    );
  }

  return (
    <button
      {...props}
      type="button"
      role={checked !== undefined ? 'menuitemcheckbox' : 'menuitem'}
      aria-checked={checked}
      tabIndex={-1}
      disabled={disabled}
      data-slot="lt-dropdown-item"
      data-variant={variant}
      className={cx('lt-floating-option lt-dropdown-item', className)}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || disabled) return;
        onSelect?.();
        ctx?.close(true);
      }}
    >
      {body}
    </button>
  );
}

export interface DropdownMenuSeparatorProps extends ComponentProps<'div'> {}

export function DropdownMenuSeparator({ className, ...props }: DropdownMenuSeparatorProps) {
  return (
    <div
      {...props}
      role="separator"
      data-slot="lt-dropdown-separator"
      className={cx('lt-dropdown-separator', className)}
    />
  );
}

export interface DropdownMenuLabelProps extends ComponentProps<'div'> {}

export function DropdownMenuLabel({ className, ...props }: DropdownMenuLabelProps) {
  return (
    <div
      {...props}
      data-slot="lt-dropdown-label"
      className={cx('lt-floating-group-label', className)}
    />
  );
}

/* ── Drawer (Right / Bottom Slide-Out Sheet with blur(8px) Scrim & Focus Restoration) ── */

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  side?: 'end' | 'bottom';
  size?: 'sm' | 'md' | 'lg';
  closeLabel?: string;
  closeOnBackdrop?: boolean;
  busy?: boolean;
  className?: string;
  children: ReactNode;
}

export function Drawer({
  open,
  onClose,
  title,
  description,
  footer,
  side = 'end',
  size = 'md',
  closeLabel = 'Close',
  closeOnBackdrop = true,
  busy = false,
  className,
  children,
}: DrawerProps) {
  const titleId = useId();
  const ref = useDialog(open);
  if (!open) return null;

  return (
    <div
      className="lt-dialog-layer lt-drawer-backdrop"
      data-slot="lt-drawer-layer"
      onClick={(event) => {
        if (!busy && closeOnBackdrop && event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <dialog
        ref={ref}
        data-slot="lt-drawer"
        data-side={side}
        data-size={size}
        aria-labelledby={titleId}
        aria-describedby={description ? `${titleId}-desc` : undefined}
        aria-modal="true"
        aria-busy={busy}
        className={cx('lt-drawer', className)}
        onCancel={(event) => {
          event.preventDefault();
          if (!busy) onClose();
        }}
        onClick={(event) => {
          if (!busy && closeOnBackdrop && event.target === ref.current) {
            onClose();
          }
        }}
      >
        <div className="lt-drawer-shell" data-slot="lt-drawer-shell">
          <header className="lt-drawer-header" data-slot="lt-drawer-header">
            <div className="lt-drawer-heading">
              <h2 id={titleId} data-slot="lt-drawer-title">
                {title}
              </h2>
              {description && (
                <p id={`${titleId}-desc`} data-slot="lt-drawer-description">
                  {description}
                </p>
              )}
            </div>
            <IconButton
              variant="subtle"
              disabled={busy}
              aria-label={closeLabel}
              onClick={onClose}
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
          </header>
          <div className="lt-drawer-body lt-scroll-area" data-slot="lt-drawer-body">
            {children}
          </div>
          {footer && (
            <footer className="lt-drawer-footer" data-slot="lt-drawer-footer">
              {footer}
            </footer>
          )}
        </div>
      </dialog>
    </div>
  );
}

/* ── MediaGrid & ImageLightbox (1-9 Adaptive Grid + Top-Layer Keyboard Paging Lightbox) ── */

export interface MediaItem {
  src: string;
  thumbnailSrc?: string;
  alt: string;
  caption?: ReactNode;
}

export interface ImageLightboxProps {
  items: readonly MediaItem[];
  open: boolean;
  index?: number;
  onIndexChange?: (index: number) => void;
  onClose: () => void;
  closeLabel?: string;
  prevLabel?: string;
  nextLabel?: string;
  zoomLabel?: string;
}

export function ImageLightbox({
  items,
  open,
  index = 0,
  onIndexChange,
  onClose,
  closeLabel = 'Close preview',
  prevLabel = 'Previous image',
  nextLabel = 'Next image',
  zoomLabel = 'Toggle zoom',
}: ImageLightboxProps) {
  const titleId = useId();
  const ref = useDialog(open);
  const [zoomed, setZoomed] = useState(false);

  const count = items.length;
  const safeIndex = count > 0 ? ((index % count) + count) % count : 0;
  const activeItem = items[safeIndex];

  useEffect(() => {
    setZoomed(false);
  }, [safeIndex, open]);

  if (!open || !activeItem) return null;

  const step = (delta: -1 | 1) => {
    if (count <= 1) return;
    const next = (safeIndex + delta + count) % count;
    onIndexChange?.(next);
  };

  return (
    <div
      className="lt-dialog-layer"
      data-slot="lt-lightbox-layer"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <dialog
        ref={ref}
        data-slot="lt-image-lightbox"
        aria-labelledby={titleId}
        aria-modal="true"
        className="lt-lightbox"
        onCancel={(event) => {
          event.preventDefault();
          onClose();
        }}
        onClick={(event) => {
          if (event.target === ref.current) onClose();
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') {
            event.preventDefault();
            step(-1);
          } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            step(1);
          } else if (event.key === '0') {
            setZoomed(false);
          }
        }}
      >
        <div className="lt-lightbox-shell" data-slot="lt-lightbox-shell">
          <header className="lt-lightbox-header" data-slot="lt-lightbox-header">
            <div id={titleId} className="lt-lightbox-title">
              {count > 1 && (
                <span className="lt-lightbox-counter" data-numeric="true">
                  {safeIndex + 1} / {count}
                </span>
              )}
              <span>{activeItem.caption ?? activeItem.alt}</span>
            </div>
            <div className="lt-lightbox-actions">
              <IconButton
                variant="soft"
                aria-label={zoomLabel}
                aria-pressed={zoomed}
                onClick={() => setZoomed((z) => !z)}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                >
                  <circle cx="8.5" cy="8.5" r="5.5" />
                  <path d="m13 13 4 4M6.5 8.5h4" />
                  {!zoomed && <path d="M8.5 6.5v4" />}
                </svg>
              </IconButton>
              <IconButton variant="soft" aria-label={closeLabel} onClick={onClose}>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                >
                  <path d="M5 5l10 10M15 5L5 15" />
                </svg>
              </IconButton>
            </div>
          </header>

          <div className="lt-lightbox-body" data-slot="lt-lightbox-body">
            {count > 1 && (
              <IconButton
                variant="soft"
                className="lt-lightbox-nav lt-lightbox-prev"
                aria-label={prevLabel}
                onClick={() => step(-1)}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12.5 4.5 7 10l5.5 5.5" />
                </svg>
              </IconButton>
            )}
            <div
              className="lt-lightbox-stage lt-scroll-area"
              data-slot="lt-lightbox-stage"
              data-zoomed={zoomed ? 'true' : undefined}
            >
              <img
                src={activeItem.src}
                alt={activeItem.alt}
                className="lt-lightbox-img"
                data-slot="lt-lightbox-img"
                onClick={() => setZoomed((z) => !z)}
              />
            </div>
            {count > 1 && (
              <IconButton
                variant="soft"
                className="lt-lightbox-nav lt-lightbox-next"
                aria-label={nextLabel}
                onClick={() => step(1)}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M7.5 4.5 13 10l-5.5 5.5" />
                </svg>
              </IconButton>
            )}
          </div>
        </div>
      </dialog>
    </div>
  );
}

export interface MediaGridProps extends ComponentProps<'div'> {
  items: readonly MediaItem[];
  maxVisible?: number;
  columns?: 1 | 2 | 3;
  closeLabel?: string;
  prevLabel?: string;
  nextLabel?: string;
  zoomLabel?: string;
}

export function MediaGrid({
  items,
  maxVisible = 9,
  columns,
  closeLabel,
  prevLabel,
  nextLabel,
  zoomLabel,
  className,
  ...props
}: MediaGridProps) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  if (!items.length) return null;

  const visible = items.slice(0, Math.max(1, maxVisible));
  const overflow = items.length - visible.length;
  const resolvedCols =
    columns ?? (visible.length === 1 ? 1 : visible.length === 2 || visible.length === 4 ? 2 : 3);

  return (
    <>
      <div
        {...props}
        data-slot="lt-media-grid"
        data-columns={resolvedCols}
        className={cx('lt-media-grid', className)}
      >
        {visible.map((item, idx) => {
          const isLastWithOverflow = idx === visible.length - 1 && overflow > 0;
          return (
            <button
              key={`${item.src}-${idx}`}
              type="button"
              data-slot="lt-media-thumb"
              className="lt-media-thumb"
              aria-label={item.alt || `Preview image ${idx + 1}`}
              onClick={() => setActiveIdx(idx)}
            >
              <img
                src={item.thumbnailSrc ?? item.src}
                alt={item.alt}
                loading="lazy"
              />
              {isLastWithOverflow && (
                <span className="lt-media-overflow" data-numeric="true" aria-hidden="true">
                  +{overflow}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <ImageLightbox
        items={items}
        open={activeIdx !== null}
        index={activeIdx ?? 0}
        onIndexChange={setActiveIdx}
        onClose={() => setActiveIdx(null)}
        closeLabel={closeLabel}
        prevLabel={prevLabel}
        nextLabel={nextLabel}
        zoomLabel={zoomLabel}
      />
    </>
  );
}
