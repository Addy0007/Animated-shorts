// Night flight: the inside of a passenger plane (row 14 up front, camera where row 13 would be) and the plane seen from outside
// between clouds. First used: seat-14b-1 / seat-14b-2.
import * as THREE from "three";
import { Batch, lam } from "../../engine/build";
import { ctex } from "../../engine/look/paint";
import { NOINK } from "../../engine/post/ink";
import { glow, hdr, pool, tbox } from "./cosy";

type V3 = [number, number, number];
/** where people sit in row 14: B on the aisle (screen left), A at the window (screen right) */
export const SEAT_B: V3 = [-0.45, 0.46, 0.12], SEAT_A: V3 = [0.45, 0.46, 0.12];
const O: V3 = [0, 0, 0], col = (c: string) => lam("c" + c, () => ({ color: c }));
const rbox = (w: number, h: number, d: number, r: number) => {
  const s = new THREE.Shape(), x = -w / 2, y = 0; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 6 });
};
const fabric = () => lam("seatFabric", () => ({ map: ctex("seatFabric", 256, 256, (g) => { g.fillStyle = "#2b8c8a"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#3aa39c"; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) { g.beginPath(); g.arc(i * 32 + 16, j * 32 + 16, 5, 0, 7); g.fill(); } }) }));
const carpet = () => lam("cabinCarpet", () => ({ map: ctex("cabinCarpet", 512, 512, (g) => { g.fillStyle = "#3a3566"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? "#4b4580" : "#f2b53c"; g.save(); g.translate(i * 64 + 32, j * 64 + 32); g.rotate(0.78); const s = (i + j) % 2 ? 16 : 5; g.fillRect(-s, -s, 2 * s, 2 * s); g.restore(); } }) }));
const plate = (t: string) => ctex("plate" + t, 256, 128, (g) => { g.fillStyle = "#fff3d8"; g.fillRect(0, 0, 256, 128); g.strokeStyle = "#241726"; g.lineWidth = 12; g.strokeRect(6, 6, 244, 116); g.fillStyle = "#241726"; g.font = `900 88px "Arial Black", Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, 128, 70); });
const nightTex = () => ctex("planeWindow", 256, 340, (g, r) => { const k = g.createLinearGradient(0, 0, 0, 340); k.addColorStop(0, "#101a5a"); k.addColorStop(1, "#5a78d8"); g.fillStyle = k; g.fillRect(0, 0, 256, 340); g.fillStyle = "#fff6d0"; for (let i = 0; i < 16; i++) { g.beginPath(); g.arc(r() * 256, r() * 200, 2 + r() * 3, 0, 7); g.fill(); } g.beginPath(); g.arc(165, 95, 34, 0, 7); g.fill(); g.fillStyle = "#c8d8ff"; for (const [x, y, s] of [[40, 320, 70], [130, 335, 80], [220, 315, 66]]) { g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); } });

export type Cabin = { group: THREE.Group; /** cabin light 1 = on .. 0 = out */ light: (k: number) => void; /** red emergency glow near the floor, 0..1 */ alarm: (k: number) => void };
export const cabin = (root: THREE.Object3D): Cabin => {
  const G = new THREE.Group(), shell = new Batch(), seats = new Batch(); root.add(G);
  const under = (x: number, y: number, w: number, h: number, m: THREE.Material) => shell.add(new THREE.BoxGeometry(w, h, 14).translate(x + w / 2, y + h / 2, -1), m); // boxes seen from below need a bottom (tbox has none)
  const wall = col("#e6dff0"), trim = col("#b9aed0"), bin = col("#f4eef8");
  tbox(shell, O, -3.5, -0.1, -8, 4.55, 0.1, 14, carpet(), 1.1); under(-3.5, 2.72, 4.55, 0.1, col("#cfc4e4"));
  for (const [x, s] of [[1.05, 1], [-3.5, -1]] as const) {
    tbox(shell, O, s > 0 ? x : x - 0.2, 0, -8, 0.2, 2.8, 14, wall); tbox(shell, O, s > 0 ? x - 0.04 : x, 0, -8, 0.04, 0.32, 14, trim);
    for (let k = -7; k < 6; k++) { tbox(shell, O, s > 0 ? x - 0.025 : x, 0.32, k - 0.52, 0.025, 1.7, 0.04, trim); }
    under(s > 0 ? x - 0.62 : x, 2.12, 0.62, 0.46, bin); tbox(shell, O, s > 0 ? x - 0.64 : x + 0.6, 2.2, -8, 0.04, 0.05, 14, trim); for (let k = -7; k < 6; k++) tbox(shell, O, s > 0 ? x - 0.64 : x + 0.6, 2.12, k - 0.02, 0.05, 0.46, 0.03, trim);
  }
  // back wall: galley curtain and exit sign
  tbox(shell, O, -3.5, 0, -8.1, 4.55, 2.8, 0.1, col("#8a7cb4")); for (let i = 0; i < 9; i++) shell.add(new THREE.CylinderGeometry(0.09, 0.09, 2.1, 8).translate(-1.95 + i * 0.16, 1.05, -7.9), col(i % 2 ? "#c8405a" : "#b0344e"));
  shell.build(G, false);
  const seat = (x: number, z: number, i: number) => {
    const f = fabric(), W = 0.82; seats.add(rbox(W, 0.2, 0.62, 0.08).translate(x, 0.3, z - 0.28), f); seats.add(rbox(W, 1.04, 0.16, 0.16).rotateX(-0.09).translate(x, 0.42, z - 0.46), f);
    seats.add(rbox(0.56, 0.34, 0.05, 0.09).rotateX(-0.09).translate(x, 1.1, z - 0.33), col(i % 2 ? "#fff3d8" : "#fbe6bc"));
    for (const s of [-1, 1]) { seats.add(rbox(0.07, 0.07, 0.56, 0.03).translate(x + s * 0.44, 0.66, z - 0.3), col("#3c3a56")); tbox(seats, O, x + s * 0.44 - 0.025, 0.3, z - 0.1, 0.05, 0.37, 0.07, col("#3c3a56")); tbox(seats, O, x + s * 0.32 - 0.03, 0, z - 0.18, 0.06, 0.32, 0.3, col("#6a6688")); }
  };
  for (let r = 0; r < 7; r++) [-2.95, -2.05, -0.45, 0.45].forEach((x, i) => seat(x, -r * 1.05, i));
  seats.build(G, true);
  const sign = (t: string, x: number, y: number, z: number, w: number, m?: THREE.Material) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2), m ?? lam("plate" + t, () => ({ map: plate(t) }))); p.position.set(x, y, z); G.add(p); };
  sign("14B", -0.24, 0.4, 0.352, 0.17); sign("14A", 0.66, 0.4, 0.352, 0.17);
  const lit: [THREE.MeshBasicMaterial, THREE.Color][] = [], soft: [THREE.SpriteMaterial | THREE.MeshBasicMaterial, THREE.Color][] = [];
  const lamp = (geo: THREE.BufferGeometry, c: string, k: number, x: number, y: number, z: number) => { const m = hdr(c, k), o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.layers.set(NOINK); G.add(o); lit.push([m, m.color.clone()]); };
  const halo = (o: THREE.Sprite | THREE.Mesh, x: number, y: number, z: number) => { o.position.set(x, y, z); G.add(o); const m = o.material as THREE.SpriteMaterial; soft.push([m, m.color.clone()]); };
  for (const x of [0.36, -2.82]) lamp(new THREE.BoxGeometry(0.06, 0.05, 13.5), "#ffc890", 1.7, x, 2.62, -1.2);
  lamp(new THREE.BoxGeometry(0.3, 0.03, 13.5), "#ffe6c8", 1.5, -1.25, 2.7, -1.2);
  for (let r = 0; r < 7; r++) { for (const x of [0.28, -2.7]) halo(glow("#ffb870", 1.1, 0.3), x, 2.5, -r * 1.05); halo(pool("#ffd8a0", 1.6, 1.4, 0.3), -1.25, 0.02, -r * 1.05 + 0.4); }
  const ex = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.24), new THREE.MeshBasicMaterial({ map: ctex("exitSign", 310, 120, (g) => { g.fillStyle = "#1c8a4a"; g.fillRect(0, 0, 310, 120); g.fillStyle = "#ffffff"; g.font = `900 84px "Arial Black", Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("EXIT", 155, 64); }) })); ex.position.set(-1.25, 2.32, -7.75); ex.layers.set(NOINK); G.add(ex); const eg = glow("#4aff9a", 1.4, 0.35); eg.position.set(-1.25, 2.32, -7.7); G.add(eg);
  // windows: moonlit night, always on
  const wm = new THREE.MeshBasicMaterial({ map: nightTex(), fog: false });
  for (const [x, s] of [[1.045, -1], [-3.495, 1]] as const) for (let k = -7; k < 5; k++) {
    const shape = (w: number, h: number) => { const g = rbox(w, h, 0.01, w * 0.42); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h); return g; };
    const fr = new THREE.Mesh(shape(0.46, 0.62), trim), m = new THREE.Mesh(shape(0.34, 0.48), wm); fr.rotation.y = m.rotation.y = s * Math.PI / 2; fr.position.set(x + s * 0.005, 1.08, k * 1.05 + 0.42); m.position.set(x + s * 0.03, 1.15, k * 1.05 + 0.42); m.layers.set(NOINK); G.add(fr, m);
    const h = glow("#7a9cff", 0.95, 0.28); h.position.set(x + s * 0.08, 1.38, k * 1.05 + 0.42); G.add(h);
  }
  const red = [glow("#ff2a3a", 3.2, 1), glow("#ff2a3a", 2.4, 1), pool("#ff2a3a", 3.4, 3, 1)], base = new THREE.Color("#ff2a3a"); red[0].position.set(-1.3, 0.15, -0.5); red[1].position.set(1.0, 0.1, 0.8); red[2].position.set(-0.5, 0.02, 0.9); red.forEach((o) => G.add(o));
  return { group: G, light: (k) => { lit.forEach(([m, c]) => m.color.copy(c).multiplyScalar(0.04 + 0.96 * k)); soft.forEach(([m, c]) => m.color.copy(c).multiplyScalar(k)); }, alarm: (k) => red.forEach((o) => { (o.material as THREE.SpriteMaterial).color.copy(base).multiplyScalar(k * 0.7); o.visible = k > 0; }) };
};

/** passenger plane over moonlit clouds: nose toward +z, centre at the origin, 17 m long. update(t) drifts the clouds and blinks the wing lights */
export const nightFlight = (root: THREE.Object3D) => {
  const G = new THREE.Group(), P = new THREE.Group(), b = new Batch(), W = col("#f4f0fa"), C = col("#e8625a"), T = col("#2b8c8a"); root.add(G); G.add(P);
  b.add(new THREE.CylinderGeometry(1.15, 1.15, 11, 28).rotateX(Math.PI / 2), W); b.add(new THREE.SphereGeometry(1.15, 28, 18).scale(1, 1, 1.7).translate(0, 0, 5.5), W); b.add(new THREE.ConeGeometry(1.15, 4.4, 28).rotateX(-Math.PI / 2).translate(0, 0.0, -7.7), W);
  const slab = (pts: [number, number][], th: number) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false }); };
  for (const s of [-1, 1]) { b.add(slab([[0.6 * s, 2.2], [8.2 * s, -2.4], [8.2 * s, -3.5], [0.6 * s, -1.4]], 0.16).rotateX(Math.PI / 2).translate(0, -0.35, 0), W); b.add(slab([[0.3 * s, -6.6], [3.1 * s, -8.4], [3.1 * s, -9.1], [0.3 * s, -8.6]], 0.12).rotateX(Math.PI / 2).translate(0, 0.25, 0), W);
    b.add(new THREE.CylinderGeometry(0.5, 0.4, 1.9, 18).rotateX(Math.PI / 2).translate(3.0 * s, -0.95, 0.9), C); b.add(new THREE.CylinderGeometry(0.36, 0.36, 0.06, 18).rotateX(Math.PI / 2).translate(3.0 * s, -0.95, 1.87), col("#2a2540")); b.add(slab([[8.1 * s, 0], [8.25 * s, 0], [8.6 * s, 1.0], [8.45 * s, 1.0]], 0.9).translate(0, -0.45, -3.5), C); }
  b.add(slab([[-6.2, 0.6], [-9.0, 3.6], [-9.8, 3.6], [-9.2, 0.4]], 0.16).rotateY(-Math.PI / 2).translate(0.08, 0.3, 0), C); for (const s of [-1, 1]) tbox(b, O, s > 0 ? 1.05 : -1.15, -0.42, -5.4, 0.1, 0.16, 11, T); b.build(P, true);
  const lit = hdr("#ffd890", 2.2); for (const s of [-1, 1]) for (let i = 0; i < 20; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.24), lit); m.position.set(s * 1.13, 0.24, 4.9 - i * 0.52); m.layers.set(NOINK); P.add(m); }
  for (const x of [-0.45, 0.45]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.36, 0.1), hdr("#9ad8ff", 1.2)); m.position.set(x, 0.55, 6.92); m.rotation.set(-0.75, x * 0.7, 0); m.layers.set(NOINK); P.add(m); }
  const wl = [glow("#ff3a3a", 2.4, 1), glow("#4aff8a", 2.4, 1)]; wl[0].position.set(8.4, 0, -2.6); wl[1].position.set(-8.4, 0, -2.6); P.add(...wl);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(4.2, 32, 20), hdr("#fff2c8", 1.25)); moon.position.set(-22, 27, -70); moon.layers.set(NOINK); const mg = glow("#c8d4ff", 34, 0.45); mg.position.copy(moon.position); G.add(moon, mg);
  const clouds: THREE.Group[] = []; for (let i = 0; i < 22; i++) { const g = new THREE.Group(), cb = new Batch(), h = (k: number) => { const v = Math.sin(i * 91.7 + k * 37.3) * 43758.5; return v - Math.floor(v); }; for (let k = 0; k < 7; k++) cb.add(new THREE.SphereGeometry(1.8 + 2.2 * h(k), 18, 12).scale(1.3, 0.75, 1).translate((k - 3) * 2.3, 0.9 * h(k + 9), 3 * h(k + 20)), col(i % 3 ? "#c4ccf4" : "#e0e2ff")); cb.build(g, false); g.position.set(-34 + 68 * h(31), -10 - 5 * h(33), 0); g.userData.z = 90 * h(35); clouds.push(g); G.add(g); }
  return { group: G, plane: P, update: (t: number) => { clouds.forEach((g) => { g.position.z = 14 - ((g.userData.z + t * 7) % 90); }); P.position.y = 0.25 * Math.sin(t * 1.1); P.rotation.z = 0.05; wl.forEach((w, i) => w.scale.setScalar(((t * 1.4 + i * 0.5) % 1) < 0.3 ? 3 : 0.8)); } };
};
