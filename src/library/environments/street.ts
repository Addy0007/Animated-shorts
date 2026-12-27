// A shopping street, ready for a story: a row of shops behind the pavement, road, houses across, trees, lamps that light up at night,
// bench, hydrant, letter box. Metres. People stand on the pavement at y = 0, z -2.2 .. 0.8, facing +z; the shop fronts are at z = -4,
// the road runs along x at z 1.6 .. 7. A camera a little to one side (az 0.3 .. 0.9) looks down the street: that is the deep view.
import * as THREE from "three";
import { Batch, addVeg, house, lam } from "../../engine/build";
import { ctex, rep } from "../../engine/look/paint";
import { NOINK } from "../../engine/post/ink";
import { glow, hdr, pool, tbox } from "./cosy";
import { clouds, hills, seeded } from "./scenery";

type Shop = { name: string; wall: string; awn: string; door: string; h: number };
const SHOPS: Shop[] = [
  { name: "SOCK DROP", wall: "#e8b04a", awn: "#3f7fc4", door: "#2f5a94", h: 6.4 }, { name: "CRUMB & CO", wall: "#f0d8b4", awn: "#d8473f", door: "#a83028", h: 5.6 },
  { name: "DOG EAR BOOKS", wall: "#7fb8a4", awn: "#f2b53c", door: "#8a4e28", h: 6.9 }, { name: "PETAL", wall: "#e8a0a0", awn: "#4a9a5a", door: "#2f6a44", h: 5.8 },
  { name: "BOLT & SONS", wall: "#a8b8d8", awn: "#e8762c", door: "#4a4458", h: 6.6 }, { name: "MOON NOODLES", wall: "#d88a5a", awn: "#6a4f9c", door: "#43306c", h: 6.0 },
];
const col = (c: string) => lam("c" + c, () => ({ color: c }));
const W = 5;
/** shop front, 5 m wide: door, display window, sign, upper windows (lit = warm glass for the night version) */
const front = (s: Shop, i: number, lit: boolean) => ctex(`shop${i}${lit}`, 1000, Math.round(s.h * 200), (g) => {
  const H = Math.round(s.h * 200), ink = "#2a1c2c", y = (m: number) => H - m * 200, box = (x: number, b: number, w: number, h: number, c: string, l = 7) => { g.fillStyle = c; g.fillRect(x * 200, y(b + h), w * 200, h * 200); if (l) { g.strokeStyle = ink; g.lineWidth = l; g.strokeRect(x * 200, y(b + h), w * 200, h * 200); } };
  g.fillStyle = s.wall; g.fillRect(0, 0, 1000, H); g.fillStyle = "rgba(60,30,40,.10)"; for (let r = 0; r < s.h * 5; r++) for (let c = 0; c < 9; c++) if ((r * 7 + c * 5 + i) % 6 === 0) g.fillRect(c * 118 + (r % 2) * 59, r * 40, 104, 30);
  const pane = (x: number, b: number, w: number, h: number) => { const a = g.createLinearGradient(0, y(b + h), 0, y(b)); a.addColorStop(0, lit ? "#ffe29a" : "#8cc4e4"); a.addColorStop(1, lit ? "#ffb84a" : "#cfeaf4"); g.fillStyle = a; g.fillRect(x * 200, y(b + h), w * 200, h * 200); if (!lit) { g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.moveTo((x + w * 0.2) * 200, y(b)); g.lineTo((x + w * 0.5) * 200, y(b + h)); g.lineTo((x + w * 0.7) * 200, y(b + h)); g.lineTo((x + w * 0.4) * 200, y(b)); g.fill(); } g.strokeStyle = ink; g.lineWidth = 9; g.strokeRect(x * 200, y(b + h), w * 200, h * 200); };
  box(0, 0, 5, 0.35, "#6a5a68", 6); box(0.5, 0.42, 2.7, 1.98, "#fff6e6"); pane(0.62, 0.54, 2.46, 1.74);
  for (let k = 0; k < 5; k++) { const c = [s.awn, "#f6efe0", s.door][k % 3], x = 0.95 + k * 0.45; g.fillStyle = c; g.strokeStyle = ink; g.lineWidth = 6; g.beginPath(); if ((k + i) % 2) g.arc(x * 200, y(0.72), 34, 0, 7); else g.rect(x * 200 - 32, y(0.56) - 70, 64, 70); g.fill(); g.stroke(); }
  box(3.55, 0, 0.98, 2.3, s.door); pane(3.7, 0.95, 0.68, 1.15); g.fillStyle = "#f2c84a"; g.beginPath(); g.arc(4.42 * 200, y(0.8), 11, 0, 7); g.fill();
  box(0.25, 2.86, 4.5, 0.62, s.door); g.fillStyle = "#fff3d8"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 ${Math.min(92, 1080 / s.name.length)}px "Arial Black", Arial, sans-serif`; g.fillText(s.name, 500, y(3.16));
  for (const x of [0.65, 2.05, 3.45]) { box(x - 0.09, 3.96, 1.08, 1.4, "#fff6e6"); pane(x, 4.05, 0.9, 1.22); g.beginPath(); g.moveTo((x + 0.45) * 200, y(4.05)); g.lineTo((x + 0.45) * 200, y(5.27)); g.stroke(); box(x - 0.14, 3.86, 1.18, 0.12, s.awn, 5); }
  box(0, s.h - 0.28, 5, 0.28, "#f6ead6", 6);
});
const slabs = () => ctex("pavement", 512, 512, (g, r) => { g.fillStyle = "#cfc4b8"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = `rgba(${r() < 0.5 ? "255,250,240" : "110,90,100"},${0.05 + 0.1 * r()})`; g.fillRect(i * 128, j * 128, 128, 128); } g.strokeStyle = "#a89a94"; g.lineWidth = 5; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke(); } });
const tar = () => ctex("tar", 512, 512, (g, r) => { g.fillStyle = "#6a6878"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 500; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,.06)" : "rgba(20,16,40,.10)"; g.fillRect(r() * 512, r() * 512, 3 + r() * 9, 2 + r() * 4); } });

export type Street = { group: THREE.Group; /** lamps and shop windows on or off, call it per shot */ night: (on: boolean) => void };
export const LAMP_X = [-8.4, -1.9, 4.6, 11.1];
export const street = (root: THREE.Object3D, o: { clear?: [number, number] } = {}): Street => {
  const g = new THREE.Group(), b = new Batch(), lamps = new THREE.Group(), r = seeded(23), O = [0, 0, 0] as const, free = (x: number, w = 0.4) => !o.clear || x < o.clear[0] - w || x > o.clear[1] + w; root.add(g);
  const flat = (w: number, d: number, x: number, y: number, z: number, m: THREE.Material) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); p.receiveShadow = true; g.add(p); };
  flat(120, 5.6, 0, 0, -1.2, lam("pave", () => ({ map: rep(slabs(), 40, 1.87) }))); flat(120, 5.8, 0, -0.12, 4.5, lam("tar", () => ({ map: rep(tar(), 24, 1.2) }))); flat(120, 5, 0, 0, 9.9, lam("pave2", () => ({ map: rep(slabs(), 40, 1.67) }))); flat(700, 700, 0, -0.2, 0, col("#7cba5c"));
  tbox(b, O, -60, -0.14, 1.5, 120, 0.15, 0.16, col("#e8dfd2")); tbox(b, O, -60, -0.14, 7.24, 120, 0.15, 0.16, col("#e8dfd2")); for (let x = -40; x < 40; x += 2.6) tbox(b, O, x, -0.125, 4.4, 1.3, 0.012, 0.14, col("#f6f0dc"));
  const glass: THREE.Mesh[][] = [[], []];
  for (let k = -6; k <= 6; k++) {
    const i = (((k + 1) % 6) + 6) % 6, s = SHOPS[i], x = k * W; tbox(b, O, x - W / 2, 0, -9, W, s.h, 4.98, col(s.wall)); tbox(b, O, x - W / 2 - 0.05, s.h, -9.05, W + 0.1, 0.22, 5.2, col("#f6ead6"));
    [false, true].forEach((lit, n) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(W, s.h), lam(`shopF${i}${lit}`, () => ({ map: front(s, i, lit) }))); m.position.set(x, s.h / 2, -4.0); m.receiveShadow = true; g.add(m); glass[n].push(m); });
    for (let a = 0; a < 9; a++) b.add(new THREE.BoxGeometry(0.4, 0.05, 1.05).rotateX(0.42).translate(x - 1.95 + a * 0.4 - 0.25, 2.62, -3.52), col(a % 2 ? "#f8f0e2" : s.awn)); // awning over the window
  }
  // at night the glass itself shines: the lit picture again, cut to the panes, unshaded
  for (let k = -5; k <= 5; k++) { const i = (((k + 1) % 6) + 6) % 6, h = SHOPS[i].h, m = new THREE.MeshBasicMaterial({ map: front(SHOPS[i], i, true), color: new THREE.Color(1.25, 1.2, 1.1) });
    for (const [x, y, w, d] of [[0.64, 0.56, 2.42, 1.7], [3.72, 0.97, 0.64, 1.11], [0.67, 4.07, 0.86, 1.18], [2.07, 4.07, 0.86, 1.18]] as const) { const p = new THREE.PlaneGeometry(w, d), uv = p.attributes.uv; for (let q = 0; q < 4; q++) uv.setXY(q, (x + uv.getX(q) * w) / W, (y + uv.getY(q) * d) / h); const e = new THREE.Mesh(p, m); e.position.set(k * W - W / 2 + x + w / 2, y + d / 2, -3.985); lamps.add(e); } }
  for (let k = -5; k <= 5; k++) { const w = glow("#ffb450", 3.6, 0.34); w.position.set(k * W - 0.7, 1.4, -3.7); lamps.add(w); const p = pool("#ffb450", 3.4, 2.2, 0.42); p.position.set(k * W - 0.7, 0.03, -2.9); lamps.add(p); }
  for (let k = -5; k <= 5; k++) house(b, k * 9 + 2, 16.5, Math.PI, 7, 6, 4.4, (k + 8) % 5);
  const bulbs: THREE.Mesh[] = [];
  for (const x0 of LAMP_X) for (const [z, s] of [[1.15, 1], [7.7, -1]] as const) {
    const x = x0 + (s < 0 ? 3 : 0); if (s > 0 && !free(x)) continue; const iron = col("#3c4458");
    b.add(new THREE.CylinderGeometry(0.05, 0.07, 3.7, 10).translate(x, 1.85, z), iron); b.add(new THREE.CylinderGeometry(0.13, 0.17, 0.36, 10).translate(x, 0.18, z), iron); b.add(new THREE.ConeGeometry(0.34, 0.26, 10).translate(x, 4.12, z), iron);
    for (const on of [false, true]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), on ? hdr("#ffd890", 2.4) : col("#fff6e0")); m.position.set(x, 3.86, z); m.layers.set(NOINK); if (on) lamps.add(m); else { g.add(m); bulbs.push(m); } }
    const h = glow("#ffbe60", 3.2, 0.7); h.position.set(x, 3.86, z); const p = pool("#ffb450", 5.4, 5, 0.6); p.position.set(x, 0.035, z - 0.6 * s); lamps.add(h, p);
  }
  for (const [x, h, k] of [[-11.4, 4.6, "round"], [-5.1, 4.2, "fat"], [7.9, 4.8, "round"], [14.6, 4.4, "fat"]] as const) if (free(x, 1.4)) { addVeg(b, k, x, 0, 0.75, h, 11 + x); tbox(b, O, x - 0.5, 0, 0.25, 1, 0.09, 1, col("#8a6a4a")); }
  for (const [x, h] of [[-9, 5], [1, 5.4], [10, 4.8], [19, 5.2]] as const) addVeg(b, "round", x, 0, 9.6, h, 40 + x);
  if (free(-3.5, 1)) { for (let i = 0; i < 3; i++) tbox(b, O, -4.4, 0.44, -3.3 + i * 0.16, 1.7, 0.05, 0.12, col("#b8743c")); for (const y of [0.62, 0.8]) tbox(b, O, -4.4, y, -3.42, 1.7, 0.12, 0.05, col("#b8743c")); for (const x of [-4.3, -2.95]) tbox(b, O, x, 0, -3.34, 0.08, 0.86, 0.44, col("#3c4458")); }
  if (free(2.9)) { b.add(new THREE.CylinderGeometry(0.17, 0.19, 0.6, 12).translate(2.9, 0.3, 1.0), col("#d8473f")); b.add(new THREE.SphereGeometry(0.17, 12, 8).translate(2.9, 0.62, 1.0), col("#d8473f")); b.add(new THREE.CylinderGeometry(0.07, 0.07, 0.52, 8).rotateZ(Math.PI / 2).translate(2.9, 0.42, 1.0), col("#f2c84a")); }
  if (free(5.9)) { tbox(b, O, 5.6, 0.35, 0.7, 0.62, 0.8, 0.5, col("#2f6fc0")); b.add(new THREE.CylinderGeometry(0.25, 0.25, 0.62, 14, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2).translate(5.91, 1.15, 0.95), col("#2f6fc0")); for (const x of [5.66, 6.1]) tbox(b, O, x, 0, 0.9, 0.06, 0.36, 0.06, col("#3c4458")); }
  for (let i = 0; i < 9; i++) if (free(-10 + i * 2.5 + 1.75, 0.5)) { const x = -10 + i * 2.5 + 1.75; b.add(new THREE.CylinderGeometry(0.2, 0.15, 0.34, 10).translate(x, 0.17, -3.72), col("#b86a44")); addVeg(b, "bush", x, 0.24, -3.72, 0.42, i * 7 + Math.floor(r() * 5)); }
  hills(b, O, 16, 90, 170, 20, 42, 8); b.build(g); clouds(g, [0, 0, 0], 9, 260, 420, 70, 130, 4, 0.8); g.add(lamps);
  const night = (on: boolean) => { lamps.visible = on; bulbs.forEach((m) => { m.visible = !on; }); glass[0].forEach((m) => { m.visible = !on; }); glass[1].forEach((m) => { m.visible = on; }); };
  night(false); return { group: g, night };
};
