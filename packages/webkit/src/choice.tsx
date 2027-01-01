'use client';

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { cx } from './cx.js';
import { useDialog } from './hooks.js';

export interface ChoiceOption<T extends string> {
  value: T;
  label: string;
  lang?: string;
  dir?: 'ltr' | 'rtl' | 'auto';
  icon?: ReactNode;
}

export interface ChoiceMenuProps<T extends string> {
  id?: string;
  align?: 'start' | 'end';
  label: string;
  title: string;
  closeLabel: string;
  closeIcon?: ReactNode;
  checkIcon?: ReactNode;
  className?: string;
  children: ReactNode;
  options: readonly ChoiceOption<T>[];
  value: T;
  onSelect: (value: T) => void;
}

function ChoiceDialog({
  title,
  closeLabel,
  closeIcon,
  close,
  children,
}: {
  title: string;
  closeLabel: string;
  closeIcon?: ReactNode;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useDialog();
  const heading = useId();
  return (
    <div
      className="lt-dialog-layer"
      data-slot="lt-choice-dialog-layer"
      onClick={(event) => {
        if (event.target === event.currentTarget || event.target === ref.current) close();
      }}
    >
      <dialog
        ref={ref}
        data-slot="lt-choice-dialog"
        className="lt-dialog lt-choice-dialog"
        aria-labelledby={heading}
        aria-modal="true"
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
      >
        <div className="lt-choice-panel" data-slot="lt-choice-panel">
          <div className="lt-choice-heading" data-slot="lt-choice-heading">
            <h2 id={heading}>{title}</h2>
            <button
              type="button"
              className="lt-choice-close"
              data-slot="lt-choice-close"
              aria-label={closeLabel}
              onClick={close}
            >
              {closeIcon ?? (
                <svg
                  aria-hidden="true"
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
              )}
            </button>
          </div>
          {children}
        </div>
      </dialog>
    </div>
  );
}

/** Enter, Space, Down or Up opens at the selection. Up/Down wrap, Home/End jump,
 * Enter or Space selects, and Escape returns focus to the trigger. */
export function ChoiceMenu<T extends string>({
  id,
  align = 'end',
  label,
  title,
  closeLabel,
  className,
  children,
  options,
  value,
  onSelect,
  checkIcon,
  closeIcon,
}: ChoiceMenuProps<T>) {
  const generated = useId();
  const menuId = id ?? generated;
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const [openEdge, setOpenEdge] = useState<'selected' | 'last'>('selected');
  const [effectiveAlign, setEffectiveAlign] = useState<'start' | 'end'>(align);
  const [placedAbove, setPlacedAbove] = useState(false);
  const [maxListHeight, setMaxListHeight] = useState<number | undefined>(undefined);
  const rootRef = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const popover = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setEffectiveAlign(align);
  }, [align]);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 760px)');
    function sync() {
      setCompact(media.matches);
      setOpen(false);
    }
    sync();
    if (media.addEventListener) {
      media.addEventListener('change', sync);
      return () => media.removeEventListener('change', sync);
    }
    media.addListener(sync);
    return () => media.removeListener(sync);
  }, []);

  // REG-WK-12 & FND-27: Viewport horizontal & vertical collision auto-flip
  useLayoutEffect(() => {
    if (!open || compact) return;
    const measure = () => {
      const btn = trigger.current;
      const panel = popover.current;
      if (!btn || !panel) return;
      const tRect = btn.getBoundingClientRect();
      const pRect = panel.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const rtl = window.getComputedStyle(btn).direction === 'rtl';
      const width = Math.max(pRect.width, 184);
      const height = Math.max(panel.scrollHeight, pRect.height, 80);

      let nextAlign: 'start' | 'end' = align;
      const startOverflows = rtl ? tRect.right - width < 10 : tRect.left + width > vw - 10;
      const endOverflows = rtl ? tRect.left + width > vw - 10 : tRect.right - width < 10;
      if (align === 'start' && startOverflows && !endOverflows) nextAlign = 'end';
      else if (align === 'end' && endOverflows && !startOverflows) nextAlign = 'start';

      const spaceBelow = vh - tRect.bottom - 16;
      const spaceAbove = tRect.top - 16;
      const flipTop = height > spaceBelow && spaceAbove > spaceBelow + 24;
      setEffectiveAlign(nextAlign);
      setPlacedAbove(flipTop);
      setMaxListHeight(Math.max(140, Math.min(380, flipTop ? spaceAbove : spaceBelow)));
    };
    measure();
    window.addEventListener('resize', measure, { passive: true });
    return () => window.removeEventListener('resize', measure);
  }, [align, compact, open]);

  useEffect(() => {
    if (!open) return;
    const buttons = menu.current
      ? Array.from(menu.current.querySelectorAll<HTMLButtonElement>('button'))
      : [];
    const checked = menu.current?.querySelector<HTMLButtonElement>('[aria-checked=true]');
    const target =
      checked ?? (openEdge === 'last' ? buttons[buttons.length - 1] : buttons[0]);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'nearest' });
    if (compact) return;
    function outside(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open, compact, openEdge]);

  function close() {
    setOpen(false);
    if (!compact) trigger.current?.focus({ preventScroll: true });
  }

  const fallbackTabIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );

  const choices = (
    <div
      ref={menu}
      data-slot="lt-choice-list"
      className="lt-choice-list lt-scroll-area"
      id={menuId}
      role="menu"
      aria-label={label}
      hidden={!open}
      style={
        !compact && maxListHeight
          ? ({ maxHeight: `${Math.round(maxListHeight)}px` } as CSSProperties)
          : undefined
      }
      onKeyDown={(event) => {
        const items = Array.from(event.currentTarget.querySelectorAll('button'));
        if (!items.length) return;
        let index = items.indexOf(document.activeElement as HTMLButtonElement);
        switch (event.key) {
          case 'Escape':
            event.preventDefault();
            event.stopPropagation();
            close();
            return;
          case 'ArrowDown':
            index = index < 0 ? 0 : index + 1;
            break;
          case 'ArrowUp':
            index = index < 0 ? items.length - 1 : index - 1;
            break;
          case 'Home':
            index = 0;
            break;
          case 'End':
            index = items.length - 1;
            break;
          default:
            return;
        }
        event.preventDefault();
        items[(index + items.length) % items.length].focus();
      }}
    >
      {options.map((option, index) => {
        const checked = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            data-slot="lt-choice-item"
            lang={option.lang}
            dir={option.dir}
            role="menuitemradio"
            aria-checked={checked}
            tabIndex={compact && index === fallbackTabIndex ? 0 : -1}
            onClick={() => {
              onSelect(option.value);
              close();
            }}
          >
            {option.icon}
            <span className="lt-choice-item-label" data-slot="lt-choice-item-label">
              {option.label}
            </span>
            {checked &&
              (checkIcon ?? (
                <svg
                  className="lt-choice-check"
                  aria-hidden="true"
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M2.5 8l3.5 3.5L13.5 4" />
                </svg>
              ))}
          </button>
        );
      })}
    </div>
  );

  return (
    <div
      ref={rootRef}
      data-slot="lt-choice-menu"
      className={cx('lt-choice-menu', className)}
      data-align={effectiveAlign}
      data-side={placedAbove ? 'top' : 'bottom'}
      onBlur={(event) => {
        // REG-WK-12: Dragging the menu's own scrollbar fires blur with relatedTarget === null;
        // only close when focus genuinely moved to another DOM node outside this menu.
        if (
          !compact &&
          event.relatedTarget instanceof Node &&
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        data-slot="lt-choice-trigger"
        aria-haspopup={compact ? 'dialog' : 'menu'}
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={label}
        disabled={!options.length}
        onClick={(event) => {
          if (compact) event.currentTarget.focus({ preventScroll: true });
          setOpenEdge('selected');
          setOpen(!open);
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            setOpenEdge('selected');
            setOpen(true);
          } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setOpenEdge('last');
            setOpen(true);
          }
        }}
      >
        {children}
      </button>
      {compact && open ? (
        <ChoiceDialog title={title} closeLabel={closeLabel} closeIcon={closeIcon} close={close}>
          {choices}
        </ChoiceDialog>
      ) : (
        <div
          ref={popover}
          className="lt-choice-popover"
          data-slot="lt-choice-popover"
          hidden={!open}
        >
          {choices}
        </div>
      )}
    </div>
  );
}
