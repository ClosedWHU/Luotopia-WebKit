export { setupTabs } from './marketing-tabs.js';
export { setupImageLightbox } from './marketing-lightbox.js';
export { createHeightAnimator, setupDrawerGroup } from './marketing-drawers.js';

/*
 * The scene light.
 *
 * One pointer, every glass surface: each card is told where the light falls in
 * its own local percentages and which way its lit edge faces, so a cursor
 * sitting between two cards lights the near edge of both and each glint lands
 * where the cursor actually is. The aurora behind them already drifts on its
 * own; this is the half that answers the pointer.
 *
 * It used to be one `pointermove` listener per card, gated on `.lt-lift`,
 * which lit only the card under the cursor and left everything else — the two
 * big install/package panels on /download, every changelog card — permanently
 * at the resting corner. Hence "the background moves but the cards are lit
 * from a fixed lamp".
 *
 * Two things worth not "fixing" later:
 *
 * - The local coordinates are deliberately **not** clamped to 0-100%. A
 *   cursor 800px left of a card resolves to something like -260%, which puts
 *   the 480px glint entirely outside the box: distance falloff falls out of
 *   the geometry. Clamping to the box would pin the glint to the near edge and
 *   light every card on the page at full strength, and modulating the colour
 *   instead would need `color-mix()` (111+) to keep the theme tokens.
 * - Light responds to pointer input only. Scrolling does not animate gradient
 *   coordinates; CSS interpolation of these paint properties is deliberately
 *   absent. The blur, sheen and animated backdrop remain independent.
 */
export function setupGlassLight(signal: AbortSignal) {
  if (signal.aborted) return () => {};
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* Beyond this distance from a card's nearest edge the glint is outside the
   * box anyway and the edge wash is the only term left, so the card goes back
   * to its resting light instead of carrying a stale direction. Measured from
   * the edge rather than the centre: a panel spanning the viewport is "near"
   * wherever the cursor is along it. */
  const REACH = 1200;
  /* Keeps the percentages finite on a small card the cursor is far from. The
   * value is well past where the glint has left the box. */
  const CLAMP = 1000;

  let surfaces: HTMLElement[] = [];
  let frame = 0;
  let scanFrame = 0;
  let pointerX = 0;
  let pointerY = 0;
  let pointerActive = false;
  const lit = new Map<HTMLElement, string>();
  const visible = new Set<HTMLElement>();
  let visibility: IntersectionObserver | undefined;

  const scan = () => {
    const next = Array.from(document.querySelectorAll<HTMLElement>(".glass"));
    const membership = new Set(next);
    for (const surface of surfaces) {
      if (membership.has(surface)) continue;
      visibility?.unobserve(surface);
      visible.delete(surface);
      unlight(surface);
    }
    const previous = new Set(surfaces);
    for (const surface of next) {
      if (previous.has(surface)) continue;
      if (visibility) visibility.observe(surface);
      else visible.add(surface);
    }
    surfaces = next;
  };

  const unlight = (surface: HTMLElement) => {
    if (!lit.has(surface)) return;
    surface.style.removeProperty("--lt-light-x");
    surface.style.removeProperty("--lt-light-y");
    surface.style.removeProperty("--lt-light-angle");
    lit.delete(surface);
  };

  const rest = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    surfaces.forEach(unlight);
  };

  const paint = () => {
    frame = 0;
    if (!visible.size || !pointerActive || !fine.matches || motion.matches) return;
    const clamp = (value: number) => Math.max(-CLAMP, Math.min(CLAMP, value));
    /* Every rect first, then every write. Interleaving them would invalidate
     * style on the first write and force a reflow on the second read — twenty
     * cards is twenty reflows a frame instead of one. */
    const targets = Array.from(visible);
    const rects = targets.map((surface) => surface.getBoundingClientRect());
    for (let i = 0; i < targets.length; i++) {
      const rect = rects[i];
      const surface = targets[i];
      if (!rect.width || !rect.height) continue;
      if (rect.bottom < 0 || rect.top > window.innerHeight || rect.right < 0 || rect.left > window.innerWidth) {
        unlight(surface);
        continue;
      }
      const dx = pointerX - (rect.left + rect.width / 2);
      const dy = pointerY - (rect.top + rect.height / 2);
      const nearest = Math.max(
        Math.abs(dx) - rect.width / 2,
        Math.abs(dy) - rect.height / 2,
        0,
      );
      if (nearest > REACH) {
        unlight(surface);
        continue;
      }
      // A 480px soft glint has no visible subpixel detail. Quantize in CSS
      // pixels (not percentages, which vary with panel size) so tiny pointer
      // jitter does not repaint every visible glass panel. Cache below still
      // compares the complete light, including its edge direction.
      const localX = Math.round((pointerX - rect.left) / 4) * 4;
      const localY = Math.round((pointerY - rect.top) / 4) * 4;
      const x = clamp((localX / rect.width) * 100);
      const y = clamp((localY / rect.height) * 100);
      /* 0deg is up and turns clockwise, and a gradient's bright start is the
       * side *opposite* its angle — so point away from the cursor to light the
       * edge facing it. `atan2(dx, -dy)` is the CSS convention (y down on
       * screen, y up in the angle space); the half turn is the flip. */
      const angle = ((Math.atan2(dx, -dy) * 180) / Math.PI + 540) % 360;
      const lightX = `${x.toFixed(2)}%`;
      const lightY = `${y.toFixed(2)}%`;
      const lightAngle = `${Math.round(angle / 2) * 2}deg`;
      const value = `${lightX},${lightY},${lightAngle}`;
      if (lit.get(surface) === value) continue;
      lit.set(surface, value);
      surface.style.setProperty("--lt-light-x", lightX);
      surface.style.setProperty("--lt-light-y", lightY);
      surface.style.setProperty("--lt-light-angle", lightAngle);
    }
  };

  const schedule = () => {
    if (frame || !pointerActive || !fine.matches || motion.matches) return;
    frame = requestAnimationFrame(paint);
  };

  const onMove = (event: PointerEvent) => {
    if (!fine.matches || motion.matches || event.pointerType === "touch") return;
    // Scrolling can dispatch a synthetic pointermove as content changes under
    // a stationary cursor. It is not new lighting input.
    if (event.clientX === pointerX && event.clientY === pointerY) return;
    pointerActive = true;
    pointerX = event.clientX;
    pointerY = event.clientY;
    schedule();
  };

  /* The pointer leaving the window: `pointerout` with no `relatedTarget` is
   * the reliable spelling, since `pointerleave` does not bubble and its target
   * is whatever element the cursor happened to be over. */
  const onOut = (event: PointerEvent) => {
    if (event.relatedTarget || event.pointerType === "touch") return;
    pointerActive = false;
    rest();
  };

  if ("IntersectionObserver" in window) {
    visibility = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const surface = entry.target as HTMLElement;
        if (entry.isIntersecting) visible.add(surface);
        else visible.delete(surface);
      }
    });
  }
  scan();
  // Chrome 66 supports AbortSignal, but ignores it in listener options.
  document.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerout", onOut, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  window.addEventListener("blur", rest);
  for (const query of [motion, fine]) {
    if (typeof query.addEventListener === 'function') query.addEventListener('change', rest);
    else query.addListener(rest);
  }

  /* The changelog's release cards are built at runtime, and a NodeList taken
   * at setup never sees them. Re-scan when the tree changes, coalesced to one
   * pass per frame — the notes inject a lot of HTML in one go. */
  let observer: MutationObserver | undefined;
  if ("MutationObserver" in window) {
    observer = new MutationObserver(() => {
      if (scanFrame) return;
      scanFrame = requestAnimationFrame(() => {
        scanFrame = 0;
        scan();
        schedule();
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function dispose() {
    signal.removeEventListener('abort', dispose);
    document.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerout', onOut);
    window.removeEventListener('resize', schedule);
    window.removeEventListener('blur', rest);
    for (const query of [motion, fine]) {
      if (typeof query.removeEventListener === 'function') query.removeEventListener('change', rest);
      else query.removeListener(rest);
    }
    cancelAnimationFrame(frame);
    cancelAnimationFrame(scanFrame);
    frame = 0;
    scanFrame = 0;
    observer?.disconnect();
    observer = undefined;
    visibility?.disconnect();
    visible.clear();
    surfaces.forEach(unlight);
    lit.clear();
    surfaces = [];
  }
  signal.addEventListener('abort', dispose);
  return dispose;
}

export function setupReveals(reduceMotion: boolean) {
  let revealObserver: IntersectionObserver | undefined;
  const revealables = document.querySelectorAll<HTMLElement>(".lt-reveal, .lt-reveal-lift");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealables.forEach((el) => (el.dataset.revealed = "true"));
    return () => {};
  }

  const canScroll = document.documentElement.scrollHeight > window.innerHeight + 16;
  revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        (entry.target as HTMLElement).dataset.revealed = "true";
        revealObserver?.unobserve(entry.target);
      }
    },
    { rootMargin: canScroll ? "0px 0px -8% 0px" : "0px", threshold: 0 },
  );

  revealables.forEach((el) => {
    if (el.dataset.revealed === "true") return;
    revealObserver?.observe(el);
  });
  return () => revealObserver?.disconnect();
}
