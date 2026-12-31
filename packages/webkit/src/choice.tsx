'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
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
  children: ReactNode;
  options: readonly ChoiceOption<T>[];
  value: T;
  onSelect: (value: T) => void;
}

function ChoiceDialog({ title, closeLabel, closeIcon, close, children }: {
  title: string; closeLabel: string; closeIcon?: ReactNode; close: () => void; children: ReactNode;
}) {
  const ref = useDialog();
  const heading = useId();
  return <div className="lt-dialog-layer" onClick={event => {
    if (event.target === event.currentTarget || event.target === ref.current) close();
  }}>
    <dialog ref={ref} className="lt-dialog lt-choice-dialog" aria-labelledby={heading} aria-modal="true"
      onCancel={event => { event.preventDefault(); close(); }}>
      <div className="lt-choice-panel">
        <div className="lt-choice-heading">
          <h2 id={heading}>{title}</h2>
          <button type="button" aria-label={closeLabel} onClick={close}>
            {closeIcon ?? <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none"
              stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M5 5l10 10M15 5L5 15" />
            </svg>}
          </button>
        </div>
        {children}
      </div>
    </dialog>
  </div>;
}

/** Enter, Space or Down opens at the selection. Up/Down wrap, Home/End jump,
 * Enter or Space selects, and Escape returns focus to the trigger. */
export function ChoiceMenu<T extends string>({ id, align = 'end', label, title, closeLabel, children,
  options, value, onSelect, checkIcon, closeIcon }: ChoiceMenuProps<T>) {
  const generated = useId();
  const menuId = id ?? generated;
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 760px)');
    function sync() {
      setCompact(media.matches);
      setOpen(false);
    }
    sync();
    media.addListener(sync);
    return () => media.removeListener(sync);
  }, []);

  useEffect(() => {
    if (!open) return;
    const selected = menu.current?.querySelector<HTMLButtonElement>('[aria-checked=true]')
      ?? menu.current?.querySelector('button');
    selected?.focus({ preventScroll: true });
    selected?.scrollIntoView({ block: 'nearest' });
    if (compact) return;
    function outside(event: PointerEvent) {
      if (!trigger.current?.parentElement?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open, compact]);

  function close() {
    setOpen(false);
    if (!compact) trigger.current?.focus({ preventScroll: true });
  }

  const choices = <div ref={menu} className="lt-choice-list" id={menuId} role="menu" aria-label={label}
    hidden={!open} onKeyDown={event => {
      const items = Array.from(event.currentTarget.querySelectorAll('button'));
      let index = items.indexOf(document.activeElement as HTMLButtonElement);
      switch (event.key) {
        case 'Escape': event.preventDefault(); close(); return;
        case 'ArrowDown': index++; break;
        case 'ArrowUp': index--; break;
        case 'Home': index = 0; break;
        case 'End': index = items.length - 1; break;
        default: return;
      }
      event.preventDefault();
      items[(index + items.length) % items.length].focus();
    }}>
    {options.map(option => {
      const checked = option.value === value;
      return <button key={option.value} type="button" lang={option.lang} dir={option.dir}
        role="menuitemradio" aria-checked={checked} tabIndex={compact && checked ? 0 : -1}
        onClick={() => { onSelect(option.value); close(); }}>
        {option.icon}{option.label}
        {checked && (checkIcon ?? <svg className="lt-choice-check" aria-hidden="true" width="16" height="16"
          viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8"
          strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 8l3.5 3.5L13.5 4" /></svg>)}
      </button>;
    })}
  </div>;

  return <div className="lt-choice-menu" data-align={align} onBlur={event => {
    if (!compact && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }}>
    <button ref={trigger} type="button" aria-haspopup={compact ? 'dialog' : 'menu'} aria-expanded={open}
      aria-controls={menuId} aria-label={label} title={label} disabled={!options.length}
      onClick={event => {
        if (compact) event.currentTarget.focus({ preventScroll: true });
        setOpen(!open);
      }} onKeyDown={event => {
        if (event.key === 'ArrowDown') { event.preventDefault(); setOpen(true); }
      }}>
      {children}
    </button>
    {compact && open
      ? <ChoiceDialog title={title} closeLabel={closeLabel} closeIcon={closeIcon} close={close}>{choices}</ChoiceDialog>
      : choices}
  </div>;
}
