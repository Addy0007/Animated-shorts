// A neon city inside the gut: villi as tower blocks with lit windows, a pink street, string lights, glowing haze, and the EXIT with a
// heavy door. Cells stand at z -1.6 .. 0.6 in front of the exit (x 1.1); look from +z. First used: absorb-everything.
import * as THREE from "three";
import { Batch, lam } from "../../engine/build";
import { ctex } from "../../engine/look/paint";
import { NOINK } from "../../engine/post/ink";
import { Lights, glow, hdr, pool, tbox } from "./cosy";
type V3 = [number, number, number];
const col = (c: string) => lam("c" + c, () => ({ color: c }));
export type Gut = { group: THREE.Group; /** exit door: 0 open .. 1 shut */ door: (u: number) => void; /** hide the exit for a free view down the street */ exit: (on: boolean) => void; update: (t: number) => void };
const flesh = (c: string) => lam("flesh" + c, () => ({ map: ctex("flesh" + c, 512, 512, (g, r) => { g.fillStyle = c; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 9; i++) { g.strokeStyle = i % 2 ? "rgba(255,190,210,.28)" : "rgba(90,0,60,.22)"; g.lineWidth = 16; const y = i * 57 + 20; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(130, y + 34, 380, y - 34, 512, y); g.stroke(); } for (let i = 0; i < 26; i++) { g.fillStyle = "rgba(255,210,225,.22)"; g.beginPath(); g.arc(r() * 512, r() * 512, 4 + r() * 9, 0, 7); g.fill(); } }) }));
export const gutCity = (root: THREE.Object3D, o: V3): Gut => {
  const g = new THREE.Group(), b = new Batch(), lit = new Batch(), L = new Lights(0.05, 0.5, ["#ff5ad0", "#ffd23a", "#5affe0", "#ff8a4a"]); root.add(g);
  const shellM = new THREE.Mesh(new THREE.SphereGeometry(70, 32, 20), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: ctex("gutsky", 64, 512, (c) => { const q = c.createLinearGradient(0, 0, 0, 512); q.addColorStop(0, "#2a0a3c"); q.addColorStop(0.42, "#7a1c62"); q.addColorStop(0.52, "#f0587a"); q.addColorStop(1, "#4a1040"); c.fillStyle = q; c.fillRect(0, 0, 64, 512); }) })); shellM.position.set(...o); shellM.layers.set(NOINK); g.add(shellM);
  tbox(b, o, -30, -0.2, -60, 60, 0.2, 72, flesh("#c8447a"), 3); tbox(b, o, -1.5, 0, -58, 3, 0.03, 60, flesh("#f08aa0"), 2);
  const r = (k: number) => { const v = Math.sin(k * 127.1) * 43758.5; return v - Math.floor(v); }, win = ["#ffd86a", "#6affe4", "#ff9ae0"].map((c) => hdr(c, 1.6));
  // tower blocks: rounded villi on both sides of the street, and closing the far end
  let n = 0; const villus = (x: number, z: number, h: number, w: number) => { n++; const c = ["#e8608c", "#b84a9c", "#f0786a", "#9a4ab0", "#d84a78"][n % 5]; b.add(new THREE.CapsuleGeometry(w, h, 8, 20).translate(o[0] + x, h / 2, o[2] + z), flesh(c));
    for (let y = 0.9; y < h - 0.2; y += 0.72) for (const a of [-0.55, 0, 0.55]) if (r(n * 7 + y * 13 + a * 5) > 0.34) { const q = a - Math.sign(x) * 0.5; lit.add(new THREE.BoxGeometry(0.26, 0.38, 0.08).rotateY(q).translate(o[0] + x + Math.sin(q) * (w + 0.01), y, o[2] + z + Math.cos(q) * (w + 0.01)), win[Math.floor(r(n + y) * 3)]); } };
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { villus(s * (3.3 + 0.5 * r(i + s)), -4.2 - i * 3.1, 3 + 3.6 * r(i * 3 + s), 0.95 + 0.25 * r(i)); villus(s * (6.4 + r(i * 5)), -5.5 - i * 3.3, 6 + 4 * r(i * 9 + s), 1.3); }
  for (const x of [-3, 0, 3]) villus(x || 0.4, -36, 8 + 3 * r(x + 9), 1.9);
  // the exit: an arch with a heavy round-topped door in a ring of bulbs
  const E: V3 = [0, 0, 0], ex = new THREE.Group(), xb = new Batch(); ex.position.set(o[0] + 1.15, 0, o[2] - 2.6); ex.scale.setScalar(0.78); g.add(ex); tbox(xb, E, -1.25, 0, -0.5, 0.35, 2.9, 0.7, col("#5a2a78")); tbox(xb, E, 0.9, 0, -0.5, 0.35, 2.9, 0.7, col("#5a2a78")); tbox(xb, E, -1.25, 2.75, -0.5, 2.5, 0.85, 0.7, col("#5a2a78")); const hole = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 3.2), new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff0b0").multiplyScalar(1.25), fog: false })); hole.position.set(E[0], 1.55, E[2] - 0.45); hole.layers.set(NOINK); ex.add(hole);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.62), new THREE.MeshBasicMaterial({ fog: false, map: ctex("exitSign", 760, 248, (c) => { c.fillStyle = "#0c6a44"; c.fillRect(0, 0, 760, 248); c.strokeStyle = "#8affc0"; c.lineWidth = 16; c.strokeRect(16, 16, 728, 216); c.font = `900 180px "Arial Black", Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#eafff2"; c.fillText("EXIT", 380, 134); }) })); sign.position.set(E[0], 3.18, E[2] + 0.22); sign.layers.set(NOINK); ex.add(sign);
  const sg = glow("#5affa0", 3.4, 0.28); sg.position.set(E[0], 3.18, E[2] + 0.4); ex.add(sg); const door = new THREE.Group(), db = new Batch(); tbox(db, [0, 0, 0], -0.9, 0, -0.1, 1.8, 2.75, 0.2, col("#8a94b0")); for (const y of [0.35, 1.3, 2.25]) tbox(db, [0, 0, 0], -0.9, y, 0.1, 1.8, 0.16, 0.06, col("#5a6484")); for (const y of [0.43, 1.38, 2.33]) for (const x of [-0.75, 0, 0.75]) db.add(new THREE.SphereGeometry(0.055, 10, 8).translate(x, y, 0.17), col("#ffd23a")); db.build(door, false); door.position.set(E[0], 0, E[2] - 0.12); ex.add(door); xb.build(ex, false);
  for (let i = 0; i < 6; i++) { const z = o[2] - 3.5 - i * 4.4; L.string([o[0] - 3.4, 4.0 + 0.4 * (i % 2), z], [o[0] + 3.4, 4.2, z - 1], 0.7, 12); }
  for (const [x, y, z, s, c, k] of [[0, 4, -30, 26, "#ff8ab0", 0.55], [-4, 2, -12, 9, "#ff5ad0", 0.28], [4.5, 2.5, -17, 11, "#5ad8ff", 0.22], [-2, 1, -6, 5, "#ffb04a", 0.22]] as const) { const h = glow(c, s, k); h.position.set(o[0] + x, y, o[2] + z); g.add(h); }
  const p = pool("#ff9ad0", 7, 6, 0.3); p.position.set(o[0], 0.05, o[2] - 0.8); const p2 = pool("#fff0b0", 3, 3, 0.5); p2.position.set(o[0] + 1.15, 0.06, o[2] - 1.6); g.add(p, p2); b.build(g, false); { const w = new THREE.Group(); lit.build(w, false); w.traverse((m) => m.layers.set(NOINK)); g.add(w); } L.build(g);
  return { group: g, exit: (on) => { ex.visible = on; p2.visible = on; }, door: (u) => { door.position.y = 2.78 * (1 - u); door.visible = u > 0.02; if (u > 0.9) p2.visible = false; }, update: (t) => L.twinkle(t) };
};
