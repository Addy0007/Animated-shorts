// npm run frame -- <slug>   framing check before any rendering: is every head whole, big enough, clear of the captions, and does the
// camera sit still when a shot starts? Reads scene/story.ts (cameras) and scene/cast.ts (who stands where); draws nothing.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import vm from "node:vm";
import { buildSync } from "esbuild";
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), slug = process.argv[2], dir = path.join(ROOT, "videos");
const lab = slug === "look-lab", folder = lab || slug === "motion-lab" ? "_lab" : fs.readdirSync(dir).filter((d) => d.slice(11) === slug).pop(), at = (f) => path.join(dir, folder ?? "-", f);
const src = lab ? `export * from ${JSON.stringify(at("look.ts"))}; export * as THREE from "three";` : `export * from ${JSON.stringify(at("scene/story.ts"))}; export { stage } from ${JSON.stringify(at("scene/cast.ts"))}; export * as THREE from "three";`;
if (!folder || !fs.existsSync(at(lab ? "look.ts" : "scene/cast.ts"))) { console.error(`no videos/<date>_${slug}/scene/cast.ts`); process.exit(1); }
const js = buildSync({ stdin: { contents: src, resolveDir: ROOT, loader: "ts" }, bundle: true, format: "cjs", platform: "node", write: false, logLevel: "error", define: { "import.meta.url": '"file:///x"' } }).outputFiles[0].text;
// drawing calls that happen while the sets load go to a dummy canvas
const dummy = new Proxy(function () {}, { get: (_t, k) => (k === Symbol.toPrimitive ? () => 0 : k === "length" ? 0 : k === Symbol.iterator ? function* () {} : dummy), apply: () => dummy, construct: () => dummy, set: () => true });
const mod = { exports: {} }; vm.runInThisContext(`(function(module,exports,require,document,window,self,Image,OffscreenCanvas,Path2D){${js}\n})`)(mod, mod.exports, createRequire(import.meta.url), dummy, globalThis, globalThis, dummy, dummy, dummy);
const { SHOTS, camAt, stage, THREE } = mod.exports, FPS = 30, W = 1080, H = 1920, BAND = 1310, SU = 0.00216; // captions start here; metres per unit of the drawing (engine/cards.ts)
const cam = new THREE.PerspectiveCamera(40, W / H, 0.1, 5000), v = new THREE.Vector3(), rows = [], tally = {};
const pose = (id, f) => { const c = camAt(id, f); cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll); cam.fov = c.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return c; };
const px = (p, dx, dy) => { // point of the 600 x 1000 drawing -> screen
  const s = p.scale ?? 1, yaw = Math.atan2(cam.position.x - p.x, cam.position.z - p.z) + (p.yaw ?? 0), x = (dx - 300) * SU * s * (p.mirror ? -1 : 1) * (p.sx ?? 1), y = (975 - dy) * SU * s * (p.sy ?? 1), r = p.roll ?? 0;
  const X = x * Math.cos(r) - y * Math.sin(r), Y = x * Math.sin(r) + y * Math.cos(r); v.set(p.x + X * Math.cos(yaw), p.y + Y, p.z - X * Math.sin(yaw)); const behind = v.clone().sub(cam.position).dot(cam.getWorldDirection(new THREE.Vector3())) < 0.05; v.project(cam); return behind ? null : [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H];
};
for (const s of SHOTS) {
  const hit = {}, add = (k, t) => { (hit[k] ??= []).push(t); }; let n = 0, seen = 0, sum = 0, move = 0;
  const step = Math.max(2, Math.round((s.b - s.a) / 14));
  for (let f = s.a + 1; f < s.b; f += step) {
    n++; pose(s.id, f); let st; const ax = (i) => new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, i);
    try { st = stage(s.id, f / FPS, { pos: cam.position, right: ax(0), up: ax(1), fwd: ax(2).negate(), fov: cam.fov, sun: new THREE.Vector3(-0.35, 0.8, 0.5).normalize() }, new THREE.Vector3()); } catch (e) { hit.error ??= [String(e.message).slice(0, 60)]; break; }
    const heads = st.places.filter((p) => p.head).map((p) => { const [hx, hy, r, up] = p.head, c = px(p, hx, hy), t = px(p, hx, hy - r - up), b = px(p, hx, hy + r); return c && t && b ? { c, top: t[1], bot: b[1], h: b[1] - t[1] } : null; }).filter((h) => h && h.c[0] > -0.4 * h.h && h.c[0] < W + 0.4 * h.h && h.c[1] > 0 && h.c[1] < H).sort((a, b) => b.h - a.h);
    if (!heads.length) continue; const top = heads.filter((h) => h.h > 0.6 * heads[0].h), ok = (h) => h.top >= -4 && h.c[0] - h.h * 0.42 >= -6 && h.c[0] + h.h * 0.42 <= W + 6 && h.c[1] + 0.2 * h.h <= BAND, m = top.find(ok) ?? heads[0], half = m.h * 0.42; seen++; sum += m.h / H; // the lead: the clearest of the big heads (crowds may run out of frame)
    if (m.top < -4) add("head cut at the top", f); if (m.c[0] - half < -6 || m.c[0] + half > W + 6) add("head cut at the side", f);
    if (m.c[1] + 0.2 * m.h > BAND) add("face behind the captions", f);
  }
  // how fast the picture slides or grows in the first 0.35 s (share of the frame per second), not counting transitions
  if (s.b - s.a > 40 && !mod.exports.TRANS?.[s.id]) { const c0 = pose(s.id, s.a), L = new THREE.Vector3(...c0.look), d0 = cam.position.distanceTo(L), f0 = c0.fov, c1 = pose(s.id, s.a + 10), q = L.clone().project(cam), z = (d0 * Math.tan((f0 * Math.PI) / 360)) / (cam.position.distanceTo(L) * Math.tan((c1.fov * Math.PI) / 360)); move = Math.max(Math.hypot(q.x, q.y * (H / W)) / 2, Math.abs(z - 1)) * 3; if (move > 0.24) add("camera moves before the eye has landed", s.a); }
  const share = seen ? sum / seen : 0, size = !seen ? "no person" : share > 0.27 ? "close" : share > 0.16 ? "medium" : share > 0.1 ? "full" : "wide"; tally[size] = (tally[size] ?? 0) + 1;
  const bad = Object.entries(hit).filter(([k, l]) => k === "error" || k.startsWith("camera") || l.length >= Math.max(2, n * 0.2)); // one frame of a jump or a transition is fine
  rows.push(`${bad.length ? " LOOK " : "  ok  "} #${String(s.id).padEnd(3)} ${(s.a / FPS).toFixed(1).padStart(5)} s  ${size.padEnd(10)} ${bad.map(([k, l]) => (k === "error" ? `cannot check: ${l[0]}` : k.startsWith("camera") ? k : `${k} (${l.length}/${n}, e.g. frame ${l[l.length >> 1]})`)).join("; ")}`);
}
const k = Object.keys(tally).filter((x) => x !== "no person").length;
console.log(`\n${slug}: framing\n${rows.join("\n")}\n\n  shot sizes: ${Object.entries(tally).map(([a, b]) => `${a} ${b}`).join(", ")}${SHOTS.length > 5 && k < 3 ? "   LOOK: use at least 3 sizes" : ""}\n`);
