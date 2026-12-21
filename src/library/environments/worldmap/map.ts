// A toy 3D world map: every country is a thick extruded tile (lift it, recolour it, swap it) floating on a painted ocean.
// Data: countries.ts (Natural Earth, public domain, Mercator, made by tools/geo/make_map.py). Also: flag poles that wave,
// walls/fences along a border line, and paintMap() for a flat 2D atlas picture of the same data. First used: no-ww2.
import * as THREE from "three";
import { twoTone } from "../../../engine/look/shade";
import { ctex } from "../../../engine/look/paint";
import { NOINK } from "../../../engine/post/ink";
import { COUNTRIES, BORDERS } from "./countries";
import { paintFlag, FlagCode } from "../../characters/flags";

export { COUNTRIES, BORDERS };
export type V3 = [number, number, number];
export const merc = (lat: number) => { const l = Math.max(-60, Math.min(80, lat)); return (Math.log(Math.tan(Math.PI / 4 + (l * Math.PI) / 360)) * 180) / Math.PI; };

const PALETTE = ["#f2d27a", "#9fd47e", "#f3a679", "#c9a6e6", "#8fcbe0", "#f0b8c8", "#e8e08a", "#b8d98c", "#f5c38a", "#a9c0f0"];
const hash = (s: string) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
export const pastelOf = (k: string) => PALETTE[hash(k) % PALETTE.length];

/** one country tile: a group whose origin is the tile's centre (so it can pop, flip and slide) */
export class Tile {
  g = new THREE.Group(); top: THREE.MeshLambertMaterial; side: THREE.MeshLambertMaterial; base: string; rest: THREE.Vector3; centre: [number, number];
  constructor(public key: string, rings: number[][], S: number, depth: number, color: string) {
    this.base = color;
    // centre = bounding-box centre of the biggest ring
    let big = rings[0];
    for (const r of rings) if (r.length > big.length) big = r;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < big.length; i += 2) { x0 = Math.min(x0, big[i]); x1 = Math.max(x1, big[i]); y0 = Math.min(y0, big[i + 1]); y1 = Math.max(y1, big[i + 1]); }
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    this.centre = [cx, cy];
    const shapes = rings.map((r) => { const s = new THREE.Shape(); for (let i = 0; i < r.length; i += 2) { const x = (r[i] - cx) * S, y = (r[i + 1] - cy) * S; if (i) s.lineTo(x, y); else s.moveTo(x, y); } return s; });
    const geo = new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: false, curveSegments: 1 });
    geo.rotateX(-Math.PI / 2);
    this.top = twoTone(new THREE.MeshLambertMaterial({ color }));
    this.side = twoTone(new THREE.MeshLambertMaterial({ color: new THREE.Color(color).multiplyScalar(0.62) }));
    const m = new THREE.Mesh(geo, [this.top, this.side]);
    m.castShadow = true; m.receiveShadow = true;
    this.g.add(m);
    this.rest = new THREE.Vector3(cx * S, 0, -cy * S);
    this.g.position.copy(this.rest);
  }
  /** colour (hex), lift (m), uniform pop scale, slide (m, world x/z) */
  set(color: string, lift = 0, scale = 1, dx = 0, dz = 0) {
    this.top.color.set(color); this.side.color.set(color).multiplyScalar(0.62);
    this.g.position.set(this.rest.x + dx, this.rest.y + lift, this.rest.z + dz);
    this.g.scale.set(scale, Math.max(0.001, scale), scale);
    this.g.visible = scale > 0.002;
  }
}

export type MapOpts = { S?: number; depth?: number; only?: (k: string) => boolean; colorOf?: (k: string) => string; ocean?: boolean };

export class WorldMap {
  group = new THREE.Group(); tiles: Record<string, Tile> = {}; S: number; depth: number;
  constructor(public origin: V3, o: MapOpts = {}) {
    this.S = o.S ?? 2; this.depth = o.depth ?? 0.5;
    this.group.position.set(...origin);
    for (const [k, rings] of Object.entries(COUNTRIES)) {
      if (o.only && !o.only(k)) continue;
      const t = new Tile(k, rings, this.S, this.depth, (o.colorOf ?? pastelOf)(k));
      this.tiles[k] = t; this.group.add(t.g);
    }
    if (o.ocean !== false) this.group.add(this.ocean());
  }
  /** world position of a lon/lat point on the map (y above the map top) */
  at(lon: number, lat: number, y = 0): V3 { return [this.origin[0] + lon * this.S, this.origin[1] + this.depth + y, this.origin[2] - merc(lat) * this.S]; }
  /** world position of a tile's centre (top surface) */
  centre(k: string, y = 0): V3 { const c = this.tiles[k].centre; return [this.origin[0] + c[0] * this.S, this.origin[1] + this.depth + y, this.origin[2] - c[1] * this.S]; }
  private ocean() {
    const tx = ctex("mapOcean", 1024, 1024, (g, r) => {
      g.fillStyle = "#5aa5f0"; g.fillRect(0, 0, 1024, 1024);
      g.strokeStyle = "rgba(255,255,255,0.28)"; g.lineWidth = 3;
      for (let i = 0; i < 90; i++) { const x = r() * 1024, y = r() * 1024; g.beginPath(); g.arc(x, y, 14, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
      g.strokeStyle = "rgba(255,255,255,0.22)"; g.lineWidth = 2;
      for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 256, 0); g.lineTo(k * 256, 1024); g.moveTo(0, k * 256); g.lineTo(1024, k * 256); g.stroke(); }
    });
    tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
    const W = 1800 * this.S;
    tx.repeat.set(W / (40 * this.S), W / (40 * this.S));
    const m = new THREE.Mesh(new THREE.PlaneGeometry(W, W), twoTone(new THREE.MeshLambertMaterial({ map: tx })));
    m.rotation.x = -Math.PI / 2; m.position.y = -0.02; m.receiveShadow = true;
    return m;
  }
  /** boxes along a border line ([lon, mercY, ...]): wall (grey slabs) or fence; returns the pieces so they can fall */
  wall(line: number[], h: number, th: number, color = "#b9b4ac", step = 0.9): THREE.Mesh[] {
    const out: THREE.Mesh[] = [], mat = twoTone(new THREE.MeshLambertMaterial({ color }));
    for (let i = 0; i + 3 < line.length; i += 2) {
      const ax = line[i] * this.S, az = -line[i + 1] * this.S, bx = line[i + 2] * this.S, bz = -line[i + 3] * this.S;
      const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / step));
      for (let k = 0; k < n; k++) {
        const u = (k + 0.5) / n, seg = new THREE.Mesh(new THREE.BoxGeometry(L / n * 0.94, h, th), mat);
        seg.position.set(ax + (bx - ax) * u, this.depth + h / 2, az + (bz - az) * u);
        seg.rotation.y = -Math.atan2(bz - az, bx - ax);
        seg.castShadow = true; seg.userData.rest = seg.position.clone();
        this.group.add(seg); out.push(seg);
      }
    }
    return out;
  }
  /** a ring of wall slabs (e.g. round West Berlin) */
  ring(lon: number, lat: number, r: number, h: number, th: number, n = 14, color = "#b9b4ac"): THREE.Mesh[] {
    const pts: number[] = [], cy = merc(lat);
    for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2; pts.push(lon + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8); }
    return this.wall(pts, h, th, color, (r * this.S * 6.3) / n);
  }
}

/** flag on a pole; the cloth waves. Pole height h (m), flag width w. */
export class Flagpole {
  g = new THREE.Group(); private cloth: THREE.Mesh; private base: Float32Array; private mat: THREE.MeshLambertMaterial; code: FlagCode | "" = "";
  constructor(parent: THREE.Object3D, public h = 4, public w = 2.4) {
    const pm = twoTone(new THREE.MeshLambertMaterial({ color: "#e9e4da" }));
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.025, w * 0.03, h, 8), pm); pole.position.y = h / 2; pole.castShadow = true;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(w * 0.06, 12, 8), twoTone(new THREE.MeshLambertMaterial({ color: "#f2c641" }))); ball.position.y = h + w * 0.04;
    const geo = new THREE.PlaneGeometry(w, w * 0.62, 16, 4); geo.translate(w / 2, h - w * 0.36, 0);
    this.base = (geo.attributes.position.array as Float32Array).slice();
    this.mat = twoTone(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }));
    this.cloth = new THREE.Mesh(geo, this.mat); this.cloth.castShadow = true;
    this.g.add(pole, ball, this.cloth); this.g.visible = false; parent.add(this.g);
  }
  /** show flag `code` at pos, scale s (0 hides), wave time t, yaw (rad) */
  set(code: FlagCode, pos: V3, s: number, t: number, yaw = 0) {
    this.g.visible = s > 0.002;
    if (!this.g.visible) return;
    if (code !== this.code) {
      this.code = code;
      this.mat.map = ctex("flag" + code, 384, 240, (g) => paintFlag(g, code, 384, 240)); this.mat.needsUpdate = true;
    }
    this.g.position.set(...pos); this.g.scale.setScalar(s); this.g.rotation.y = yaw;
    const a = this.cloth.geometry.attributes.position as THREE.BufferAttribute, arr = a.array as Float32Array, b = this.base;
    for (let i = 0; i < arr.length; i += 3) {
      const u = b[i] / this.w;
      arr[i + 2] = b[i + 2] + Math.sin(u * 5 - t * 6) * 0.12 * this.w * u;
      arr[i + 1] = b[i + 1] - u * u * 0.05 * this.w;
    }
    a.needsUpdate = true; this.cloth.geometry.computeVertexNormals();
  }
}

/** flat 2D atlas picture of the map data into g (box = lon0, lon1, lat0, lat1); colorOf(k) null = skip */
export const paintMap = (g: CanvasRenderingContext2D, w: number, h: number, box: [number, number, number, number], colorOf: (k: string) => string | null, ocean = "#8cc4f2", late: string[] = []) => {
  const [l0, l1, a0, a1] = box, y0 = merc(a0), y1 = merc(a1);
  g.fillStyle = ocean; g.fillRect(0, 0, w, h);
  g.lineJoin = "round"; g.lineWidth = Math.max(1, w / 500); g.strokeStyle = "#3b3346";
  const keys = Object.keys(COUNTRIES).filter((k) => !late.includes(k)).concat(late.filter((k) => COUNTRIES[k]));
  for (const k of keys) {
    const rings = COUNTRIES[k], c = colorOf(k); if (!c) continue;
    g.fillStyle = c;
    for (const r of rings) {
      g.beginPath();
      for (let i = 0; i < r.length; i += 2) g.lineTo(((r[i] - l0) / (l1 - l0)) * w, ((y1 - r[i + 1]) / (y1 - y0)) * h);
      g.closePath(); g.fill(); g.stroke();
    }
  }
};
void NOINK;

/** open atlas book (800 x 520 card): the map from colorOf across two pages */
export const fxAtlas = (p: { g: CanvasRenderingContext2D }, colorOf: (k: string) => string | null, late: string[] = []) => {
  const g = p.g;
  g.fillStyle = "#c0392b"; g.beginPath(); g.roundRect(14, 24, 772, 482, 24); g.fill(); g.lineWidth = 12; g.strokeStyle = "#241726"; g.stroke();
  g.save(); g.beginPath(); g.rect(40, 44, 720, 440); g.clip(); g.translate(40, 44);
  paintMap(g, 720, 440, [-130, 160, -45, 72], colorOf, "#8cc4f2", late);
  g.restore();
  g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(392, 44, 16, 440);
  g.lineWidth = 8; g.strokeStyle = "#241726"; g.strokeRect(40, 44, 720, 440);
};
