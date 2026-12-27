// Five sets, one visible at a time: the shopping street (library) with a shop whose name changes, the lift hall of 1999, a viewing
// room, a scan room, and the doctors' group photo.
import * as THREE from "three";
import { Batch, lam, type Kit } from "../../../src/engine/build";
import { NOINK } from "../../../src/engine/post/ink";
import { SUN } from "../../../src/engine/cards";
import { ctex } from "../../../src/engine/look/paint";
import { Stagehand } from "../../../src/engine/stagehand";
import { clamp01 } from "../../../src/engine/math";
import { glow, hdr, pool, tbox, wallpaper, wood } from "../../../src/library/environments/cosy";
import { type Street, street } from "../../../src/library/environments/street";
import { FPS, camAt, signAt, FLIP, ST, HALL, TV, SCAN, DOCS, type V3 } from "./story";
import { stage } from "./cast";

export const loadKit = async (): Promise<Kit> => ({});
const col = (c: string) => lam("c" + c, () => ({ color: c }));
const NAMES: [string, string][] = [["HAT", "#c0392f"], ["CAT", "#2f66b8"], ["BAT", "#5b3f96"], ["RAT", "#2f7a4a"]];
const signTex = (i: number) => ctex(`sign${i}`, 1400, 210, (g) => {
  g.fillStyle = NAMES[i][1]; g.fillRect(0, 0, 1400, 210); g.strokeStyle = "#f6e6c0"; g.lineWidth = 10; g.strokeRect(16, 16, 1368, 178); g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.font = `900 158px "Arial Black", Arial, sans-serif`; g.strokeStyle = "#1d1420"; g.lineWidth = 22; g.strokeText(`${NAMES[i][0]} SHOP`, 700, 112); g.fillStyle = "#fff3d8"; g.fillText(`${NAMES[i][0]} SHOP`, 700, 112);
});
const tiles = (a: string, b: string) => lam("chk" + a + b, () => ({ map: ctex("chk" + a + b, 512, 512, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 128, j * 128, 128, 128); } g.strokeStyle = "rgba(60,40,60,.25)"; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.strokeRect(i * 128, 0, 1, 512); g.strokeRect(0, i * 128, 512, 1); } }) }));

/** framed snacks for the viewing room: a banana, because of who is about to be missed */
const poster = (c: string) => lam("poster" + c, () => ({ map: ctex("poster" + c, 360, 256, (g) => {
  g.fillStyle = c; g.fillRect(0, 0, 360, 256); g.fillStyle = "rgba(255,255,255,.18)"; for (let i = -2; i < 6; i++) { g.beginPath(); g.moveTo(i * 80, 256); g.lineTo(i * 80 + 130, 0); g.lineTo(i * 80 + 165, 0); g.lineTo(i * 80 + 35, 256); g.fill(); }
  g.lineCap = "round"; for (const [w, k] of [[62, "#241726"], [42, "#ffdf4a"]] as [number, string][]) { g.beginPath(); g.arc(180, 60, 104, 0.35, 2.6); g.lineWidth = w; g.strokeStyle = k; g.stroke(); } g.beginPath(); g.arc(180, 60, 104, 0.24, 0.34); g.lineWidth = 26; g.strokeStyle = "#241726"; g.stroke();
}) }));

export class World {
  root = new THREE.Group();
  private hand = new Stagehand(this.root); private town: Street; private signs: THREE.Mesh[] = []; private sets: [THREE.Group, number[]][] = [];
  constructor(_kit: Kit) {
    const sun = new THREE.DirectionalLight("#fff3e0", 2.8); sun.position.set(-3, 7, 5); sun.castShadow = true;
    this.root.add(new THREE.HemisphereLight("#dcecff", "#b49a78", 0.55), sun, sun.target);
    // ---- street ----
    this.town = street(this.root, { clear: [1.2, 9.2] }); this.town.night(false); const T = this.town.group;
    { const board = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.72, 0.06), col("#3a2218")); board.position.set(ST[0], 3.18, -3.95); board.receiveShadow = true; T.add(board); } // covers the shop's own painted name while a sign flips
    for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.72, 0.1), [col("#4a2a1c"), col("#4a2a1c"), col("#4a2a1c"), col("#4a2a1c"), lam(`sign${i}`, () => ({ map: signTex(i) })), col("#4a2a1c")]); m.position.set(ST[0], 3.18, -3.92); m.receiveShadow = true; T.add(m); this.signs.push(m); }
    this.sets.push([T, [1, 2, 3, 4, 5, 6, 7, 8, 17, 18, 19, 20]]);
    const set = (ids: number[], make: (g: THREE.Group, b: Batch) => void) => { const g = new THREE.Group(), b = new Batch(); make(g, b); b.build(g, false); this.root.add(g); this.sets.push([g, ids]); };
    const shell = (b: Batch, o: V3, w: number, back: number, h: number, wall: THREE.Material, floor: THREE.Material, trim: string, ft = 1.2) => {
      tbox(b, o, -w / 2, -0.1, -back, w, 0.1, back + 9, floor, ft); tbox(b, o, -w / 2, 0, -back - 0.2, w, h, 0.2, wall, 1.6); tbox(b, o, -w / 2, 0, -back, w, 0.24, 0.05, col(trim)); tbox(b, o, -w / 2, h - 0.25, -back, w, 0.25, 0.1, col(trim));
      for (const s of [-1, 1]) tbox(b, o, s > 0 ? w / 2 : -w / 2 - 0.2, 0, -back, 0.2, h, back + 9, wall, 1.6);
    };
    // ---- lift hall: three lift doors, like the place where the film was shot; the design is ours ----
    set([9, 10, 11], (g, b) => {
      shell(b, HALL, 8.4, 3.4, 6.4, wallpaper("#e8a860", "#e29c50", "#fbe4b4"), tiles("#f0e2cc", "#d8c0a4"), "#8a4a34");
      for (const x of [-2.5, 0, 2.5]) { tbox(b, HALL, x - 0.95, 0, -3.42, 1.9, 2.75, 0.14, col("#7a4438")); for (const s of [0, 1]) tbox(b, HALL, x - 0.78 + s * 0.79, 0.04, -3.3, 0.77, 2.5, 0.06, col(s ? "#a8b8c8" : "#b8c8d6")); tbox(b, HALL, x - 0.34, 2.86, -3.42, 0.68, 0.3, 0.12, col("#2a2238"));
        const l = new THREE.Mesh(new THREE.CircleGeometry(0.075, 16), hdr(x === 0 ? "#ffb03a" : "#ff6a4a", 2)); l.position.set(HALL[0] + x, 3.01, HALL[2] - 3.28); l.layers.set(NOINK); g.add(l); tbox(b, HALL, x + 1.08, 1.15, -3.4, 0.16, 0.34, 0.06, col("#f2d07a")); }
      for (const x of [-1.25, 1.25]) { const w = glow("#ffd890", 1.6, 0.55); w.position.set(HALL[0] + x, 3.7, HALL[2] - 3.1); g.add(w); const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), hdr("#fff0c0", 1.8)); m.position.copy(w.position); m.layers.set(NOINK); g.add(m); }
      for (const x of [-3.6, 3.6]) { b.add(new THREE.CylinderGeometry(0.3, 0.22, 0.55, 14).translate(HALL[0] + x, 0.28, HALL[2] - 2.8), col("#c8553d")); for (let i = 0; i < 7; i++) b.add(new THREE.ConeGeometry(0.1, 1.2, 5).rotateZ((i - 3) * 0.24).translate(HALL[0] + x - (i - 3) * 0.13, 1.05, HALL[2] - 2.8 + 0.08 * (i % 2)), col(i % 2 ? "#4a9a5a" : "#3a8450")); }
      const p = pool("#fff0c8", 6, 4, 0.16); p.position.set(HALL[0], 0.02, HALL[2] - 0.6); g.add(p);
    });
    // ---- viewing room ----
    set([12, 13], (g, b) => {
      shell(b, TV, 7.6, 3.2, 5.6, wallpaper("#7a4a9a", "#6f428e", "#d8a8e0"), wood("#8a5438"), "#f2c060");
      for (const [x, y, c] of [[-2, 2.6, "#f2b53c"], [0, 2.95, "#4ac0b0"], [2, 2.6, "#f0705a"]] as const) { tbox(b, TV, x - 0.55, y - 0.42, -3.19, 1.1, 0.84, 0.05, col("#f6ead6")); { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.64), poster(c)); m.position.set(TV[0] + x, y, TV[2] - 3.12); m.receiveShadow = true; g.add(m); } }
      const s = glow("#8ad0ff", 8, 0.3); s.position.set(TV[0], 1, TV[2] - 2.8); g.add(s); const p = pool("#8ad0ff", 7, 6, 0.55); p.position.set(TV[0], 0.02, TV[2] + 0.4); g.add(p);
      for (const x of [-3.1, 3.1]) { const l = glow("#ffb860", 2.6, 0.8); l.position.set(TV[0] + x, 1.9, TV[2] - 2.6); g.add(l); b.add(new THREE.CylinderGeometry(0.03, 0.03, 1.7, 8).translate(TV[0] + x, 0.85, TV[2] - 2.6), col("#3a2c40")); b.add(new THREE.ConeGeometry(0.34, 0.42, 14, 1, true).translate(TV[0] + x, 1.9, TV[2] - 2.6), hdr("#ffd890", 1.4)); }
      for (const z of [-1.9, -0.6]) tbox(b, TV, -2.1, z < -1 ? 0.0 : 0, z - 0.55, 4.2, z < -1 ? 0.98 : 0.36, 0.6, col(z < -1 ? "#c84a5a" : "#e0685a"));
    });
    // ---- scan room ----
    set([14, 16], (g, b) => {
      shell(b, SCAN, 7.6, 2.8, 5.6, wallpaper("#1f6a78", "#1c606e", "#3f94a0"), tiles("#3f6a88", "#355c78"), "#123848");
      tbox(b, SCAN, -1.42, 0.98, -2.8, 2.84, 2.32, 0.12, col("#dfe8f0")); const s = glow("#9ad8ff", 6, 0.32); s.position.set(SCAN[0], 2.1, SCAN[2] - 2.55); g.add(s); const p = pool("#9ad8ff", 5, 4, 0.5); p.position.set(SCAN[0], 0.02, SCAN[2] - 1.2); g.add(p);
      tbox(b, SCAN, 1.75, 0, -2.6, 1.5, 0.85, 0.7, col("#e0785a")); b.add(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 8).translate(SCAN[0] + 2.5, 1.15, SCAN[2] - 2.3), col("#2a2238")); const l = glow("#ffc060", 1.8, 0.9); l.position.set(SCAN[0] + 2.5, 1.5, SCAN[2] - 2.2); g.add(l); b.add(new THREE.ConeGeometry(0.22, 0.26, 12, 1, true).translate(SCAN[0] + 2.5, 1.5, SCAN[2] - 2.3), hdr("#ffd890", 1.6));
    });
    // ---- 24 doctors on risers ----
    set([15], (g, b) => {
      shell(b, DOCS, 8, 4.2, 6.6, wallpaper("#2f8f8a", "#2a837e", "#f0d890"), wood("#a8623a"), "#f2e2c0");
      for (let r = 1; r < 4; r++) tbox(b, DOCS, -2.3, 0, -0.1 - r * 0.95, 4.6, r * 0.62, 0.95, col(["", "#c8584a", "#b84c42", "#a8423c"][r]));
      for (const x of [-3, 3]) { const l = glow("#ffd080", 3, 0.6); l.position.set(DOCS[0] + x, 4.2, DOCS[2] - 3.7); g.add(l); }
    });
  }
  update(id: number, f: number, cam: THREE.PerspectiveCamera, _scene: THREE.Scene) {
    const c = camAt(id, f), t = f / FPS, look = new THREE.Vector3(...c.look);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    for (const [g, ids] of this.sets) g.visible = ids.includes(id);
    const n = signAt(id, t), since = id === 20 ? t - FLIP[n] : 1, sq = clamp01(since / 0.1); this.signs.forEach((m, i) => { m.visible = i === n; m.scale.y = 0.15 + 0.85 * sq + 0.22 * Math.sin(Math.PI * clamp01((since - 0.06) / 0.16)); });
    const ax = (i: number) => new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, i), sun = new THREE.Vector3(-0.35, 0.8, 0.5).normalize(); SUN.copy(sun);
    this.hand.show(stage(id, t, { pos: cam.position, right: ax(0), up: ax(1), fwd: ax(2).negate(), fov: cam.fov, sun }), cam);
    return look;
  }
}
