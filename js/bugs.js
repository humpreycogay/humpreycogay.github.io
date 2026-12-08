// The bug hunt. One small insect at a time wanders the desktop and runs from the cursor.
// Click it (or focus it and press Enter, or type `catch` in the terminal) to pin it in the
// Specimen Box, where each catch reveals a note. Some bugs only appear after an action.
import { store } from "./store.js?v=54";

const REDUCED = matchMedia("(prefers-reduced-motion: reduce)");
const MOBILE = matchMedia("(max-width: 720px)");
const OUTLINE = 'stroke="rgba(8,20,18,.55)" stroke-width=".8"';

// Every bug is drawn from above, facing up, on a 48px grid.
function legs(scale = 1, pairs = 3, front = true) {
  const layout = pairs === 4
    ? [[3, 17, -7, -5, -5, -5], [3.5, 19.5, -9, -1, -5, -1], [3.5, 22, -9, 3, -5, 3], [3, 24, -7, 6, -4, 7]]
    : [[3, 19, -6, -4, -4, -4], [3.5, 22, -7.5, 0, -4, 2], [3, 25, -6, 5, -4, 6]];
  const groups = { a: "", b: "" };
  layout.forEach(([ax, ay, ex, ey, fx, fy], index) => {
    if (index === 0 && !front) return;
    [-1, 1].forEach((side) => {
      const x = 24 + side * ax;
      const path = `M${x} ${ay}l${side * -ex * scale} ${ey * scale}l${side * -fx * scale} ${fy * scale}`;
      groups[(index + (side > 0 ? 1 : 0)) % 2 ? "b" : "a"] += path;
    });
  });
  return `<path class="bug-legs-a" d="${groups.a}" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path class="bug-legs-b" d="${groups.b}" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`;
}
const antennae = (d) => `<path class="bug-antennae" d="${d}" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round"/>`;
const part = (cx, cy, rx, ry, fill) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${OUTLINE}/>`;
const wings = (fill, rx = 5, ry = 11, spread = 34) => [-1, 1].map((side) =>
  `<ellipse cx="${24 + side * 8}" cy="27" rx="${rx}" ry="${ry}" fill="${fill}" stroke="rgba(8,20,18,.35)" stroke-width=".6" transform="rotate(${side * -spread} ${24 + side * 3} 20)"/>`).join("");

const art = {
  beetle: () => legs() + antennae("M22.5 11.5Q20.5 8 18 7.5M25.5 11.5Q27.5 8 30 7.5")
    + part(24, 29, 7.6, 10, "#0f9d7a") + `<ellipse cx="21" cy="27" rx="2.4" ry="5.5" fill="#7c5cff" opacity=".55"/><path d="M24 20v19" stroke="rgba(8,20,18,.55)" stroke-width=".8"/>`
    + part(24, 19, 6, 3.6, "#0b7a5e") + part(24, 14, 3.4, 2.8, "#14342c"),
  shieldbug: () => legs(1.05) + antennae("M22.6 11Q20 7 20.5 4M25.4 11Q28 7 27.5 4")
    + `<path d="M14.5 19.5l3-3.5h13l3 3.5 1 7L24 40 13.5 26.5z" fill="#8a6f4d" ${OUTLINE} stroke-linejoin="round"/><path d="M19 20l5 9 5-9" fill="#a58a63" ${OUTLINE} stroke-linejoin="round"/>`
    + part(24, 13.5, 3, 2.6, "#6f5839"),
  treehopper: () => legs(.9) + part(24, 29, 5, 8.5, "#3f4f3c") + part(24, 19.5, 5, 4, "#2c382b")
    + `<path d="M21 18Q13 15 10.5 6M27 18Q35 15 37.5 6" fill="none" stroke="#1d241c" stroke-width="2.6" stroke-linecap="round"/>`
    + part(24, 14.5, 3.2, 2.4, "#2c382b") + `<circle cx="21.6" cy="14" r="1.1" fill="#f08a24"/><circle cx="26.4" cy="14" r="1.1" fill="#f08a24"/>`,
  bee: () => legs(.9) + antennae("M22.6 11.5Q21 8.5 19.5 8M25.4 11.5Q27 8.5 28.5 8") + wings("rgba(255,255,255,.6)", 4.2, 9, 38)
    + part(24, 30, 6.4, 8.6, "#f2b705") + `<path d="M18.6 27h10.8M17.9 31h12.2M19.2 35h9.6" stroke="#2a2000" stroke-width="2.1" stroke-linecap="round"/>`
    + part(24, 19.5, 5.4, 4.4, "#7a5a1c") + part(24, 14, 3.6, 2.9, "#2a2000"),
  hoverfly: () => legs(.85) + wings("rgba(255,255,255,.55)", 4, 11, 52)
    + part(24, 30, 4.4, 9, "#f2a33a") + `<path d="M20.4 27h7.2M20 31h8M20.8 35h6.4" stroke="#3a2408" stroke-width="1.4" stroke-linecap="round"/>`
    + part(24, 19.5, 4.4, 3.8, "#5b4a2a") + `<circle cx="21.4" cy="14" r="3" fill="#7a2e1d" ${OUTLINE}/><circle cx="26.6" cy="14" r="3" fill="#7a2e1d" ${OUTLINE}/>`,
  spider: () => legs(1.25, 4) + part(24, 29.5, 5.6, 7, "#8fbf4a") + `<path d="M24 24.5v9M21.5 28l5 3M26.5 28l-5 3" stroke="rgba(8,20,18,.35)" stroke-width=".7"/>`
    + part(24, 19.5, 4.6, 4.4, "#a9cf6a") + `<circle cx="22.6" cy="16.6" r=".7" fill="#14241f"/><circle cx="25.4" cy="16.6" r=".7" fill="#14241f"/>`,
  choco: () => legs(1.15) + antennae("M22.8 10.5Q19 5 15.5 3.5M25.2 10.5Q29 5 32.5 3.5")
    + `<ellipse cx="24" cy="28" rx="5.4" ry="11.5" fill="#5a4032" stroke="#d96b2b" stroke-width="1.2"/><path d="M24 20l-3.6 6 3.6 12 3.6-12z" fill="#6f5244" stroke="rgba(8,20,18,.4)" stroke-width=".6"/>`
    + part(24, 13.5, 2.6, 3, "#4a3327"),
  mantis: () => legs(1.2, 3, false) + antennae("M23 6.5Q21 3 18 2.5M25 6.5Q27 3 30 2.5")
    + part(24, 32, 3.4, 11, "#7cc24a") + part(24, 16.5, 2, 6.4, "#6aad3d")
    + `<path d="M22.6 13l-6-3.5 3.6-4.5M25.4 13l6-3.5-3.6-4.5" fill="none" stroke="#5c9a33" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="M20.6 7.2h6.8L24 11.4z" fill="#7cc24a" ${OUTLINE} stroke-linejoin="round"/>`,
  moth: () => legs(.7) + antennae("M23 12Q20 7 17.5 6.5M25 12Q28 7 30.5 6.5")
    + `<path d="M23.5 17Q9 13 6 24Q9 33 22 31zM24.5 17Q39 13 42 24Q39 33 26 31z" fill="#cbb893" ${OUTLINE} stroke-linejoin="round"/>`
    + `<path d="M22 31Q14 34 15 41Q21 41 23.5 33zM26 31Q34 34 33 41Q27 41 24.5 33z" fill="#b9a57e" ${OUTLINE} stroke-linejoin="round"/>`
    + `<circle cx="14" cy="23.5" r="2" fill="#7a6a4a"/><circle cx="34" cy="23.5" r="2" fill="#7a6a4a"/>` + part(24, 24, 2.8, 9.5, "#8a775a"),
  firefly: () => legs() + antennae("M22.8 11.5Q21 7.5 19 7M25.2 11.5Q27 7.5 29 7")
    + part(24, 28, 5, 9.5, "#2f3338") + `<ellipse class="bug-glow" cx="24" cy="35" rx="4" ry="3.6" fill="#ffe066"/><path d="M24 20v12" stroke="rgba(255,255,255,.2)" stroke-width=".7"/>`
    + part(24, 18.5, 4.6, 3.4, "#c2304a") + part(24, 14, 3, 2.4, "#1d2024"),
  weevil: () => legs() + `<path d="M24 13V4.5" stroke="#4b5563" stroke-width="2.3" stroke-linecap="round"/>` + antennae("M24 7.5l-4-2 -1.5 1.5M24 7.5l4-2 1.5 1.5")
    + part(24, 29, 6.6, 9, "#6b7280") + `<path d="M24 21v17M20.5 23.5v12M27.5 23.5v12" stroke="rgba(8,20,18,.3)" stroke-width=".7"/>`
    + part(24, 18.5, 4.6, 3.6, "#565d68") + part(24, 14, 2.8, 2.4, "#4b5563"),
  ant: () => legs(1.3) + antennae("M22.6 12l-3-3.5 1-3M25.4 12l3-3.5 -1-3")
    + part(24, 33, 4.6, 6.4, "#8c2f1b") + part(24, 23, 2.6, 4.4, "#9c3a22") + part(24, 14.5, 3.4, 3, "#8c2f1b")
};

export const species = [
  { id: "beetle", name: "Jewel beetle", hint: "Wanders the desktop. It is usually the first one out.", note: "The colours of this desktop come from a jewel beetle's shell: green, violet, and a little pollen yellow." },
  { id: "mantis", name: "Praying mantis", photo: "mantis", hint: "Wanders the desktop. Patient, then very fast.", note: "I photograph insects up close with a Sony Alpha. I captioned my mantis photo “Wedding Singer”." },
  { id: "shieldbug", name: "Shield bug", photo: "shield-bug", hint: "Wanders the desktop. Looks like a small coat of arms.", note: "My day job: I manage a data engineering team that runs enterprise data platforms across cloud, database and analytics tools." },
  { id: "treehopper", name: "Treehopper", photo: "treehopper", hint: "Wanders the desktop. Horns first.", note: "Macro photography taught me to slow down for details most people walk past. I bring that habit to my work." },
  { id: "bee", name: "Bee", photo: "bee", hint: "Wanders the desktop. Always busy.", note: "I try to learn or build something every week. The small results go on my Mini Project Blog." },
  { id: "hoverfly", name: "Hoverfly", photo: "hoverfly", hint: "Wanders the desktop. Dressed like a bee, harmless.", note: "Numero imports a million rows in four to five seconds, and the data never leaves your device." },
  { id: "spider", name: "Green spider", photo: "spider", hint: "Wanders the desktop. Eight legs, so not an insect.", note: "Not technically a bug, but I photographed it anyway. Precis reads about 120 sources a day so you don't have to." },
  { id: "choco", name: "Brooding bug", photo: "choco-1", hint: "Wanders the desktop. Guards what it cares about.", note: "I found this one standing guard over its eggs and called the series “Choco”." },
  { id: "moth", name: "Moth", hint: "Comes out when the lights go off. Try dark mode.", when: (ctx) => ctx.dark, note: "My classification benchmark found a simple TF-IDF baseline one point behind the best fine-tuned model. Bigger is not always better." },
  { id: "firefly", name: "Firefly", hint: "Seen after dark, or once the desktop has fallen asleep.", when: (ctx) => ctx.night || ctx.flags.idle, note: "The AI Engineering course runs to 49 lectures and about 55 hours, and every lecture works offline." },
  { id: "weevil", name: "Weevil", hint: "Lives in the Terminal. Open it and look around.", when: (ctx) => ctx.flags.terminal, note: "I like knowing how systems work under the hood, from data pipelines to graphics." },
  { id: "ant", name: "Ant", hint: "Ants like sugar. The Terminal might have some.", when: (ctx) => ctx.flags.sugar, note: "Scapesaur has a one-button mode, so anyone can play. Small details like that matter to me." }
];
const speciesById = Object.fromEntries(species.map((item) => [item.id, item]));

export const bugSVG = (id) => `<svg viewBox="0 0 48 48" aria-hidden="true">${art[id]()}</svg>`;

export function initBugs({ desktop, toast, sound, openBox }) {
  const state = store.get("bugs", { caught: {}, flags: {}, enabled: true });
  state.caught ??= {}; state.flags ??= {};
  const save = () => { store.set("bugs", state); document.dispatchEvent(new CustomEvent("humpsos:bugs", { detail: api.summary() })); };
  const pointer = { x: -999, y: -999 };
  let bug = null; // { id, element, x, y, heading, mode, until, target, speed, flees }
  let frame = 0; let previous = 0; let spawnTimer = 0; let started = false;

  const context = () => {
    const hour = new Date().getHours();
    return { dark: document.documentElement.dataset.theme === "dark", night: hour >= 18 || hour < 6, flags: state.flags };
  };
  const eligible = () => { const ctx = context(); return species.filter((item) => !state.caught[item.id] && (!item.when || item.when(ctx))); };
  const area = () => {
    const dock = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--dock-space")) || 74;
    return { left: 34, top: 34, right: innerWidth - 34, bottom: innerHeight - dock - 24 };
  };
  const randomPoint = () => {
    const box = area();
    // Now and then head for an open window, which hides the bug underneath it.
    const windows = [...desktop.querySelectorAll(".app-window:not(.is-minimized)")];
    if (windows.length && Math.random() < .25) {
      const rect = windows[Math.floor(Math.random() * windows.length)].getBoundingClientRect();
      return { x: Math.max(box.left, Math.min(box.right, rect.left + rect.width * Math.random())), y: Math.max(box.top, Math.min(box.bottom, rect.top + rect.height * Math.random())) };
    }
    return { x: box.left + Math.random() * (box.right - box.left), y: box.top + Math.random() * (box.bottom - box.top) };
  };
  const paint = () => {
    bug.element.style.transform = `translate(${bug.x - bug.size / 2}px, ${bug.y - bug.size / 2}px) rotate(${bug.heading + 90}deg)`;
  };
  const setMode = (mode, now, duration = 0) => {
    bug.mode = mode;
    bug.until = now + duration;
    bug.element.classList.toggle("is-walking", mode !== "idle");
  };

  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (!bug || document.hidden) { previous = now; return; }
    const elapsed = Math.min(50, now - previous) / 1000; previous = now;
    const box = area();
    const focused = document.activeElement === bug.element;
    const distance = Math.hypot(pointer.x - bug.x, pointer.y - bug.y);

    // Run from the cursor in short bursts, pausing in between so it can be caught. It tires after a few.
    if (!focused && distance < 120 && bug.mode !== "flee" && now > bug.calmUntil) {
      const away = Math.atan2(bug.y - pointer.y, bug.x - pointer.x) + (Math.random() - .5) * 1.1;
      bug.heading = (away * 180) / Math.PI;
      bug.speed = Math.max(170, 430 - bug.flees * 70);
      bug.flees += 1;
      bug.calmUntil = now + 1150 + bug.flees * 160;
      setMode("flee", now, 420);
    }
    if (focused) { if (bug.mode !== "idle") setMode("idle", now, 600); return; }

    if (bug.mode === "idle") {
      if (now > bug.until) { bug.target = randomPoint(); bug.speed = 48 + Math.random() * 30; setMode("walk", now); }
      return;
    }
    if (bug.mode === "walk") {
      const dx = bug.target.x - bug.x; const dy = bug.target.y - bug.y;
      if (Math.hypot(dx, dy) < 6) { setMode("idle", now, 900 + Math.random() * 2600); return; }
      const wanted = (Math.atan2(dy, dx) * 180) / Math.PI;
      const turn = ((wanted - bug.heading + 540) % 360) - 180;
      bug.heading += Math.max(-240 * elapsed, Math.min(240 * elapsed, turn));
    } else if (now > bug.until) { setMode("idle", now, 700 + Math.random() * 500); return; }

    const radians = (bug.heading * Math.PI) / 180;
    bug.x += Math.cos(radians) * bug.speed * elapsed;
    bug.y += Math.sin(radians) * bug.speed * elapsed;
    // Turn back at the edges rather than leaving the screen.
    if (bug.x < box.left || bug.x > box.right) { bug.heading = 180 - bug.heading; bug.x = Math.max(box.left, Math.min(box.right, bug.x)); }
    if (bug.y < box.top || bug.y > box.bottom) { bug.heading = -bug.heading; bug.y = Math.max(box.top, Math.min(box.bottom, bug.y)); }
    paint();
  }

  function spawn(id) {
    if (!state.enabled || !started || document.body.classList.contains("intro-active")) return;
    const pool = eligible();
    const pick = id ? speciesById[id] : pool.find((item) => item.id === "beetle") ?? pool[Math.floor(Math.random() * pool.length)];
    if (!pick || state.caught[pick.id]) return;
    remove();
    const element = document.createElement("button");
    element.type = "button";
    element.className = "bug";
    element.dataset.bug = pick.id;
    element.setAttribute("aria-label", `Catch the ${pick.name.toLowerCase()}`);
    element.innerHTML = bugSVG(pick.id);
    desktop.append(element);
    const box = area();
    const size = element.offsetWidth || 46;
    // Walk in from a side edge.
    const fromLeft = Math.random() < .5;
    const start = { x: fromLeft ? box.left : box.right, y: box.top + Math.random() * (box.bottom - box.top) };
    const now = performance.now();
    bug = { id: pick.id, element, size, ...start, heading: fromLeft ? 0 : 180, mode: "walk", until: 0, calmUntil: now + 900, target: randomPoint(), speed: 62, flees: 0 };
    if (REDUCED.matches) { Object.assign(bug, randomPoint()); bug.heading = -90; }
    else element.classList.add("is-walking");
    paint();
    element.addEventListener("click", () => catchBug());
    cancelAnimationFrame(frame);
    if (!REDUCED.matches) { previous = now; frame = requestAnimationFrame(tick); }
  }

  function remove() {
    cancelAnimationFrame(frame);
    bug?.element.remove();
    bug = null;
  }

  function schedule(delay) {
    clearTimeout(spawnTimer);
    spawnTimer = setTimeout(() => { if (!bug) spawn(); if (!bug) schedule(30000); }, delay);
  }

  function catchBug() {
    if (!bug) return null;
    const caught = speciesById[bug.id];
    const { element, x, y } = bug;
    cancelAnimationFrame(frame);
    bug = null;
    state.caught[caught.id] = Date.now();
    element.classList.add("is-caught");
    const pin = document.createElement("span");
    pin.className = "bug-pin";
    pin.style.left = `${x - 7}px`; pin.style.top = `${y - 7}px`;
    if (MOBILE.matches) pin.style.position = "fixed";
    desktop.append(pin);
    setTimeout(() => { element.remove(); pin.remove(); }, 650);
    sound.play("catch");
    save();
    const { count, total } = api.summary();
    toast(count === total ? `Caught the ${caught.name.toLowerCase()}. That is all ${total}.` : `Caught the ${caught.name.toLowerCase()}. ${count} of ${total} in your Specimen Box.`, { tone: "signal", action: { label: "Open box", run: () => openBox(caught.id) } });
    schedule(9000 + Math.random() * 7000);
    return caught;
  }

  window.addEventListener("pointermove", (event) => {
    if (event.pointerType === "mouse") { pointer.x = event.clientX; pointer.y = event.clientY; }
  }, { passive: true });
  document.addEventListener("pointerleave", () => { pointer.x = -999; pointer.y = -999; });
  // A moth turns up shortly after the lights go off.
  document.addEventListener("themechange", () => { if (started && context().dark && !state.caught.moth) setTimeout(() => api.release("moth"), 1600); });

  const api = {
    species,
    get enabled() { return state.enabled; },
    summary() { return { count: Object.keys(state.caught).filter((id) => speciesById[id]).length, total: species.length, caught: { ...state.caught } }; },
    start() { started = true; if (state.enabled) schedule(3500); },
    // Unlock a special bug and send it out now, replacing whichever one is wandering.
    release(id, flag) {
      if (flag) { state.flags[flag] = true; save(); }
      if (!started || !state.enabled || state.caught[id] || bug?.id === id) return false;
      const item = speciesById[id];
      if (item.when && !item.when(context())) return false;
      spawn(id);
      return true;
    },
    current() { return bug ? speciesById[bug.id] : null; },
    catchCurrent: catchBug,
    setEnabled(value) {
      state.enabled = Boolean(value);
      save();
      if (state.enabled) { if (started) schedule(1200); } else { clearTimeout(spawnTimer); remove(); }
    },
    reset() { state.caught = {}; state.flags = {}; save(); remove(); if (started && state.enabled) schedule(2500); }
  };
  return api;
}

// The Specimen Box app.
export function specimenBoxMarkup() {
  return `<div class="app-pad specimens"></div>`;
}

export function initSpecimenBox(root, os) {
  const pad = root.querySelector(".specimens");
  let fresh = null;
  const render = () => {
    const { count, total, caught } = os.bugs.summary();
    const done = count === total
      ? `<div class="specimens-done"><span>All ${total} caught. Nothing gets past you.</span><button class="button" type="button" data-specimens="share">Copy result</button></div>`
      : "";
    const off = os.bugs.enabled ? "" : `<p class="app-lede">Bugs are switched off. Turn them back on in Settings.</p>`;
    pad.innerHTML = `
      <div class="specimens-head">
        <div>
          <h3 class="app-title">Specimen Box</h3>
          <p class="app-lede">Bugs wander this desktop. Click one to pin it here. Each catch comes with a note about me.</p>
        </div>
        <p class="specimens-count" aria-label="${count} of ${total} caught">${count}<small>/${total}</small></p>
      </div>
      <div class="specimens-meter" aria-hidden="true"><span style="width:${(count / total) * 100}%"></span></div>
      ${done}${off}
      <div class="specimens-grid">${species.map((item) => {
        const has = Boolean(caught[item.id]);
        const photo = has && item.photo ? `<button class="specimen-photo-link" type="button" data-photo="${item.photo}">See my photo of it</button>` : "";
        return `<article class="specimen${has ? " is-caught" : ""}${fresh === item.id ? " is-new" : ""}">
          <div class="specimen-art">${bugSVG(item.id)}</div>
          <h4>${has ? item.name : "Not caught yet"}</h4>
          <p class="${has ? "" : "specimen-hint"}">${has ? item.note : item.hint}</p>
          ${photo}
        </article>`;
      }).join("")}</div>`;
  };
  const onChange = () => { if (!pad.isConnected) { document.removeEventListener("humpsos:bugs", onChange); return; } render(); };
  document.addEventListener("humpsos:bugs", onChange);
  pad.addEventListener("click", (event) => {
    const photo = event.target.closest("[data-photo]");
    if (photo) { os.showPhoto(photo.dataset.photo); return; }
    if (event.target.closest('[data-specimens="share"]')) {
      const { count, total } = os.bugs.summary();
      const text = `I caught ${count} of ${total} bugs on Humprey Cogay's desktop. ${location.origin}${location.pathname}`;
      navigator.clipboard?.writeText(text).then(() => os.toast("Result copied."), () => os.toast("Copying is blocked in this browser."));
    }
  });
  root.highlightSpecimen = (id) => { fresh = id; render(); fresh = null; };
  render();
}
