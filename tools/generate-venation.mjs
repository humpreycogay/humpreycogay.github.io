#!/usr/bin/env node
// Generates images/leaf-venation.svg, the loading screen's backdrop: the vein network of a
// leaf seen up close. A curved midrib, tapering secondary veins that bend toward the tip,
// and a mesh of small areoles (Voronoi cells of jittered points) between them.
// The SVG is used as a CSS mask, so only its shape matters; colour comes from the theme.
// Deterministic: the same seed always gives the same leaf.
//
//   node tools/generate-venation.mjs          # default seed
//   node tools/generate-venation.mjs 7        # another leaf
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const W = 1600;
const H = 1000;
let seed = Number(process.argv[2]) || 23;
const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const lerp = (a, b, t) => a + (b - a) * t;
const r1 = (n) => Math.round(n * 10) / 10;

// Cubic bezier point and tangent.
function bezier([p0, p1, p2, p3], t) {
  const u = 1 - t;
  return [
    u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
    u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]
  ];
}

// A tapering vein as a filled outline: offset each side of the centre line by half its width.
function taperedPath(points, w0, w1) {
  const left = [];
  const right = [];
  points.forEach((p, i) => {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(points.length - 1, i + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    const w = lerp(w0, w1, i / (points.length - 1)) / 2;
    left.push([p[0] - (dy / len) * w, p[1] + (dx / len) * w]);
    right.push([p[0] + (dy / len) * w, p[1] - (dx / len) * w]);
  });
  const ring = [...left, ...right.reverse()];
  return "M" + ring.map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L") + "Z";
}

const paths = [];

// Midrib: enters low on the left, leaves high on the right, bowing below centre.
const midrib = [[-120, 1130], [420, 860], [1050, 520], [1760, -140]];
const midPoints = Array.from({ length: 60 }, (_, i) => bezier(midrib, i / 59));
paths.push(taperedPath(midPoints, 9, 3));

// Secondary veins: alternate sides along the midrib, angled toward the tip, curving outward.
const secondaries = [];
for (let i = 0, side = 1; i < 11; i++, side = -side) {
  const t = .04 + i * .09 + rand() * .025;
  const base = bezier(midrib, t);
  const ahead = bezier(midrib, Math.min(1, t + .01));
  const along = Math.atan2(ahead[1] - base[1], ahead[0] - base[0]);
  const angle = along + side * (.7 + rand() * .15);
  const length = 520 + rand() * 260;
  const bend = -side * (.55 + rand() * .2); // swings back toward the tip as it nears the margin
  const pts = [];
  for (let s = 0; s <= 40; s++) {
    const k = s / 40;
    const a = angle + bend * k * k;
    const prev = pts[pts.length - 1] ?? base;
    pts.push(s === 0 ? base : [prev[0] + Math.cos(a) * length / 40, prev[1] + Math.sin(a) * length / 40]);
  }
  secondaries.push(pts);
  paths.push(taperedPath(pts, 4.2, .6));
}

// Tertiary veins: smooth, gently bowed spurs off each secondary, reaching into the mesh.
for (const vein of secondaries) {
  for (let j = 6; j < 34; j += 5 + Math.floor(rand() * 5)) {
    const p = vein[j];
    const q = vein[j + 1];
    const along = Math.atan2(q[1] - p[1], q[0] - p[0]);
    const turn = rand() < .5 ? 1 : -1;
    const angle = along + turn * (1.1 + rand() * .4);
    const bow = turn * (rand() - .3) * .6;
    const length = 60 + rand() * 120;
    let prev = p;
    const pts = [p];
    for (let s = 1; s < 14; s++) {
      const a = angle + bow * (s / 13);
      prev = [prev[0] + Math.cos(a) * length / 13, prev[1] + Math.sin(a) * length / 13];
      pts.push(prev);
    }
    paths.push(taperedPath(pts, 1.9, .35));
  }
}

// Areoles: Voronoi cells of a jittered grid, each clipped by the bisectors of its neighbours.
const CELL = 34;
const cols = Math.ceil(W / CELL) + 2;
const rows = Math.ceil(H / CELL) + 2;
const sites = [];
for (let y = -1; y < rows - 1; y++) {
  sites[y + 1] = [];
  for (let x = -1; x < cols - 1; x++) {
    sites[y + 1][x + 1] = [(x + .5 + (rand() - .5) * .98) * CELL, (y + .5 + (rand() - .5) * .98) * CELL];
  }
}
function clip(poly, [px, py], [qx, qy]) {
  // Keep the half-plane closer to p than to q.
  const mx = (px + qx) / 2;
  const my = (py + qy) / 2;
  const nx = qx - px;
  const ny = qy - py;
  const side = ([x, y]) => (x - mx) * nx + (y - my) * ny;
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const sa = side(a);
    const sb = side(b);
    if (sa <= 0) out.push(a);
    if ((sa < 0 && sb > 0) || (sa > 0 && sb < 0)) {
      const t = sa / (sa - sb);
      out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]);
    }
  }
  return out;
}
// Three near-hairline weights, so the mesh is not mechanically even.
const cells = [[], [], []];
for (let y = 1; y < rows - 1; y++) {
  for (let x = 1; x < cols - 1; x++) {
    const p = sites[y][x];
    let poly = [[p[0] - CELL * 2, p[1] - CELL * 2], [p[0] + CELL * 2, p[1] - CELL * 2], [p[0] + CELL * 2, p[1] + CELL * 2], [p[0] - CELL * 2, p[1] + CELL * 2]];
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const q = sites[y + dy]?.[x + dx];
        if ((dx || dy) && q) poly = clip(poly, p, q);
      }
    }
    const r = rand();
    if (poly.length > 2) cells[r < .7 ? 0 : r < .93 ? 1 : 2].push("M" + poly.map(([px, py]) => `${r1(px)} ${r1(py)}`).join("L") + "Z");
  }
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
<g fill="none" stroke="#000" stroke-linejoin="round">
<path stroke-width=".5" d="${cells[0].join("")}"/>
<path stroke-width=".65" d="${cells[1].join("")}"/>
<path stroke-width=".8" d="${cells[2].join("")}"/>
</g>
<path fill="#000" d="${paths.join("")}"/>
</svg>
`;
const out = join(dirname(fileURLToPath(import.meta.url)), "..", "images", "leaf-venation.svg");
writeFileSync(out, svg);
console.log(`Wrote ${out} (${(svg.length / 1024).toFixed(1)} KB, ${cells.flat().length} areoles, ${paths.length} veins)`);
