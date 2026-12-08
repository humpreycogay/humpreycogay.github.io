// Wallpapers. New visitors get the Orbit ring. A still grid (plain CSS) is available for
// anyone who wants no motion. The three live ones are quiet background versions of studies
// from the animation gallery:
//   orbit  - the particle ring from Orbit Breach, without the attack arcs
//   ribbon - a new, lighter waving mesh ribbon in the spirit of Waving Mesh
//   brain  - the Wiremesh Neural Brain, drawn thin and faint
// They take their colours from the theme, cap their frame rate, and stop when the tab is
// hidden or a window is maximised. Only the Orbit ring reacts to the mouse: drag the bare
// desktop up or down to tilt it, left or right to speed it up or slow it down.
import { store } from "./store.js?v=54";

const REDUCED = matchMedia("(prefers-reduced-motion: reduce)");
const FRAME_MS = 1000 / 30;
const DEFAULT = "orbit"; // what a first-time visitor sees
const SCREENSAVER = "orbit"; // what the screensaver shows when the wallpaper is the still grid

export const wallpapers = [
  { id: "still", name: "Still grid" },
  { id: "orbit", name: "Orbit ring" },
  { id: "ribbon", name: "Mesh ribbon" },
  { id: "brain", name: "Neural brain" }
];

const clamp = (value, min, max, fallback) => (Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback);
const ORBIT_TILT = [4, 70]; // degrees
const ORBIT_PACE = [.1, 8]; // speed multiplier

const gauss = () => {
  let u = 0; let v = 0;
  while (!u) u = Math.random();
  while (!v) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};

// ---------------------------------------------------------------------------------------
// Orbit ring: a thick ring of particles seen from just above its plane. The near half
// fades out and the far half stays visible, as in Orbit Breach. No arcs, no compromised nodes.
// ---------------------------------------------------------------------------------------
function createOrbit() {
  const BUCKETS = 8;
  const FOCAL = 3.2;
  const saved = store.get("orbitView", {}) ?? {};
  const view = { tilt: clamp(saved.tilt, ...ORBIT_TILT, 24), pace: clamp(saved.pace, ...ORBIT_PACE, 1) };
  let count = 0; let phi; let radius; let lift; let omega; let size; let px; let py; let ps;
  let buckets = [];
  return {
    view,
    // Drag up tilts the ring towards you (more of its face shows); drag right speeds it up.
    // Speed changes multiplicatively so it feels even at every pace.
    steer(dx, dy) {
      view.tilt = clamp(view.tilt - dy * .15, ...ORBIT_TILT, view.tilt);
      view.pace = clamp(view.pace * Math.exp(dx * .004), ...ORBIT_PACE, view.pace);
    },
    init({ width, height }) {
      count = Math.round(Math.min(11000, Math.max(3200, (width * height) / 110)));
      phi = new Float32Array(count); radius = new Float32Array(count); lift = new Float32Array(count);
      omega = new Float32Array(count); size = new Float32Array(count);
      px = new Float32Array(count); py = new Float32Array(count); ps = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        const wide = Math.random() < .25 ? 2.2 : 1;
        radius[i] = 1 + gauss() * .11 * wide;
        lift[i] = gauss() * .075 * wide;
        phi[i] = Math.random() * Math.PI * 2;
        omega[i] = (.16 / Math.pow(radius[i], 1.5)) * (.9 + Math.random() * .2); // inner particles orbit faster
        const roll = Math.random();
        size[i] = roll < .04 ? 2.2 : roll < .25 ? 1.5 : 1;
      }
      buckets = Array.from({ length: BUCKETS }, () => []);
    },
    draw({ context, width, height, dt, colors, boost }) {
      const cx = width / 2; const cy = height * .63;
      const scale = Math.min(width * .46, height * 1.1);
      const tilt = (view.tilt * Math.PI) / 180;
      const cosT = Math.cos(tilt); const sinT = Math.sin(tilt);
      buckets.forEach((bucket) => { bucket.length = 0; });
      for (let i = 0; i < count; i++) {
        phi[i] += omega[i] * dt * .8 * view.pace;
        const x = radius[i] * Math.cos(phi[i]);
        const z = radius[i] * Math.sin(phi[i]); // +z is the far side
        const sy = lift[i] * cosT + z * sinT;
        const depth = z * cosT - lift[i] * sinT;
        const k = FOCAL / (FOCAL + depth);
        px[i] = cx + x * scale * k;
        py[i] = cy - sy * scale * k;
        ps[i] = size[i] * (.75 + .35 * k);
        const alpha = Math.pow(Math.min(1, Math.max(0, (depth + .55) / 1)), 1.6);
        if (alpha > .03) buckets[Math.min(BUCKETS - 1, (alpha * BUCKETS) | 0)].push(i);
      }
      context.fillStyle = colors.ink;
      for (let b = 0; b < BUCKETS; b++) {
        const list = buckets[b];
        if (!list.length) continue;
        context.globalAlpha = Math.min(1, ((b + .5) / BUCKETS) * .6 * boost);
        for (let n = 0; n < list.length; n++) { const i = list[n]; context.fillRect(px[i] - ps[i] / 2, py[i] - ps[i] / 2, ps[i], ps[i]); }
      }
    }
  };
}

// ---------------------------------------------------------------------------------------
// Mesh ribbon: a twisting band of fine strands sweeping from lower left to upper right,
// with a fainter second band behind it. Fewer strands, slower waves and lower contrast than
// the Waving Mesh study, so it sits behind icons and text without competing with them.
// ---------------------------------------------------------------------------------------
function createRibbon() {
  const bands = [
    { strands: 20, stations: 96, half: .105, phase: 0, speed: 1, lift: 0, color: "accent", alpha: .6, ribs: 8 },
    { strands: 9, stations: 72, half: .07, phase: 1.9, speed: .7, lift: -.13, color: "violet", alpha: .26, ribs: 0 }
  ];
  let time = 1.4;
  const spine = (u, t, band, width, height) => {
    const x = (-.08 + u * 1.16 - .5) * width;
    const sCurve = -Math.sin(u * Math.PI * 2.1 - .18 + band.phase * .35) * .15;
    const ripple = (Math.sin(u * 6.4 - t * 1.3 + band.phase) * .026 + Math.cos(u * 10.5 - t * .9 + .8) * .01) * (Math.sin(Math.min(1, Math.max(0, u)) * Math.PI) * .65 + .35);
    const y = (.8 - u * .66 + sCurve + ripple + band.lift - .5) * height;
    const z = Math.sin(u * Math.PI * 2.2 - t * .8 + band.phase) * 120 + Math.cos(u * 5 - t * .55) * 45;
    return [x, y, z];
  };
  return {
    init() {},
    draw({ context, width, height, dt, colors, boost }) {
      time += dt * .55;
      const minDim = Math.min(width, height);
      const fov = Math.max(width, height) * 1.25;
      context.lineCap = "round";
      context.lineJoin = "round";
      bands.forEach((band) => {
        const t = time * band.speed;
        const { strands, stations } = band;
        const xs = new Float32Array(strands * stations); const ys = new Float32Array(strands * stations);
        const lit = new Float32Array(stations);
        for (let i = 0; i < stations; i++) {
          const u = i / (stations - 1);
          const p = spine(u, t, band, width, height);
          const q = spine(Math.min(1, u + .004), t, band, width, height);
          let tx = q[0] - p[0]; let ty = q[1] - p[1]; let tz = q[2] - p[2];
          const length = Math.hypot(tx, ty, tz) || 1; tx /= length; ty /= length; tz /= length;
          // Frame around the tangent: N lies in the screen plane, B completes it.
          const nLength = Math.hypot(ty, tx) || 1; const nx = -ty / nLength; const ny = tx / nLength;
          const bx = -tz * ny; const by = tz * nx; const bz = tx * ny - ty * nx;
          const twist = -.55 + u * 3.1 + Math.sin(u * 4.2 - t * .7) * .7 + Math.cos(t * .4) * .2;
          const cosT = Math.cos(twist); const sinT = Math.sin(twist);
          const ux = cosT * nx + sinT * bx; const uy = cosT * ny + sinT * by; const uz = sinT * bz;
          const faceZ = cosT * bz; const faceY = -sinT * ny + cosT * by;
          lit[i] = Math.min(1, Math.abs(faceZ * .85 - faceY * .35));
          const half = minDim * band.half * (.78 + .3 * Math.sin(u * Math.PI * 2.2 + .5) + .1 * Math.cos(u * 6 - t));
          for (let j = 0; j < strands; j++) {
            const v = (j / (strands - 1)) * 2 - 1;
            const z = p[2] + v * half * uz;
            const k = fov / (fov + z + 240);
            xs[j * stations + i] = width / 2 + (p[0] + v * half * ux) * k;
            ys[j * stations + i] = height / 2 + (p[1] + v * half * uy) * k;
          }
        }
        context.strokeStyle = colors[band.color];
        const chunk = 6;
        for (let j = 0; j < strands; j++) {
          const row = j * stations;
          const edge = Math.abs((j / (strands - 1)) * 2 - 1);
          context.lineWidth = .7 + Math.pow(edge, 3) * .5;
          for (let i = 0; i < stations - 1; i += chunk) {
            const end = Math.min(stations - 1, i + chunk);
            context.globalAlpha = Math.min(1, (.07 + lit[(i + end) >> 1] * .42) * band.alpha * 2 * boost);
            context.beginPath();
            context.moveTo(xs[row + i], ys[row + i]);
            for (let k = i + 1; k <= end; k++) context.lineTo(xs[row + k], ys[row + k]);
            context.stroke();
          }
        }
        // Occasional cross ribs give the front band its mesh.
        if (band.ribs) {
          context.lineWidth = .6;
          for (let i = 0; i < stations; i += band.ribs) {
            context.globalAlpha = Math.min(1, (.05 + lit[i] * .2) * band.alpha * 2 * boost);
            context.beginPath();
            context.moveTo(xs[i], ys[i]);
            for (let j = 1; j < strands; j++) context.lineTo(xs[j * stations + i], ys[j * stations + i]);
            context.stroke();
          }
        }
      });
    }
  };
}

// ---------------------------------------------------------------------------------------
// Neural brain: the node and wire layout of the Wiremesh Neural Brain study (side profile,
// both hemispheres, cerebellum, stem, inner hubs and sweeping fibre bundles), drawn as thin
// faint wires that sway slowly, with the occasional soft pulse travelling along a wire.
// ---------------------------------------------------------------------------------------
function buildBrain() {
  const nodes = []; const edges = [];
  const add = (x, y, z, tone, region = "cortex", big = false) => nodes.push({ x, y, z, tone, region, big }) - 1;
  const link = (a, b, extra = {}) => {
    if (a === b) return;
    if (!extra.c1 && edges.some((edge) => !edge.c1 && ((edge.a === a && edge.b === b) || (edge.a === b && edge.b === a)))) return;
    edges.push({ a, b, tone: extra.tone ?? nodes[a].tone, c1: extra.c1 ?? null, c2: extra.c2 ?? null });
  };
  // Tones: c cyan, a amber, v violet, k cobalt. Coordinates: x front(-) to back(+), y top(-) to bottom(+), z far(-) to near(+).
  const crest = [[-.96, .02, .02, "c", 1], [-.91, -.17, .04, "c", 0], [-.8, -.35, .03, "c", 1], [-.64, -.51, .02, "k", 0], [-.45, -.63, .03, "c", 1], [-.22, -.71, .02, "a", 0], [.02, -.74, .03, "a", 1],
    [.26, -.7, .02, "c", 0], [.49, -.61, .03, "v", 1], [.7, -.47, .02, "a", 0], [.86, -.29, .03, "a", 1], [.95, -.08, .02, "v", 0], [.91, .11, .03, "k", 1], [.74, .22, .02, "v", 0],
    [-.89, .16, .03, "v", 1], [-.72, .23, .02, "a", 0], [-.54, .19, .03, "c", 0]].map(([x, y, z, tone, big]) => add(x, y, z, tone, "cortex", Boolean(big)));
  const lateral = [[-.78, -.14, .34, "c", 1], [-.66, -.34, .38, "k", 0], [-.46, -.45, .44, "c", 1], [-.64, .02, .4, "a", 0], [-.44, -.18, .48, "v", 1], [-.22, -.52, .45, "c", 0], [.02, -.55, .47, "a", 1], [.25, -.5, .44, "c", 0],
    [-.16, -.27, .54, "c", 1], [.12, -.28, .54, "a", 0], [.36, -.3, .48, "v", 1], [.58, -.34, .38, "a", 0], [.76, -.16, .34, "a", 1], [.62, -.06, .46, "c", 0], [.78, .06, .32, "v", 0], [.54, .14, .42, "c", 1],
    [-.48, .14, .38, "v", 1], [-.5, .29, .32, "a", 0], [-.32, .37, .36, "c", 1], [-.28, .16, .48, "k", 0], [-.08, .38, .38, "v", 0], [-.04, .18, .5, "a", 1], [.16, .32, .38, "c", 1], [.24, .14, .48, "v", 0]];
  const near = []; const far = [];
  lateral.forEach(([x, y, z, tone, big]) => {
    near.push(add(x, y, z, tone, "cortex", Boolean(big)));
    far.push(add(x * .99, y * 1.01, -z, tone === "c" ? "k" : tone === "a" ? "v" : "c", "cortex", Boolean(big) && Math.abs(x) > .35));
  });
  const cerebellum = [[.26, .28, .04, "v", 0], [.44, .26, .24, "c", 1], [.64, .28, .18, "v", 0], [.77, .37, .04, "a", 1], [.72, .47, .22, "v", 0], [.54, .57, .26, "c", 1], [.34, .56, .2, "v", 0], [.22, .44, .26, "k", 0], [.48, .41, .34, "v", 1],
    [.44, .26, -.24, "k", 0], [.64, .28, -.18, "v", 1], [.72, .47, -.22, "c", 0], [.54, .57, -.26, "v", 0], [.34, .56, -.2, "a", 1], [.48, .41, -.34, "c", 0]].map(([x, y, z, tone, big]) => add(x, y, z, tone, "cerebellum", Boolean(big)));
  const stem = [[.34, .04, .13, .14, "c"], [.52, .1, .1, .11, "v"], [.69, .16, .075, .08, "a"], [.84, .21, .055, .055, "c"]].map(([y, cx, rx, rz, tone]) =>
    [0, 1, 2, 3].map((i) => { const angle = (i / 4) * Math.PI * 2 + Math.PI * .25; return add(cx + Math.cos(angle) * rx, y, Math.sin(angle) * rz, i % 2 ? "a" : tone, "stem"); }));
  const hubs = [[-.56, -.08, .08, "c"], [-.36, -.26, .14, "a"], [-.04, -.34, .12, "c"], [.28, -.26, .14, "a"], [.54, -.1, .1, "v"], [.02, .04, .08, "a"], [-.24, .16, .16, "v"], [.16, .16, .14, "c"], [.44, .38, .06, "v"],
    [-.36, -.24, -.14, "k"], [.26, -.24, -.14, "v"], [.02, .04, -.1, "c"]].map(([x, y, z, tone]) => add(x, y, z, tone, "hub"));

  const distance = (a, b) => Math.hypot(nodes[a].x - nodes[b].x, nodes[a].y - nodes[b].y, nodes[a].z - nodes[b].z);
  for (let i = 0; i < crest.length - 1; i++) if (i !== 13) link(crest[i], crest[i + 1]);
  const mesh = (group, reach, most) => group.forEach((a) => {
    group.filter((b) => {
      if (a === b || distance(a, b) > reach) return false;
      const na = nodes[a]; const nb = nodes[b]; // keep wires from jumping the gap above the temporal lobe
      return !(na.x < -.25 && nb.x < -.25 && ((na.y < -.02 && nb.y > .22) || (nb.y < -.02 && na.y > .22)));
    }).sort((p, q) => distance(a, p) - distance(a, q)).slice(0, most).forEach((b) => link(a, b));
  });
  mesh([...crest, ...near], .43, 5);
  mesh([...crest, ...far], .43, 5);
  mesh(cerebellum, .36, 5);
  link(cerebellum[0], stem[0][1]); link(cerebellum[7], stem[1][1]); link(cerebellum[1], crest[13]); link(cerebellum[2], crest[12]);
  stem.forEach((ring, r) => ring.forEach((node, i) => {
    link(node, ring[(i + 1) % 4]);
    if (r < stem.length - 1) { link(node, stem[r + 1][i]); link(node, stem[r + 1][(i + 1) % 4]); }
  }));
  link(stem[0][0], hubs[5]); link(stem[0][1], hubs[7]); link(stem[0][2], hubs[11]); link(stem[0][3], hubs[6]); link(stem[0][3], crest[16]);
  hubs.forEach((hub) => nodes.map((_, i) => i).filter((i) => i !== hub && nodes[i].region !== "stem" && distance(hub, i) < .44)
    .sort((p, q) => distance(hub, p) - distance(hub, q)).slice(0, 4).forEach((i) => link(hub, i)));
  // Sweeping bundles of curved fibres between hubs.
  const bundle = (a, b, apex1, apex2, strands, spread, tones) => {
    for (let s = 0; s < strands; s++) {
      const frac = strands === 1 ? 0 : s / (strands - 1) - .5;
      const offset = frac * spread; const wave = Math.sin(frac * Math.PI) * .14;
      link(a, b, { tone: tones[s % tones.length], c1: [apex1[0] + offset * .45, apex1[1] + offset, apex1[2] + wave], c2: [apex2[0] - offset * .45, apex2[1] + offset, apex2[2] - wave] });
    }
  };
  bundle(hubs[0], hubs[4], [-.35, -.62, .18], [.34, -.6, .18], 8, .26, ["c", "a", "v", "k"]);
  bundle(hubs[9], hubs[10], [-.25, -.56, -.2], [.25, -.54, -.2], 6, .22, ["v", "c", "a"]);
  bundle(hubs[0], hubs[6], [-.18, -.38, .28], [.22, .06, .28], 7, .24, ["a", "v", "c"]);
  bundle(hubs[5], hubs[1], [-.18, -.04, .22], [-.46, -.18, .2], 5, .18, ["c", "a"]);
  bundle(hubs[5], hubs[3], [.14, -.06, .22], [.4, -.16, .2], 5, .18, ["a", "v", "c"]);
  bundle(hubs[6], hubs[4], [-.05, .34, .24], [.38, .22, .22], 5, .16, ["v", "c", "a"]);
  bundle(stem[0][0], cerebellum[3], [.28, .18, .22], [.62, .22, .22], 6, .22, ["v", "c", "a"]);
  bundle(stem[1][1], cerebellum[5], [.24, .56, .2], [.56, .62, .18], 5, .16, ["c", "v"]);
  return { nodes, edges };
}

function createBrain() {
  const { nodes, edges } = buildBrain();
  const toneColor = { c: "accent", a: "signal", v: "violet", k: "ink" };
  const pulses = [];
  let time = 0; let nextPulse = 1.2;
  return {
    init() {},
    draw({ context, width, height, dt, colors, boost }) {
      time += dt;
      const narrow = width < 721;
      const size = Math.min(width * (narrow ? .42 : .25), height * .34);
      const cx = width * (narrow ? .5 : .56); const cy = height * (narrow ? .46 : .4);
      // A slow sway rather than a full turn, so the profile stays readable.
      const rotY = .06 + Math.sin(time * .16) * .42; const rotX = .03 + Math.sin(time * .11) * .06;
      const cosY = Math.cos(rotY); const sinY = Math.sin(rotY); const cosX = Math.cos(rotX); const sinX = Math.sin(rotX);
      const project = (x, y, z) => {
        const x1 = x * cosY - z * sinY; const z1 = z * cosY + x * sinY;
        const y2 = y * cosX - z1 * sinX; const z2 = z1 * cosX + y * sinX;
        const k = 3.4 / (3.4 - z2);
        return [cx + x1 * size * k, cy + y2 * size * k, z2];
      };
      const points = nodes.map((node) => project(node.x, node.y + Math.sin(time * .9 + node.x * 4) * .006, node.z));
      const depthFade = (z) => .45 + .55 * Math.min(1, Math.max(0, (z + .7) / 1.4)); // z grows toward the viewer
      context.lineCap = "round";
      edges.forEach((edge) => {
        const a = points[edge.a]; const b = points[edge.b];
        context.strokeStyle = colors[toneColor[edge.tone]];
        context.lineWidth = edge.c1 ? .7 : .9;
        context.globalAlpha = Math.min(1, (edge.c1 ? .16 : .22) * depthFade((a[2] + b[2]) / 2) * boost);
        context.beginPath();
        context.moveTo(a[0], a[1]);
        if (edge.c1) { const p = project(...edge.c1); const q = project(...edge.c2); context.bezierCurveTo(p[0], p[1], q[0], q[1], b[0], b[1]); }
        else context.lineTo(b[0], b[1]);
        context.stroke();
      });
      nodes.forEach((node, i) => {
        const [x, y, z] = points[i];
        context.fillStyle = colors[toneColor[node.tone]];
        context.globalAlpha = Math.min(1, (node.big ? .5 : .36) * depthFade(z) * boost);
        context.beginPath();
        context.arc(x, y, (node.big ? 2.4 : 1.4) * (size / 240 + .4), 0, Math.PI * 2);
        context.fill();
      });
      // Now and then a soft pulse runs along one wire.
      nextPulse -= dt;
      if (nextPulse <= 0 && pulses.length < 5) { pulses.push({ edge: edges[(Math.random() * edges.length) | 0], at: 0 }); nextPulse = .7 + Math.random() * 1.6; }
      for (let i = pulses.length - 1; i >= 0; i--) {
        const pulse = pulses[i];
        pulse.at += dt / 1.8;
        if (pulse.at >= 1) { pulses.splice(i, 1); continue; }
        const { edge } = pulse; const s = pulse.at; const u = 1 - s;
        const a = nodes[edge.a]; const b = nodes[edge.b];
        const from = [a.x, a.y, a.z]; const to = [b.x, b.y, b.z];
        const at = edge.c1
          ? [0, 1, 2].map((axis) => u * u * u * from[axis] + 3 * u * u * s * edge.c1[axis] + 3 * u * s * s * edge.c2[axis] + s * s * s * to[axis])
          : [0, 1, 2].map((axis) => from[axis] + (to[axis] - from[axis]) * s);
        const [x, y] = project(...at);
        const fade = Math.sin(s * Math.PI);
        context.fillStyle = colors[toneColor[edge.tone]];
        context.globalAlpha = Math.min(1, .16 * fade * boost);
        context.beginPath(); context.arc(x, y, 6, 0, Math.PI * 2); context.fill();
        context.globalAlpha = Math.min(1, .7 * fade * boost);
        context.beginPath(); context.arc(x, y, 1.8, 0, Math.PI * 2); context.fill();
      }
    }
  };
}

const factories = { orbit: createOrbit, ribbon: createRibbon, brain: createBrain };

export function initWallpaper(canvas, desktop) {
  const context = canvas.getContext("2d");
  let current = store.get("wallpaper", DEFAULT);
  if (!wallpapers.some((wallpaper) => wallpaper.id === current)) current = DEFAULT;
  let colors = {};
  let width = 0; let height = 0;
  let frame = 0; let last = 0;
  let idle = false;
  let renderer = null; let rendererId = null;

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
  const draw = (dt) => {
    context.clearRect(0, 0, width, height);
    renderer.draw({ context, width, height, dt, colors, boost: idle ? 2.2 : 1 });
    context.globalAlpha = 1;
  };
  const paused = () => document.hidden || (!idle && desktop.querySelector(".app-window.is-maximized:not(.is-minimized)"));
  const loop = (now) => {
    frame = requestAnimationFrame(loop);
    const elapsed = now - last;
    if (elapsed < FRAME_MS) return;
    last = now;
    if (!paused()) draw(Math.min(.05, elapsed / 1000));
  };
  const restart = () => {
    cancelAnimationFrame(frame);
    desktop.dataset.wallpaper = current;
    readColors();
    resize();
    const id = current === "still" ? (idle ? SCREENSAVER : null) : current;
    if (!id || !width) { renderer = null; rendererId = null; return; }
    if (id !== rendererId) { renderer = factories[id](); rendererId = id; }
    renderer.init({ width, height });
    // With reduced motion the wallpaper is a single still frame.
    if (REDUCED.matches) draw(.033); else { last = performance.now(); frame = requestAnimationFrame(loop); }
  };

  let resizeTimer = 0;
  window.addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(restart, 150); });
  document.addEventListener("themechange", () => { readColors(); if (REDUCED.matches) restart(); });
  REDUCED.addEventListener("change", restart);
  restart();

  // Steer the Orbit ring by dragging the bare desktop with a mouse or pen. Touch is left
  // alone so phones keep scrolling. Shift+drag is still the icon selection box (desktop.js).
  const readout = document.createElement("p");
  readout.className = "orbit-readout";
  readout.hidden = true;
  desktop.append(readout);
  let steering = null;
  const canSteer = (event) => current === "orbit" && rendererId === "orbit" && event.target === desktop && event.button === 0
    && event.pointerType !== "touch" && !event.shiftKey && !matchMedia("(max-width: 720px)").matches;
  const showReadout = (x, y) => {
    readout.textContent = `Tilt ${Math.round(renderer.view.tilt)}° · Speed ${renderer.view.pace.toFixed(1)}×`;
    readout.style.left = `${x + 16}px`;
    readout.style.top = `${y + 16}px`;
    readout.hidden = false;
  };
  desktop.addEventListener("pointerdown", (event) => {
    if (!canSteer(event)) return;
    event.preventDefault(); // no text selection while dragging
    steering = { id: event.pointerId, x: event.clientX, y: event.clientY };
    desktop.classList.add("is-steering-orbit");
    showReadout(event.clientX, event.clientY);
  });
  window.addEventListener("pointermove", (event) => {
    if (!steering || event.pointerId !== steering.id || rendererId !== "orbit") return;
    renderer.steer(event.clientX - steering.x, event.clientY - steering.y);
    steering.x = event.clientX; steering.y = event.clientY;
    showReadout(event.clientX, event.clientY);
    if (REDUCED.matches) draw(0); // reduced motion shows a still frame, so redraw it by hand
  });
  const stopSteering = (event) => {
    if (!steering || event.pointerId !== steering.id) return;
    steering = null;
    readout.hidden = true;
    desktop.classList.remove("is-steering-orbit");
    if (rendererId === "orbit") store.set("orbitView", renderer.view);
  };
  window.addEventListener("pointerup", stopSteering);
  window.addEventListener("pointercancel", stopSteering);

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
    setIdle(value) { idle = value; restart(); }
  };
}
