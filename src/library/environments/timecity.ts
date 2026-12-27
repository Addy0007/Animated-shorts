// Sets of the world where time is money: the shopping street with a park bench, a burger stall and the bank's warning poster; a nursery;
// a hallway with a front door; the Time Bank with its vault. All in one builder: timeCity(root). First used: life-watch-1 / life-watch-2.
import * as THREE from "three";
import { Batch, lam } from "../../engine/build";
import { ctex } from "../../engine/look/paint";
import { NOINK } from "../../engine/post/ink";
import { glow, hdr, pool, rug, tbox, wallpaper, wood } from "./cosy";
import { street } from "./street";
import { BANK, DOOR, NURS, ST } from "./timeplaces";
import { led } from "../characters/watches";

type V3 = [number, number, number];
export { BANK, DOOR, NURS, ST };
const col = (c: string) => lam("c" + c, () => ({ color: c })), INKC = "#241726";

const hourglass = (g: CanvasRenderingContext2D, x: number, y: number, s: number, c = "#f2c84a") => {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = "round"; g.strokeStyle = INKC; g.lineWidth = 0.12; g.fillStyle = "#fff6e0"; g.beginPath(); g.moveTo(-0.6, -0.85); g.lineTo(0.6, -0.85); g.lineTo(0.08, 0); g.lineTo(0.6, 0.85); g.lineTo(-0.6, 0.85); g.lineTo(-0.08, 0); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = c; g.beginPath(); g.moveTo(-0.34, -0.5); g.lineTo(0.34, -0.5); g.lineTo(0, -0.04); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-0.48, 0.78); g.lineTo(0.48, 0.78); g.lineTo(0, 0.3); g.closePath(); g.fill();
  g.fillStyle = c; for (const k of [-1, 0.86]) { g.beginPath(); g.rect(-0.75, k, 1.5, 0.16); g.fill(); g.stroke(); } g.restore();
};
const text = (g: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, c: string, w = 0) => { g.font = `900 ${px}px "Arial Black", Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; if (w) { g.lineWidth = w; g.strokeStyle = INKC; g.strokeText(s, x, y); } g.fillStyle = c; g.fillText(s, x, y); };
/** the only "proof" anybody has: a poster, printed by the bank */
const posterTex = () => ctex("zeroPoster", 900, 1240, (g) => {
  g.fillStyle = "#c9302c"; g.fillRect(0, 0, 900, 1240); g.fillStyle = "#f6ead0"; g.fillRect(44, 44, 812, 1152); g.fillStyle = "#17142a"; g.beginPath(); g.roundRect(120, 130, 660, 270, 50); g.fill(); g.strokeStyle = INKC; g.lineWidth = 18; g.stroke(); led(g, "00:00", 450, 265, 170, "#ff4a4a");
  text(g, "=", 450, 470, 130, INKC); g.fillStyle = "#fff"; g.strokeStyle = INKC; g.lineWidth = 18; g.beginPath(); g.arc(450, 655, 128, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.roundRect(385, 750, 130, 80, 20); g.fill(); g.stroke(); // skull
  g.fillStyle = INKC; for (const x of [400, 500]) { g.beginPath(); g.arc(x, 655, 34, 0, 7); g.fill(); } g.beginPath(); g.moveTo(450, 695); g.lineTo(432, 728); g.lineTo(468, 728); g.fill(); for (const x of [428, 472]) g.fillRect(x - 4, 775, 8, 46);
  text(g, "NEVER TAKE", 450, 905, 92, "#c9302c"); text(g, "IT OFF", 450, 1000, 104, "#c9302c"); g.fillStyle = "#2c3564"; g.fillRect(44, 1072, 812, 124); hourglass(g, 175, 1134, 44); text(g, "TIME BANK", 495, 1136, 76, "#f2c84a");
});
const stallTex = () => ctex("stallSign", 900, 220, (g) => { g.fillStyle = "#2c3564"; g.fillRect(0, 0, 900, 220); g.strokeStyle = "#f2c84a"; g.lineWidth = 14; g.strokeRect(16, 16, 868, 188); text(g, "BURGER", 300, 114, 96, "#fff3d8"); g.fillStyle = "#17142a"; g.fillRect(560, 45, 300, 130); led(g, "20:00", 710, 110, 80, "#5dff9e"); });
const bankSign = () => ctex("bankSign", 1400, 260, (g) => { g.fillStyle = "#2c3564"; g.fillRect(0, 0, 1400, 260); g.strokeStyle = "#f2c84a"; g.lineWidth = 16; g.strokeRect(18, 18, 1364, 224); hourglass(g, 160, 130, 80); hourglass(g, 1240, 130, 80); text(g, "TIME BANK", 700, 138, 150, "#f2c84a"); });
const vaultTex = () => ctex("vault", 1024, 1024, (g) => {
  g.fillStyle = "#8a93a8"; g.fillRect(0, 0, 1024, 1024); const ring = (r: number, c: string, w = 14) => { g.beginPath(); g.arc(512, 512, r, 0, 7); g.fillStyle = c; g.fill(); g.strokeStyle = INKC; g.lineWidth = w; g.stroke(); }; ring(500, "#7a8298"); ring(420, "#aab4c8");
  for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8; g.beginPath(); g.arc(512 + 460 * Math.cos(a), 512 + 460 * Math.sin(a), 22, 0, 7); g.fillStyle = "#f2c84a"; g.fill(); g.lineWidth = 9; g.stroke(); } ring(270, "#8a94ac");
  g.lineCap = "round"; for (const [w, c] of [[60, INKC], [34, "#f2c84a"]] as [number, string][]) for (let i = 0; i < 3; i++) { const a = (i * Math.PI) / 3 + 0.3; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(512 - 240 * Math.cos(a), 512 - 240 * Math.sin(a)); g.lineTo(512 + 240 * Math.cos(a), 512 + 240 * Math.sin(a)); g.stroke(); } ring(92, "#f2c84a"); hourglass(g, 512, 512, 56, "#c9302c");
});
const marble = () => lam("marbleF", () => ({ map: ctex("marbleF", 512, 512, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? "#e8dcc4" : "#b8a890"; g.fillRect(i * 128, j * 128, 128, 128); } }) }));

export type TimeCity = { street: THREE.Group; bench: THREE.Group; stall: THREE.Group; poster: THREE.Group; nursery: THREE.Group; door: THREE.Group; bank: THREE.Group; /** vault door: 0 open (a dark hole) .. 1 shut */ vault: (k: number) => void; /** street lamps and shop windows */ night: (on: boolean) => void; /** red and blue light over the bench, 0..1 */ siren: (red: number, blue: number) => void };
export const timeCity = (root: THREE.Object3D): TimeCity => {
  const town = street(root, { clear: [ST[0] - 3.6, ST[0] + 3.8] }), T = town.group;
  const make = (parent: THREE.Object3D, fn: (g: THREE.Group, b: Batch) => void) => { const g = new THREE.Group(), b = new Batch(); fn(g, b); b.build(g, false); parent.add(g); return g; };
  const face = (g: THREE.Group, w: number, h: number, x: number, y: number, z: number, key: string, tex: () => THREE.Texture) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lam(key, () => ({ map: tex() }))); m.position.set(x, y, z); m.receiveShadow = true; g.add(m); return m; };
  const sr = glow("#ff2a3a", 7, 1), sb = glow("#3a6aff", 7, 1), pr = pool("#ff2a3a", 9, 6, 1), pb = pool("#3a6aff", 9, 6, 1); sr.position.set(ST[0] - 2.2, 2.2, -3.2); sb.position.set(ST[0] + 2.2, 2.2, -3.2); pr.position.set(ST[0] - 1.6, 0.04, -0.8); pb.position.set(ST[0] + 1.6, 0.04, -0.8); T.add(sr, sb, pr, pb);
  const bench = make(T, (g, b) => {
    const W = col("#c8803c"), I = col("#3c4458"); for (let i = 0; i < 4; i++) tbox(b, ST, -1.0, 0.42, -1.86 + i * 0.16, 2.7, 0.06, 0.13, W); for (const y of [0.62, 0.8, 0.98]) tbox(b, ST, -1.0, y, -1.96, 2.7, 0.13, 0.06, W); for (const x of [-0.88, 1.5]) { tbox(b, ST, x, 0, -1.8, 0.08, 0.42, 0.5, I); tbox(b, ST, x, 0.4, -1.99, 0.08, 0.72, 0.06, I); }
    const x = ST[0] + 1.95, z = -2.5; b.add(new THREE.CylinderGeometry(0.05, 0.07, 3.1, 10).translate(x, 1.55, z), I); b.add(new THREE.CylinderGeometry(0.13, 0.17, 0.36, 10).translate(x, 0.18, z), I); b.add(new THREE.ConeGeometry(0.34, 0.26, 10).translate(x, 3.5, z), I);
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), hdr("#ffd890", 2.2)); m.position.set(x, 3.24, z); m.layers.set(NOINK); const h = glow("#ffbe60", 3, 0.6), p = pool("#ffb450", 5, 4.4, 0.55); h.position.copy(m.position); p.position.set(x - 0.7, 0.035, -1.2); g.add(m, h, p);
  });
  const stall = make(T, (g, b) => {
    tbox(b, ST, -1.45, 0, -1.5, 2.9, 0.86, 0.6, col("#d8473f")); tbox(b, ST, -1.55, 0.86, -1.6, 3.1, 0.08, 0.8, col("#fff3d8")); for (let i = 0; i < 7; i++) tbox(b, ST, -1.4 + i * 0.42, 0.06, -0.92, 0.2, 0.74, 0.03, col("#fff3d8")); for (const x of [-1.45, 1.37]) tbox(b, ST, x, 0.9, -1.45, 0.08, 1.7, 0.08, col("#3c4458"));
    for (let i = 0; i < 8; i++) b.add(new THREE.BoxGeometry(0.4, 0.06, 1.4).rotateX(0.3).translate(ST[0] - 1.4 + i * 0.4, 2.72, -1.25), col(i % 2 ? "#fff3d8" : "#d8473f")); face(g, 2.5, 0.6, ST[0], 2.2, -0.86, "stallSign", stallTex); tbox(b, ST, -1.25, 1.9, -0.92, 2.5, 0.6, 0.05, col("#3a2218"));
    tbox(b, ST, 0.62, 0.94, -1.25, 0.42, 0.34, 0.3, col("#3c4458")); // pay terminal
  });
  const poster = make(T, (g, b) => { face(g, 1.62, 2.23, ST[0] + 0.62, 1.62, -2.55, "zeroPoster", posterTex); tbox(b, ST, -0.27, 0.42, -2.66, 1.78, 2.4, 0.1, col("#3a2c40")); for (const x of [-0.2, 1.32]) tbox(b, ST, x, 0, -2.66, 0.12, 0.5, 0.1, col("#3a2c40")); });
  const shell = (b: Batch, o: V3, w: number, back: number, h: number, wall: THREE.Material, floor: THREE.Material, trim: string) => { tbox(b, o, -w / 2, -0.1, -back, w, 0.1, back + 9, floor, 1.2); tbox(b, o, -w / 2, 0, -back - 0.2, w, h, 0.2, wall, 1.6); tbox(b, o, -w / 2, 0, -back, w, 0.24, 0.05, col(trim)); for (const s of [-1, 1]) tbox(b, o, s > 0 ? w / 2 : -w / 2 - 0.2, 0, -back, 0.2, h, back + 9, wall, 1.6); };
  const nursery = make(root, (g, b) => {
    shell(b, NURS, 6.4, 2.4, 5, wallpaper("#f2a0a8", "#ee959e", "#fff0d0"), wood("#c88a54"), "#fff3e0"); g.add(rug(NURS, 0, 0.1, 3.4, 2.4, "#4a9aa8")); const W = col("#fff6e6");
    tbox(b, NURS, -0.85, 0.42, -0.9, 1.7, 0.1, 0.8, W); for (let i = 0; i < 9; i++) tbox(b, NURS, -0.84 + i * 0.2, 0.5, -0.95, 0.06, 0.72, 0.05, W); tbox(b, NURS, -0.9, 1.2, -0.96, 1.8, 0.08, 0.07, W); tbox(b, NURS, -0.9, 0.42, -0.1, 1.8, 0.3, 0.06, col("#f2b53c")); for (const x of [-0.92, 0.84]) for (const z of [-0.98, -0.12]) tbox(b, NURS, x, 0, z, 0.09, z < -0.5 ? 1.34 : 0.8, 0.09, W);
    for (const [x, y, r, c] of [[-0.9, 2.5, 0.2, "#ffd23a"], [0.2, 2.75, 0.16, "#8fd0e8"], [1.1, 2.4, 0.18, "#8fe0a0"]] as const) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 5), col(c)); m.position.set(NURS[0] + x, y, NURS[2] - 2.34); m.rotation.z = 0.3; g.add(m); }
    const l = glow("#ffd890", 5, 0.4); l.position.set(NURS[0] - 1.4, 2, NURS[2] - 2); g.add(l); const p = pool("#fff0c0", 5, 4, 0.25); p.position.set(NURS[0], 0.04, NURS[2]); g.add(p);
  });
  const door = make(root, (g, b) => {
    shell(b, DOOR, 6, 2.0, 5, wallpaper("#2f8f8a", "#2a837e", "#f0d890"), wood("#a8623a"), "#f2e2c0"); tbox(b, DOOR, -0.15, 0, -1.98, 1.5, 2.55, 0.08, col("#f2e2c0")); tbox(b, DOOR, -0.02, 0, -1.92, 1.24, 2.4, 0.08, col("#b8443a")); for (const y of [0.25, 1.35]) tbox(b, DOOR, 0.15, y, -1.85, 0.9, 0.85, 0.04, col("#c9574a")); b.add(new THREE.SphereGeometry(0.06, 12, 8).translate(DOOR[0] + 0.12, 1.12, DOOR[2] - 1.78), col("#f2c84a"));
    g.add(rug(DOOR, 0, 0.2, 2.6, 1.8, "#a82a34")); const l = glow("#ffd080", 3, 0.6); l.position.set(DOOR[0] - 1.1, 2.3, DOOR[2] - 1.8); g.add(l); const m = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), hdr("#fff0c0", 1.8)); m.position.copy(l.position); m.layers.set(NOINK); g.add(m); const p = pool("#ffe0a0", 4, 3, 0.25); p.position.set(DOOR[0], 0.04, DOOR[2]); g.add(p);
  });
  let lid: THREE.Mesh;
  const bank = make(root, (g, b) => {
    const M = col("#f0e6d2"), D = col("#d2c4aa"); tbox(b, BANK, -7, -0.1, -3.2, 14, 0.1, 14, marble(), 2.4); tbox(b, BANK, -7, 0, -3.5, 14, 6, 0.3, D); for (const x of [-3.3, -2.0, 2.0, 3.3]) { b.add(new THREE.CylinderGeometry(0.27, 0.31, 3.6, 18).translate(BANK[0] + x, 1.95, BANK[2] - 2.8), M); tbox(b, BANK, x - 0.4, 0, -3.2, 0.8, 0.2, 0.8, M); tbox(b, BANK, x - 0.4, 3.7, -3.2, 0.8, 0.2, 0.8, M); }
    tbox(b, BANK, -4.2, 3.9, -3.3, 8.4, 1.1, 1.0, M); face(g, 3.9, 0.74, BANK[0], 4.42, BANK[2] - 2.28, "bankSign", bankSign); tbox(b, BANK, -0.9, 0, -2.6, 1.8, 0.02, 9, col("#b8343c"));
    const hole = new THREE.Mesh(new THREE.CircleGeometry(1.32, 48), new THREE.MeshBasicMaterial({ color: "#120e22" })); hole.position.set(BANK[0], 1.5, BANK[2] - 3.17); g.add(hole); const rim = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.12, 12, 48), col("#f2c84a")); rim.position.set(BANK[0], 1.5, BANK[2] - 3.2); g.add(rim);
    lid = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.18, 48).rotateX(Math.PI / 2), [col("#7a8298"), lam("vault", () => ({ map: vaultTex() })), col("#7a8298")]); lid.geometry.translate(1.3, 0, 0); lid.position.set(BANK[0] - 1.3, 1.5, BANK[2] - 3.05); lid.castShadow = lid.receiveShadow = true; g.add(lid);
    for (const x of [-2.65, 2.65]) { const l = glow("#ffd080", 2.6, 0.5); l.position.set(BANK[0] + x, 2.6, BANK[2] - 3); g.add(l); }
  });
  return { street: T, bench, stall, poster, nursery, door, bank, night: town.night, vault: (k) => { lid.rotation.y = -1.9 * (1 - k); }, siren: (r, b) => { for (const [m, k] of [[sr, r], [pr, r * 0.7], [sb, b], [pb, b * 0.7]] as const) { m.visible = k > 0.01; const mt = (m as THREE.Mesh | THREE.Sprite).material as THREE.MeshBasicMaterial; mt.opacity = k; } } };
};
