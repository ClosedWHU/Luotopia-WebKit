'use client';

import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type RefObject,
} from 'react';

/* ── Cross-Subdomain Cookie + Storage Synced Preference Store (REG-WK-02) ── */

export interface PreferencePersistence<T extends string> {
  cookieName?: string;
  fallbackCookieNames?: readonly string[];
  cookieDomain?: string;
  normalize?: (raw: string) => T | undefined;
  resolveClientFallback?: () => T | undefined;
}

const memoryPrefs = new Map<string, string>();
const prefListeners = new Set<() => void>();
let storageListenerBound = false;

function emitPreferenceChange() {
  for (const listener of prefListeners) listener();
}

function ensureWindowStorageListener() {
  if (storageListenerBound || typeof window === 'undefined') return;
  storageListenerBound = true;
  window.addEventListener('storage', () => {
    emitPreferenceChange();
  });
}

export function readCookieValue(cookieName: string | undefined): string | undefined {
  if (!cookieName || typeof document === 'undefined') return undefined;
  const parts = document.cookie.split(/;\s*/);
  const prefix = `${cookieName}=`;
  const hit = parts.find((part) => part.startsWith(prefix));
  if (!hit) return undefined;
  try {
    return decodeURIComponent(hit.slice(prefix.length));
  } catch {
    return hit.slice(prefix.length);
  }
}

export function writeCookieValue(
  cookieName: string | undefined,
  value: string,
  cookieDomain?: string,
) {
  if (!cookieName || typeof document === 'undefined') return;
  const domainPart = cookieDomain ? `; Domain=${cookieDomain}` : '';
  const securePart =
    typeof location !== 'undefined' && location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${cookieName}=${encodeURIComponent(value)}; Path=/${domainPart}; Max-Age=31536000; SameSite=Lax${securePart}`;
}

export function usePreference<T extends string>(
  key: string | undefined,
  initial: T,
  options: readonly T[],
  persistence?: PreferencePersistence<T>,
) {
  const cookieName = persistence?.cookieName;
  const fallbackCookieNames = persistence?.fallbackCookieNames;
  const cookieDomain = persistence?.cookieDomain;
  const normalize = persistence?.normalize;
  const resolveClientFallback = persistence?.resolveClientFallback;
  const slotKey = key ?? (cookieName ? `cookie:${cookieName}` : undefined);

  const coerce = useCallback(
    (raw: string | null | undefined): T | undefined => {
      if (!raw) return undefined;
      if (normalize) {
        const mapped = normalize(raw);
        if (mapped && options.includes(mapped)) return mapped;
      }
      return options.find((opt) => opt === raw);
    },
    [normalize, options],
  );

  const subscribe = useCallback((onStoreChange: () => void) => {
    ensureWindowStorageListener();
    prefListeners.add(onStoreChange);
    return () => {
      prefListeners.delete(onStoreChange);
    };
  }, []);

  const getSnapshot = useCallback((): T => {
    if (typeof window === 'undefined') return initial;
    if (key) {
      try {
        const fromStorage = coerce(localStorage.getItem(key));
        if (fromStorage !== undefined) return fromStorage;
      } catch {
        /* Storage blocked; fall through to cookie / memory. */
      }
    }
    if (cookieName) {
      const fromCookie = coerce(readCookieValue(cookieName));
      if (fromCookie !== undefined) return fromCookie;
    }
    if (fallbackCookieNames) {
      for (const altCookie of fallbackCookieNames) {
        const fromAlt = coerce(readCookieValue(altCookie));
        if (fromAlt !== undefined) return fromAlt;
      }
    }
    if (slotKey) {
      const fromMem = coerce(memoryPrefs.get(slotKey));
      if (fromMem !== undefined) return fromMem;
    }
    if (resolveClientFallback) {
      const detected = coerce(resolveClientFallback());
      if (detected !== undefined) return detected;
    }
    return initial;
  }, [coerce, cookieName, fallbackCookieNames, initial, key, resolveClientFallback, slotKey]);

  const value = useSyncExternalStore(subscribe, getSnapshot, () => initial);

  const select = useCallback(
    (next: T) => {
      if (!options.includes(next)) return;
      if (slotKey) memoryPrefs.set(slotKey, next);
      if (key && typeof window !== 'undefined') {
        try {
          localStorage.setItem(key, next);
        } catch {
          /* Keep in-memory & cookie selection. */
        }
      }
      if (cookieName) {
        writeCookieValue(cookieName, next, cookieDomain);
      }
      emitPreferenceChange();
    },
    [cookieDomain, cookieName, key, options, slotKey],
  );

  return [value, select] as const;
}

/* ── Accessible Top-Layer Modal Dialog Lifecycle & Focus Restoration ── */

const dialogs: HTMLDialogElement[] = [];

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button',
  'input',
  'textarea',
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
    if (native) {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
      layer?.classList.add('lt-fallback-active');
    }
    dialogs.push(dialog);
    document.documentElement.classList.add('lt-dialog-open');
    window.dispatchEvent(new CustomEvent('lt-top-layer-change'));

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
      event.preventDefault();
      if (event.shiftKey) {
        const before = items.filter((item) =>
          Boolean(active.compareDocumentPosition(item) & Node.DOCUMENT_POSITION_PRECEDING),
        );
        (before[before.length - 1] ?? last).focus();
      } else {
        const after = items.find((item) =>
          Boolean(active.compareDocumentPosition(item) & Node.DOCUMENT_POSITION_FOLLOWING),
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
      const idx = dialogs.indexOf(dialog);
      if (idx !== -1) dialogs.splice(idx, 1);
      if (!dialogs.length) document.documentElement.classList.remove('lt-dialog-open');
      if (native && dialog.open) dialog.close();
      else dialog.removeAttribute('open');
      if (!native) layer?.classList.remove('lt-fallback-active');
      if (top && previous instanceof HTMLElement && previous.isConnected) {
        previous.focus({ preventScroll: true });
      }
    };
  }, [open]);
  return ref;
}

/* ── Top-Layer Portal & Viewport Collision Auto-Flip Positioning Engine ── */

export function getPortalContainer(anchor: HTMLElement | null): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  // Mount inside an open <dialog> when triggered from inside a modal so the browser's
  // modal inertness boundary never blocks pointer/keyboard interaction on the popup.
  const hostDialog = anchor?.closest('dialog[open]') as HTMLElement | null;
  return hostDialog ?? document.body;
}

export function syncManualPopover(el: HTMLElement | null, open: boolean) {
  if (!el) return;
  const pop = el as HTMLElement & {
    showPopover?: () => void;
    hidePopover?: () => void;
  };
  if (typeof pop.showPopover !== 'function') return;
  try {
    if (open) {
      if (!el.matches(':popover-open')) pop.showPopover();
    } else if (el.matches(':popover-open')) {
      pop.hidePopover?.();
    }
  } catch {
    /* Fallback to fixed z-index positioning. */
  }
}

export interface FloatingPositionOptions {
  align?: 'start' | 'end' | 'center';
  side?: 'bottom' | 'top';
  offset?: number;
  matchTriggerWidth?: boolean;
  viewportPadding?: number;
}

export interface FloatingPositionResult {
  style: CSSProperties;
  placedSide: 'bottom' | 'top';
  portalTarget: HTMLElement | null;
}

export function useFloatingPosition(
  triggerRef: RefObject<HTMLElement | null>,
  floatingRef: RefObject<HTMLElement | null>,
  open: boolean,
  options: FloatingPositionOptions = {},
): FloatingPositionResult {
  const {
    align = 'start',
    side = 'bottom',
    offset = 6,
    matchTriggerWidth = false,
    viewportPadding = 10,
  } = options;

  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);
  const [placedSide, setPlacedSide] = useState<'bottom' | 'top'>(side);
  const [style, setStyle] = useState<CSSProperties>({
    position: 'fixed',
    top: 0,
    left: 0,
    visibility: 'hidden',
  });

  useLayoutEffect(() => {
    if (!open) return;
    setPortalTarget(getPortalContainer(triggerRef.current));
  }, [open, triggerRef]);

  useLayoutEffect(() => {
    if (!open || !portalTarget) return;
    const floating = floatingRef.current;
    syncManualPopover(floating, true);

    const update = () => {
      const trigger = triggerRef.current;
      const panel = floatingRef.current;
      if (!trigger || !panel) return;

      const tRect = trigger.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const rtl = window.getComputedStyle(trigger).direction === 'rtl';

      const minWidth = matchTriggerWidth ? tRect.width : undefined;
      const measuredRect = panel.getBoundingClientRect();
      const panelWidth = Math.max(measuredRect.width || 0, minWidth || 0, 140);
      const naturalHeight = Math.max(panel.scrollHeight, measuredRect.height || 0, 48);

      const spaceBelow = vh - tRect.bottom - offset - viewportPadding;
      const spaceAbove = tRect.top - offset - viewportPadding;

      let nextSide: 'bottom' | 'top' = side;
      if (side === 'bottom' && naturalHeight > spaceBelow && spaceAbove > spaceBelow + 24) {
        nextSide = 'top';
      } else if (side === 'top' && naturalHeight > spaceAbove && spaceBelow > spaceAbove + 24) {
        nextSide = 'bottom';
      }
      const availableHeight = Math.max(
        136,
        Math.min(400, nextSide === 'bottom' ? spaceBelow : spaceAbove),
      );

      // Horizontal alignment with RTL mirroring and viewport collision auto-flip
      let physicalAlign: 'left' | 'right' | 'center' =
        align === 'center'
          ? 'center'
          : align === 'start'
            ? rtl
              ? 'right'
              : 'left'
            : rtl
              ? 'left'
              : 'right';

      let left =
        physicalAlign === 'center'
          ? tRect.left + tRect.width / 2 - panelWidth / 2
          : physicalAlign === 'left'
            ? tRect.left
            : tRect.right - panelWidth;

      if (physicalAlign === 'left' && left + panelWidth > vw - viewportPadding) {
        const flipped = tRect.right - panelWidth;
        if (flipped >= viewportPadding) left = flipped;
      } else if (physicalAlign === 'right' && left < viewportPadding) {
        const flipped = tRect.left;
        if (flipped + panelWidth <= vw - viewportPadding) left = flipped;
      }

      left = Math.max(
        viewportPadding,
        Math.min(left, Math.max(viewportPadding, vw - panelWidth - viewportPadding)),
      );

      const nextStyle: CSSProperties = {
        position: 'fixed',
        left: `${Math.round(left)}px`,
        minWidth: minWidth ? `${Math.round(minWidth)}px` : undefined,
        maxWidth: `calc(100vw - ${viewportPadding * 2}px)`,
        '--lt-floating-max-h': `${Math.round(availableHeight)}px`,
        visibility: 'visible',
      } as CSSProperties;

      if (nextSide === 'bottom') {
        nextStyle.top = `${Math.round(tRect.bottom + offset)}px`;
        nextStyle.bottom = 'auto';
      } else {
        nextStyle.bottom = `${Math.round(vh - tRect.top + offset)}px`;
        nextStyle.top = 'auto';
      }

      setPlacedSide(nextSide);
      setStyle(nextStyle);
    };

    update();
    const raf = window.requestAnimationFrame(update);
    window.addEventListener('resize', update, { passive: true });
    window.addEventListener('scroll', update, true);
    let ro: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined' && floating) {
      ro = new ResizeObserver(update);
      ro.observe(floating);
    }

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
      ro?.disconnect();
      syncManualPopover(floating, false);
    };
  }, [align, floatingRef, matchTriggerWidth, offset, open, portalTarget, side, triggerRef, viewportPadding]);

  return { style, placedSide, portalTarget };
}
