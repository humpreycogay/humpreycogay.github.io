// Live wallpapers drawn on a canvas behind the desktop. They are quiet versions of the
// animation studies in the gallery: they follow the pointer, take their colours from the
// theme, cap their frame rate, and stop when the tab is hidden or a window is maximised.
import { store } from "./store.js?v=51";

const REDUCED = matchMedia("(prefers-reduced-motion: reduce)");
const FRAME_MS = 1000 / 30;

export const wallpapers = [
  { id: "mesh", name: "Waving mesh" },
  { id: "orbits", name: "Orbits" },
  { id: "lissajous", name: "Lissajous" },
  { id: "still", name: "Still grid" }
];

const renderers = {
  // A field of dots riding two crossing waves. Dots near the pointer swell and take the accent colour.
  mesh({ context, width, height, time, pointer, colors, boost }) {
    const gap = width < 721 ? 30 : 34;
    for (let y = gap / 2; y < height; y += gap) {
      for (let x = gap / 2; x < width; x += gap) {
        const wave = Math.sin(x * .011 + time * .9) + Math.cos(y * .014 - time * .7);
        const distance = Math.hypot(x - pointer.x, y - pointer.y);
        const near = Math.max(0, 1 - distance / 170);
        const push = near * 16;
        const angle = Math.atan2(y - pointer.y, x - pointer.x);
        const px = x + Math.cos(angle) * push;
        const py = y + Math.sin(angle) * push + wave * 3.5;
        context.globalAlpha = Math.min(1, (.16 + (wave + 2) * .05 + near * .6) * boost);
        context.fillStyle = near > .05 ? colors.accent : wave > .9 ? colors.violet : colors.ink;
        context.beginPath();
        context.arc(px, py, 1 + (wave + 2) * .22 + near * 2.2, 0, Math.PI * 2);
        context.fill();
      }
    }
  },
  // Tilted rings around a point that leans toward the pointer, each carrying one small body.
  orbits({ context, width, height, time, pointer, colors, boost }) {
    const cx = width * .62 + (pointer.x - width / 2) * .04;
    const cy = height * .46 + (pointer.y - height / 2) * .04;
    const reach = Math.max(width, height) * .62;
    const palette = [colors.accent, colors.violet, colors.signal];
    for (let ring = 0; ring < 9; ring++) {
      const radius = 60 + (ring / 8) * reach;
      const squash = .42 + ring * .012;
      context.globalAlpha = Math.min(1, .13 * boost);
      context.strokeStyle = colors.ink;
      context.lineWidth = 1;
      context.beginPath();
      context.ellipse(cx, cy, radius, radius * squash, -.32, 0, Math.PI * 2);
      context.stroke();
      const angle = time * (.5 / (1 + ring * .35)) * (ring % 2 ? -1 : 1) + ring * 1.7;
      const ex = Math.cos(angle) * radius; const ey = Math.sin(angle) * radius * squash;
      const x = cx + ex * Math.cos(-.32) - ey * Math.sin(-.32);
      const y = cy + ex * Math.sin(-.32) + ey * Math.cos(-.32);
      context.globalAlpha = Math.min(1, .7 * boost);
      context.fillStyle = palette[ring % 3];
      context.beginPath();
      context.arc(x, y, 3 + (ring % 3), 0, Math.PI * 2);
      context.fill();
    }
  },
  // Three Lissajous figures whose phase drifts with time and with the pointer.
  lissajous({ context, width, height, time, pointer, colors, boost }) {
    const cx = width * .56; const cy = height * .47;
    const rx = width * .4; const ry = height * .36;
    const shift = (pointer.x / width - .5) * 1.4;
    [[3, 2, colors.accent], [5, 4, colors.violet], [2, 3, colors.signal]].forEach(([a, b, color], index) => {
      context.globalAlpha = Math.min(1, (.3 - index * .06) * boost);
      context.strokeStyle = color;
      context.lineWidth = 1.2;
      context.beginPath();
      for (let step = 0; step <= 260; step++) {
        const t = (step / 260) * Math.PI * 2;
        const x = cx + Math.sin(a * t + time * .22 + index + shift) * rx * (1 - index * .12);
        const y = cy + Math.sin(b * t + time * .1) * ry * (1 - index * .12);
        if (step) context.lineTo(x, y); else context.moveTo(x, y);
      }
      context.stroke();
    });
  }
};

export function initWallpaper(canvas, desktop) {
  const context = canvas.getContext("2d");
  const pointer = { x: -999, y: -999 };
  let current = store.get("wallpaper", "mesh");
  if (!wallpapers.some((wallpaper) => wallpaper.id === current)) current = "mesh";
  let colors = {};
  let width = 0; let height = 0;
  let frame = 0; let last = 0;
  let idle = false;

  const readColors = () => {
    const style = getComputedStyle(document.documentElement);
    const read = (name) => style.getPropertyValue(name).trim();
    colors = { accent: read("--accent"), violet: read("--violet"), signal: read("--signal"), ink: read("--ink") };
  };
  const resize = () => {
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    const rect = canvas.getBoundingClientRect();
    width = rect.width; height = rect.height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  };
  const draw = (now) => {
    const render = renderers[current === "still" ? "mesh" : current];
    context.clearRect(0, 0, width, height);
    render({ context, width, height, time: now / 1000, pointer, colors, boost: idle ? 2.4 : 1 });
    context.globalAlpha = 1;
  };
  const paused = () => document.hidden || (!idle && (current === "still" || desktop.querySelector(".app-window.is-maximized:not(.is-minimized)")));
  const loop = (now) => {
    frame = requestAnimationFrame(loop);
    if (now - last < FRAME_MS || paused()) return;
    last = now;
    draw(now);
  };
  const restart = () => {
    cancelAnimationFrame(frame);
    desktop.dataset.wallpaper = current;
    readColors();
    resize();
    if (current === "still" && !idle) return;
    // With reduced motion the wallpaper is a single still frame.
    if (REDUCED.matches) draw(4200); else frame = requestAnimationFrame(loop);
  };

  window.addEventListener("pointermove", (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = event.clientX - rect.left; pointer.y = event.clientY - rect.top;
  }, { passive: true });
  window.addEventListener("resize", restart);
  document.addEventListener("themechange", () => { readColors(); if (REDUCED.matches) restart(); });
  REDUCED.addEventListener("change", restart);
  restart();

  return {
    get current() { return current; },
    set(id) {
      if (!wallpapers.some((wallpaper) => wallpaper.id === id)) return false;
      current = id;
      store.set("wallpaper", id);
      restart();
      document.dispatchEvent(new CustomEvent("humpsos:wallpaper", { detail: id }));
      return true;
    },
    next() {
      const index = wallpapers.findIndex((wallpaper) => wallpaper.id === current);
      const next = wallpapers[(index + 1) % wallpapers.length];
      this.set(next.id);
      return next;
    },
    // Screensaver: bring the drawing forward and make it bolder.
    setIdle(value) { idle = value; pointer.x = -999; pointer.y = -999; restart(); }
  };
}
