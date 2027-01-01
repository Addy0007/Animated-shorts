// Who acts in each shot. People: act() (watches.ts). Cells, toilet, truck: cards from guts.ts, moved with spring() and hard stops (no sway).
import { Beat, spring } from "../../../src/engine/perform";
import { Stage, setLightName } from "../../../src/engine/cards";
import { clamp01, smooth } from "../../../src/engine/math";
import { focusVeil, pin } from "../../../src/library/environments/depth";
import { dustKick } from "../../../src/library/environments/impact";
import { TOON } from "../../../src/library/characters/people";
import { critter } from "../../../src/library/characters/deepsea";
import { fxBattery } from "../../../src/library/characters/leafy";
import { type CamX, act, add, baby, card, fxBurger, fxCash, shout } from "../../../src/library/characters/watches";
import { type CellOpts, cell, crumb, fxAura, fxBigEyes, fxBottle, fxCase, fxNoToilet, fxToilet, fxTruck, mixHex } from "../../../src/library/characters/guts";
import { BATH, BROWN, CUT, FULL, GUT, KIT, NURS, ROAD, SLAM, type V3 } from "./story";
export type { CamX };

const SKIN = TOON.skin ?? "#ffe7c8", YELLOW = "#ffbe00";
const burger = (out: Stage, p: V3, w: number, rot = 0, bite = false) => card(out, `burger|${bite}`, 1000, 840, (q) => { q.g.save(); q.g.scale(2, 2); fxBurger(q, bite); q.g.restore(); }, p, w, rot);
const toilet = (out: Stage, p: V3, w: number, mood: "happy" | "worried" | "sad", look = 0, rot = 0) => card(out, `wc|${mood}|${look}`, 1000, 1280, (q) => { q.g.save(); q.g.scale(2, 2); fxToilet(q, mood, look); q.g.restore(); }, add(p, 0, w * 0.62, 0), w, rot);
/** a body cell standing on p (feet), w = width in metres */
const body = (out: Stage, p: V3, w: number, o: CellOpts, rot = 0) => card(out, `cell|${JSON.stringify(o)}`, 1200, 1280, (q) => { q.g.save(); q.g.scale(2, 2); cell(q, o); q.g.restore(); }, add(p, 0, w * 0.54, 0), w, rot);
const bug = (out: Stage, p: V3, w: number, c: string, mood: "happy" | "smile" | "puzzled", look: number, suit: string, talk = 0) => { card(out, `bug|${c}|${mood}|${look}|${talk}`, 1000, 1000, (q) => { q.g.save(); q.g.scale(2, 2); critter(q, c, 0.1, mood, look, 0, talk); q.g.restore(); }, add(p, 0, w * 0.4, 0), w); card(out, `case|${suit}`, 320, 300, (q) => { q.g.save(); q.g.scale(2, 2); fxCase(q, suit, 9, 6); q.g.restore(); }, add(p, w * 0.34, w * 0.13, 0.05), w * 0.34); };
/** belly glow: a wide halo BEHIND the kid and a small light on the belly, so the face stays clean */
const belly = (out: Stage, k: number) => { aura(out, add(KIT, 0, 0.85, -1.25), 1.5 + 1.3 * k); aura(out, add(KIT, 0, 0.66, -0.6), 0.42 + 0.16 * k); };
const aura = (out: Stage, p: V3, w: number) => card(out, "aura", 400, 400, (q) => fxAura(q), p, w, 0, true);
/** something eaten: flies on an arc from a into the belly, turning and shrinking; true while it is in the air */
const gulp = (out: Stage, t: number, a: V3, b: V3, t0: number, d: number, w: number) => { const u = (t - t0) / d; if (u < 0 || u >= 1) return; const k = u * u * (3 - 2 * u), s = 1 - 0.88 * clamp01((u - 0.55) / 0.45) ** 1.5; burger(out, [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + 0.35 * Math.sin(Math.PI * u), a[2] + (b[2] - a[2]) * k], w * s, (a[0] < b[0] ? -1 : 1) * 2.4 * u * u); };

export const stage = (id: number, t: number, cam: CamX): Stage => {
  const out: Stage = { places: [], fx: [] }; setLightName("day"); const T = CUT[id - 1];
  const kid = (p: V3, b: Beat[], e = {}, skin = SKIN) => act(out, cam, t, 60, { ...TOON, skin }, `toon${skin}`, p, b, e);
  const A = add(KIT, 0, 0, -0.7), TUM = add(KIT, 0, 0.66, -0.5);
  if (id === 1) {
    const hits = [0.72, 1.5, 2.22], g = Math.max(...hits.map((h) => (t > h ? Math.exp(-3.2 * (t - h)) : 0))); belly(out, g);
    kid(A, [{ t: 0, expr: "shock", L: "shrug", R: "shrug" }, { t: 0.72, expr: "laugh", L: "cheer", R: "cheer", hit: 0.1, speed: 1.5 }, { t: 1.5, L: "belly", R: "belly", expr: "grin", hit: 0.08, speed: 1.5 }, { t: 2.22, hit: 0.08, expr: "laugh" }]);
    gulp(out, t, add(KIT, -0.5, 1.75, 0.55), TUM, -0.42, 1.14, 0.95); gulp(out, t, add(KIT, 0.95, 2.1, 0.3), TUM, 0.72, 0.78, 0.7); gulp(out, t, add(KIT, -0.95, 1.9, 0.3), TUM, 1.5, 0.72, 0.7);
  }
  if (id === 2) {
    belly(out, 0.4); kid(A, [{ t: T, expr: "laugh", L: [-0.3, 0.42], R: [0.3, 0.42] }, { t: 3.16, L: [-0.26, -0.16], R: [0.26, -0.16], expr: "smile_closed", speed: 1.8 }, { t: 3.72, L: "out", R: "out", expr: "grin", look: 0, speed: 1.4 }]);
    const eat = smooth((t - 3.1) / 0.16); if (t < 3.3) burger(out, add(KIT, 0, 0.74 + 0.3 * eat, -0.42), 0.5 * (1 - 0.3 * eat), 0, t > 3.18);
    for (let k = 0; k < 26; k++) { const t0 = 3.3 + k * 0.045, u = (t - t0) / 0.5; if (u < 0 || u > 1) continue; const a = k * 2.4, r = 0.75 * (1 - u ** 1.6); card(out, `crumb|${k % 5}`, 160, 160, (q) => crumb(q, k), [TUM[0] + Math.cos(a + 2.2 * u) * r, TUM[1] + 0.1 + Math.sin(a + 2.2 * u) * r * 0.9, TUM[2] + 0.1], 0.13 * (1 - 0.5 * u), a + 4 * u); }
  }
  if (id === 3) { belly(out, 0.3 + 0.9 * spring(t - FULL, 4, 0.6)); kid(A, [{ t: T, expr: "smile", L: "belly", R: "belly" }, { t: FULL, expr: "grin", L: "hips", R: "pointUp", pointR: true, hop: 0.08, speed: 1.5 }]); shout(out, cam, t, FULL, "100%", 0, 0.68, 0.72, "#7dff9a", -0.04); }
  if (id === 4) {
    const u = smooth((t - 6.5) / 0.75); belly(out, 0.3); kid(A, [{ t: T, expr: "suspicious", L: "hips", R: "chin", look: 0 }, { t: 6.86, expr: "grin", L: "cheer", R: "cheer", hop: 0.07, speed: 1.4 }]);
    const n = Math.round(7 * u), s = 1 + 0.12 * Math.sin(Math.PI * clamp01((t - 7.2) / 0.22)); pin(out, cam, `bat|${n}`, 1200, 600, (q) => { q.g.save(); q.g.scale(2, 2); fxBattery(q, 0.3 + 0.1 * n, `+${n}%`); q.g.restore(); }, 0, 0.68, 0.74 * s, -0.03);
  }
  const ride = (a: number, b: number) => a + (b - a) * clamp01((t - T) / (CUT[id] - T));
  if (id === 5) {
    const x = ride(-5, 5); kid([x, ROAD[1], ROAD[2]], [{ t: T, expr: "laugh", L: [-0.75, 0.35], R: [0.34, 0.06], lean: 4 }, { t: 8.7, expr: "smile_closed", R: [0.2, -0.2], speed: 1.6 }, { t: 8.95, expr: "laugh", R: [0.34, 0.06] }], { walk: 9 });
    const bite = t > 8.82, up = smooth((t - 8.66) / 0.14) * (1 - smooth((t - 8.96) / 0.14)); const r = cam.right; burger(out, [x + 0.12 + r.x * (0.3 - 0.1 * up), 1.02 + 0.2 * up, ROAD[2] + r.z * (0.3 - 0.1 * up)], 0.42, 0, bite);
    for (let k = 0; k < 7; k++) { const t0 = T - 0.3 + k * 0.33; dustKick(out, t, { at: [-5 + (10 * (t0 - T)) / (CUT[5] - T), ROAD[1], ROAD[2] + 0.3 * (k % 2 ? 1 : -1)], t0 }); }
  }
  if (id === 6) { toilet(out, add(BATH, 0.5, 0, -1.6), 0.95, t > 10.3 ? "worried" : "happy", -1); kid(add(BATH, -0.32, 0, -0.9), [{ t: T, expr: "smug", L: "hips", R: "chin", look: 0.7 }, { t: 10.02, expr: "smile", R: "stop", look: 0.2 }, { t: 10.68, expr: "wink", R: "point", pointR: true, look: 0, speed: 1.5 }]); }
  if (id === 7) {
    const d = 0.6 * clamp01((t - T) / 0.5) + 3.4 * Math.max(0, t - T - 0.25) ** 1.5, x = -1.6 - d, z = ROAD[2] + 0.42; card(out, "truck", 1800, 1520, (q) => { q.g.save(); q.g.scale(2, 2); fxTruck(q); q.g.restore(); }, [x, ROAD[1] + 0.96, z], 2.3); toilet(out, [x + 0.12, ROAD[1] + 1.02, z], 0.85, "sad", 0);
    kid([0.6, ROAD[1], ROAD[2] + 0.55], [{ t: T, expr: "grin", L: "cheer", R: [0.5, 0.2], look: 0 }, { t: 12.05, L: [-0.72, -0.5], expr: "smug", speed: 1.5 }, { t: 12.5, expr: "laugh" }]); const r = cam.right; for (const k of [0, 1, 2]) card(out, "cash", 400, 210, fxCash, [0.75, ROAD[1] + 1.18 + 0.05 * k, ROAD[2] + 0.55 + r.z * 0.46], 0.36, 0.5 + 0.3 * k);
    for (let k = 0; k < 4; k++) dustKick(out, t, { at: [-2.0 - k * k * 0.5, ROAD[1], z + 0.1], t0: T + 0.15 + k * 0.3 });
  }
  if (id === 8) kid(add(BATH, 0, 0, -1), [{ t: T, expr: "asleep", L: "up", R: "up" }, { t: 13.56, expr: "shock", L: "belly", R: "belly", hit: 0.16, speed: 1.8 }, { t: 13.95, expr: "nervous", look: 0.9 }]);
  if (id === 9) { card(out, "noWC", 500, 640, fxNoToilet, add(BATH, 0.58, 0.62, -1.9), 1.0); kid(add(BATH, -0.5, 0, -1.1), [{ t: T, expr: "nervous", L: "belly", R: "belly", look: 0.9 }, { t: 14.52, expr: "terror", L: "head", R: "head", hop: 0.11, look: 0.4, crouch: 0.15, speed: 1.7 }]); }
  if (id === 10) {
    const go = (k: number) => smooth((t - 15.9 - 0.12 * k) / 1.2); body(out, add(GUT, -1.05, 0, -7.6 + 1.2 * go(0)), 1.5, { c: "#e2384a", mood: "happy", look: 1, suitcase: "#a8683a" }); bug(out, add(GUT, 0.15, 0, -9.4 + 1.2 * go(1)), 1.6, "#5ae0c0", "happy", 1, "#ffd23a"); body(out, add(GUT, 1.15, 0, -8.0 + 1.2 * go(2)), 1.45, { c: "#c8a8e8", mood: "tired", look: -1 }); bug(out, add(GUT, -1.1, 0, -14), 1.7, "#ffb04a", "smile", 1, "#4aa8ff"); body(out, add(GUT, 1.2, 0, -15), 1.7, { c: "#e2384a", mood: "proud" });
  }
  if (id === 11) { const hop = (k: number) => 0.13 * Math.abs(Math.sin(Math.PI * clamp01((t - 18.08 - 0.09 * k) / 0.3))), on = t > 18.06; bug(out, add(GUT, -0.75, hop(2), -1.3), 0.95, "#ffb04a", on ? "happy" : "smile", 1, "#4aa8ff"); bug(out, add(GUT, 0.0, hop(0), -0.7), 1.1, "#5ae0c0", on ? "happy" : "smile", 0, "#ffd23a", on && t < 18.7 ? 0.7 : 0); bug(out, add(GUT, 0.8, hop(1), -1.4), 0.95, "#ff7ac8", on ? "happy" : "smile", -1, "#a8683a"); }
  if (id === 12) { const s = spring(t - 18.92, 3.4, 0.6); body(out, add(GUT, 0.45, 0, -1.3), 0.9, { c: "#b8a0dc", mood: "dead", halo: true }, 0.1); body(out, add(GUT, -0.1, 0.16 * s, -0.6), 1.05, { c: "#c8a8e8", mood: "dead", halo: true }); }
  if (id === 13) { body(out, add(GUT, 0.72, 0, -1.7), 0.9, { c: "#d8323a", mood: "tired", look: -1, suitcase: "#4a8ac0" }); const st = t > 20.74; body(out, add(GUT, -0.05, 0, -0.5), 1.15, { c: "#d8323a", mood: st ? "happy" : "tired", look: st ? 0 : 1, stache: true, cane: true, suitcase: "#a8683a" }); }
  if (id === 14) { const u = Math.round(10 * smooth((t - 22.05) / 0.6)) / 10, c = u < 0.5 ? mixHex("#d8323a", "#f0b030", u * 2) : mixHex("#f0b030", "#8a5028", u * 2 - 1), h = spring(t - BROWN, 4, 0.6); body(out, add(GUT, -0.05, 0, -0.5), 1.15, { c, mood: h > 0.5 ? "proud" : "happy", stache: true, cane: true, suitcase: "#a8683a", hat: h > 0.02 ? "#6a3a1e" : undefined }); aura(out, add(GUT, -0.05, 0.75, -0.55), 1.7 * Math.sin(Math.PI * clamp01((t - 22.05) / 0.9))); }
  if (id === 15) {
    const w = t > 24.1 ? 1 : 0, f = spring(t - 24.12, 3.2, 0.7); card(out, `baby|${w}|${Math.round(f * 20)}`, 1400, 1400, (p) => { p.g.save(); p.g.scale(2, 2); baby(p, { wake: w, fist: Math.round(f * 20) / 20, text: null }); p.g.restore(); }, add(NURS, 0, 1.14, -0.55), 1.3);
    for (let k = 0; k < 7; k++) { const u = (t - 24.1 - k * 0.26) / 1.1; if (u <= 0 || u >= 1) continue; card(out, "pong", 400, 400, (q) => fxAura(q, "110,200,40", 1), add(NURS, (k % 2 ? 0.55 : -0.55) + 0.1 * (k % 3), 0.95 + 0.9 * u, -0.35), 0.5 * Math.sin(Math.PI * u), 0, true); }
    const s = spring(t - 25.05, 4, 0.65); if (t > 25.05) card(out, "milk", 600, 1000, (q) => { q.g.save(); q.g.scale(2, 2); fxBottle(q); q.g.restore(); }, add(NURS, 0.5, 0.92 + 0.1 * s, -0.05), 0.36 * s, 0.12);
  }
  if (id === 16) { const run = 0.55 * smooth((t - T) / 0.8), shut = t > SLAM; body(out, add(GUT, -0.2 + run, 0, -1.2), 1.0, { c: "#d8323a", mood: shut ? "panic" : "happy", look: 1, stache: true, suitcase: "#a8683a" }); body(out, add(GUT, 1.55, 0, -0.95), 0.9, { c: "#d8323a", mood: shut ? "panic" : "tired", look: -1 }); body(out, add(GUT, -0.35, 0, -2.1), 0.9, { c: "#c8a8e8", mood: shut ? "panic" : "tired", look: 1 }); if (shut) dustKick(out, t, { at: add(GUT, 1.15, 0, -2.3), t0: SLAM, size: 0.55 }); }
  if (id === 17) for (let k = 0; k < 11; k++) { const row = k < 4 ? 0 : k < 8 ? 1 : 2, x = [-0.15, 0.55, 1.3, 1.95, 0.15, 0.9, 1.6, 0.5, 0.6, 1.3, 0.95][k], u = smooth((t - T + 0.12 - k * 0.07) / 0.2); if (u <= 0) continue; body(out, add(GUT, x, row * 0.62 + 2.6 * (1 - u), -1.5 - 0.12 * row + 0.05 * (k % 3)), 0.98, { c: ["#d8323a", "#c03048", "#e2485a"][k % 3], mood: "panic", look: k % 2 ? 1 : -1, squash: 0.8, stache: k === 1 }, [0.06, -0.1, 0.12, -0.05][k % 4]); }
  if (id === 18) { const y = Math.round(14 * smooth((t - 29.3) / 0.6)) / 14, l = t < 29.2 ? -1 : t < 29.62 ? 1 : 0; pin(out, cam, `eyes|${y}|${l}`, 1080, 1920, (q) => fxBigEyes(q, y, l, SKIN), 0, 0, 1.08 + 0.04 * clamp01((t - T) / 1.4)); }
  if (id === 19) { const u = Math.round(10 * smooth((t - 30.72) / 0.5)) / 10; kid(add(BATH, 0, 0, -0.9), [{ t: T, expr: "nervous", L: "chest", R: [0.45, 0.1], look: 0.7 }, { t: 30.86, expr: "terror", L: "cheek", R: "cheek", look: 0, hop: 0.09, speed: 1.7 }], {}, mixHex(SKIN, YELLOW, u)); }
  if (id === 20) {
    const r = cam.right; for (let j = 0; j < 7; j++) { const n = 9 - j; for (let k = 0; k < n; k++) { const x = (k - (n - 1) / 2) * 0.82 + 0.12 * Math.sin(k * 5 + j * 3), dz = 0.5 * (7 - j) * 0.35 + 0.1 * (k % 3); burger(out, [dz, ROAD[1] + 0.38 + j * 0.5, ROAD[2] + r.z * x], 1.05, 0.16 * Math.sin(k * 7 + j * 4)); } }
    kid([-0.1, ROAD[1] + 3.22, ROAD[2]], [{ t: T, expr: "laugh", L: "cheer", R: "cheer" }, { t: 32.3, expr: "grin", L: "hips", R: "hips", speed: 1.4 }, { t: 33.5, expr: "nervous", L: "belly", R: "belly" }], { shadow: false });
  }
  if (id === 21) {
    const x = ride(-3, 4), r = cam.right; kid([x - 0.9 - 0.5 * clamp01((t - T) / 1.3), ROAD[1], ROAD[2] + r.z * -0.25], [{ t: T, expr: "panic", L: [-0.6, -0.1], R: [0.6, -0.1], lean: 3 }, { t: 35.25, expr: "terror", L: "up", R: "up", speed: 1.5 }], { walk: 10 });
    toilet(out, [x + 1.1, ROAD[1] + 0.52, ROAD[2] + r.z * 0.42], 0.72, t > 35.25 ? "happy" : "sad", -1); for (let k = 0; k < 5; k++) { const t0 = T - 0.2 + k * 0.3; dustKick(out, t, { at: [-4.2 + (7 * (t0 - T)) / 1.32, ROAD[1], ROAD[2] + 0.2 * (k % 2 ? 1 : -1)], t0 }); }
  }
  if (id === 22) { toilet(out, add(KIT, 0.58, 0, -1.0), 0.95, "happy", -1); belly(out, 0); kid(A, [{ t: T, expr: "relief", L: "hips", R: [0.75, 0.25], look: 0.6 }, { t: 36.25, expr: "shock", L: "shrug", R: "shrug", look: -0.5, speed: 1.4 }]); gulp(out, t, add(KIT, -0.95, 2.2, 0.7), TUM, 36.2, 1.3, 0.95); }
  if ([2, 6, 8].includes(id)) focusVeil(out, cam, id === 2 ? add(KIT, 0, 1.2, -0.75) : add(BATH, id === 6 ? 0 : 0, 1.2, -1.8), 0.45);
  return out;
};
