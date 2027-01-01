'use client';

import { useLayoutEffect, useRef, useState } from 'react';

export function usePreference<T extends string>(
  key: string | undefined,
  initial: T,
  options: readonly T[],
) {
  const [value, setValue] = useState<string>(initial);
  useLayoutEffect(() => {
    if (!key) return;
    try {
      setValue(localStorage.getItem(key) ?? initial);
    } catch {
      setValue(initial);
    }
    function sync(event: StorageEvent) {
      if (event.key === key || event.key === null) setValue(event.newValue ?? initial);
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [key, initial]);

  function select(next: T) {
    if (!options.includes(next)) return;
    setValue(next);
    if (key) {
      try {
        localStorage.setItem(key, next);
      } catch {
        /* Keep the in-memory selection. */
      }
    }
  }
  return [options.find((option) => option === value) ?? initial, select] as const;
}

const dialogs: HTMLDialogElement[] = [];

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button',
  'input',
  'select',
  'textarea',
  'details:not([disabled]) > summary:first-of-type',
  '[tabindex]',
  '[contenteditable=true]',
].join(',');

export function useDialog(open = true) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    const previous = document.activeElement;
    const native = typeof dialog.showModal === 'function';
    const layer = dialog.closest('.lt-dialog-layer');
    if (native) dialog.showModal();
    else {
      dialog.setAttribute('open', '');
      layer?.classList.add('lt-fallback-active');
    }
    dialogs.push(dialog);
    document.documentElement.classList.add('lt-dialog-open');

    const targets = () =>
      Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (el) => el.tabIndex >= 0 && !el.matches(':disabled') && el.getClientRects().length > 0,
      );

    const initial = dialog.querySelector<HTMLElement>('[data-autofocus]:not(:disabled)');
    if (initial) initial.focus();
    else if (!native) (targets()[0] ?? dialog).focus();

    const keepFocus = (event: FocusEvent) => {
      if (
        !native &&
        dialogs[dialogs.length - 1] === dialog &&
        !dialog.contains(event.target as Node)
      ) {
        targets()[0]?.focus();
      }
    };
    const keyboard = (event: KeyboardEvent) => {
      if (dialogs[dialogs.length - 1] !== dialog || event.defaultPrevented) return;
      if (!native && event.key === 'Escape') {
        event.preventDefault();
        dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
      }
      if (event.key !== 'Tab') return;
      const items = targets();
      const first = items[0];
      const last = items[items.length - 1];
      if (!first) {
        event.preventDefault();
        return;
      }
      const active = document.activeElement as HTMLElement | null;
      if (!active || !dialog.contains(active)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
        return;
      }
      if (items.includes(active)) {
        if (active === (event.shiftKey ? first : last)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
        return;
      }
      // Active element is inside dialog with tabIndex={-1} (e.g. roving menuitemradio):
      // advance to the next/previous tabbable item in DOM order, wrapping cleanly.
      event.preventDefault();
      if (event.shiftKey) {
        const before = items.filter(
          (item) => Boolean(active.compareDocumentPosition(item) & Node.DOCUMENT_POSITION_PRECEDING),
        );
        (before[before.length - 1] ?? last).focus();
      } else {
        const after = items.find(
          (item) => Boolean(active.compareDocumentPosition(item) & Node.DOCUMENT_POSITION_FOLLOWING),
        );
        (after ?? first).focus();
      }
    };
    document.addEventListener('focusin', keepFocus);
    document.addEventListener('keydown', keyboard);
    return () => {
      document.removeEventListener('focusin', keepFocus);
      document.removeEventListener('keydown', keyboard);
      const top = dialogs[dialogs.length - 1] === dialog;
      dialogs.splice(dialogs.indexOf(dialog), 1);
      if (!dialogs.length) document.documentElement.classList.remove('lt-dialog-open');
      if (native && dialog.open) dialog.close();
      else dialog.removeAttribute('open');
      if (!native) layer?.classList.remove('lt-fallback-active');
      if (top && previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, [open]);
  return ref;
}
