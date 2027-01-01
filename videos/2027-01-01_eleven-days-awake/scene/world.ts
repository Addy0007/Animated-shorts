// Three small sets: the project den (blackboard with the day count), a pinball arcade and a bedroom at night.
import * as THREE from "three";
import { type Kit, Batch, lam } from "../../../src/engine/build";
import { ctex } from "../../../src/engine/look/paint";
import { NOINK } from "../../../src/engine/post/ink";
import { SUN } from "../../../src/engine/cards";
import { Stagehand } from "../../../src/engine/stagehand";
import { glow, hdr, nightWindow, pool, rug, tbox, wallpaper, wood } from "../../../src/library/environments/cosy";
import { checker, dayWindow, shell } from "../../../src/library/environments/home";
import { ARC, BED, COUNT, DEN, FPS, type V3, camAt } from "./story";
import { stage } from "./cast";

export const loadKit = async (): Promise<Kit> => ({});
const col = (c: string) => lam("c" + c, () => ({ color: c }));
/** unlit painted panel: blackboard, pinball back glass, posters */
const panel = (g: THREE.Group, key: string, o: V3, x: number, y: number, z: number, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: ctex(key, 512, Math.round((512 * h) / w), draw) })); m.position.set(o[0] + x, o[1] + y, o[2] + z); m.layers.set(NOINK); g.add(m); return m;
};
/** the blackboard: the day count, or the number he says */
const board = (num?: string) => (c: CanvasRenderingContext2D) => {
  c.fillStyle = "#23483f"; c.fillRect(0, 0, 512, 320); c.fillStyle = "#fff6dc"; c.textAlign = "center"; c.strokeStyle = "#ffd98a"; c.lineWidth = 11; c.lineCap = "round";
  if (num) { c.fillStyle = num === "65" ? "#ffb08a" : "#fff6dc"; c.font = `900 126px "Arial Black", Arial`; c.fillText(num, num === "65" ? 256 : 160, 145); if (num === "65") return; c.fillStyle = "#ffd98a"; c.font = `900 58px "Arial Black", Arial`; c.fillText("- 7", 348, 130); return; }
  c.font = `900 92px "Arial Black", Arial`; c.fillText("DAY 11", 256, 112);
  for (let i = 0; i < 11; i++) { const s = Math.floor(i / 5), x = 120 + s * 125 + (i % 5) * 20; c.beginPath(); if (i % 5 === 4) { c.moveTo(x - 92, 250); c.lineTo(x - 6, 180); } else { c.moveTo(x, 175); c.lineTo(x, 255); } c.stroke(); }
};
const den = (root: THREE.Object3D, o: V3) => {
  const g = new THREE.Group(), b = new Batch(); root.add(g); shell(b, o, 8, 3, 5.4, wallpaper("#d98a3a", "#d08234", "#ffe0a0"), wood("#9a5a38"), "#fff0d0");
  tbox(b, o, -1.35, 1.5, -2.98, 2.7, 1.75, 0.08, wood("#7a4828")); panel(g, "board11", o, 0, 2.375, -2.88, 2.5, 1.55, board());
  dayWindow(g, b, o, -2.5, 2.4, -3, 1.2, 1.3, "#2f8f8a"); tbox(b, o, 1.75, 0, -2.95, 1.7, 2.9, 0.45, wood("#7a4828")); for (let s = 0; s < 4; s++) { tbox(b, o, 1.85, 0.2 + s * 0.68, -2.62, 1.5, 0.56, 0.16, col("#4a2c24")); for (let i = 0; i < 9; i++) tbox(b, o, 1.9 + i * 0.158, 0.22 + s * 0.68, -2.56, 0.13, 0.36 + 0.05 * ((i * 7 + s * 3) % 4), 0.2, col(["#e0584a", "#3f8fc4", "#ffd23a", "#4ac0a0", "#fff3d8", "#8a5ad0"][(i * 5 + s) % 6])); }
  tbox(b, o, -3.5, 0, -2.9, 1.9, 0.78, 0.8, wood("#8a5030")); g.add(rug(o, 0, -0.7, 3.8, 2.3, "#2f8f8a", "#f2dfb4")); const p = pool("#ffe0a0", 5, 4, 0.22); p.position.set(o[0], 0.05, o[2] - 0.5); g.add(p); b.build(g, false); return g;
};
const glass = (k: number) => (c: CanvasRenderingContext2D) => { const A = ["#ff3d8a", "#27c8e8", "#ffb52a", "#7a5aff"]; c.fillStyle = A[k % 4]; c.fillRect(0, 0, 512, 512); c.fillStyle = "#fff6c8"; c.beginPath(); for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.283, r = i % 2 ? 110 : 215; c.lineTo(256 + r * Math.cos(a), 250 + r * Math.sin(a)); } c.fill(); c.fillStyle = A[(k + 1) % 4]; c.beginPath(); c.arc(256, 250, 92, 0, 7); c.fill(); };
const arcade = (root: THREE.Object3D, o: V3) => {
  const g = new THREE.Group(), b = new Batch(); root.add(g); shell(b, o, 8, 3.2, 5.4, wallpaper("#4a2f8a", "#432a80", "#ff8ac8"), checker("#3a2a6a", "#d85a9a"), "#ffb52a");
  for (const [i, x] of [-2.7, -1.35, 0, 1.35, 2.7].entries()) { tbox(b, o, x - 0.5, 0.55, -2.9, 1, 0.4, 1.0, col(["#e0385a", "#2f8fd0", "#e08a2a"][i % 3])); tbox(b, o, x - 0.52, 1.0, -3.0, 1.04, 1.25, 0.3, col("#2a1c4a")); panel(g, `glass${i % 4}`, o, x, 1.63, -2.68, 0.9, 1.08, glass(i)); const l = glow(["#ff5aa0", "#4ad8ff", "#ffc04a", "#9a7aff"][i % 4], 2.0, 0.3); l.position.set(o[0] + x, 1.65, o[2] - 2.5); g.add(l); for (const s of [-0.42, 0.34]) tbox(b, o, x + s, 0, -2.1, 0.08, 0.55, 0.08, col("#c8d0dc")); }
  for (const [y, c] of [[2.75, "#ff4a9a"], [2.95, "#4ae0ff"]] as const) { const m = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.06, 0.06), hdr(c, 1.8)); m.position.set(o[0], y, o[2] - 2.95); m.layers.set(NOINK); g.add(m); }
  // the table they play on: seen from its far end, glowing playfield on top
  tbox(b, o, -1.05, 0.5, -0.35, 1.5, 0.42, 1.25, col("#e0385a")); tbox(b, o, -1.1, 0.9, -0.4, 1.6, 0.07, 1.35, col("#ffd23a")); for (const x of [-1.0, 0.32]) tbox(b, o, x, 0, 0.72, 0.1, 0.5, 0.1, col("#c8d0dc"));
  const f = panel(g, "field", o, -0.3, 0.985, 0.27, 1.4, 1.15, (c) => { c.fillStyle = "#1c7fc0"; c.fillRect(0, 0, 512, 420); for (const [x, y, r, k] of [[130, 130, 52, "#ffd23a"], [330, 110, 52, "#ff5a8a"], [240, 250, 58, "#5df0a0"], [420, 260, 34, "#fff"], [70, 290, 34, "#fff"]] as const) { c.fillStyle = k; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = "#1a1230"; c.lineWidth = 10; c.stroke(); } }); f.rotation.x = -Math.PI / 2;
  b.build(g, false); return g;
};
const bedroom = (root: THREE.Object3D, o: V3) => {
  const g = new THREE.Group(), b = new Batch(); root.add(g); shell(b, o, 7.4, 3.1, 5.2, wallpaper("#3f5aa8", "#3a549e", "#9ab8f0"), wood("#7a5238"), "#c8d8f8"); nightWindow(g, b, o, -1.9, 2.45, -3.1, 1.3, 1.4, "#7a4ab0");
  tbox(b, o, -1.05, 0, -3.05, 2.1, 1.62, 0.14, wood("#8a5030")); tbox(b, o, -1, 0.1, -2.9, 2, 0.45, 2.3, wood("#8a5030")); tbox(b, o, -0.62, 0.9, -2.85, 1.24, 0.5, 0.3, col("#f4f8ff"));
  tbox(b, o, -1.03, 0.45, -2.15, 2.06, 0.46, 1.6, col("#e0584a")); tbox(b, o, -1.05, 0.86, -2.2, 2.1, 0.1, 0.4, col("#fff3e0")); for (const x of [-0.5, 0.35]) tbox(b, o, x, 0.45, -2.14, 0.16, 0.475, 1.62, col("#ffb84a"));
  tbox(b, o, 1.3, 0, -3, 0.8, 0.75, 0.6, wood("#8a5030")); b.add(new THREE.CylinderGeometry(0.03, 0.05, 0.3, 8).translate(o[0] + 1.7, 0.9, o[2] - 2.7), col("#ffd23a")); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.25, 0.28, 14), hdr("#ffc46a", 1.5)); s.position.set(o[0] + 1.7, 1.16, o[2] - 2.7); s.layers.set(NOINK); g.add(s);
  const l = glow("#ffb050", 2.6, 0.55); l.position.set(o[0] + 1.7, 1.2, o[2] - 2.45); g.add(l); const m = pool("#7a9aff", 3.6, 3, 0.35); m.position.set(o[0] - 1.3, 0.05, o[2] + 0.1); g.add(m); g.add(rug(o, 0, 0.3, 3, 1.5, "#4a3f8a", "#c8b8f0")); b.build(g, false); return g;
};

export class World {
  root = new THREE.Group();
  private hand = new Stagehand(this.root); private sets: [THREE.Object3D, number[]][]; private nums: THREE.Object3D[];
  constructor(_kit: Kit) {
    const sun = new THREE.DirectionalLight("#fff3e0", 2.8); sun.position.set(-3, 7, 5); sun.castShadow = true;
    this.root.add(new THREE.HemisphereLight("#dcecff", "#b49a78", 0.55), sun, sun.target);
    this.nums = [];
    this.sets = [[den(this.root, DEN), [1, 2, 3, 6, 7, 8]], [arcade(this.root, ARC), [4, 5]], [bedroom(this.root, BED), [9, 10, 11]]];
    const g = this.sets[0][0] as THREE.Group; this.nums = COUNT.map(([, n], i) => panel(g, `board${n}`, DEN, 0, 2.375, -2.87 + 0.002 * i, 2.5, 1.55, board(n)));
  }
  update(id: number, f: number, cam: THREE.PerspectiveCamera, _scene: THREE.Scene) {
    const c = camAt(id, f), t = f / FPS, look = new THREE.Vector3(...c.look);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    for (const [g, ids] of this.sets) g.visible = ids.includes(id);
    this.nums.forEach((m, i) => { m.visible = t >= COUNT[i][0] && t < (COUNT[i + 1]?.[0] ?? 1e9); });
    const ax = (i: number) => new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, i), sun = new THREE.Vector3(-0.35, 0.8, 0.5).normalize(); SUN.copy(sun);
    this.hand.show(stage(id, t, { pos: cam.position, right: ax(0), up: ax(1), fwd: ax(2).negate(), fov: cam.fov, sun }), cam);
    return look;
  }
}
