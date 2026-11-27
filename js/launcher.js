// The launcher: one panel that is both the app menu and search. Open it from the dock,
// with "/" or with Ctrl/Cmd+K. Type to filter projects, apps, links and commands.
import { items, tileHTML, svg } from "./registry.js?v=52";

const sections = [["projects", "Projects"], ["desk", "On this desktop"], ["tools", "Tools"], ["web", "Across the web"]];

export function initLauncher({ panel, buttons, commands, onOpen }) {
  const input = panel.querySelector("input");
  const results = panel.querySelector(".launcher-results");
  let rows = [];
  let current = -1;

  const isOpen = () => panel.classList.contains("is-open");
  const commandItems = () => commands().map((command, index) => ({ ...command, kind: "command", id: `command-${index}`, tile: "var(--surface-3)", glyphColor: "var(--ink)" }));
  const rowHTML = (item, index) => {
    const text = `<span class="launcher-row-text"><strong>${item.title}</strong><small>${item.hint ?? ""}</small></span>`;
    const tile = item.kind === "command" ? `<span class="icon-tile" style="--tile:${item.tile};--glyph:${item.glyphColor}" aria-hidden="true">${svg(item.glyph)}</span>` : tileHTML(item);
    if (item.kind === "link") return `<a class="launcher-row" role="option" data-index="${index}" href="${item.href}" target="_blank" rel="noopener noreferrer">${tile}${text}</a>`;
    return `<button class="launcher-row" role="option" type="button" data-index="${index}">${tile}${text}</button>`;
  };

  function render() {
    const query = input.value.trim().toLowerCase();
    const all = [...items, ...commandItems()];
    let html = "";
    rows = [];
    const list = (group) => `<div class="launcher-list">${group.map((item) => { rows.push(item); return rowHTML(item, rows.length - 1); }).join("")}</div>`;
    if (!query) {
      sections.forEach(([group, label]) => { html += `<section class="launcher-section"><h3>${label}</h3>${list(items.filter((item) => item.group === group))}</section>`; });
      html += `<section class="launcher-section"><h3>Commands</h3>${list(commandItems())}</section>`;
    } else {
      const words = query.split(/\s+/);
      const score = (item) => {
        const title = item.title.toLowerCase();
        const hay = `${title} ${item.hint ?? ""} ${item.keywords ?? ""} ${item.id}`.toLowerCase();
        if (!words.every((word) => hay.includes(word))) return -1;
        return title.startsWith(query) ? 3 : title.includes(query) ? 2 : 1;
      };
      const found = all.map((item) => [score(item), item]).filter(([value]) => value > 0).sort((a, b) => b[0] - a[0]).map(([, item]) => item);
      html = found.length ? `<section class="launcher-section">${list(found)}</section>` : `<p class="launcher-empty">Nothing matches “${input.value.trim().replace(/[<>&]/g, "")}”. Try a project name, “theme” or “wallpaper”.</p>`;
    }
    results.innerHTML = html;
    setCurrent(query && rows.length ? 0 : -1);
  }

  function setCurrent(index) {
    current = index;
    results.querySelectorAll(".launcher-row").forEach((row) => {
      const on = Number(row.dataset.index) === index;
      row.classList.toggle("is-current", on);
      row.setAttribute("aria-selected", String(on));
      if (on) row.scrollIntoView({ block: "nearest" });
    });
  }

  function activate(index, origin) {
    const item = rows[index];
    if (!item) return;
    close();
    if (item.kind === "command") item.run();
    else if (item.kind === "app") onOpen(item.id, origin);
    // Links are real anchors: the browser follows them on click.
  }

  function open() {
    if (isOpen()) return;
    panel.classList.add("is-open");
    panel.inert = false;
    panel.setAttribute("aria-hidden", "false");
    buttons.forEach((button) => button.setAttribute("aria-expanded", "true"));
    input.value = "";
    render();
    results.scrollTop = 0;
    // On phones, wait for a tap before raising the keyboard.
    if (!matchMedia("(max-width: 720px)").matches) input.focus({ preventScroll: true });
  }
  function close({ refocus = false } = {}) {
    if (!isOpen()) return;
    panel.classList.remove("is-open");
    panel.inert = true;
    panel.setAttribute("aria-hidden", "true");
    buttons.forEach((button) => button.setAttribute("aria-expanded", "false"));
    if (refocus) buttons[0].focus();
  }

  input.addEventListener("input", render);
  panel.addEventListener("keydown", (event) => {
    if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); close({ refocus: true }); }
    else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!rows.length) return;
      setCurrent((current + (event.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length);
    } else if (event.key === "Enter" && current >= 0) {
      const row = results.querySelector(`[data-index="${current}"]`);
      if (row?.tagName === "A") { if (document.activeElement !== row) row.click(); close(); }
      else { event.preventDefault(); activate(current, row); }
    }
  });
  results.addEventListener("click", (event) => {
    const row = event.target.closest(".launcher-row");
    if (!row) return;
    if (row.tagName === "A") close(); else activate(Number(row.dataset.index), row);
  });
  panel.addEventListener("click", (event) => { if (event.target.closest("[data-open]")) close(); });
  buttons.forEach((button) => button.addEventListener("click", (event) => { event.stopPropagation(); if (isOpen()) close(); else open(); }));
  document.addEventListener("click", (event) => { if (isOpen() && !event.target.closest(".launcher")) close(); });
  document.addEventListener("keydown", (event) => {
    const typing = event.target.closest?.("input, textarea, [contenteditable]");
    if ((event.key === "k" && (event.metaKey || event.ctrlKey)) || (event.key === "/" && !typing && !event.metaKey && !event.ctrlKey && !event.altKey)) {
      event.preventDefault();
      if (isOpen()) close({ refocus: true }); else open();
    }
  });

  return { open, close, isOpen };
}
