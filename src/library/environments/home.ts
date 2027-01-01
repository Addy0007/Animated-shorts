// Three rooms of one house, each at its own origin: kitchen (blue), bathroom (aqua tiles; free spot for a toilet at x 0.62, z -1.9),
// nursery (lavender, cot). Cast at z -1.2 .. 0.4, camera from +z. First used: absorb-everything.
import * as THREE from "three";
import { Batch, lam } from "../../engine/build";
import { ctex } from "../../engine/look/paint";
import { NOINK } from "../../engine/post/ink";
import { glow, hdr, pool, rug, tbox, wallpaper, wood } from "./cosy";
type V3 = [number, number, number];
const col = (c: string) => lam("c" + c, () => ({ color: c }));
export const checker = (a: string, b: string) => lam("chk" + a + b, () => ({ map: ctex("chk" + a + b, 512, 512, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 128, j * 128, 128, 128); } }) }));
const tiles = (a: string, line: string) => lam("til" + a, () => ({ map: ctex("til" + a, 512, 512, (g, r) => { g.fillStyle = line; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = "#" + new THREE.Color(a).offsetHSL(0, 0, (r() - 0.5) * 0.05).getHexString(); g.fillRect(i * 128 + 5, j * 128 + 5, 118, 118); g.fillStyle = "rgba(255,255,255,.22)"; g.fillRect(i * 128 + 14, j * 128 + 14, 44, 9); } }) }));
/** floor, back wall at z = -back, side walls, skirting and top trim */
export const shell = (b: Batch, o: V3, w: number, back: number, h: number, wall: THREE.Material, floor: THREE.Material, trim: string, ft = 1.2) => {
  tbox(b, o, -w / 2, -0.1, -back, w, 0.1, back + 9, floor, ft); tbox(b, o, -w / 2, 0, -back - 0.2, w, h, 0.2, wall, 1.6); tbox(b, o, -w / 2, 0, -back, w, 0.24, 0.05, col(trim)); tbox(b, o, -w / 2, h - 0.25, -back, w, 0.25, 0.1, col(trim));
  for (const s of [-1, 1]) tbox(b, o, s > 0 ? w / 2 : -w / 2 - 0.2, 0, -back, 0.2, h, back + 9, wall, 1.6);
};
/** sunny window on a back wall with curtains; centre x, y */
export const dayWindow = (g: THREE.Group, b: Batch, o: V3, x: number, y: number, z: number, w: number, h: number, curtain: string) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: ctex("dayWin", 512, 512, (c) => {
    const q = c.createLinearGradient(0, 0, 0, 512); q.addColorStop(0, "#6ec4f4"); q.addColorStop(1, "#e4f8ff"); c.fillStyle = q; c.fillRect(0, 0, 512, 512); c.fillStyle = "#fff"; for (const [X, Y, r] of [[120, 130, 40], [170, 112, 54], [225, 134, 38], [390, 210, 30], [430, 200, 40]]) { c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill(); }
    c.fillStyle = "#8fd06a"; c.beginPath(); c.moveTo(0, 390); c.quadraticCurveTo(150, 300, 330, 380); c.quadraticCurveTo(430, 340, 512, 370); c.lineTo(512, 512); c.lineTo(0, 512); c.fill(); c.fillStyle = "#5fae4c"; c.beginPath(); c.arc(400, 360, 56, 0, 7); c.fill(); }) }));
  m.position.set(o[0] + x, o[1] + y, o[2] + z + 0.03); m.layers.set(NOINK); g.add(m); const f = col("#fffaf0");
  tbox(b, o, x - w / 2 - 0.08, y - h / 2 - 0.1, z, w + 0.16, 0.1, 0.2, f); tbox(b, o, x - w / 2 - 0.08, y + h / 2, z, w + 0.16, 0.08, 0.1, f); for (const s of [-w / 2 - 0.08, -0.025, w / 2]) tbox(b, o, x + s, y - h / 2, z, s === -0.025 ? 0.05 : 0.08, h, 0.09, f); tbox(b, o, x - w / 2, y - 0.025, z, w, 0.05, 0.08, f);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.add(new THREE.CylinderGeometry(0.06, 0.08, h + 0.4, 8).translate(o[0] + x + s * (w / 2 + 0.05 + i * 0.1), o[1] + y - 0.05, o[2] + z + 0.17), col(curtain));
  const l = glow("#fff0c0", w * 2.4, 0.3); l.position.set(o[0] + x, o[1] + y, o[2] + z + 0.5); g.add(l);
};
const lamp = (g: THREE.Group, b: Batch, o: V3, x: number, y: number, z: number, top: number, c: string) => { b.add(new THREE.CylinderGeometry(0.02, 0.02, top - y, 6).translate(o[0] + x, (top + y) / 2, o[2] + z), col("#2a2238")); b.add(new THREE.ConeGeometry(0.36, 0.34, 18, 1, true).translate(o[0] + x, y, o[2] + z), lam("shade" + c, () => ({ color: c, side: THREE.DoubleSide }))); const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), hdr("#fff0c0", 2)); m.position.set(o[0] + x, y - 0.1, o[2] + z); m.layers.set(NOINK); const l = glow("#ffd890", 2, 0.6); l.position.copy(m.position); g.add(m, l); };

export const kitchen = (root: THREE.Object3D, o: V3) => {
  const g = new THREE.Group(), b = new Batch(); root.add(g); shell(b, o, 7.6, 3, 5.6, wallpaper("#2f6fa8", "#2b679e", "#9ad4f0"), checker("#f6ead6", "#e0785a"), "#f6ead6");
  tbox(b, o, -3.8, 0, -3, 7.6, 1.0, 0.75, col("#f2c060")); tbox(b, o, -3.8, 1.0, -3, 7.6, 0.09, 0.82, wood("#a8683a")); for (let i = 0; i < 8; i++) { tbox(b, o, -3.7 + i * 0.95, 0.14, -2.26, 0.82, 0.76, 0.04, col("#ffd684")); tbox(b, o, -3.4 + i * 0.95, 0.74, -2.22, 0.22, 0.04, 0.05, col("#8a4a34")); }
  dayWindow(g, b, o, -1.15, 2.35, -3, 1.3, 1.2, "#e0584a"); for (const y of [2.0, 2.65]) { tbox(b, o, 0.35, y, -3, 2.4, 0.07, 0.4, wood("#a8683a")); for (let i = 0; i < 6; i++) { const c = ["#e0584a", "#fff3d8", "#4ac0a0", "#ffd23a", "#b88ae0", "#ff9a4a"][(i + (y > 2.5 ? 2 : 0)) % 6]; b.add(new THREE.CylinderGeometry(0.12, 0.11, 0.26 + 0.1 * (i % 3), 14).translate(o[0] + 0.58 + i * 0.38, y + 0.2 + 0.05 * (i % 3), o[2] - 2.8), col(c)); } }
  lamp(g, b, o, -1.5, 3.5, -1.5, 5.6, "#ffd23a"); lamp(g, b, o, 1.5, 3.5, -1.5, 5.6, "#ffd23a"); g.add(rug(o, 0, -0.5, 3.4, 2.2, "#2f8f8a", "#f2dfb4")); const p = pool("#ffe0a0", 5, 4, 0.2); p.position.set(o[0], 0.05, o[2] - 0.4); g.add(p); b.build(g, false); return g;
};
export const TOILET_AT: V3 = [0.62, 0, -1.7];
export const bathroom = (root: THREE.Object3D, o: V3) => {
  const g = new THREE.Group(), b = new Batch(); root.add(g); shell(b, o, 6.4, 2.9, 5.4, tiles("#58bcb8", "#dff4f0"), checker("#ffffff", "#3f8f9c"), "#f8fbff");
  tbox(b, o, -3.2, 1.55, -2.92, 6.4, 0.12, 0.06, col("#ffb84a")); dayWindow(g, b, o, 0.62, 2.75, -2.9, 1.1, 1.0, "#ffb84a");
  tbox(b, o, -1.75, 0.0, -2.9, 1.2, 0.8, 0.62, col("#a8683a")); tbox(b, o, -1.85, 0.8, -2.9, 1.4, 0.16, 0.74, col("#ffffff")); tbox(b, o, -1.75, 1.72, -2.9, 1.2, 1.35, 0.06, col("#ffb84a")); tbox(b, o, -1.65, 1.82, -2.88, 1.0, 1.15, 0.06, col("#d4f2ff")); b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.28, 8).translate(o[0] - 1.15, 1.08, o[2] - 2.72), col("#c8d4e0"));
  for (let i = 0; i < 9; i++) { b.add(new THREE.CylinderGeometry(0.09, 0.1, 2.9, 8).translate(o[0] + 2.05 + i * 0.14, 1.75, o[2] - 1.5), col(i % 2 ? "#ff8a7a" : "#fff3e8")); } b.add(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 8).rotateZ(Math.PI / 2).translate(o[0] + 2.6, 3.22, o[2] - 1.5), col("#c8d4e0")); tbox(b, o, 1.9, 0, -2.8, 1.3, 0.7, 1.35, col("#ffffff"));
  b.add(new THREE.CylinderGeometry(0.1, 0.1, 0.17, 16).rotateZ(Math.PI / 2).translate(o[0] + 1.45, 1.05, o[2] - 2.75), col("#ffffff")); tbox(b, o, -2.6, 1.0, -2.85, 0.5, 0.95, 0.1, col("#ff8a7a")); g.add(rug(o, -0.1, -0.5, 2.2, 1.4, "#f0705a", "#fff3d8"));
  const p = pool("#fff6d0", 4, 3, 0.25); p.position.set(o[0], 0.05, o[2] - 0.5); g.add(p); b.build(g, false); return g;
};
export const nursery = (root: THREE.Object3D, o: V3) => {
  const g = new THREE.Group(), b = new Batch(); root.add(g); shell(b, o, 6.4, 2.4, 5.2, wallpaper("#7a68b8", "#7260b0", "#ffd684"), wood("#c08a5a"), "#fff3e0");
  dayWindow(g, b, o, -1.0, 2.3, -2.4, 1.0, 1.1, "#ffb0c4"); tbox(b, o, 0.35, 1.9, -2.4, 1.6, 0.07, 0.36, col("#fff3e0")); for (const [i, c] of ["#ff8a7a", "#4ac0a0", "#ffd23a"].entries()) tbox(b, o, 0.5 + i * 0.45, 1.97, -2.3, 0.28, 0.28, 0.24, col(c));
  const W = col("#fff8ec"); tbox(b, o, -0.95, 0.35, -1.0, 1.9, 0.34, 0.85, col("#a8dcf0")); for (const z of [-1.05, -0.15]) tbox(b, o, -1, z < -0.5 ? 1.45 : 0.66, z, 2, 0.08, 0.07, W); for (let i = 0; i < 11; i++) { b.add(new THREE.CylinderGeometry(0.025, 0.025, 1.2, 8).translate(o[0] - 0.95 + i * 0.19, 0.87, o[2] - 1.02), W); b.add(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 8).translate(o[0] - 0.95 + i * 0.19, 0.47, o[2] - 0.12), W); } for (const x of [-1, 0.94]) for (const z of [-1.06, -0.15]) tbox(b, o, x, 0, z, 0.08, z < -0.5 ? 1.55 : 0.75, 0.08, W);
  const l = glow("#ffd890", 2.6, 0.6); l.position.set(o[0] + 1.9, 2.5, o[2] - 1.9); g.add(l); b.build(g, false); return g;
};
