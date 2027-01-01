type Point = { x: number; y: number };
type PageScroll = { start(): void; stop(): void; readonly isStopped: boolean };

// A second modal may open before the first one's queued close event arrives.
const locks = new WeakMap<Document, { count: number; overflow: string; resume?: PageScroll }>();

function lockScroll(doc: Document, controller?: PageScroll | null) {
  const active = locks.get(doc);
  if (active) {
    active.count++;
    return;
  }
  const style = doc.documentElement.style;
  locks.set(doc, {
    count: 1,
    overflow: style.overflow,
    resume: controller && !controller.isStopped ? controller : undefined,
  });
  style.overflow = "hidden";
  controller?.stop();
}

function unlockScroll(doc: Document) {
  const active = locks.get(doc);
  if (!active || --active.count > 0) return;
  locks.delete(doc);
  doc.documentElement.style.overflow = active.overflow;
  active.resume?.start();
}

export function setupImageLightbox(
  dialog: HTMLDialogElement,
  signal: AbortSignal,
  getScrollController?: () => PageScroll | null | undefined,
) {
  if (signal.aborted) return;
  const doc = dialog.ownerDocument;
  const view = doc.defaultView!;
  const preview = dialog.querySelector<HTMLImageElement>("[data-shot-preview]")!;
  const body = dialog.querySelector<HTMLElement>(".lt-shot-dialog-body")!;
  const stage = dialog.querySelector<HTMLElement>("[data-shot-stage]")!;
  const title = dialog.querySelector<HTMLElement>("[data-shot-title]")!;
  const zoom = dialog.querySelector<HTMLButtonElement>("[data-shot-zoom]");
  let trigger: HTMLAnchorElement | undefined;
  let scale: number | null = null;
  const pointers = new Map<number, Point>();
  let gestureStart: { distance: number; scale: number; anchor: Point } | null = null;
  let downOnBackdrop = false;
  let locked = false;

  const removers: (() => void)[] = [];
  function listen<K extends keyof HTMLElementEventMap>(
    element: HTMLElement,
    type: K,
    listener: (event: HTMLElementEventMap[K]) => void,
    options?: AddEventListenerOptions,
  ) {
    element.addEventListener(type, listener, options);
    removers.push(() => element.removeEventListener(type, listener, options));
  }

  function resetPointers() {
    const ids = Array.from(pointers.keys());
    pointers.clear();
    gestureStart = null;
    body.removeAttribute("data-dragging");
    for (const id of ids) {
      if (body.hasPointerCapture(id)) body.releasePointerCapture(id);
    }
  }

  function resize(requested: number | null, anchor?: Point, destination = anchor) {
    if (!dialog.open || !preview.naturalWidth) return;
    const bounds = body.getBoundingClientRect();
    const before = preview.getBoundingClientRect();
    const x = anchor?.x ?? bounds.left + body.clientWidth / 2;
    const y = anchor?.y ?? bounds.top + body.clientHeight / 2;
    const imageX = (x - before.left) / before.width;
    const imageY = (y - before.top) / before.height;
    const fit = Math.min(body.clientWidth / preview.naturalWidth, body.clientHeight / preview.naturalHeight, 1);
    const next = Math.max(fit, Math.min(4, requested ?? fit));
    scale = next > fit + 0.0001 ? next : null;
    const width = preview.naturalWidth * next;
    const height = preview.naturalHeight * next;
    stage.style.width = `${Math.max(body.clientWidth, width)}px`;
    stage.style.height = `${Math.max(body.clientHeight, height)}px`;
    preview.style.width = `${width}px`;
    preview.style.height = `${height}px`;
    dialog.dataset.zoomed = String(scale !== null);
    zoom?.setAttribute("aria-pressed", String(scale !== null));
    if (scale !== null && pointers.size) body.setAttribute("data-dragging", "");
    else body.removeAttribute("data-dragging");
    if (scale === null) {
      body.scrollLeft = 0;
      body.scrollTop = 0;
    } else {
      const after = preview.getBoundingClientRect();
      body.scrollLeft += after.left + imageX * width - (destination?.x ?? x);
      body.scrollTop += after.top + imageY * height - (destination?.y ?? y);
    }
  }

  function gesture() {
    const [a, b = a] = Array.from(pointers.values());
    return {
      center: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      distance: Math.hypot(a.x - b.x, a.y - b.y),
    };
  }

  // Rebase on every pointer change so a pinch can continue as a one-finger pan.
  function captureGesture() {
    gestureStart = null;
    if (!pointers.size || !preview.naturalWidth) return;
    const current = gesture();
    const box = preview.getBoundingClientRect();
    gestureStart = {
      distance: current.distance,
      scale: box.width / preview.naturalWidth,
      anchor: { x: (current.center.x - box.left) / box.width, y: (current.center.y - box.top) / box.height },
    };
  }

  listen(preview, "load", () => {
    resize(null);
    captureGesture();
  });
  listen(body, "wheel", (event) => {
    event.preventDefault();
    if (!preview.naturalWidth || !event.deltaY) return;
    resetPointers();
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? body.clientHeight : 1);
    const current = preview.getBoundingClientRect().width / preview.naturalWidth;
    resize(current * Math.exp(-delta * 0.002), { x: event.clientX, y: event.clientY });
  }, { passive: false });
  listen(dialog, "keydown", (event) => {
    if (!dialog.open || !preview.naturalWidth || event.metaKey || event.ctrlKey || event.altKey) return;
    const current = preview.getBoundingClientRect().width / preview.naturalWidth;
    if (event.key === "+" || event.key === "=") {
      event.preventDefault();
      resetPointers();
      resize(current * 1.25);
    } else if (event.key === "-" || event.key === "_") {
      event.preventDefault();
      resetPointers();
      resize(current / 1.25);
    } else if (event.key === "0") {
      event.preventDefault();
      resetPointers();
      resize(null);
    } else if (scale !== null) {
      const step = 48;
      if (event.key === "ArrowLeft") { event.preventDefault(); body.scrollLeft -= step; }
      else if (event.key === "ArrowRight") { event.preventDefault(); body.scrollLeft += step; }
      else if (event.key === "ArrowUp") { event.preventDefault(); body.scrollTop -= step; }
      else if (event.key === "ArrowDown") { event.preventDefault(); body.scrollTop += step; }
    }
  });
  listen(body, "pointerdown", (event) => {
    if (event.button !== 0 || (event.pointerType === "mouse" && scale === null)) return;
    event.preventDefault();
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    body.setPointerCapture(event.pointerId);
    captureGesture();
    if (scale !== null) body.setAttribute("data-dragging", "");
  });
  listen(body, "pointermove", (event) => {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (!gestureStart) return;
    const current = gesture();
    const box = preview.getBoundingClientRect();
    const start = gestureStart;
    const ratio = start.distance > 0 && current.distance > 0 ? current.distance / start.distance : 1;
    resize(start.scale * ratio, {
      x: box.left + start.anchor.x * box.width,
      y: box.top + start.anchor.y * box.height,
    }, current.center);
  });
  function releasePointer(event: PointerEvent) {
    if (!pointers.delete(event.pointerId)) return;
    if (!pointers.size) body.removeAttribute("data-dragging");
    if (body.hasPointerCapture(event.pointerId)) body.releasePointerCapture(event.pointerId);
    captureGesture();
  }
  listen(body, "pointerup", releasePointer);
  listen(body, "pointercancel", releasePointer);
  listen(body, "lostpointercapture", releasePointer);

  function unlock() {
    resetPointers();
    downOnBackdrop = false;
    if (!locked) return;
    locked = false;
    unlockScroll(doc);
  }

  doc.querySelectorAll<HTMLAnchorElement>("[data-image-lightbox]").forEach((link) => {
    if (link.dataset.imageLightbox !== dialog.id) return;
    listen(link, "click", (event) => {
      if (link.dataset.imageLightbox !== dialog.id || typeof dialog.showModal !== "function" || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      trigger = link;
      stage.removeAttribute("style");
      preview.removeAttribute("style");
      if (preview.src !== link.href) preview.src = link.href;
      preview.alt = link.closest("figure")?.querySelector("figcaption")?.textContent?.trim() || link.querySelector("img")?.alt || "";
      title.textContent = preview.alt;
      scale = null;
      delete dialog.dataset.zoomed;
      zoom?.setAttribute("aria-pressed", "false");
      dialog.showModal();
      resize(null);
      if (!locked && !signal.aborted && dialog.open) {
        locked = true;
        lockScroll(doc, getScrollController?.());
      }
    });
  });
  listen(dialog.querySelector<HTMLElement>("[data-shot-close]")!, "click", () => dialog.close());
  listen(dialog, "close", () => {
    if (dialog.open) return;
    unlock();
    if (!signal.aborted && trigger?.isConnected) trigger.focus({ preventScroll: true });
    trigger = undefined;
  });
  listen(dialog, "pointerdown", (event) => { downOnBackdrop = event.target === dialog; });
  listen(dialog, "click", (event) => {
    if (downOnBackdrop && event.target === dialog) dialog.close();
    downOnBackdrop = false;
  });
  if (zoom) listen(zoom, "click", () => {
    resetPointers();
    resize(scale === null ? 1 : null);
  });
  function onResize() {
    resetPointers();
    resize(scale);
  }
  view.addEventListener("resize", onResize);
  signal.addEventListener("abort", () => {
    view.removeEventListener("resize", onResize);
    for (const remove of removers) remove();
    if (dialog.open) dialog.close();
    unlock();
  }, { once: true });
}
