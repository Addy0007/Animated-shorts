// Cosy Christmas interiors with real light in them: painted wallpaper / wood / rug / brick textures, glowing string
// lights, a layered decorated tree, fireplace with a living fire, snowy night window, wrapped 3D presents, light pools.
// Glows are HDR colours (> 1) so the renderer's bloom picks them up. First used: santa-hotline.
import * as THREE from "three";
import { Batch, V, boxGeo, lam } from "../../engine/build";
import { ctex, brick } from "../../engine/look/paint";
import { NOINK } from "../../engine/post/ink";

type O = readonly [number, number, number];
const col = (c: string) => lam("c" + c, () => ({ color: c }));
export const hdr = (c: string, k = 2) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), fog: false });
/** textured box from min corner + size, relative to a set origin; tile = metres per texture repeat */
export const tbox = (b: Batch, o: O, x: number, y: number, z: number, w: number, h: number, d: number, m: THREE.Material, tile = 0) =>
  b.add(boxGeo(V(o[0] + x, o[1] + y, o[2] + z), V(o[0] + x + w, o[1] + y + h, o[2] + z + d), tile), m);

// ---- materials ----
export const wallpaper = (base = "#2f7f78", stripe = "#2a736d", motif = "#e8c878") => lam("wp" + base, () => ({ map: ctex("wp" + base, 512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512); g.fillStyle = stripe; for (let i = 0; i < 4; i++) g.fillRect(i * 128, 0, 64, 512);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const x = i * 128 + 96, y = j * 128 + (i % 2) * 64 + 32; g.fillStyle = motif; g.globalAlpha = 0.75;
    for (let k = 0; k < 4; k++) { g.save(); g.translate(x, y); g.rotate((k * Math.PI) / 2); g.beginPath(); g.ellipse(0, -13, 5, 11, 0, 0, 7); g.fill(); g.restore(); }
    g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); g.globalAlpha = 1;
  } }) }));
export const wood = (c = "#9a5a30", key = "wd") => lam(key + c, () => ({ map: ctex(key + c, 512, 512, (g, r) => {
  for (let i = 0; i < 8; i++) {
    const k = new THREE.Color(c).offsetHSL(0, 0, (r() - 0.5) * 0.07); g.fillStyle = "#" + k.getHexString(); g.fillRect(0, i * 64, 512, 64);
    g.strokeStyle = "rgba(50,20,10,.22)"; g.lineWidth = 3;
    for (let n = 0; n < 5; n++) { const y = i * 64 + 8 + r() * 50; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + 9, 340, y - 9, 512, y); g.stroke(); }
    g.fillStyle = "rgba(35,14,10,.75)"; g.fillRect(0, i * 64, 512, 4); g.fillRect(r() * 500, i * 64, 4, 64);
  } }) }));
const rugTex = (a: string, c: string) => ctex("rug" + a, 1024, 1024, (g) => {
  g.fillStyle = a; g.fillRect(0, 0, 1024, 1024);
  for (const [i, w, k] of [[30, 22, c], [75, 8, "#2a4a5a"], [105, 34, "#2a4a5a"], [160, 8, c]] as [number, number, string][]) { g.strokeStyle = k; g.lineWidth = w; g.strokeRect(i, i, 1024 - 2 * i, 1024 - 2 * i); }
  g.fillStyle = c; for (let i = 0; i < 26; i++) for (const s of [0, 1]) for (const e of [105, 919]) { const v = 105 + i * 32.6; g.beginPath(); g.arc(s ? e : v, s ? v : e, 7, 0, 7); g.fill(); }
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { // snowflakes
    const x = 232 + i * 112, y = 232 + j * 112; g.strokeStyle = (i + j) % 2 ? c : "#f0a0a0"; g.lineWidth = 6;
    for (let k = 0; k < 3; k++) { const q = (k * Math.PI) / 3; g.beginPath(); g.moveTo(x - Math.cos(q) * 30, y - Math.sin(q) * 30); g.lineTo(x + Math.cos(q) * 30, y + Math.sin(q) * 30); g.stroke(); }
  }
});
export const rug = (o: O, x: number, z: number, w: number, d: number, a = "#a82a34", c = "#f2dfb4") => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.03, d), lam("rugm" + a, () => ({ map: rugTex(a, c) }))); m.position.set(o[0] + x, o[1] + 0.015, o[2] + z); m.receiveShadow = true; return m;
};

// ---- light ----
const glowTex = () => ctex("glowSoft", 256, 256, (g) => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.25, "rgba(255,255,255,.45)"); r.addColorStop(0.6, "rgba(255,255,255,.1)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
/** additive soft light that always faces the camera */
export const glow = (c: string, size: number, k = 0.6, depthTest = true) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(c).multiplyScalar(k), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest, fog: false }));
  s.scale.setScalar(size); s.layers.set(NOINK); s.renderOrder = 5; return s;
};
/** additive pool of light lying on the floor */
export const pool = (c: string, w: number, d: number, k = 0.5) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: glowTex(), color: new THREE.Color(c).multiplyScalar(k), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }));
  m.rotation.x = -Math.PI / 2; m.layers.set(NOINK); m.renderOrder = 0.2; return m;
};
const BULB = ["#ff4a3a", "#ffc23a", "#3ad06a", "#4aa8ff"];
/** coloured bulbs with halos, in 8 twinkle groups: at(x, y, z) for each bulb, build(parent), twinkle(t) */
export class Lights {
  private p: THREE.Vector3[][] = Array.from({ length: 8 }, () => []); private n = 0; private m: [THREE.MeshBasicMaterial, THREE.PointsMaterial][] = [];
  constructor(private r = 0.03, private halo = 0.34, private cols = BULB) {}
  at(x: number, y: number, z: number) { this.p[this.n++ % 8].push(V(x, y, z)); return this; }
  /** hanging string from a to b with sag, n bulbs */
  string(a: O, b: O, sag: number, n: number) { for (let i = 0; i <= n; i++) { const u = i / n; this.at(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u); } return this; }
  build(parent: THREE.Object3D) {
    this.p.forEach((ps, i) => {
      if (!ps.length) return;
      const c = this.cols[i % this.cols.length], bm = hdr(c, 2), b = new Batch(); for (const q of ps) b.add(new THREE.SphereGeometry(this.r, 8, 6).scale(1, 1.35, 1).translate(q.x, q.y, q.z), bm);
      const g = new THREE.Group(); b.build(g, false); g.traverse((o) => o.layers.set(NOINK));
      const pm = new THREE.PointsMaterial({ map: glowTex(), color: c, size: this.halo, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
      const pts = new THREE.Points(new THREE.BufferGeometry().setFromPoints(ps), pm); pts.layers.set(NOINK); pts.renderOrder = 4; parent.add(g, pts); this.m.push([bm, pm]);
      bm.userData.c = c;
    });
  }
  twinkle(t: number, k = 1) { this.m.forEach(([b, p], i) => { const v = (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 5 + i * 2.4))) * k; b.color.set(b.userData.c).multiplyScalar(0.5 + 2.2 * v); p.color.set(b.userData.c).multiplyScalar(0.85 * v); }); }
}

// ---- things ----
/** full Christmas tree: 8 jagged needle tiers, garland, baubles, bulbs, glowing star. Add bulbs into `L`. */
export const fancyTree = (o: O, x: number, z: number, h: number, L: Lights, snow = false) => {
  const g = new THREE.Group(), b = new Batch(), X = o[0] + x, Z = o[2] + z, Y = o[1];
  const nt = ctex("needles", 512, 256, (c, r) => { const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#14512f"); gr.addColorStop(1, "#2f9a4c"); c.fillStyle = gr; c.fillRect(0, 0, 512, 256); c.lineWidth = 3; for (let i = 0; i < 700; i++) { const px = r() * 512, py = r() * 256; c.strokeStyle = ["#0f4327", "#3fae57", "#5cc76a", "#1f7a3f"][i % 4]; c.globalAlpha = 0.6; c.beginPath(); c.moveTo(px, py); c.lineTo(px + (r() - 0.5) * 12, py + 18); c.stroke(); } });
  const nm = lam("needleM", () => ({ map: nt, side: THREE.DoubleSide })), N = 36, T = 8;
  for (let i = 0; i < T; i++) {
    const u = i / T, R = h * 0.35 * (1 - u) + h * 0.05, y0 = Y + h * (0.13 + 0.76 * u), H = h * 0.25, pos: number[] = [], uv: number[] = [];
    for (let k = 0; k < N; k++) {
      const pt = (q: number) => { const a = (q / N) * Math.PI * 2 + i * 0.4, lo = q % 2 === 0, rr = R * (lo ? 1 : 0.8); return [X + Math.cos(a) * rr, y0 - (lo ? h * 0.025 : -h * 0.012), Z + Math.sin(a) * rr]; };
      pos.push(X, y0 + H, Z, ...pt(k + 1), ...pt(k)); uv.push((k + 0.5) / 9, 1, (k + 1) / 9, 0, k / 9, 0);
    }
    const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); ge.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); ge.computeVertexNormals(); b.add(ge, nm);
    const m = Math.max(4, Math.round(13 * (1 - u) + 3));
    for (let k = 0; k < m; k++) {
      const a = (k / m) * Math.PI * 2 + i * 0.7, rr = R * 0.93, bx = X + Math.cos(a) * rr, bz = Z + Math.sin(a) * rr, by = y0 + h * 0.012;
      if (k % 2) b.add(new THREE.SphereGeometry(h * 0.021, 14, 10).translate(bx, by - h * 0.03, bz), col(["#e02a38", "#f0b832", "#3f8fe0", "#f4f0ea"][(k + i) % 4])); else L.at(bx, by, bz);
      if (snow) b.add(new THREE.SphereGeometry(h * 0.03, 8, 6).scale(1.5, 0.4, 1).translate(bx, by + 0.02, bz), col("#f4f8ff"));
    }
  }
  b.add(new THREE.CylinderGeometry(h * 0.035, h * 0.045, h * 0.16, 10).translate(X, Y + h * 0.08, Z), wood("#6a4228")); b.add(new THREE.CylinderGeometry(h * 0.11, h * 0.09, h * 0.09, 16).translate(X, Y + h * 0.045, Z), col("#c8323c"));
  b.build(g);
  const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = (i % 2 ? 0.032 : 0.075) * h; if (i) sh.lineTo(Math.cos(a) * r, Math.sin(a) * r); else sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const st = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false }), hdr("#ffcf4a", 1.8)); st.position.set(X, Y + h * 1.13, Z); g.add(st);
  const sg = glow("#ffcf6a", h * 0.6, 0.6); sg.position.set(X, Y + h * 1.13, Z + 0.05); const tg = glow("#ffb45a", h * 1.7, 0.2); tg.position.set(X, Y + h * 0.5, Z + h * 0.35); g.add(sg, tg);
  return g;
};
/** wrapped present with a ribbon cross and bow */
export const present = (b: Batch, o: O, x: number, z: number, w: number, h: number, c: string, rib: string, y = 0) => {
  const m = lam("wrap" + c, () => ({ map: ctex("wrap" + c, 128, 128, (g) => { g.fillStyle = c; g.fillRect(0, 0, 128, 128); g.fillStyle = "rgba(255,255,255,.4)"; for (const [i, j] of [[32, 32], [96, 96]]) { g.beginPath(); g.arc(i, j, 11, 0, 7); g.fill(); } }) }));
  tbox(b, o, x - w / 2, y, z - w / 2, w, h, w, m, 0.22); const e = 0.006;
  tbox(b, o, x - w * 0.09, y, z - w / 2 - e, w * 0.18, h + e, w + 2 * e, col(rib)); tbox(b, o, x - w / 2 - e, y, z - w * 0.09, w + 2 * e, h + e, w * 0.18, col(rib));
  for (const s of [-1, 1]) b.add(new THREE.TorusGeometry(w * 0.15, w * 0.05, 8, 14).scale(1, 0.75, 1).rotateZ(s * 0.5).translate(o[0] + x + s * w * 0.15, o[1] + y + h + w * 0.1, o[2] + z), col(rib));
};
/** brick fireplace against a back wall: centre x, wall z; returns an update(t) for the fire */
export const fireplace = (g: THREE.Group, b: Batch, o: O, x: number, z: number, L: Lights) => {
  const bm = lam("cosyBrick", () => ({ map: brick() }));
  tbox(b, o, x - 0.95, 0, z, 0.45, 1.25, 0.55, bm, 1.1); tbox(b, o, x + 0.5, 0, z, 0.45, 1.25, 0.55, bm, 1.1); tbox(b, o, x - 0.95, 0.95, z, 1.9, 0.4, 0.55, bm, 1.1); tbox(b, o, x - 0.7, 1.35, z, 1.4, 3, 0.35, bm, 1.1);
  tbox(b, o, x - 0.5, 0, z, 1.0, 0.95, 0.05, col("#2a1518")); tbox(b, o, x - 1.1, 1.35, z, 2.2, 0.1, 0.7, wood("#7a4526"));
  for (let i = 0; i < 3; i++) b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.7, 8).rotateZ(Math.PI / 2 + (i - 1) * 0.25).translate(o[0] + x, 0.1 + i * 0.07, o[2] + z + 0.3), col("#5a3420"));
  for (let i = 0; i < 3; i++) { const X = x - 0.6 + i * 0.6, c = ["#d8323a", "#2f9a5a", "#d8323a"][i]; tbox(b, o, X - 0.08, 0.92, z + 0.58, 0.17, 0.36, 0.06, col(c)); tbox(b, o, X - 0.08, 0.84, z + 0.58, 0.27, 0.13, 0.06, col(c)); tbox(b, o, X - 0.1, 1.24, z + 0.57, 0.21, 0.1, 0.08, col("#f8f4ee")); }
  for (let i = 0; i <= 18; i++) { const u = i / 18, y = 1.44 - 0.16 * Math.abs(Math.sin(u * Math.PI * 3)); b.add(new THREE.IcosahedronGeometry(0.085, 0).translate(o[0] + x - 1.05 + u * 2.1, y, o[2] + z + 0.72), col(i % 2 ? "#2f8a4a" : "#247a40")); if (i % 2) L.at(o[0] + x - 1.05 + u * 2.1, y, o[2] + z + 0.83); }
  const fl: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.5, 7).translate(0, 0.25, 0), hdr(i % 2 ? "#ffb52a" : "#ff6a1a", 2.2)); m.position.set(o[0] + x + (i - 3) * 0.1, 0.18, o[2] + z + 0.28 + (i % 2) * 0.07); m.layers.set(NOINK); fl.push(m); g.add(m); }
  const a = glow("#ff8a2a", 3.2, 0.6), p = pool("#ff7a2a", 4, 3.2, 0.4); a.position.set(o[0] + x, 0.5, o[2] + z + 0.8); p.position.set(o[0] + x, 0.045, o[2] + z + 1.7); g.add(a, p);
  return (t: number) => { fl.forEach((m, i) => { const k = 0.75 + 0.3 * Math.sin(t * 11 + i * 1.9) + 0.2 * Math.sin(t * 23 + i * 4); m.scale.set(1, k * (1.3 - 0.2 * Math.abs(i - 3)), 1); m.rotation.z = 0.15 * Math.sin(t * 8 + i); }); const v = 0.92 + 0.08 * Math.sin(t * 13) + 0.05 * Math.sin(t * 29); a.scale.setScalar(3.2 * v); };
};
/** window on a back wall showing a snowy night village; red curtains */
export const nightWindow = (g: THREE.Group, b: Batch, o: O, x: number, y: number, z: number, w: number, h: number, curtain = "#b8283a") => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: ctex("nightWin", 512, 512, (c, r) => {
    const gr = c.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#14205e"); gr.addColorStop(0.7, "#4a68c0"); gr.addColorStop(1, "#8aa4e8"); c.fillStyle = gr; c.fillRect(0, 0, 512, 512);
    c.fillStyle = "#fff3c8"; c.beginPath(); c.arc(390, 110, 42, 0, 7); c.fill();
    c.fillStyle = "#b8ccf8"; c.beginPath(); c.moveTo(0, 380); c.quadraticCurveTo(140, 300, 280, 380); c.quadraticCurveTo(400, 320, 512, 370); c.lineTo(512, 512); c.lineTo(0, 512); c.fill();
    for (const [X, Y, s] of [[60, 345, 1], [200, 370, 1.3], [380, 350, 1.1]]) { c.fillStyle = "#2a2f62"; c.fillRect(X, Y, 80 * s, 60 * s); c.fillStyle = "#f4f8ff"; c.beginPath(); c.moveTo(X - 12 * s, Y + 4); c.lineTo(X + 40 * s, Y - 46 * s); c.lineTo(X + 92 * s, Y + 4); c.fill(); c.fillStyle = "#ffcf5a"; c.fillRect(X + 14 * s, Y + 18 * s, 18 * s, 20 * s); c.fillRect(X + 48 * s, Y + 18 * s, 18 * s, 20 * s); }
    c.fillStyle = "#e4eeff"; c.beginPath(); c.moveTo(0, 440); c.quadraticCurveTo(256, 390, 512, 440); c.lineTo(512, 512); c.lineTo(0, 512); c.fill();
    c.fillStyle = "#ffffff"; for (let i = 0; i < 90; i++) { c.beginPath(); c.arc(r() * 512, r() * 512, 2 + r() * 4, 0, 7); c.fill(); }
  }) }));
  m.position.set(o[0] + x, o[1] + y, o[2] + z + 0.03); m.layers.set(NOINK); g.add(m);
  const f = col("#fdf3dc"); tbox(b, o, x - w / 2 - 0.08, y - h / 2 - 0.1, z, w + 0.16, 0.1, 0.18, f); tbox(b, o, x - w / 2 - 0.08, y + h / 2, z, w + 0.16, 0.08, 0.1, f);
  for (const s of [-w / 2 - 0.08, -0.025, w / 2]) tbox(b, o, x + s, y - h / 2, z, s === -0.025 ? 0.05 : 0.08, h, 0.09, f); tbox(b, o, x - w / 2, y - 0.025, z, w, 0.05, 0.08, f);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.add(new THREE.CylinderGeometry(0.06, 0.08, h + 0.45, 8).translate(o[0] + x + s * (w / 2 + 0.05 + i * 0.09), o[1] + y - 0.06, o[2] + z + 0.17), col(curtain));
  b.add(new THREE.CylinderGeometry(0.03, 0.03, w + 1, 8).rotateZ(Math.PI / 2).translate(o[0] + x, o[1] + y + h / 2 + 0.17, o[2] + z + 0.17), col("#d8a848"));
};
