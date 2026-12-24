// Winter / Christmas props: snowy house (batched or instanced for big pop-in crowds), pine, Christmas tree, fireplace.
// First used: santa-one-night.
import * as THREE from "three";
import { Batch, lam } from "../../../engine/build";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const col = (c: string) => lam("c" + c, () => ({ color: c }));
export const WALLS = ["#e9c9a0", "#d98a6a", "#c9d6e8", "#e8dcc0", "#b8d4a8", "#e0b0b0"];
export const SNOW = "#f4f8ff", WINDOW = "#ffd56a";
const box = (w: number, h: number, d: number, x: number, y: number, z: number) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
/** triangular prism along x: base width w at y0, apex height h */
const prism = (len: number, w: number, h: number, y0: number) => {
  const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]);
  return new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false }).rotateY(Math.PI / 2).translate(-len / 2, y0, 0);
};

/** parts of one house (local, door facing +z, floor at y 0): walls w x h x d, snowy roof, chimney, lit windows + door */
export const houseParts = (w = 5, d = 4.5, h = 3.2) => {
  const rh = d * 0.45;
  return {
    walls: [box(w, h, d, 0, h / 2, 0)],
    roof: [prism(w + 0.5, d + 0.7, rh, h).translate(0, -0.02, 0), box(0.7, 1.6, 0.7, w * 0.25, h + rh * 0.55, -d * 0.18)],
    snow: [prism(w + 0.62, d + 0.86, rh + 0.25, h + 0.12), box(0.85, 0.25, 0.85, w * 0.25, h + rh * 0.55 + 0.85, -d * 0.18)],
    window: [box(0.9, 0.9, 0.08, -w * 0.28, h * 0.55, d / 2 + 0.02), box(0.9, 0.9, 0.08, w * 0.28, h * 0.55, d / 2 + 0.02)],
    door: [box(0.8, 1.6, 0.08, 0, 0.8, d / 2 + 0.02)],
    /** chimney top in local coordinates (for a gift drop) */
    chimney: new THREE.Vector3(w * 0.25, h + rh * 0.55 + 1.0, -d * 0.18),
  };
};

/** one snowy house into a Batch at (x, z), wall colour index si */
export const snowHouse = (b: Batch, x: number, y: number, z: number, si: number, yaw = 0, s = 1, w = 5, d = 4.5, h = 3.2) => {
  const p = houseParts(w, d, h), m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)), new THREE.Vector3(s, s, s));
  for (const g of p.walls) b.add(g, col(WALLS[si % WALLS.length]), m);
  for (const g of p.roof) b.add(g, col("#a8443c"), m);
  for (const g of p.snow) b.add(g, col(SNOW), m);
  for (const g of p.door) b.add(g, col("#6a3a2a"), m);
  return p.chimney.clone().multiplyScalar(s).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw).add(new THREE.Vector3(x, y, z));
};

/** many identical snowy houses as InstancedMeshes (one per material): set(i, x, y, z, scale, yaw), scale 0 hides */
export class HouseCrowd {
  group = new THREE.Group();
  private meshes: THREE.InstancedMesh[] = [];
  private m = new THREE.Matrix4(); private q = new THREE.Quaternion(); private e = new THREE.Euler(); private v = new THREE.Vector3(); private s = new THREE.Vector3();
  constructor(public n: number, wall = "#e9c9a0") {
    const p = houseParts();
    const parts: [THREE.BufferGeometry[], THREE.Material][] = [[p.walls, col(wall)], [p.roof, col("#a8443c")], [p.snow, col(SNOW)], [p.door, col("#6a3a2a")],
      [p.window, new THREE.MeshBasicMaterial({ color: WINDOW })]];
    for (const [gs, mat] of parts) {
      const g = mergeGeometries(gs.map((x) => (x.index ? x.toNonIndexed() : x)).map((x) => { const y = new THREE.BufferGeometry(); y.setAttribute("position", x.attributes.position); y.setAttribute("normal", x.attributes.normal); y.setAttribute("uv", x.attributes.uv); return y; }), false);
      const im = new THREE.InstancedMesh(g, mat, n); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false;
      this.meshes.push(im); this.group.add(im);
    }
  }
  set(i: number, x: number, y: number, z: number, scale: number, yaw = 0) {
    this.e.set(0, yaw, 0); this.q.setFromEuler(this.e); this.v.set(x, y, z); const k = Math.max(1e-4, scale); this.s.set(k, k, k);
    this.m.compose(this.v, this.q, this.s);
    for (const im of this.meshes) im.setMatrixAt(i, this.m);
  }
  flush() { for (const im of this.meshes) im.instanceMatrix.needsUpdate = true; }
}

/** snow-dusted pine (three cones + white tips) into a Batch */
export const snowPine = (b: Batch, x: number, y: number, z: number, h: number) => {
  for (let i = 0; i < 3; i++) {
    const r = h * (0.32 - i * 0.07), hh = h * 0.42, yy = y + h * (0.2 + i * 0.22);
    b.add(new THREE.ConeGeometry(r, hh, 9).translate(x, yy + hh / 2, z), col(i % 2 ? "#2f7a4a" : "#3a8a52"));
    b.add(new THREE.ConeGeometry(r * 0.55, hh * 0.38, 9).translate(x, yy + hh * 0.81, z), col(SNOW));
  }
  b.add(new THREE.CylinderGeometry(h * 0.04, h * 0.05, h * 0.22, 6).translate(x, y + h * 0.11, z), col("#6a4a30"));
};

/** decorated Christmas tree group (height h): tiers, star, baubles; `lights` are tiny basic-material spheres to twinkle */
export const xmasTree = (h = 2.4) => {
  const g = new THREE.Group(), lights: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const r = h * (0.36 - i * 0.075), hh = h * 0.34, y = h * (0.12 + i * 0.19);
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, hh, 12), col(i % 2 ? "#2f8a4a" : "#3a9a55")); c.position.y = y + hh / 2; c.castShadow = true; g.add(c);
    const n = 9 - i * 2;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + i, rr = r * 0.82, yy = y + hh * 0.18;
      const ball = new THREE.Mesh(new THREE.SphereGeometry(h * 0.025, 10, 8), k % 2 ? new THREE.MeshBasicMaterial({ color: ["#ffd56a", "#ff6a6a", "#7ac8ff"][(k + i) % 3] }) : col(["#d8323a", "#e8c45a", "#3f7fd5"][(k + i) % 3]));
      ball.position.set(Math.cos(a) * rr, yy, Math.sin(a) * rr); g.add(ball);
      if (k % 2) lights.push(ball);
    }
  }
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.05, h * 0.06, h * 0.14, 8), col("#6a4a30")); trunk.position.y = h * 0.07; g.add(trunk);
  const st = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.045 * h : 0.1 * h; if (i) st.lineTo(Math.cos(a) * r, Math.sin(a) * r); else st.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const star = new THREE.Mesh(new THREE.ExtrudeGeometry(st, { depth: 0.02 * h, bevelEnabled: false }), new THREE.MeshBasicMaterial({ color: "#ffd84a" })); star.position.y = h * 0.98; g.add(star);
  return { group: g, lights };
};
