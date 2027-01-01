export function setupTabs(
  root: HTMLElement,
  initialTab: HTMLButtonElement | null | undefined,
  signal: AbortSignal,
) {
  if (signal.aborted) return;
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[role=tab]')).filter(
    (tab) => tab.closest('[role=tablist]') === root,
  );
  if (!tabs.length) return;

  function select(selected: HTMLButtonElement, focus: boolean) {
    for (const tab of tabs) {
      const active = tab === selected;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      tab.classList.toggle('lt-inset-raised', active);
      tab.classList.toggle('text-primary', active);
      tab.classList.toggle('bg-transparent', !active);
      tab.classList.toggle('text-on-surface-variant', !active);
      const panel = root.ownerDocument.getElementById(tab.getAttribute('aria-controls')!);
      if (panel) panel.hidden = !active;
    }
    if (focus) selected.focus({ preventScroll: true });
  }

  select(initialTab && tabs.includes(initialTab) ? initialTab : tabs[0], false);
  tabs.forEach((tab, index) => {
    const click = () => select(tab, false);
    const keydown = (event: KeyboardEvent) => {
      const rtl = root.ownerDocument.defaultView?.getComputedStyle(root).direction === 'rtl';
      const forwardKey = rtl ? 'ArrowLeft' : 'ArrowRight';
      const backwardKey = rtl ? 'ArrowRight' : 'ArrowLeft';
      let next: number;
      if (event.key === forwardKey) next = (index + 1) % tabs.length;
      else if (event.key === backwardKey) next = (index + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault();
      select(tabs[next], true);
    };
    tab.addEventListener('click', click);
    tab.addEventListener('keydown', keydown);
    signal.addEventListener(
      'abort',
      () => {
        tab.removeEventListener('click', click);
        tab.removeEventListener('keydown', keydown);
      },
      { once: true },
    );
  });
}
