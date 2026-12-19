// Background scenery you can drop into any outdoor set: mountains with snow caps, rolling hills, clouds, a village, a skyline,
// patchwork farm fields. Everything is built around a set origin `o` and merged into a Batch (clouds go to their own Group, no ink).
import * as THREE from "three";
import { Batch, lam } from "../../engine/build";
import { ctex } from "../../engine/look/paint";
import { NOINK } from "../../engine/post/ink";

type O = readonly [number, number, number];
const col = (c: string) => lam("c" + c, () => ({ color: c }));
export const seeded = (seed: number) => { let s = seed * 9301 + 49297; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };
const box = (b: Batch, x: number, y: number, z: number, w: number, h: number, d: number, c: string) =>
  b.add(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), col(c));
/** angle range helper: [a0, a1] radians, 0 = +z, so a around PI is behind a camera that looks toward -z */
const pol = (a: number, r: number) => [Math.sin(a) * r, Math.cos(a) * r] as const;

export const mountains = (b: Batch, o: O, n: number, r0: number, r1: number, hMin: number, hMax: number, seed = 5, a0 = 0, a1 = Math.PI * 2) => {
  const r = seeded(seed), rock = ["#8d9fba", "#7f93b4", "#9aa9c2"];
  for (let i = 0; i < n; i++) {
    const [dx, dz] = pol(a0 + (a1 - a0) * (i + r() * 0.8) / n, r0 + (r1 - r0) * r()), h = hMin + (hMax - hMin) * r(), rad = h * (0.9 + 0.5 * r());
    b.add(new THREE.ConeGeometry(rad, h, 6).translate(o[0] + dx, h / 2, o[2] + dz), col(rock[i % 3]));
    // snow cap: a little bigger (14 % wider) because depth resolution at 2 km is metres, so it sits just outside the rock cone (no z-fighting)
    b.add(new THREE.ConeGeometry(rad * 0.34 * 1.14, h * 0.34 * 1.06, 6).translate(o[0] + dx, h * 1.01 - h * 0.34 * 1.06 / 2, o[2] + dz), col("#f4f8ff"));
  }
};
export const hills = (b: Batch, o: O, n: number, r0: number, r1: number, rMin: number, rMax: number, seed = 7, a0 = 0, a1 = Math.PI * 2) => {
  const r = seeded(seed), greens = ["#6fbf4a", "#5aaa42", "#86cf5a", "#4f9a3e"];
  for (let i = 0; i < n; i++) {
    const [dx, dz] = pol(a0 + (a1 - a0) * (i + r() * 0.8) / n, r0 + (r1 - r0) * r()), rad = rMin + (rMax - rMin) * r();
    b.add(new THREE.SphereGeometry(1, 18, 10).scale(rad * 1.4, rad * 0.45, rad).translate(o[0] + dx, 0, o[2] + dz), col(greens[i % 4]));
  }
};
/** soft white clouds (clusters of squashed spheres) in their own group: no ink, no shadow */
export const clouds = (parent: THREE.Object3D, o: O, n: number, r0: number, r1: number, y0: number, y1: number, seed = 11, scale = 1) => {
  const g = new THREE.Group(), b = new Batch(), r = seeded(seed);
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, rr = r0 + (r1 - r0) * r(), cx = o[0] + Math.sin(a) * rr, cz = o[2] + Math.cos(a) * rr, cy = y0 + (y1 - y0) * r();
    const k = (0.8 + r() * 0.8) * scale, parts = 4 + Math.floor(r() * 3);
    for (let j = 0; j < parts; j++) b.add(new THREE.SphereGeometry(1, 12, 8).scale(k * (16 + r() * 12), k * (6 + r() * 4), k * (10 + r() * 6)).translate(cx + (j - parts / 2) * k * 14 + (r() - 0.5) * 8, cy + (r() - 0.5) * 4, cz + (r() - 0.5) * 14), col("#ffffff"));
  }
  b.build(g, false); g.traverse((c) => c.layers.set(NOINK)); parent.add(g);
  return g;
};
/** little houses with pyramid roofs; s scales everything (1 = 8 m houses) */
export const village = (b: Batch, o: O, cx: number, cz: number, n: number, spread: number, s = 1, seed = 13) => {
  const r = seeded(seed), walls = ["#f1e2c0", "#e6d3b3", "#f4ead8", "#d9e4ee"], roofs = ["#c0504a", "#b5653f", "#8a4a3a", "#4a6a9a"];
  for (let i = 0; i < n; i++) {
    const x = o[0] + cx + (r() - 0.5) * spread, z = o[2] + cz + (r() - 0.5) * spread, w = (6 + r() * 4) * s, d = (6 + r() * 4) * s, h = (4 + r() * 3) * s;
    box(b, x, 0, z, w, h, d, walls[i % 4]);
    b.add(new THREE.ConeGeometry(Math.max(w, d) * 0.74, h * 0.7, 4).rotateY(Math.PI / 4).scale(w / Math.max(w, d), 1, d / Math.max(w, d)).translate(x, h + h * 0.35, z), col(roofs[i % 4]));
    if (r() < 0.6) b.add(new THREE.ConeGeometry(2.2 * s, 6 * s, 8).translate(x + w * 0.9, 3 * s, z + d * 0.4), col(i % 2 ? "#3f9a4a" : "#4fb04f"));
  }
};
/** tall lit-window towers on a ring (or arc) around the set */
export const skyline = (b: Batch, o: O, n: number, r0: number, r1: number, hMin: number, hMax: number, seed = 17, a0 = 0, a1 = Math.PI * 2) => {
  const r = seeded(seed), tints = ["#cfd8e6", "#e3d3c0", "#c7dccd"];
  const mats = tints.map((t, k) => lam("bldg" + k, () => ({
    map: ctex("bwin" + k, 64, 128, (g, rr) => {
      g.fillStyle = t; g.fillRect(0, 0, 64, 128);
      for (let y = 6; y < 124; y += 12) for (let x = 6; x < 60; x += 12) { g.fillStyle = rr() < 0.4 ? "#ffe9a0" : "#6f86a6"; g.fillRect(x, y, 7, 7); }
    }),
  })));
  for (let i = 0; i < n; i++) {
    const [dx, dz] = pol(a0 + (a1 - a0) * (i + r() * 0.7) / n, r0 + (r1 - r0) * r()), w = 9 + r() * 9, h = hMin + (hMax - hMin) * r() * r();
    b.add(new THREE.BoxGeometry(w, h, w * (0.8 + r() * 0.4)).translate(o[0] + dx, h / 2, o[2] + dz), mats[i % 3]);
  }
};
/** flat patchwork farm fields on a grid (cells never overlap, so no two tops are coplanar), 0.4 m thick so they never z-fight the ground */
export const patchwork = (b: Batch, o: O, cell: number, reach: number, skip: (x: number, z: number) => boolean, seed = 19) => {
  const r = seeded(seed), cs = ["#8fcf5a", "#b5d65a", "#d9c95a", "#6fb04a", "#c9b46a", "#9ad06a"];
  const n = Math.floor(reach / cell);
  for (let gx = -n; gx <= n; gx++) for (let gz = -n; gz <= n; gz++) {
    const w = cell * (0.55 + 0.35 * r()), d = cell * (0.55 + 0.35 * r()), x = gx * cell + (cell - w) * (r() - 0.5), z = gz * cell + (cell - d) * (r() - 0.5);
    if (r() < 0.18 || skip(x, z) || Math.hypot(x, z) > reach) continue;
    box(b, o[0] + x, 0, o[2] + z, w, 0.4, d, cs[Math.floor(r() * 6)]);
  }
};
