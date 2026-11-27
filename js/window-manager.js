// HumpsOS window manager.
// Windows grow from the icon that opened them, shrink back to the dock, snap to screen edges,
// glide when thrown, remember where they were, and can be driven from the keyboard.
// On phones they become full-height sheets that swipe down to close.
import { store } from "./store.js?v=52";

const MOBILE = matchMedia("(max-width: 720px)");
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)");
const SNAP_EDGE = 12;
const GAP = 6;

const controlIcons = {
  minimize: '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2.5 11h9"/></svg>',
  maximize: '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2.5 5.5v-3h3M11.5 8.5v3h-3M8.5 2.5h3v3M5.5 11.5h-3v-3"/></svg>',
  close: '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8"/></svg>'
};

export class WindowManager {
  constructor({ layer, taskbar, template, apps, tileFor }) {
    Object.assign(this, { layer, taskbar, template, apps, tileFor });
    this.windows = new Map();
    this.topZ = 20;
    this.cascade = 0;
    this.activeId = null;
    this.geometry = store.get("windows", {});
    this.preview = document.createElement("div");
    this.preview.className = "snap-preview";
    this.layer.append(this.preview);
    window.addEventListener("resize", () => this.keepWindowsVisible());
    document.addEventListener("keydown", (event) => this.onKeydown(event));
    document.addEventListener("keyup", (event) => { if (event.key === "Alt") this.commitSwitcher(); });
  }

  get bounds() { return { width: this.layer.clientWidth, height: this.layer.clientHeight }; }
  emit(type, id) { document.dispatchEvent(new CustomEvent(`humpsos:window-${type}`, { detail: { id } })); }
  saveSession() { store.set("session", [...this.windows.keys()]); }
  saveGeometry(id) {
    const record = this.windows.get(id);
    if (!record || MOBILE.matches) return;
    const { element } = record;
    const base = record.restore ?? { left: element.offsetLeft, top: element.offsetTop, width: element.offsetWidth, height: element.offsetHeight };
    this.geometry[id] = { ...base, maximized: element.classList.contains("is-maximized") };
    store.set("windows", this.geometry);
  }

  open(id, { origin = null, restoring = false } = {}) {
    const existing = this.windows.get(id);
    if (existing) {
      if (existing.element.classList.contains("is-minimized")) this.restore(id); else this.focus(id);
      return existing.element;
    }
    const app = this.apps[id];
    if (!app) return null;

    const element = this.template.content.firstElementChild.cloneNode(true);
    element.dataset.app = id;
    element.setAttribute("aria-label", app.title);
    element.querySelector(".window-title").textContent = app.title;
    element.querySelector(".window-identity").insertAdjacentHTML("afterbegin", this.tileFor(id));
    element.querySelectorAll("[data-window-action]").forEach((button) => { button.innerHTML = controlIcons[button.dataset.windowAction]; });
    element.querySelector(".window-content").innerHTML = app.render();

    // Size and place: the saved spot if there is one, otherwise centred with a small cascade.
    const { width: boundsW, height: boundsH } = this.bounds;
    const saved = this.geometry[id];
    const width = Math.min(saved?.width ?? app.width ?? 820, boundsW - 2 * GAP);
    const height = Math.min(saved?.height ?? app.height ?? 600, boundsH - 2 * GAP);
    const offset = (this.cascade++ % 6) * 22;
    const left = saved?.left ?? (boundsW - width) / 2 + offset - 44;
    const top = saved?.top ?? Math.max(GAP, (boundsH - height) / 2.6) + offset;
    Object.assign(element.style, {
      width: `${width}px`,
      height: `${height}px`,
      left: `${Math.max(0, Math.min(boundsW - width, left))}px`,
      top: `${Math.max(0, Math.min(boundsH - height, top))}px`
    });
    if (saved?.maximized) element.classList.add("is-maximized");

    const taskButton = document.createElement("button");
    taskButton.type = "button";
    taskButton.className = "task-button";
    taskButton.title = app.shortTitle || app.title;
    taskButton.setAttribute("aria-label", `Show ${app.title}`);
    taskButton.innerHTML = this.tileFor(id);

    this.layer.append(element);
    this.taskbar.append(taskButton);
    const record = { element, taskButton, app, restore: null };
    this.windows.set(id, record);

    element.querySelector(".window-controls").addEventListener("click", (event) => {
      const action = event.target.closest("[data-window-action]")?.dataset.windowAction;
      if (action) this[action](id);
    });
    element.addEventListener("pointerdown", () => this.focus(id));
    element.addEventListener("focusin", () => { if (this.activeId !== id) this.focus(id); });
    taskButton.addEventListener("click", () => {
      if (element.classList.contains("is-minimized")) this.restore(id);
      else if (this.activeId === id) this.minimize(id);
      else this.focus(id);
    });

    this.makeDraggable(id);
    this.makeResizable(id);
    this.focus(id);
    app.init?.(element.querySelector(".window-content"), element);
    if (!restoring) {
      this.animateBetween(element, origin, "in");
      requestAnimationFrame(() => { if (!element.contains(document.activeElement)) element.focus({ preventScroll: true }); });
    }
    this.saveSession();
    this.emit("open", id);
    return element;
  }

  // Scale and move the window between its own rectangle and an origin (an icon or dock button).
  animateBetween(element, origin, direction) {
    if (REDUCED.matches || !element.animate) return Promise.resolve();
    const rect = element.getBoundingClientRect();
    let far;
    if (MOBILE.matches) far = { transform: `translateY(${rect.height}px)`, opacity: 1 };
    else {
      const from = origin?.getBoundingClientRect?.() ?? origin;
      if (from && from.width) {
        const dx = from.left + from.width / 2 - (rect.left + rect.width / 2);
        const dy = from.top + from.height / 2 - (rect.top + rect.height / 2);
        const scale = Math.max(.05, Math.min(.4, from.width / rect.width));
        far = { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: 0 };
      } else far = { transform: "translateY(14px) scale(.96)", opacity: 0 };
    }
    const near = { transform: "none", opacity: 1 };
    const animation = element.animate(direction === "in" ? [far, near] : [near, far], {
      duration: direction === "in" ? 300 : 210,
      easing: direction === "in" ? "cubic-bezier(.16, 1, .3, 1)" : "cubic-bezier(.5, 0, .8, .4)"
    });
    return animation.finished.catch(() => {});
  }

  focus(id) {
    const record = this.windows.get(id);
    if (!record) return;
    this.topZ += 1;
    record.element.style.zIndex = this.topZ;
    this.activeId = id;
    this.windows.forEach(({ element, taskButton }, key) => {
      element.classList.toggle("is-focused", key === id);
      taskButton.classList.toggle("is-active", key === id);
    });
  }

  focusTopmost() {
    let best = null;
    this.windows.forEach(({ element }, id) => {
      if (element.classList.contains("is-minimized") || element.classList.contains("is-closing")) return;
      if (!best || Number(element.style.zIndex) > Number(this.windows.get(best).element.style.zIndex)) best = id;
    });
    this.activeId = best;
    if (best) { this.focus(best); this.windows.get(best).element.focus({ preventScroll: true }); }
    else this.windows.forEach(({ element, taskButton }) => { element.classList.remove("is-focused"); taskButton.classList.remove("is-active"); });
  }

  async close(id) {
    const record = this.windows.get(id);
    if (!record || record.element.classList.contains("is-closing")) return;
    this.saveGeometry(id);
    record.element.classList.add("is-closing");
    await this.animateBetween(record.element, null, "out");
    record.element.remove();
    record.taskButton.remove();
    this.windows.delete(id);
    this.saveSession();
    this.focusTopmost();
    this.emit("close", id);
  }

  async minimize(id) {
    const record = this.windows.get(id);
    if (!record) return;
    await this.animateBetween(record.element, record.taskButton, "out");
    record.element.classList.add("is-minimized");
    record.taskButton.classList.remove("is-active");
    this.focusTopmost();
  }

  restore(id) {
    const record = this.windows.get(id);
    if (!record) return;
    record.element.classList.remove("is-minimized");
    this.focus(id);
    this.animateBetween(record.element, record.taskButton, "in");
    record.element.focus({ preventScroll: true });
  }

  maximize(id) {
    const record = this.windows.get(id);
    if (!record) return;
    this.settle(record.element);
    record.element.classList.toggle("is-maximized");
    this.focus(id);
    this.saveGeometry(id);
  }

  // Briefly animate left/top/width/height changes (snapping, maximising, keyboard moves).
  settle(element) {
    if (REDUCED.matches) return;
    element.classList.add("is-settling");
    clearTimeout(element.settleTimer);
    element.settleTimer = setTimeout(() => element.classList.remove("is-settling"), 300);
  }

  snapRect(zone) {
    const { width, height } = this.bounds;
    const half = (width - 3 * GAP) / 2;
    if (zone === "left") return { left: GAP, top: GAP, width: half, height: height - 2 * GAP };
    if (zone === "right") return { left: 2 * GAP + half, top: GAP, width: half, height: height - 2 * GAP };
    return { left: GAP, top: GAP, width: width - 2 * GAP, height: height - 2 * GAP };
  }

  // `from` is where the window sat before the drag began, so un-snapping returns it there.
  applySnap(id, zone, from) {
    const record = this.windows.get(id);
    const { element } = record;
    record.restore ??= from ?? { left: element.offsetLeft, top: element.offsetTop, width: element.offsetWidth, height: element.offsetHeight };
    this.settle(element);
    if (zone === "top") { element.classList.add("is-maximized"); this.saveGeometry(id); return; }
    const rect = this.snapRect(zone);
    Object.assign(element.style, { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` });
    element.dataset.snap = zone;
    this.saveGeometry(id);
  }

  showPreview(zone) {
    if (!zone) { this.preview.classList.remove("is-visible"); return; }
    const rect = this.snapRect(zone);
    Object.assign(this.preview.style, { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` });
    this.preview.classList.add("is-visible");
  }

  makeDraggable(id) {
    const record = this.windows.get(id);
    const { element } = record;
    const bar = element.querySelector(".window-titlebar");
    let drag = null;
    let glide = 0;

    const place = (x, y) => {
      const { width, height } = this.bounds;
      element.style.left = `${Math.max(0, Math.min(width - element.offsetWidth, x))}px`;
      element.style.top = `${Math.max(0, Math.min(height - 44, y))}px`;
    };

    bar.addEventListener("pointerdown", (event) => {
      if (event.target.closest("button") || event.button !== 0) return;
      cancelAnimationFrame(glide);
      const rect = element.getBoundingClientRect();
      drag = { id: event.pointerId, sx: event.clientX, sy: event.clientY, dx: event.clientX - rect.left, dy: event.clientY - rect.top, moving: false, samples: [], zone: null,
        from: { left: element.offsetLeft, top: element.offsetTop, width: element.offsetWidth, height: element.offsetHeight } };
      bar.setPointerCapture(event.pointerId);
    });

    bar.addEventListener("pointermove", (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      if (MOBILE.matches) {
        // Sheet: follow the finger downwards only.
        drag.offset = Math.max(0, event.clientY - drag.sy);
        if (drag.offset > 4) drag.moving = true;
        element.style.translate = `0 ${drag.offset}px`;
        return;
      }
      if (!drag.moving) {
        if (Math.hypot(event.clientX - drag.sx, event.clientY - drag.sy) < 4) return;
        drag.moving = true;
        element.classList.add("is-moving");
        // Dragging a maximised or snapped window pulls it back to its earlier size under the pointer.
        if (element.classList.contains("is-maximized") || element.dataset.snap) {
          const before = element.getBoundingClientRect();
          const ratio = (event.clientX - before.left) / before.width;
          const size = record.restore ?? { width: Math.min(record.app.width ?? 820, this.bounds.width - 40), height: Math.min(record.app.height ?? 600, this.bounds.height - 40) };
          element.classList.remove("is-maximized");
          delete element.dataset.snap;
          element.style.width = `${size.width}px`;
          element.style.height = `${size.height}px`;
          drag.dx = size.width * ratio;
          drag.dy = Math.min(drag.dy, 22);
          drag.from = null;
          record.restore = null;
        }
      }
      const layerRect = this.layer.getBoundingClientRect();
      place(event.clientX - drag.dx - layerRect.left, event.clientY - drag.dy - layerRect.top);
      drag.samples.push({ x: event.clientX, y: event.clientY, t: event.timeStamp });
      if (drag.samples.length > 5) drag.samples.shift();
      const zone = event.clientX <= SNAP_EDGE ? "left" : event.clientX >= innerWidth - SNAP_EDGE ? "right" : event.clientY <= SNAP_EDGE ? "top" : null;
      if (zone !== drag.zone) { drag.zone = zone; this.showPreview(zone); }
    });

    const end = (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      const finished = drag;
      drag = null;
      element.classList.remove("is-moving");
      if (MOBILE.matches) {
        if ((finished.offset ?? 0) > 110) { element.style.translate = ""; this.close(id); return; }
        element.style.transition = "translate .25s cubic-bezier(.16, 1, .3, 1)";
        element.style.translate = "";
        setTimeout(() => { element.style.transition = ""; }, 260);
        return;
      }
      if (!finished.moving) return;
      this.showPreview(null);
      if (finished.zone) { this.applySnap(id, finished.zone, finished.from); return; }
      // Throw: carry on in the release direction and ease to a stop.
      const first = finished.samples[0]; const last = finished.samples.at(-1);
      const dt = last && first ? last.t - first.t : 0;
      let vx = dt > 0 ? (last.x - first.x) / dt : 0;
      let vy = dt > 0 ? (last.y - first.y) / dt : 0;
      if (REDUCED.matches || event.timeStamp - (last?.t ?? 0) > 60 || Math.hypot(vx, vy) < .35) { this.saveGeometry(id); return; }
      let previous = performance.now();
      const step = (now) => {
        const elapsed = Math.min(32, now - previous); previous = now;
        place(element.offsetLeft + vx * elapsed, element.offsetTop + vy * elapsed);
        const decay = Math.pow(.992, elapsed);
        vx *= decay * .96; vy *= decay * .96;
        if (Math.hypot(vx, vy) > .03) glide = requestAnimationFrame(step); else this.saveGeometry(id);
      };
      glide = requestAnimationFrame(step);
    };
    bar.addEventListener("pointerup", end);
    bar.addEventListener("pointercancel", end);
    bar.addEventListener("dblclick", (event) => { if (!event.target.closest("button") && !MOBILE.matches) this.maximize(id); });
  }

  // Resizing from any edge or corner.
  makeResizable(id) {
    const record = this.windows.get(id);
    const { element } = record;
    const handles = document.createElement("div");
    handles.className = "window-resize-handles";
    handles.setAttribute("aria-hidden", "true");
    ["n", "e", "s", "w", "ne", "se", "sw", "nw"].forEach((dir) => {
      const handle = document.createElement("span");
      handle.className = `window-resize window-resize-${dir}`;
      handle.dataset.dir = dir;
      handles.append(handle);
    });
    element.append(handles);
    let resize = null;
    handles.addEventListener("pointerdown", (event) => {
      const dir = event.target.dataset?.dir;
      if (!dir || event.button !== 0 || element.classList.contains("is-maximized") || MOBILE.matches) return;
      event.preventDefault();
      this.focus(id);
      const style = getComputedStyle(element);
      resize = { dir, id: event.pointerId, sx: event.clientX, sy: event.clientY, left: element.offsetLeft, top: element.offsetTop, width: element.offsetWidth, height: element.offsetHeight, minW: parseFloat(style.minWidth) || 300, minH: parseFloat(style.minHeight) || 240 };
      event.target.setPointerCapture(event.pointerId);
      element.classList.add("is-resizing");
    });
    handles.addEventListener("pointermove", (event) => {
      if (!resize || event.pointerId !== resize.id) return;
      const r = resize; const dx = event.clientX - r.sx; const dy = event.clientY - r.sy;
      const { width: maxW, height: maxH } = this.bounds;
      let { left, top, width, height } = r;
      if (r.dir.includes("e")) width = Math.min(maxW - left, Math.max(r.minW, r.width + dx));
      if (r.dir.includes("s")) height = Math.min(maxH - top, Math.max(r.minH, r.height + dy));
      if (r.dir.includes("w")) { const right = r.left + r.width; left = Math.max(0, Math.min(right - r.minW, r.left + dx)); width = right - left; }
      if (r.dir.includes("n")) { const bottom = r.top + r.height; top = Math.max(0, Math.min(bottom - r.minH, r.top + dy)); height = bottom - top; }
      Object.assign(element.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` });
    });
    const end = (event) => {
      if (!resize || event.pointerId !== resize.id) return;
      resize = null;
      element.classList.remove("is-resizing");
      delete element.dataset.snap;
      record.restore = null;
      this.saveGeometry(id);
    };
    handles.addEventListener("pointerup", end);
    handles.addEventListener("pointercancel", end);
  }

  // Keyboard: Escape closes, Alt+arrows move, Alt+Shift+arrows resize, Alt+` switches windows.
  onKeydown(event) {
    if (event.altKey && event.code === "Backquote") { event.preventDefault(); this.cycleSwitcher(event.shiftKey ? -1 : 1); return; }
    const record = this.windows.get(this.activeId);
    if (!record || !record.element.contains(document.activeElement)) return;
    const { element } = record;
    if (event.key === "Escape" && !event.defaultPrevented) { event.preventDefault(); this.close(this.activeId); return; }
    const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (!event.altKey || !arrows[event.key] || MOBILE.matches || element.classList.contains("is-maximized")) return;
    event.preventDefault();
    const [dx, dy] = arrows[event.key].map((value) => value * 24);
    const { width, height } = this.bounds;
    this.settle(element);
    if (event.shiftKey) {
      element.style.width = `${Math.max(300, Math.min(width - element.offsetLeft, element.offsetWidth + dx))}px`;
      element.style.height = `${Math.max(240, Math.min(height - element.offsetTop, element.offsetHeight + dy))}px`;
    } else {
      element.style.left = `${Math.max(0, Math.min(width - element.offsetWidth, element.offsetLeft + dx))}px`;
      element.style.top = `${Math.max(0, Math.min(height - 44, element.offsetTop + dy))}px`;
    }
    delete element.dataset.snap;
    record.restore = null;
    this.saveGeometry(this.activeId);
  }

  cycleSwitcher(step) {
    const ids = [...this.windows.keys()].sort((a, b) => Number(this.windows.get(b).element.style.zIndex) - Number(this.windows.get(a).element.style.zIndex));
    if (!ids.length) return;
    if (!this.switcher) {
      this.switcher = document.createElement("div");
      this.switcher.className = "window-switcher";
      this.switcher.setAttribute("role", "status");
      this.switcherIds = ids;
      this.switcherIndex = 0;
      this.switcher.innerHTML = ids.map((id) => `<div class="window-switcher-item" data-id="${id}">${this.tileFor(id)}<span>${this.apps[id].shortTitle || this.apps[id].title}</span></div>`).join("");
      document.body.append(this.switcher);
    }
    this.switcherIndex = (this.switcherIndex + step + this.switcherIds.length) % this.switcherIds.length;
    this.switcher.querySelectorAll(".window-switcher-item").forEach((item, index) => item.classList.toggle("is-current", index === this.switcherIndex));
  }

  commitSwitcher() {
    if (!this.switcher) return;
    const id = this.switcherIds[this.switcherIndex];
    this.switcher.remove();
    this.switcher = null;
    if (this.windows.has(id)) this.open(id);
    this.windows.get(id)?.element.focus({ preventScroll: true });
  }

  keepWindowsVisible() {
    if (MOBILE.matches) return;
    const { width, height } = this.bounds;
    this.windows.forEach(({ element }, id) => {
      if (element.classList.contains("is-maximized")) return;
      if (element.dataset.snap) {
        const rect = this.snapRect(element.dataset.snap);
        Object.assign(element.style, { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` });
        return;
      }
      if (element.offsetWidth > width) element.style.width = `${width}px`;
      if (element.offsetHeight > height) element.style.height = `${height}px`;
      element.style.left = `${Math.max(0, Math.min(width - element.offsetWidth, element.offsetLeft))}px`;
      element.style.top = `${Math.max(0, Math.min(height - 44, element.offsetTop))}px`;
    });
  }
}
