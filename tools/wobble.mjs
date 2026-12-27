// npm run wobble -- <slug>   do people wobble? Plays the acting of every shot (no drawing) and counts visible back-and-forth swings of the
// body, head, hands and squash per person per second, and how much of the time a person is truly still. Exit code 1 = too wobbly:
// `npm run render` stops on it. User rule, 2026-12-27: people snap into a pose and hold it; only the one who matters moves.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import vm from "node:vm";
import { build } from "esbuild";
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), slug = process.argv[2], old = process.argv.includes("--classic"), dir = path.join(ROOT, "videos");
const folder = fs.readdirSync(dir).filter((d) => d.slice(11) === slug).pop(), at = (f) => path.join(dir, folder ?? "-", f);
if (!folder || !fs.existsSync(at("scene/cast.ts"))) { console.error(`no videos/<date>_${slug}/scene/cast.ts`); process.exit(2); }
const tap = { name: "tap", setup(b) { b.onLoad({ filter: /engine\/perform\.ts$/ }, (a) => ({ loader: "ts", contents: fs.readFileSync(a.path, "utf8").replace("export const perform =", "const perform0 =") + "\nexport const perform: typeof perform0 = (t, b, o) => { const r = perform0(t, b, o); (globalThis as any).__rec?.(o?.i ?? 0, r); return r; };" })); } };
const src = `export * from ${JSON.stringify(at("scene/story.ts"))}; export { stage } from ${JSON.stringify(at("scene/cast.ts"))}; export { setActing } from ${JSON.stringify(path.join(ROOT, "src/engine/perform.ts"))}; export * as THREE from "three";`;
const js = (await build({ stdin: { contents: src, resolveDir: ROOT, loader: "ts" }, bundle: true, format: "cjs", platform: "node", write: false, logLevel: "error", plugins: [tap], define: { "import.meta.url": '"file:///x"' } })).outputFiles[0].text;
const dummy = new Proxy(function () {}, { get: (_t, k) => (k === Symbol.toPrimitive ? () => 0 : k === "length" ? 0 : k === Symbol.iterator ? function* () {} : dummy), apply: () => dummy, construct: () => dummy, set: () => true });
const mod = { exports: {} }; vm.runInThisContext(`(function(module,exports,require,document,window,self,Image,OffscreenCanvas,Path2D){${js}\n})`)(mod, mod.exports, createRequire(import.meta.url), dummy, globalThis, globalThis, dummy, dummy, dummy);
const { SHOTS, camAt, stage, setActing, THREE } = mod.exports, FPS = 30;
const ix = fs.readFileSync(at("scene/index.ts"), "utf8"); setActing(old || !/cast:\s*"rich"/.test(ix) ? "classic" : "calm");
const cam = new THREE.PerspectiveCamera(40, 9 / 16, 0.1, 5000);
// channel: [value, swing the eye notices]  (degrees, share of the height, share of a head)
const CH = [[(r) => r.fo.tilt ?? 0, 1], [(r) => r.fo.headTilt ?? 0, 1.6], [(r) => r.sy, 0.022], [(r) => r.fo.act?.L?.[0] ?? 0, 0.05], [(r) => r.fo.act?.L?.[1] ?? 0, 0.05], [(r) => r.fo.act?.R?.[0] ?? 0, 0.05], [(r) => r.fo.act?.R?.[1] ?? 0, 0.05]];
const swings = (v, th) => { let n = 0, dir = 0, ext = v[0]; for (const x of v) { if (dir >= 0 && x > ext) { ext = x; if (!dir && x - v[0] > th) dir = 1; } else if (dir <= 0 && x < ext) { ext = x; if (!dir && v[0] - x > th) dir = -1; } else if (dir && Math.abs(x - ext) > th) { n++; dir = -dir; ext = x; } } return n; };
const MAX = 3.5, STILL = 0.35, rows = []; let T = 0, W = 0, Q = 0, bad = 0;
for (const s of SHOTS) {
  const why = mod.exports.WOBBLE_OK?.[s.id]; if (why) { rows.push(`  skip #${String(s.id).padEnd(3)} ${(s.a / FPS).toFixed(1).padStart(5)} s  ${why}`); continue; }
  const rec = {};
  for (let f = s.a; f < s.b; f++) {
    const c = camAt(s.id, f); cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.fov = c.fov; cam.updateMatrixWorld(); const ax = (i) => new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, i), seen = {};
    globalThis.__rec = (i, r) => { if (!seen[i]) { seen[i] = 1; (rec[i] ??= []).push(r); } };
    stage(s.id, f / FPS, { pos: cam.position, right: ax(0), up: ax(1), fwd: ax(2).negate(), fov: cam.fov, sun: new THREE.Vector3(-0.35, 0.8, 0.5).normalize() });
  }
  const P = Object.values(rec).filter((l) => l.length > 12); if (!P.length) continue;
  const each = P.map((l) => { const d = l.length / FPS, w = CH.reduce((a, [g, th]) => a + swings(l.map(g), th), 0) / d; let q = 0; for (let k = 1; k < l.length; k++) if (CH.every(([g, th]) => Math.abs(g(l[k]) - g(l[k - 1])) < th * 0.12)) q++; return { w, q: q / (l.length - 1), d }; });
  const w = Math.max(...each.map((e) => e.w)), mean = each.reduce((a, e) => a + e.w, 0) / each.length, q = each.reduce((a, e) => a + e.q, 0) / each.length;
  for (const e of each) { T += e.d; W += e.w * e.d; Q += e.q * e.d; }
  const no = w > 2.2 * MAX || mean > 1.6 * MAX; if (no) bad++;
  rows.push(`${no ? " LOOK " : "  ok  "} #${String(s.id).padEnd(3)} ${(s.a / FPS).toFixed(1).padStart(5)} s  ${String(P.length).padStart(2)} people  swings/s: worst ${w.toFixed(1).padStart(4)}, mean ${mean.toFixed(1).padStart(4)}   still ${Math.round(100 * q).toString().padStart(3)} %`);
}
const w = W / T, q = Q / T, fail = w > MAX || q < STILL || bad > 0;
console.log(`\n${slug}: wobble\n${rows.join("\n")}\n\n ${w > MAX ? "LOOK" : " ok "}  swings per person per second  ${w.toFixed(1)}   (max ${MAX})\n ${q < STILL ? "LOOK" : " ok "}  people standing still         ${Math.round(q * 100)} %  (min ${STILL * 100} %)\n${fail ? "\n  Too wobbly: fewer beats, no hop / hit / lean on people who are not the point of the shot (skill, section 2).\n" : ""}`);
process.exit(fail ? 1 : 0);
