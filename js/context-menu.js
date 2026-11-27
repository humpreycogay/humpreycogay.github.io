// A small menu for the desktop background: right-click, or press and hold on touch screens.
let menu = null;

export function closeMenu() { menu?.remove(); menu = null; }

export function showMenu(x, y, entries) {
  closeMenu();
  menu = document.createElement("div");
  menu.className = "context-menu";
  menu.setAttribute("role", "menu");
  entries.forEach((entry) => {
    if (entry === "-") { menu.append(document.createElement("hr")); return; }
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("role", "menuitem");
    const label = document.createElement("span");
    label.textContent = entry.label;
    button.append(label);
    if (entry.detail) { const detail = document.createElement("small"); detail.textContent = entry.detail; button.append(detail); }
    button.addEventListener("click", () => { closeMenu(); entry.run(); });
    menu.append(button);
  });
  document.body.append(menu);
  const rect = menu.getBoundingClientRect();
  menu.style.left = `${Math.max(8, Math.min(innerWidth - rect.width - 8, x))}px`;
  menu.style.top = `${Math.max(8, Math.min(innerHeight - rect.height - 8, y))}px`;
  menu.querySelector("button").focus({ preventScroll: true });
  menu.addEventListener("keydown", (event) => {
    const buttons = [...menu.querySelectorAll("button")];
    const index = buttons.indexOf(document.activeElement);
    if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); closeMenu(); }
    else if (event.key === "ArrowDown") { event.preventDefault(); buttons[(index + 1) % buttons.length].focus(); }
    else if (event.key === "ArrowUp") { event.preventDefault(); buttons[(index - 1 + buttons.length) % buttons.length].focus(); }
  });
}

export function initDesktopMenu({ desktop, entries }) {
  // Only the bare desktop gets the menu; windows, the dock and text fields keep the browser's own.
  const isBackground = (target) => !target.closest(".app-window, .dock, .launcher, .sticky-note, .context-menu, input, textarea, a, iframe");
  desktop.addEventListener("contextmenu", (event) => {
    if (!isBackground(event.target)) return;
    event.preventDefault();
    showMenu(event.clientX, event.clientY, entries({ x: event.clientX, y: event.clientY }));
  });
  let hold = 0;
  let start = null;
  desktop.addEventListener("touchstart", (event) => {
    if (event.touches.length !== 1 || !isBackground(event.target) || event.target.closest("button")) return;
    const touch = event.touches[0];
    start = { x: touch.clientX, y: touch.clientY };
    hold = setTimeout(() => showMenu(start.x, start.y, entries(start)), 560);
  }, { passive: true });
  desktop.addEventListener("touchmove", (event) => {
    const touch = event.touches[0];
    if (start && Math.hypot(touch.clientX - start.x, touch.clientY - start.y) > 10) clearTimeout(hold);
  }, { passive: true });
  ["touchend", "touchcancel"].forEach((type) => desktop.addEventListener(type, () => clearTimeout(hold), { passive: true }));
  document.addEventListener("pointerdown", (event) => { if (menu && !event.target.closest(".context-menu")) closeMenu(); });
  window.addEventListener("blur", closeMenu);
}
