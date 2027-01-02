// Sets: the friends' warm room, skin mountains, the dive, the atom void (library microworld.ts), the brain's office, a street and a kitchen.
import * as THREE from "three";
import { type Kit, Batch, lam } from "../../../src/engine/build";
import { ctex } from "../../../src/engine/look/paint";
import { NOINK } from "../../../src/engine/post/ink";
import { SUN } from "../../../src/engine/cards";
import { Stagehand } from "../../../src/engine/stagehand";
import { glow, hdr, pool, rug, tbox, wallpaper, wood } from "../../../src/library/environments/cosy";
import { checker, dayWindow, kitchen, shell } from "../../../src/library/environments/home";
import { street } from "../../../src/library/environments/street";
import { atomVoid, diveTunnel, skinRange } from "../../../src/library/environments/microworld";
import { ATOM, DIVE, FPS, KITCHEN, OFFICE, RANGE, ROOM, type V3, camAt, diveZ } from "./story";
import { stage } from "./cast";

export const loadKit = async (): Promise<Kit> => ({});
const col = (c: string) => lam("c" + c, () => ({ color: c }));
const panel = (g: THREE.Group, key: string, o: V3, x: number, y: number, z: number, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: ctex(key, 512, Math.round((512 * h) / w), draw) })); m.position.set(o[0] + x, o[1] + y, o[2] + z); m.layers.set(NOINK); g.add(m);
};
const lampOn = (g: THREE.Group, b: Batch, o: V3, x: number, z: number, c = "#ffc46a") => { b.add(new THREE.CylinderGeometry(0.03, 0.04, 1.5, 8).translate(o[0] + x, 0.75, o[2] + z), col("#4a2c24")); b.add(new THREE.CylinderGeometry(0.2, 0.24, 0.06, 14).translate(o[0] + x, 0.03, o[2] + z), col("#4a2c24")); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.3, 0.34, 16), hdr(c, 1.5)); s.position.set(o[0] + x, 1.62, o[2] + z); s.layers.set(NOINK); g.add(s); const l = glow(c, 2.6, 0.5); l.position.set(o[0] + x, 1.62, o[2] + z + 0.2); g.add(l); };
/** the friends' living room: coral wall, green sofa, poster, window, lamp */
const den = (root: THREE.Object3D, o: V3) => {
  const g = new THREE.Group(), b = new Batch(); root.add(g); shell(b, o, 8, 3, 5.4, wallpaper("#e07a52", "#d6704a", "#ffd9a0"), wood("#8a5034"), "#fff0d0"); dayWindow(g, b, o, -2.1, 2.3, -3, 1.3, 1.3, "#f2b53c");
  tbox(b, o, -1.5, 0.12, -2.85, 3, 0.5, 1.0, col("#3f8f6a")); tbox(b, o, -1.5, 0.5, -2.9, 3, 0.75, 0.3, col("#48a078")); for (const x of [-1.75, 1.45]) tbox(b, o, x, 0.12, -2.85, 0.3, 0.78, 1.02, col("#357a5a")); for (const [x, c] of [[-1.05, "#ffd23a"], [0.6, "#ff9ab4"]] as const) tbox(b, o, x, 0.62, -2.45, 0.5, 0.45, 0.16, col(c));
  tbox(b, o, 0.0, 1.72, -3, 1.24, 1.34, 0.06, wood("#5a3424")); panel(g, "atomposter", o, 0.62, 2.39, -2.92, 1.1, 1.2, (c) => { c.fillStyle = "#23306a"; c.fillRect(0, 0, 512, 560); c.lineWidth = 16; for (const [a, k] of [[0, "#5ad0ff"], [1.05, "#ffd23a"], [-1.05, "#ff7ab0"]] as const) { c.strokeStyle = k; c.beginPath(); c.ellipse(256, 270, 190, 66, a, 0, 7); c.stroke(); } c.fillStyle = "#ff5a4a"; c.beginPath(); c.arc(256, 270, 40, 0, 7); c.fill(); });
  tbox(b, o, 2.3, 0, -2.95, 1.5, 2.5, 0.42, wood("#6a3c28")); for (let s = 0; s < 3; s++) { tbox(b, o, 2.4, 0.25 + s * 0.75, -2.62, 1.3, 0.6, 0.14, col("#4a2c24")); for (let i = 0; i < 7; i++) tbox(b, o, 2.45 + i * 0.17, 0.27 + s * 0.75, -2.56, 0.14, 0.38 + 0.05 * ((i * 7 + s * 3) % 4), 0.2, col(["#1fa5a1", "#3f8fc4", "#ffd23a", "#fff3d8", "#8a5ad0"][(i * 5 + s) % 5])); }
  lampOn(g, b, o, 1.95, -2.1); g.add(rug(o, 0, -0.7, 3.8, 2.3, "#2f6f8a", "#f2dfb4")); const p = pool("#ffe0a0", 5, 4, 0.22); p.position.set(o[0], 0.05, o[2] - 0.5); g.add(p); b.build(g, false); return g;
};
/** the brain's office: purple, a wall of little lights, a desk */
const office = (root: THREE.Object3D, o: V3) => {
  const g = new THREE.Group(), b = new Batch(); root.add(g); shell(b, o, 8, 2.6, 5.4, wallpaper("#4a3a9a", "#43348e", "#8af0e0"), checker("#3a2a6a", "#5a48a8"), "#8af0e0");
  tbox(b, o, -1.9, 1.0, -2.6, 3.8, 2.2, 0.12, col("#2a1e5a")); for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.13, 0.04), hdr(["#ffd23a", "#5df0ff", "#ff6ab0", "#5dff9e"][(i * 7) % 4], i % 3 ? 0.45 : 1.5)); m.position.set(o[0] - 1.6 + (i % 10) * 0.355, 1.35 + Math.floor(i / 10) * 0.48, o[2] - 2.45); m.layers.set(NOINK); g.add(m); }
  for (const x of [-1.9, 1.9]) lampOn(g, b, o, x, -1.9, "#ff9ad0"); const p = pool("#c8a0ff", 5, 3.4, 0.35); p.position.set(o[0], 0.05, o[2] - 0.6); g.add(p); b.build(g, false); return g;
};

export class World {
  root = new THREE.Group();
  private hand = new Stagehand(this.root); private sets: [THREE.Object3D, number[]][]; private tunnel: ReturnType<typeof diveTunnel>;
  constructor(_kit: Kit) {
    const sun = new THREE.DirectionalLight("#fff3e0", 2.8); sun.position.set(-3, 7, 5); sun.castShadow = true;
    this.root.add(new THREE.HemisphereLight("#dcecff", "#b49a78", 0.55), sun, sun.target);
    const st = new THREE.Group(); this.root.add(st); street(st, { clear: [-1.5, 1.5] }); this.tunnel = diveTunnel(this.root, DIVE);
    this.sets = [[st, [16]], [den(this.root, ROOM), [1, 2, 3, 4, 14, 17, 20, 21, 22]], [skinRange(this.root, RANGE), [5, 6, 7]], [this.tunnel.g, [8]], [atomVoid(this.root, ATOM), [9, 10, 11, 12, 13, 19]], [office(this.root, OFFICE), [15]], [kitchen(this.root, KITCHEN), [18]]];
  }
  update(id: number, f: number, cam: THREE.PerspectiveCamera, _scene: THREE.Scene) {
    const c = camAt(id, f), t = f / FPS, look = new THREE.Vector3(...c.look);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    for (const [g, ids] of this.sets) g.visible = ids.includes(id); if (id === 8) this.tunnel.update(diveZ(t));
    const ax = (i: number) => new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, i), sun = new THREE.Vector3(-0.35, 0.8, 0.5).normalize(); SUN.copy(sun);
    this.hand.show(stage(id, t, { pos: cam.position, right: ax(0), up: ax(1), fwd: ax(2).negate(), fov: cam.fov, sun }), cam);
    return look;
  }
}
