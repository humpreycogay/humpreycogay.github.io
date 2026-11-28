// Builds the desktop icons from the registry and handles rubber-band selection.
import { items, iconHTML } from "./registry.js?v=53";

export function renderDesktop(desktop) {
  let index = 0;
  desktop.querySelectorAll("[data-icons]").forEach((grid) => {
    const group = items.filter((item) => item.group === grid.dataset.icons);
    grid.innerHTML = group.map((item) => iconHTML(item, index++)).join("");
  });
  // A stray double-click on an icon should not select its label.
  desktop.querySelectorAll(".desktop-icon").forEach((icon) => icon.addEventListener("dblclick", (event) => event.preventDefault()));
}

// Drag on the bare desktop to draw a box; icons it touches are selected. Enter opens them.
// With the Orbit ring wallpaper a plain drag steers the ring (wallpaper.js), so use Shift+drag.
export function initSelection(desktop) {
  const icons = () => [...desktop.querySelectorAll(".desktop-icon")].filter((icon) => icon.offsetParent);
  const clear = () => desktop.querySelectorAll(".desktop-icon.is-selected").forEach((icon) => icon.classList.remove("is-selected"));
  let drag = null;

  desktop.addEventListener("pointerdown", (event) => {
    if (event.target !== desktop || event.button !== 0 || event.pointerType !== "mouse" || matchMedia("(max-width: 720px)").matches) return;
    if (desktop.dataset.wallpaper === "orbit" && !event.shiftKey) return;
    clear();
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, box: null };
  });
  window.addEventListener("pointermove", (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const left = Math.min(drag.x, event.clientX); const top = Math.min(drag.y, event.clientY);
    const width = Math.abs(event.clientX - drag.x); const height = Math.abs(event.clientY - drag.y);
    if (!drag.box) {
      if (width + height < 6) return;
      drag.box = document.createElement("div");
      drag.box.className = "selection-box";
      desktop.append(drag.box);
    }
    Object.assign(drag.box.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` });
    icons().forEach((icon) => {
      const rect = icon.getBoundingClientRect();
      icon.classList.toggle("is-selected", rect.left < left + width && rect.right > left && rect.top < top + height && rect.bottom > top);
    });
  });
  const end = (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    drag.box?.remove();
    drag = null;
  };
  window.addEventListener("pointerup", end);
  window.addEventListener("pointercancel", end);
  document.addEventListener("keydown", (event) => {
    const selected = desktop.querySelectorAll(".desktop-icon.is-selected");
    if (!selected.length) return;
    if (event.key === "Escape") clear();
    else if (event.key === "Enter" && !event.target.closest("input, textarea, button, a, .app-window")) { event.preventDefault(); selected.forEach((icon) => icon.click()); clear(); }
  });
}
