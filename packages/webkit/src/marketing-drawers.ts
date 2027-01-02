import { MARKETING_DURATION_MS, MARKETING_EASE } from "@closedwhu/luotopia-tokens";

const HEIGHT_MS = MARKETING_DURATION_MS.moderate;
const HEIGHT_EASE = MARKETING_EASE.emphasized;

function clearHeight(el: HTMLElement) {
  el.style.transition = "";
  el.style.maxHeight = "";
  el.style.overflow = "";
}

export function createHeightAnimator(signal: AbortSignal) {
  const timers = new Map<HTMLElement, number>();
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  if (!signal.aborted) {
    signal.addEventListener("abort", () => {
      timers.forEach((timer, el) => {
        window.clearTimeout(timer);
        clearHeight(el);
      });
      timers.clear();
    }, { once: true });
  }

  return function animateHeight(
    el: HTMLElement,
    fromPx: number,
    toPx: number | null,
    onDone?: (() => void) | null,
  ) {
    if (signal.aborted) return;
    const pending = timers.get(el);
    if (pending !== undefined) window.clearTimeout(pending);
    const settle = () => {
      timers.delete(el);
      clearHeight(el);
      onDone?.();
    };
    const to = toPx === null ? el.scrollHeight : toPx;
    if (reducedMotion?.matches || Math.abs(to - fromPx) < 1) {
      settle();
      return;
    }

    el.style.overflow = "hidden";
    el.style.transition = "none";
    el.style.maxHeight = `${fromPx}px`;
    // Commit the measured start height before enabling the transition.
    void el.offsetHeight;
    el.style.transition = `max-height ${HEIGHT_MS}ms ${HEIGHT_EASE}`;
    el.style.maxHeight = `${to}px`;
    // Detached elements can miss transitionend. Only the latest call may settle.
    timers.set(el, window.setTimeout(settle, HEIGHT_MS + 60));
  };
}

export function setupDrawerGroup(
  group: HTMLElement,
  animateHeight: ReturnType<typeof createHeightAnimator>,
  signal: AbortSignal,
) {
  if (signal.aborted) return;
  const openDrawers = () => Array.from(group.querySelectorAll<HTMLDetailsElement>("details.lt-dl-drawer[open]"))
    .filter((drawer) => drawer.closest("[data-drawer-group]") === group);
  let current: HTMLDetailsElement | null = openDrawers()[0] ?? null;

  function closeDrawer(drawer: HTMLDetailsElement) {
    const body = drawer.querySelector<HTMLElement>(".lt-dl-drawer-body");
    if (!body) {
      drawer.open = false;
      return;
    }
    animateHeight(body, body.getBoundingClientRect().height, 0, () => {
      drawer.open = false;
    });
  }

  // An earlier opening may finish after another click. Keep the latest selection.
  function closeOthers() {
    for (const drawer of openDrawers()) {
      if (drawer !== current) closeDrawer(drawer);
    }
  }

  function click(event: MouseEvent) {
    if (!(event.target instanceof Element)) return;
    const head = event.target.closest("summary.lt-dl-drawer-head");
    if (!head || head.closest("[data-drawer-group]") !== group) return;
    const drawer = head.closest<HTMLDetailsElement>("details.lt-dl-drawer");
    if (!drawer) return;
    event.preventDefault();
    if (drawer.open && current === drawer) {
      if (current === drawer) current = null;
      closeDrawer(drawer);
      return;
    }
    const body = drawer.querySelector<HTMLElement>(".lt-dl-drawer-body");
    const from = drawer.open && body ? body.getBoundingClientRect().height : 0;
    current = drawer;
    drawer.open = true;
    if (body) animateHeight(body, from, null, closeOthers);
    else closeOthers();
  }

  group.addEventListener("click", click);
  signal.addEventListener("abort", () => group.removeEventListener("click", click), { once: true });
}
