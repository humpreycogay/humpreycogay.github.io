// Sticky notes on the desktop. One starter note ships with the site; visitors can add
// their own, which are saved in their browser only.
import { store } from "./store.js?v=54";

const MOBILE = matchMedia("(max-width: 720px)");

export function initNotes({ desktop }) {
  let notes = store.get("notes", null);
  if (!notes) notes = [{ id: "starter", starter: true }];
  const save = () => store.set("notes", notes);
  let topZ = 3;

  const clamp = (x, y, element) => {
    const dock = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--dock-space")) || 74;
    return {
      x: Math.round(Math.max(8, Math.min(innerWidth - element.offsetWidth - 8, x))),
      y: Math.round(Math.max(8, Math.min(innerHeight - dock - element.offsetHeight - 8, y)))
    };
  };
  const place = (element, note) => {
    if (MOBILE.matches) { element.style.left = ""; element.style.top = ""; return; }
    // The starter note sits under the widgets until it is moved. On short screens that would
    // cover the name, so it goes beside the widgets instead.
    const wanted = { x: note.x ?? innerWidth - Math.max(28, Math.min(80, innerWidth * .05)) - 214, y: note.y ?? 196 };
    if (note.starter && note.x === undefined) {
      // Layout offsets, because the desktop is still transformed while the intro plays.
      const heading = desktop.querySelector(".desktop-heading");
      const widgets = desktop.querySelector(".desktop-widgets");
      if (heading && widgets?.offsetWidth && wanted.y + element.offsetHeight + 16 > heading.offsetTop) { wanted.x = widgets.offsetLeft - element.offsetWidth - 18; wanted.y = 22; }
    }
    const spot = clamp(wanted.x, wanted.y, element);
    element.style.left = `${spot.x}px`;
    element.style.top = `${spot.y}px`;
  };

  function build(note) {
    const element = document.createElement("section");
    element.className = `sticky-note${note.starter ? " is-starter" : ""}`;
    element.dataset.note = note.id;
    element.style.setProperty("--tilt", `${note.tilt ?? -1.5}deg`);
    element.setAttribute("aria-label", note.starter ? "Note: start here" : "Sticky note");
    element.innerHTML = `<header class="sticky-note-bar"><span>${note.starter ? "Start here" : "Note"}</span><button type="button" aria-label="Delete this note">×</button></header>`;
    if (note.starter) {
      element.insertAdjacentHTML("beforeend", `<div class="sticky-note-body">
        <p>In a hurry? Quick look has the 30-second version.</p>
        <p>Not in a hurry? Something is crawling around this desktop. Try to catch it.</p>
        <p class="orbit-tip">Drag the empty desktop to steer the ring: up or down tilts it, left or right changes its speed. Shift+drag selects icons.</p>
        <button type="button" data-open="quicklook">Open Quick look</button></div>`);
    } else {
      const area = document.createElement("textarea");
      area.value = note.text ?? "";
      area.placeholder = "Write something…";
      area.setAttribute("aria-label", "Note text");
      area.addEventListener("input", () => { note.text = area.value; save(); });
      element.append(area);
    }
    desktop.append(element);
    place(element, note);

    element.querySelector(".sticky-note-bar button").addEventListener("click", () => {
      notes = notes.filter((item) => item !== note);
      save();
      element.remove();
    });
    const bar = element.querySelector(".sticky-note-bar");
    let drag = null;
    bar.addEventListener("pointerdown", (event) => {
      if (MOBILE.matches || event.button !== 0 || event.target.closest("button")) return;
      drag = { id: event.pointerId, dx: event.clientX - element.offsetLeft, dy: event.clientY - element.offsetTop };
      bar.setPointerCapture(event.pointerId);
      element.classList.add("is-dragging");
      element.style.zIndex = String(++topZ > 8 ? (topZ = 4) : topZ);
    });
    bar.addEventListener("pointermove", (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      const spot = clamp(event.clientX - drag.dx, event.clientY - drag.dy, element);
      element.style.left = `${spot.x}px`; element.style.top = `${spot.y}px`;
    });
    const end = (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      drag = null;
      element.classList.remove("is-dragging");
      note.x = element.offsetLeft; note.y = element.offsetTop;
      save();
    };
    bar.addEventListener("pointerup", end);
    bar.addEventListener("pointercancel", end);
    return element;
  }

  notes.forEach(build);
  const replace = () => notes.forEach((note) => { const element = desktop.querySelector(`[data-note="${note.id}"]`); if (element) place(element, note); });
  window.addEventListener("resize", replace);
  MOBILE.addEventListener("change", replace);

  return {
    add(x, y) {
      const note = { id: `n${Date.now()}`, text: "", x: (x ?? innerWidth / 2 - 107) + (notes.length % 4) * 14, y: (y ?? 150) + (notes.length % 4) * 14, tilt: [-2, 1.5, -1, 2][notes.length % 4] };
      notes.push(note);
      save();
      build(note).querySelector("textarea").focus();
    },
    // Tidy: put every note back to its default spot.
    reset() { notes.forEach((note) => { delete note.x; delete note.y; }); save(); replace(); }
  };
}
