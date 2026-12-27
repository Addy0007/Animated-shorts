// Who acts in each shot of Part 2: the man on the bench is a guard, and the bench is a trap.
import words from "../voice/words.json";
import { Beat, lipsync, spring } from "../../../src/engine/perform";
import { Stage, setLightName } from "../../../src/engine/cards";
import { clamp01, smooth } from "../../../src/engine/math";
import { focusVeil, pin } from "../../../src/library/environments/depth";
import { dustKick } from "../../../src/library/environments/impact";
import { BANK, ST } from "../../../src/library/environments/timeplaces";
import { Outfit, TOON } from "../../../src/library/characters/people";
import { type CamX, GOLD, GUARD, GUARD2, OFF, RED, SLEEPER, act, add, bigWatch, card, clock, flow, fxCoat, fxDrop, fxSentence, snore, wear } from "../../../src/library/characters/watches";
import { BAIT, COAT, CUT, EYES, OFFT, REVEAL, SIT, SNATCH, STAMP, WINK, type V3 } from "./story";
export type { CamX };

const T_Y = wear(TOON, GOLD), OLD = wear(SLEEPER, OFF), SEAT: V3 = add(ST, 0.45, 0.46, -1.45), SPOT: V3 = add(ST, -0.46, 0, -1.05), FRONT: V3 = add(ST, 0, 0, -0.6), STAND: V3 = add(ST, 0.45, 0, -0.95);
const HIS: V3 = add(ST, 0.06, 1.0, -1.2), MINE: V3 = add(ST, -0.06, 1.0, -0.95);
/** what was under the coat */
const BOSSMAN: Outfit = { ...GUARD, hair: "#ece8ee", beard: "#f0ecf0" };
/** the kid in the old man's coat, and what the years do */
const BENCH: Outfit = { ...TOON, jacket: SLEEPER.jacket, wear: "coat", scarf: SLEEPER.scarf, watch: GOLD, watchL: true };
const AGED: Record<number, [Outfit, string]> = { 21: [BENCH, "tb0"], 22: [{ ...BENCH, hair: "#a89a98", moustache: "#a89a98" }, "tb1"], 23: [{ ...BENCH, hair: "#d8d2d8", beard: "#cfc8d0" }, "tb2"], 24: [{ ...BENCH, hair: "#ece8ee", beard: "#f0ecf0" }, "tb3"] };
const NEXT: Outfit = { ...TOON, jacket: "#2f9e6a", cap: "#2f66b8", watch: RED };
const SLEEP: Beat[] = [{ t: 0, expr: "asleep", L: [-0.72, 0.42], R: "belly", head: 9, lean: 0 }];
/** the kid is smaller than the old man: same bench, own height */
const KSEAT: V3 = add(ST, 0.45, 0.46, -1.45);

export const stage = (id: number, t: number, cam: CamX): Stage => {
  const out: Stage = { places: [], fx: [] }; setLightName("day"); const T = CUT[id - 1];
  const kid = (o: Outfit, p: V3, b: Beat[], e = {}, key = "toon") => act(out, cam, t, 60, o, key, p, b, e);
  const old = (b: Beat[], talk?: [number, number], o = OLD) => act(out, cam, t, 40, o, "old", SEAT, b, { sit: true, ...(talk ? { talk: lipsync(words, ...talk) } : {}) });
  const guards = (o: V3, x: number, a: Beat[], b: Beat[], e = {}) => { act(out, cam, t, 53, GUARD, "g1", add(o, -x, 0, 0), a, e); act(out, cam, t, 54, GUARD2, "g2", add(o, x, 0, 0), b, e); };
  const coat = (p: V3, w: number, rot: number) => card(out, "coat", 600, 700, (q) => fxCoat(q), p, w, rot);
  if (id === 1) { old(SLEEP, undefined, wear(SLEEPER, GOLD)); kid(T_Y, SPOT, [{ t: 0, expr: "terror", R: [0.88, -0.24], L: "cheer", lean: -6 }, { t: 1.15, R: "chest", L: "chest", expr: "nervous", lean: 0, look: 0.8, hit: 0.1, speed: 1.6 }]);
    flow(out, t, HIS, MINE, -1, 1.0, { n: 40, col: GOLD, size: 0.19, lift: 1.0, spread: 0.9, dur: 0.7 }); }
  if (id === 2) { const dead = (t > 2.88 && t < 3.0) || t > 3.08; bigWatch(out, cam, { text: t < 2.1 ? "00:02" : t < 2.5 ? "00:01" : "00:00", col: dead ? "#5a3040" : RED, sleeve: SLEEPER.jacket }, 0, 0.12, 1.62, 0.04); }
  if (id === 3) { old([{ t: T, expr: "asleep", L: [-0.72, 0.42], R: "belly", head: 9 }, { t: EYES, expr: "mean", head: 0, look: -0.7, speed: 1.8 }]); snore(out, t, add(ST, 0.62, 1.62, -1.3), 3.0); }
  if (id === 4) { old([{ t: T, expr: "mean", L: [-0.6, 0.2], R: "belly", look: -0.8 }, { t: SNATCH, expr: "grin", L: [-0.86, -0.1], look: -0.9, lean: -8, speed: 2 }], [5.1, 5.6]); kid(T_Y, SPOT, [{ t: T, expr: "nervous", L: "chest", R: "chest", look: 0.8 }, { t: SNATCH, R: [0.84, -0.2], L: "shrug", expr: "terror", lean: -7, hop: 0.08, speed: 1.8 }]); }
  if (id === 5) { const off = t >= OFFT; old([{ t: T, expr: "smug", L: [-0.34, 0.3], R: "belly", look: -0.4 }, { t: 6.95, R: [-0.24, 0.34], speed: 1.4 }, { t: OFFT - 0.02, R: "cheer", L: "hips", expr: "grin", speed: 1.8 }], undefined, off ? { ...SLEEPER } : OLD);
    if (off) { const u = t - OFFT; card(out, "hw", 600, 600, (q) => { q.g.save(); q.g.scale(2, 2); fxDrop(q, "#4a4468"); q.g.restore(); }, add(ST, 0.72 - 0.1 * u, 1.75 + 1.9 * u - 4.5 * u * u, -1.1 + 0.3 * u), 0.3, 8 * u); } }
  if (id === 6) { old([{ t: T, expr: "smile", L: "hips", R: "hips", look: -0.4 }, { t: 8.5, expr: "laugh", L: "shrug", R: "shrug", speed: 1.4 }], undefined, { ...SLEEPER }); kid(T_Y, SPOT, [{ t: T, expr: "pained", L: "cheek", R: "cheek", look: 0, crouch: 0.15 }, { t: 8.85, expr: "shock", crouch: 0, L: "head", R: [0.6, -0.1], look: 0.9, speed: 1.6 }]); }
  if (id === 7) { const up = t >= REVEAL, u = t - REVEAL; act(out, cam, t, 40, up ? BOSSMAN : { ...SLEEPER }, up ? "og" : "old", STAND, [{ t: T, expr: "smug", L: "chest", R: "chest", look: -0.4 }, { t: 10.35, lean: 5, crouch: 0.12, expr: "mean" }, { t: REVEAL - 0.02, L: "hips", R: "salute", lean: 0, crouch: 0, expr: "grin", hop: 0.08, speed: 1.8 }]);
    if (up && u < 0.8) coat(add(STAND, 0.5 + 2.4 * u, 1.15 + 1.8 * u - 2.6 * u * u, 0.15), 0.95, -2.2 * u);
    kid(T_Y, add(SPOT, -0.12, 0, 0), [{ t: T, expr: "shock", L: "chest", R: "chest", look: 0.9 }, { t: REVEAL + 0.08, expr: "terror", L: "head", R: "head", lean: -9, hop: 0.07, speed: 1.6 }]); if (up) dustKick(out, t, { at: STAND, t0: REVEAL, size: 0.2 }); }
  if (id === 8) guards(add(BANK, 0, 0, -0.8), 0.62, [{ t: T, expr: "stern", L: "belly", R: "belly" }, { t: 13.55, expr: "smug" }], [{ t: T, expr: "stern", L: "belly", R: "belly" }, { t: 13.7, expr: "suspicious", look: -0.7 }]);
  if (id === 9) bigWatch(out, cam, { text: "", bare: true, pull: Math.round(12 * smooth((t - 14.5) / 0.35)) / 12, sleeve: GUARD.jacket }, 0, 0.1, 1.95 + 0.05 * (t - T), -0.06);
  if (id === 10) guards(add(BANK, 0, 0, -0.8), 0.56, [{ t: T, expr: "grin", L: "hips", R: "belly", look: 0.7 }, { t: 16.4, expr: "laugh", L: "belly", hit: 0.08 }], [{ t: T, expr: "smug", L: "belly", R: "hips", look: -0.7 }, { t: 16.55, expr: "laugh", R: "belly", hit: 0.08 }]);
  if (id === 11 || id === 12) { // the memory of Part 1, from behind the scenes
    if (id === 12) { const u = spring(t - BAIT, 4, 0.55); [[-0.4, GUARD, "g1"], [1.3, GUARD2, "g2"]].forEach(([x, o, k], i) => act(out, cam, t, 53 + i, o as Outfit, k as string, add(ST, x as number, -0.8 + 0.85 * u, -2.25), [{ t: T, expr: "grin", L: "chest", R: "chest", look: i ? -0.8 : 0.8 }], { shadow: false })); }
    old(id === 12 ? [{ ...SLEEP[0] }, { t: BAIT + 0.12, expr: "wink", head: 0, speed: 1.6 }] : SLEEP, undefined, wear(SLEEPER, GOLD)); if (id === 11) snore(out, t, add(ST, 0.62, 1.62, -1.3)); }
  if (id === 13) { const x = 0.8 + 1.7 * (1 - smooth((t - T) / 0.4)); guards(add(FRONT, 0, 0, -0.1), x, [{ t: T, expr: "mean", R: [0.62, 0.3], L: "hips", look: 0.8 }], [{ t: T, expr: "stern", L: [-0.62, 0.3], R: "hips", look: -0.8 }], t < T + 0.4 ? { walk: 6 } : {});
    const y = 0.26 * smooth((t - 21.62) / 0.18); kid(T_Y, add(FRONT, 0, y, 0.05), [{ t: T, expr: "shock", L: "chest", R: "chest" }, { t: 20.86, expr: "nervous", L: [-0.62, 0.3], R: [0.62, 0.3], hit: 0.08 }, { t: 21.6, expr: "terror", L: [-0.74, 0.2], R: [0.74, 0.2], speed: 1.6 }, { t: 22.2, look: 0.8 }]); }
  if (id === 14) kid(T_Y, FRONT, [{ t: T, expr: "nervous", L: "chest", R: "chest", look: 0.5 }, { t: 23.2, expr: "shock", L: "shrug", R: "shrug", look: 0, head: 6 }]);
  if (id === 15) { const s = spring(t - T + 0.05, 4, 0.7), st = Math.round(8 * clamp01((t - STAMP + 0.1) / 0.1)) / 8; pin(out, cam, `sent|${st}`, 1000, 1200, (p) => fxSentence(p, "900", "YEARS", st), 0, 0.24 - 1.2 * (1 - s), 0.98 + 0.05 * (t - T), -0.04); }
  if (id === 16) act(out, cam, t, 40, BOSSMAN, "og", STAND, [{ t: T, expr: "smile", L: "hips", R: "belly", look: -0.5 }, { t: 25.95, L: [-0.55, 0.1], pointL: true, expr: "smug", lean: -6, speed: 1.4 }, { t: 26.5, expr: "grin" }], { talk: lipsync(words, 25.6, 26.15) });
  if (id === 17) { const k = spring(t - 27.98, 4, 0.5); bigWatch(out, cam, { text: "900", label: "YEARS", top: "YOU HAVE", col: GOLD }, 0, 0.12, 1.5 + 0.2 * (t > 27.98 ? k : 0), -0.04); }
  if (id === 18) { const on = t >= COAT, u = clamp01((t - 29.2) / (COAT - 29.2)); guards(add(FRONT, 0, 0, -0.35), 0.84, [{ t: T, expr: "smug", L: "hips", R: "belly", look: 0.7 }, { t: 29.15, R: [0.5, 0.5], expr: "mean", speed: 1.6 }, { t: 29.95, expr: "laugh", R: "belly" }], [{ t: T, expr: "stern", L: "belly", R: "hips", look: -0.7 }, { t: 30.0, expr: "grin" }]);
    kid(on ? BENCH : T_Y, FRONT, [{ t: T, expr: "nervous", L: "chest", R: "chest", look: -0.6 }, { t: COAT, expr: "shock", L: "shrug", R: "shrug", crouch: 0.2, hit: 0.14, look: 0, speed: 1.6 }, { t: COAT + 0.28, crouch: 0 }], {}, on ? "tb0" : "toon"); if (!on && t > 29.2) coat(add(FRONT, -0.6 * (1 - u), 1.0 + 0.55 * 4 * u * (1 - u) + 0.1 * (1 - u), 0.12), 0.85, 0.5 * (1 - u)); }
  if (id === 19) { const u = smooth((t - 30.95) / (SIT - 30.95)); const dn = t >= SIT; kid(BENCH, [KSEAT[0] - 0.05 * (1 - u), KSEAT[1] + 0.32 * (1 - u), KSEAT[2]], [{ t: T, expr: "terror", L: "shrug", R: "shrug" }, { t: SIT, expr: "nervous", L: "belly", R: "belly", hit: 0.14, look: -0.5, speed: 1.6 }], { sit: true }, "tb0");
    guards(add(ST, 0.45, 0, -1.0), 0.86, [{ t: T, expr: "stern", R: [0.6, 0.3], L: "hips", look: 0.8 }, { t: SIT, R: [0.6, 0.0], expr: "mean" }], [{ t: T, expr: "stern", L: [-0.6, 0.3], R: "hips", look: -0.8 }, { t: SIT, L: [-0.6, 0.0], expr: "smug" }]); if (dn) dustKick(out, t, { at: add(ST, 0.45, 0, -1.1), t0: SIT, size: 0.22 }); }
  if (id === 20) kid(BENCH, KSEAT, [{ t: T, expr: "nervous", L: "belly", R: "belly", look: -0.6 }, { t: 32.2, expr: "pained", look: 0 }, { t: 32.62, expr: "asleep", L: [-0.72, 0.42], head: 9, speed: 0.8 }], { sit: true }, "tb0");
  if (id >= 21 && id <= 24) kid(AGED[id][0], KSEAT, SLEEP, { sit: true }, AGED[id][1]);
  if (id === 25 || id === 27 || id === 28) { const [o, k] = AGED[24]; kid(o, KSEAT, id === 28 ? [{ ...SLEEP[0] }, { t: WINK, expr: "wink", head: 3, speed: 1.8 }] : SLEEP, { sit: true }, k); snore(out, t, add(ST, 0.62, 1.4, -1.3), 39.2); }
  if (id === 25) { const u = 1 - (1 - clamp01((t - 35.35) / 1.25)) ** 2, run = u < 0.97; act(out, cam, t, 61, NEXT, "next", add(SPOT, -2.0 * (1 - u), 0, 0.2), [{ t: T, expr: "panic", L: "shrug", R: "shrug", lean: 8, look: 0.8 }, { t: 36.55, lean: 0, expr: "nervous", L: "hips", R: "chest", hit: 0.1 }], run ? { walk: 7 } : {}); if (!run) dustKick(out, t, { at: add(SPOT, 0, 0, 0.25), t0: 36.42, size: 0.25 }); }
  if (id === 26) bigWatch(out, cam, { text: clock(180 - Math.max(0, t - 38.0)), label: "MINUTES", col: RED, sleeve: NEXT.jacket }, 0.012 * Math.sin(t * 70), 0.12, 1.62, 0.05);
  if (id === 27) act(out, cam, t, 61, NEXT, "next", SPOT, [{ t: T, expr: "suspicious", L: "chest", R: "chest", look: 0.8 }, { t: 39.1, expr: "smug", R: [0.7, -0.12], lean: 6, speed: 1.5 }]);
  if (id === 28) { const u = smooth((t - 39.6) / 0.8); act(out, cam, t, 61, NEXT, "next", add(SPOT, -0.22 + 0.2 * u, 0, 0.1), [{ t: T, expr: "smug", R: [0.8, -0.1], L: "hips", look: 0.9, lean: 6 }]); }
  if ([3, 5, 11, 14, 16, 20, 28].includes(id)) focusVeil(out, cam, id === 14 ? add(FRONT, 0, 1.1, 0) : id === 16 ? add(STAND, 0, 1.4, 0) : id === 20 || id === 28 ? add(ST, 0.44, 1.1, -1.4) : add(ST, 0.42, 1.35, -1.45), 0.55);
  return out;
};
