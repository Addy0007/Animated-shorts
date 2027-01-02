// Inside a touch, in three sizes. First used: fingers-never-touch.
// skinRange: skin as a mountain range with a second one hanging upside down above it; a few peaks meet (MEET), others miss (MISS). Flat spot for
//   the cast at the origin. diveTunnel: fly down -z past cells (0 .. -28) and molecules (-32 .. -60) into nothing (atoms go at z = -84).
// atomVoid: dark space with a glowing floor disc.
import * as THREE from "three";
import { glow, pool } from "./cosy";
import { NOINK } from "../../engine/post/ink";
type V3 = [number, number, number];
const rnd = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
export const ROOF = 5.4, MEET: [number, number][] = [[1.75, -3.4], [-5.5, -11], [6.5, -14], [-1, -21]], MISS: [number, number][] = [[-1.9, -4.2], [4.2, -8], [-3, -15], [3, -24], [-10, -19]];
const hill = (x: number, z: number, up: boolean) => {
  const ph = up ? 1.9 : 0, r = Math.pow(0.5 + 0.5 * Math.cos(z * 1.05 + 1.1 * Math.sin(x * 0.28 + ph) + ph), 1.4) * 1.05 + 0.28 * Math.sin(x * 1.3 + ph * 3) * Math.cos(z * 0.9) + 0.1 * Math.sin(x * 3.1 + z * 2.3);
  let peak = 0; for (const [l, h] of [[MEET, ROOF / 2 + 0.12], [MISS, ROOF / 2 - 0.5]] as [typeof MEET, number][]) for (const [a, b] of l) { const d = Math.hypot(x - a, (z - b) * 1.1); peak = Math.max(peak, h * Math.min(1, 1.12 * Math.exp(-((d / 1.15) ** 2)))); }
  const flat = up ? 1 : Math.min(1, Math.max(0, (Math.hypot(x, (z + 0.3) * 0.9) - 1.6) / 1.5)); return Math.max(r * flat, peak);
};
export const skinRange = (root: THREE.Object3D, o: V3) => {
  const g = new THREE.Group(); root.add(g); g.position.set(...o);
  for (const up of [false, true]) {
    const geo = new THREE.PlaneGeometry(44, 46, 220, 230); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, -15); const p = geo.attributes.position, c = new Float32Array(p.count * 3), lo = new THREE.Color(up ? "#a8405a" : "#b84c56"), hi = new THREE.Color(up ? "#ffb394" : "#ffc9a0"), k = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const h = hill(p.getX(i), p.getZ(i), up); p.setY(i, up ? ROOF - h : h); k.copy(lo).lerp(hi, Math.min(1, 0.12 + h / 2.3)); k.toArray(c, i * 3); }
    geo.setAttribute("color", new THREE.BufferAttribute(c, 3)); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: new THREE.Color(up ? "#6a2038" : "#2a0810"), emissiveIntensity: 0.6 })); m.receiveShadow = !up; g.add(m);
  }
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(120, 30), new THREE.MeshBasicMaterial({ color: "#ffd98a", fog: false })); sky.position.set(0, 2.7, -39); sky.layers.set(NOINK); g.add(sky);
  const s = glow("#fff0b0", 16, 0.9); s.position.set(1, 2.8, -36); g.add(s); return g;
};
export const diveTunnel = (root: THREE.Object3D, o: V3) => {
  const g = new THREE.Group(); root.add(g); g.position.set(...o); const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), C = new THREE.Color();
  const inst = (geo: THREE.BufferGeometry, l: { p: V3; s: V3; c: string; r?: V3 }[]) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.06 }), l.length); l.forEach((e, i) => { m.setMatrixAt(i, M.compose(new THREE.Vector3(...e.p), Q.setFromEuler(E.set(...(e.r ?? [0, 0, 0]))), new THREE.Vector3(...e.s))); m.setColorAt(i, C.set(e.c)); }); m.frustumCulled = false; g.add(m); };
  const ball = new THREE.SphereGeometry(1, 28, 20), cells: Parameters<typeof inst>[1] = [], nuc: typeof cells = [], mol: typeof cells = [], rod: typeof cells = [];
  for (let i = 0; i < 120; i++) { const a = i * 2.4, r = 2.3 + 4.4 * rnd(i), z = -1 - 27 * (i / 120), x = r * Math.cos(a), y = r * Math.sin(a) * 1.25, s = 0.8 + 0.5 * rnd(i, 2); cells.push({ p: [x, y, z], s: [s, s * 0.9, s * 0.55], c: ["#ff9a8e", "#ffb28a", "#f27a92", "#ffc4a4"][i % 4] }); nuc.push({ p: [x * 0.97, y * 0.97, z + s * 0.5], s: [s * 0.34, s * 0.34, s * 0.16], c: "#a83a78" }); }
  for (let i = 0; i < 150; i++) { const a = i * 2.4, r = 1.9 + 4.6 * rnd(i, 5), z = -31 - 37 * (i / 150), b: V3 = [r * Math.cos(a), r * Math.sin(a) * 1.25, z], t = rnd(i, 6) * 6.283; mol.push({ p: b, s: [0.5, 0.5, 0.5], c: ["#ff5a5a", "#4a8aff", "#3ad0a0"][i % 3] }); for (const k of [-0.9, 0.95]) { const q: V3 = [b[0] + 0.95 * Math.cos(t + k), b[1] + 0.95 * Math.sin(t + k), z]; mol.push({ p: q, s: [0.32, 0.32, 0.32], c: "#fff3e0" }); rod.push({ p: [(b[0] + q[0]) / 2, (b[1] + q[1]) / 2, z], s: [0.11, 0.95, 0.11], r: [0, 0, t + k - Math.PI / 2], c: "#ffd23a" }); } }
  inst(ball, cells); inst(ball, nuc); inst(ball, mol); inst(new THREE.CylinderGeometry(1, 1, 1, 10), rod);
  const n = 500, sp = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = rnd(i, 8) * 6.283, r = 2 + 16 * rnd(i, 9); sp.set([r * Math.cos(a), r * Math.sin(a), -58 - 50 * rnd(i, 10)], i * 3); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(sp, 3)); const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: "#8a9aff", size: 0.09, transparent: true, opacity: 0.8 })); pts.layers.set(NOINK); g.add(pts);
  const bgm = new THREE.MeshBasicMaterial({ color: "#d8506e", side: THREE.BackSide, fog: false }), bg = new THREE.Mesh(new THREE.SphereGeometry(70, 24, 16), bgm); bg.layers.set(NOINK); g.add(bg);
  const K: [number, THREE.Color][] = [[0, new THREE.Color("#d8506e")], [-22, new THREE.Color("#a83a78")], [-36, new THREE.Color("#4a34a0")], [-58, new THREE.Color("#3a2a90")], [-72, new THREE.Color("#0d0b26")]];
  /** z = where the camera is, measured from the origin of the tunnel */
  return { g, update: (z: number) => { bg.position.z = z; let i = 0; while (i < K.length - 2 && z < K[i + 1][0]) i++; bgm.color.copy(K[i][1]).lerp(K[i + 1][1], Math.min(1, Math.max(0, (K[i][0] - z) / (K[i][0] - K[i + 1][0])))); } };
};
export const atomVoid = (root: THREE.Object3D, o: V3) => {
  const g = new THREE.Group(); root.add(g); g.position.set(...o); const bg = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 16), new THREE.MeshBasicMaterial({ color: "#0d0b26", side: THREE.BackSide, fog: false })); bg.layers.set(NOINK); g.add(bg);
  const n = 420, sp = new Float32Array(n * 3); for (let i = 0; i < n; i++) sp.set([(rnd(i, 1) - 0.5) * 44, rnd(i, 2) * 26 - 8, -6 - 26 * rnd(i, 3)], i * 3); const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(sp, 3)); const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: "#8a9aff", size: 0.1, transparent: true, opacity: 0.75 })); pts.layers.set(NOINK); g.add(pts);
  for (const [c, x, y, s] of [["#5a3aff", -4, 3, 13], ["#ff3a9a", 5, 1, 11]] as const) { const l = glow(c, s, 0.3); l.position.set(x, y, -12); g.add(l); } const f = pool("#6a7aff", 6, 3.6, 0.55); f.position.y = 0.0; g.add(f); return g;
};
