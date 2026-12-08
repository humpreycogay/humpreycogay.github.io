// HumpsOS entry point: builds the desktop, registers the apps and wires the pieces together.
import { items, byId, tileHTML } from "./registry.js?v=54";
import { projects, projectMarkup, initProject } from "./projects.js?v=54";
import { calculatorMarkup, initCalculator } from "./calculator.js?v=54";
import { calendarMarkup, initCalendar } from "./calendar.js?v=54";
import { weatherMarkup, initWeather } from "./weather.js?v=54";
import { aboutMarkup, quicklookMarkup, initQuicklook, contactMarkup, initContact, photosMarkup, initPhotos, settingsMarkup, initSettings, galleryMarkup, initGallery } from "./apps-content.js?v=54";
import { terminalMarkup, initTerminal } from "./terminal.js?v=54";
import { initBugs, specimenBoxMarkup, initSpecimenBox } from "./bugs.js?v=54";
import { WindowManager } from "./window-manager.js?v=54";
import { initDesktopDrag } from "./desktop-drag.js?v=54";
import { renderDesktop, initSelection } from "./desktop.js?v=54";
import { initLauncher } from "./launcher.js?v=54";
import { initWallpaper, wallpapers } from "./wallpaper.js?v=54";
import { initNotes } from "./notes.js?v=54";
import { initDesktopMenu } from "./context-menu.js?v=54";
import { initNameFx } from "./name-fx.js?v=54";
import { runBoot } from "./boot.js?v=54";
import { toast } from "./toast.js?v=54";
import { sound } from "./sound.js?v=54";
import { store } from "./store.js?v=54";

const desktop = document.querySelector("#desktop");
const MOBILE = matchMedia("(max-width: 720px)");
renderDesktop(desktop);

// `os` is what apps are allowed to ask the desktop to do.
const os = {
  toast,
  sound,
  open: (id, options) => manager.open(id, options),
  close: (id) => manager.close(id),
  themeChoice: () => window.portfolioTheme?.choice() ?? "system",
  setTheme: (choice, origin) => window.portfolioTheme?.set(choice, origin ?? document.querySelector(".dock [data-theme-toggle]")),
  tidy() { dragLayout.reset(); notes.reset(); },
  replayIntro() { location.href = `${location.pathname}?intro=replay`; },
  showPhoto(key) { manager.open("photos")?.showPhoto?.(key); },
  showSpecimen(id) { manager.open("specimens")?.querySelector(".window-content").highlightSpecimen?.(id); }
};

const withOs = (init) => (root, windowElement) => init(root, windowElement, os);
const apps = Object.fromEntries(Object.entries(projects).map(([id, project]) => [id, { title: project.title, shortTitle: byId[id].title, width: 940, height: 640, render: () => projectMarkup(project), init: project.playable ? initProject : undefined }]));
Object.assign(apps, {
  gallery: { title: "Animations and graphics", shortTitle: "Animations", width: 1040, height: 680, render: galleryMarkup, init: initGallery },
  photos: { title: "Photos", width: 760, height: 620, render: photosMarkup, init: initPhotos },
  about: { title: "whoami.txt", width: 680, height: 600, render: aboutMarkup },
  quicklook: { title: "Quick look", width: 720, height: 660, render: quicklookMarkup, init: initQuicklook },
  terminal: { title: "Terminal", width: 720, height: 470, render: terminalMarkup, init: withOs(initTerminal) },
  specimens: { title: "Specimen Box", width: 820, height: 640, render: specimenBoxMarkup, init: (root) => initSpecimenBox(root, os) },
  contact: { title: "Contact", width: 620, height: 470, render: contactMarkup, init: withOs(initContact) },
  settings: { title: "Settings", width: 560, height: 640, render: settingsMarkup, init: withOs(initSettings) },
  calculator: { title: "Calculator", width: 360, height: 540, render: calculatorMarkup, init: initCalculator },
  calendar: { title: "Calendar", width: 620, height: 600, render: calendarMarkup, init: initCalendar },
  weather: { title: "Weather", width: 480, height: 590, render: weatherMarkup, init: initWeather }
});

const manager = new WindowManager({
  layer: document.querySelector("#window-layer"),
  taskbar: document.querySelector("#taskbar-apps"),
  template: document.querySelector("#window-template"),
  apps,
  tileFor: (id) => tileHTML(byId[id])
});
document.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-open]");
  if (trigger) manager.open(trigger.dataset.open, { origin: trigger.querySelector(".icon-tile") ?? trigger });
});
document.addEventListener("humpsos:window-open", () => sound.play("open"));
document.addEventListener("humpsos:window-close", () => sound.play("close"));

// Dragging: the two icon groups move as blocks, the loose icons move one by one.
const dragLayout = initDesktopDrag([
  { el: document.querySelector("#group-projects"), key: "projects" },
  { el: document.querySelector("#group-web"), key: "web" },
  ...[...document.querySelectorAll(".desktop-loose .desktop-icon")].map((el) => ({ el, key: `icon-${el.dataset.item}` }))
]);
initSelection(desktop);
initNameFx(document.querySelector(".desktop-heading h1"));

const wallpaper = initWallpaper(document.querySelector("#wallpaper"), desktop);
os.wallpaper = wallpaper;
const notes = initNotes({ desktop });
const bugs = initBugs({ desktop, toast, sound, openBox: (id) => os.showSpecimen(id) });
os.bugs = bugs;

// Dock: bug counter and clock.
const bugCount = document.querySelector("#dock-bug-count");
const bugButton = document.querySelector(".dock-bugs");
function showBugCount(bump) {
  const { count, total } = bugs.summary();
  bugCount.textContent = `${count}/${total}`;
  bugButton.setAttribute("aria-label", `Specimen Box: ${count} of ${total} bugs caught`);
  if (bump) { bugButton.classList.remove("is-bumped"); void bugButton.offsetWidth; bugButton.classList.add("is-bumped"); }
}
let lastCount = bugs.summary().count;
document.addEventListener("humpsos:bugs", ({ detail }) => { showBugCount(detail.count > lastCount); lastCount = detail.count; });
showBugCount(false);

function updateClock() {
  const now = new Date();
  document.querySelector("#clock-time").textContent = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  document.querySelector("#clock-date").textContent = now.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });
}
updateClock();
setInterval(updateClock, 10000);

// Commands shared by the launcher and the desktop's right-click menu.
const isDark = () => document.documentElement.dataset.theme === "dark";
const wallpaperName = () => wallpapers.find((item) => item.id === wallpaper.current)?.name ?? "";
const commands = (at) => [
  { title: isDark() ? "Switch to light mode" : "Switch to dark mode", hint: "Theme", glyph: "theme", keywords: "theme dark light mode colour color", run: () => os.setTheme(isDark() ? "light" : "dark") },
  { title: "Change the wallpaper", hint: `Now: ${wallpaperName()}`, glyph: "wallpaper", keywords: "wallpaper background grid orbit ring ribbon mesh brain neural", run: () => toast(`Wallpaper: ${wallpaper.next().name}`) },
  { title: "New sticky note", hint: "Saved in this browser only", glyph: "note", keywords: "note sticky write", run: () => notes.add(at?.x, at?.y) },
  { title: "Tidy the desktop", hint: "Put icons and notes back", glyph: "tidy", keywords: "tidy reset layout icons arrange", run: () => { os.tidy(); toast("Desktop tidied."); } },
  { title: sound.enabled ? "Turn sounds off" : "Turn sounds on", hint: "Interface sounds", glyph: "sound", keywords: "sound audio mute", run: () => { sound.setEnabled(!sound.enabled); toast(sound.enabled ? "Sounds on." : "Sounds off."); } },
  { title: "Replay the intro", hint: "Watch the loading sequence again", glyph: "replay", keywords: "intro replay loading animation", run: os.replayIntro }
];

const launcher = initLauncher({
  panel: document.querySelector("#launcher"),
  buttons: [document.querySelector("#launcher-button"), document.querySelector("#search-button")],
  commands,
  onOpen: (id, origin) => manager.open(id, { origin: origin?.querySelector(".icon-tile") })
});

initDesktopMenu({
  desktop,
  entries: (at) => {
    const [theme, wall, note, tidy] = commands(at);
    return [
      { label: note.title, run: note.run },
      { label: wall.title, detail: wallpaperName(), run: wall.run },
      { label: tidy.title, run: tidy.run },
      "-",
      { label: theme.title, run: theme.run },
      { label: "Settings", run: () => manager.open("settings") }
    ];
  }
});

// Screensaver: after two idle minutes the wallpaper comes forward. Any input wakes the desktop.
const IDLE_AFTER = 120000;
let idleTimer = 0;
let hint = null;
function wake() {
  if (desktop.classList.contains("is-idle")) {
    desktop.classList.remove("is-idle");
    hint?.remove();
    wallpaper.setIdle(false);
    bugs.release("firefly", "idle");
  }
  clearTimeout(idleTimer);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  idleTimer = setTimeout(() => {
    if (document.hidden || document.body.classList.contains("intro-active")) return;
    launcher.close();
    desktop.classList.add("is-idle");
    hint = document.createElement("p");
    hint.className = "screensaver-hint";
    hint.textContent = "Move the mouse or press a key to wake the desktop";
    desktop.append(hint);
    wallpaper.setIdle(true);
  }, IDLE_AFTER);
}
["pointermove", "pointerdown", "keydown", "wheel", "touchstart"].forEach((type) => window.addEventListener(type, wake, { passive: true }));

// A weevil lives in the terminal: opening it lets one out.
document.addEventListener("humpsos:window-open", ({ detail }) => { if (detail.id === "terminal") setTimeout(() => bugs.release("weevil", "terminal"), 2500); });

runBoot({
  onReady({ returning }) {
    bugs.start();
    wake();
    const params = new URLSearchParams(location.search);
    if (params.get("view") === "plain") { manager.open("quicklook"); return; }
    // Returning visitors on a desktop get their windows back where they left them.
    if (returning && !MOBILE.matches) store.get("session", []).filter((id) => apps[id]).slice(-4).forEach((id) => manager.open(id, { restoring: true }));
  }
});

// Widgets are optional desktop enhancements and must never block startup.
import("./widgets.js?v=54")
  .then(({ initDesktopWidgets }) => initDesktopWidgets())
  .catch((error) => console.error("Desktop widgets failed to initialize.", error));
