// Who acts in each shot of Part 2.
import words from "../voice/words.json";
import { Beat, lipsync, spring } from "../../../src/engine/perform";
import { Stage, setLightName } from "../../../src/engine/cards";
import { clamp01, smooth } from "../../../src/engine/math";
import { focusVeil } from "../../../src/library/environments/depth";
import { debris, dustKick } from "../../../src/library/environments/impact";
import { BANK, ST } from "../../../src/library/environments/timeplaces";
import { BOSS, GUS, IVY, LEO, MAX, MUM, Outfit, TOON } from "../../../src/library/characters/people";
import { type CamX, GOLD, GREEN, GUARD, GUARD2, OFF, RED, SLEEPER, THIEF, act, add, bigWatch, card, flow, fxDrop, snore, wear } from "../../../src/library/characters/watches";
import { CATCH, CUT, EYES, FLIP, RAIN, RIP, SLAM, TEAR, type V3 } from "./story";
export type { CamX };

const T_Y = wear(TOON, GOLD), OLD = wear(SLEEPER, OFF), SEAT: V3 = add(ST, 0.45, 0.46, -1.45), SPOT: V3 = add(ST, -0.46, 0, -1.05), FRONT: V3 = add(ST, 0, 0, -0.6);
const HIS: V3 = add(ST, 0.06, 1.0, -1.2), MINE: V3 = add(ST, -0.06, 1.0, -0.95);
const CROWD: [Outfit, string, number, number][] = [[IVY, "ivy", -0.9, -0.9], [MAX, "max", -0.3, -0.7], [BOSS, "boss", 0.32, -0.75], [MUM, "mum", 0.92, -0.95], [LEO, "leo", -0.62, -1.9], [GUS, "gus", 0.02, -2.0], [THIEF, "thief", 0.66, -1.9]];
/** when each one in the crowd rips the watch off */
const RIPS = [35.55, 36.3, 35.95, 36.35, 36.4, 36.32, 36.45];
const DROPS = ["#e2453c", "#4a4468", "#2f66b8", "#2f7a4a", "#f2b53c", "#8a4a9c"];
const rnd = (k: number, m: number) => { const v = Math.sin(k * 91.7 + m * 47.3) * 43758.5; return v - Math.floor(v); };
/** watches that come down like rain, bounce once and stay */
const rain = (out: Stage, t: number, n: number, w: number, zs: [number, number], t0: number, len: number, size: number) => {
  for (let k = 0; k < n; k++) { const s = t0 + len * rnd(k, 1), h = 3.6, T = Math.sqrt((2 * h) / 9.8) * 0.8, u = t - s; if (u < 0) continue; const x = (rnd(k, 2) - 0.5) * w, z = zs[0] + (zs[1] - zs[0]) * rnd(k, 3), g = size * 0.42;
    const v = (u - T) / 0.42, y = u < T ? g + h * (1 - (u / T) ** 2) : v < 1 ? g + 0.32 * 4 * v * (1 - v) : g, a = u < T + 0.42 ? (rnd(k, 4) - 0.5) * 9 * (u - T - 0.42) : 0; card(out, `drop|${k % 6}`, 300, 300, (p) => fxDrop(p, DROPS[k % 6]), add(ST, x + 0.25 * (rnd(k, 5) - 0.5) * clamp01(v), y, z), size, a + (rnd(k, 6) - 0.5) * 0.9); }
};

export const stage = (id: number, t: number, cam: CamX): Stage => {
  const out: Stage = { places: [], fx: [] }; setLightName("day"); const T = CUT[id - 1];
  const kid = (o: Outfit, p: V3, b: Beat[], e = {}) => act(out, cam, t, 60, o, "toon", p, b, e);
  const old = (b: Beat[], talk?: [number, number], o = OLD) => act(out, cam, t, 40, o, "old", SEAT, b, { sit: true, ...(talk ? { talk: lipsync(words, ...talk) } : {}) });
  const shiver = (k: number) => 0.012 * k * Math.sin(t * 70);
  if (id === 1) { old([{ t: 0, expr: "asleep", L: [-0.72, 0.42], R: "belly", head: 9 }], undefined, wear(SLEEPER, GOLD)); kid(T_Y, SPOT, [{ t: 0, expr: "terror", R: [0.88, -0.24], L: "cheer", lean: -6 }, { t: 1.15, R: "chest", L: "chest", expr: "nervous", lean: 0, look: 0.8, hit: 0.1, speed: 1.6 }]);
    flow(out, t, HIS, MINE, -1, 1.0, { n: 40, col: GOLD, size: 0.19, lift: 1.0, spread: 0.9, dur: 0.7 }); }
  if (id === 2) { const dead = (t > 2.8 && t < 3.0) || t > 3.08; bigWatch(out, cam, { text: t < 2.1 ? "00:02" : t < 2.42 ? "00:01" : "00:00", col: dead ? "#5a3040" : RED, sleeve: SLEEPER.jacket }, 0, 0.12, 1.62, 0.04); }
  if (id === 3) { old([{ t: T, expr: "asleep", L: [-0.72, 0.42], R: "belly", head: 9 }, { t: EYES, expr: "shock", head: 0, look: 0, speed: 1.8 }, { t: 4.5, look: -0.9 }]); snore(out, t, add(ST, 0.62, 1.62, -1.3), 3.0); }
  if (id === 4) { old([{ t: T, expr: "smile", L: "hips", R: "belly", look: -0.4 }, { t: 5.1, expr: "laugh", L: "cheer", R: "cheer", speed: 1.4 }], [5.1, 5.75]); kid(T_Y, SPOT, [{ t: T, expr: "terror", L: "chest", R: "chest", look: 0.9 }, { t: 5.14, x: -0.1, hop: 0.1, L: "shrug", expr: "shock", speed: 1.5 }]); }
  if (id === 5) { old([{ t: T, expr: "grin", L: [-0.86, 0.05], R: "belly", look: -0.9, lean: -7 }, { t: 7.1, expr: "smile" }], [6.4, 7.5]); kid(T_Y, SPOT, [{ t: T, expr: "nervous", L: "chest", R: "chest", look: 0.9 }, { t: 7.0, expr: "suspicious", L: "hips", R: "chin" }]); }
  if (id === 6) kid(T_Y, add(ST, -0.52, 0, -1.7), [{ t: T, expr: "panic", R: [0.85, -0.25], pointR: true, L: "head", look: 0.9 }, { t: 8.52, expr: "terror", R: "cheek", L: "cheek", pointR: false, look: 0, hop: 0.07 }]);
  if (id === 7) old([{ t: T, expr: "suspicious", L: "hips", R: "belly", look: -0.6 }, { t: 10.12, R: "pointUp", pointR: true, expr: "smug" }], [9.8, 11.2]);
  if (id === 9) kid(T_Y, SPOT, [{ t: T, expr: "suspicious", L: "hips", R: "chest", look: 0.6 }, { t: 13.3, expr: "neutral", R: "chin", look: 0, head: 5 }]);
  if (id === 10) {
    const z = -1.0 - 1.35 * smooth((t - 14.3) / 1.3); act(out, cam, t, 53, GUARD, "g1", add(BANK, -0.62, 0, z), [{ t: T, expr: "mean", R: [0.6, 0.12], L: "hips", look: 0.7 }], { walk: 4 }); act(out, cam, t, 54, GUARD2, "g2", add(BANK, 0.62, 0, z), [{ t: T, expr: "stern", L: [-0.6, 0.12], R: "hips", look: -0.7 }], { walk: 4 });
    act(out, cam, t, 70, wear(LEO, RED), "leo", add(BANK, 0, 0.08, z + 0.12), [{ t: T, expr: "terror", L: [-0.72, 0.02], R: [0.72, 0.02] }, { t: 15.0, expr: "panic", look: -0.7 }]);
  }
  if (id === 11) { const p = add(BANK, 0.28, 0.17, -0.9), u = clamp01((t - SLAM) / 0.3), y = 0.14 * 4 * u * (1 - u); card(out, "drop|0", 600, 600, (q) => { q.g.save(); q.g.scale(2, 2); fxDrop(q, DROPS[0]); q.g.restore(); }, [p[0], p[1] + y, p[2]], 0.38, 0.35); dustKick(out, t, { at: add(BANK, 0, 0, -2.5), t0: SLAM, size: 0.45 }); }
  if (id === 12) { old([{ t: T, expr: "smile", L: "hips", R: "belly", look: -0.5 }, { t: 17.95, expr: "shock", look: 1, L: "chest", speed: 1.6 }]); kid(T_Y, SPOT, [{ t: T, expr: "neutral", L: "hips", R: "chin", look: 0 }, { t: 17.88, expr: "terror", L: "head", R: "head", hop: 0.1, look: 1, speed: 1.6 }]); }
  if (id === 13) [[-0.85, -0.5, GUARD2, "g2"], [0.85, -0.45, GUARD2, "g3"], [0, 0, GUARD, "g1"]].forEach(([x, z, o, k], i) => act(out, cam, t, 53 + i, o as Outfit, k as string, add(ST, x as number, 0, (z as number) - 2.6 + 0.85 * (t - T)), [{ t: T, expr: i === 2 ? "mean" : "stern", L: "hang", R: "hang" }, ...(i === 2 ? [{ t: 19.4, R: "point", expr: "angry" } as Beat] : [])], { walk: 4 }));
  if (id === 14) old([{ t: T, expr: "neutral", L: [-0.6, 0.12], R: "belly", look: -0.8 }, { t: 20.85, R: [-0.36, 0.1], pointR: true, expr: "stern", speed: 1.5 }], [20.8, 21.45]);
  if (id === 15) kid(T_Y, SPOT, [{ t: T, expr: "terror", R: [0.2, 0.3], L: [0.12, 0.42], look: 0.9 }, { t: 22.6, look: -0.6, expr: "panic", head: -5 }, { t: 23.05, look: 0.4, head: 4, crouch: 0.2 }]);
  if (id === 16) CROWD.slice(0, 4).forEach(([o, k, x, z], i) => act(out, cam, t, 70 + i, wear(o, GREEN), k, add(ST, x, 0, z), [{ t: T, expr: "deadpan", L: "hang", R: i % 2 ? "belly" : "chest" }, { t: 23.95, hit: 0.13 }, { t: 24.6, hit: 0.13, expr: "smile_closed" }]));
  if (id === 17 || id === 18) {
    const x = id === 18 ? 0.58 : 2.2 - 1.62 * smooth((t - 25.45) / 0.45), torn = t >= TEAR; act(out, cam, t, 53, { ...GUARD, ...(torn ? { torn: "L" as const } : {}) }, "g1", add(FRONT, x, 0, -0.1), id === 17 ? [{ t: T, expr: "mean", L: [-0.6, -0.1], R: "hips", look: -0.8 }, { t: CATCH, L: [-0.72, 0.6], lean: -5, speed: 2 }] : [{ t: T, expr: "mean", L: [-0.72, 0.6], R: "hips", look: -0.8, lean: -4 }, { t: TEAR - 0.02, L: [-0.55, -0.1], lean: 4, expr: "shock", speed: 1.8 }, { t: 27.75, look: -0.6, expr: "nervous" }]);
    kid(T_Y, add(FRONT, -0.22, 0, 0), id === 17 ? [{ t: T, expr: "nervous", L: "hips", R: "chest", look: 0.9 }, { t: CATCH, R: [0.8, 0.08], L: "shrug", expr: "terror", lean: -7, speed: 1.8 }] : [{ t: T, expr: "angry", R: [0.8, 0.08], L: "shrug", lean: -8, look: 0.8 }, { t: TEAR - 0.02, R: "chest", L: "hips", lean: -3, expr: "shock", speed: 1.8 }]);
    if (id === 18) debris(out, t, { at: add(FRONT, 0.35, 1.0, 0.1), t0: TEAR, n: 9, power: 0.55, size: 0.09, cols: [GUARD.jacket, "#2c3564", "#f2c84a"], ground: 0 });
  }
  if (id === 19) bigWatch(out, cam, { text: "", bare: true, sleeve: GUARD.jacket }, 0, 0.14, 1.35 + 0.05 * (t - T), -0.06);
  if (id === 20) { const off = t >= RIP; kid(off ? TOON : T_Y, FRONT, [{ t: T, expr: "suspicious", R: [0.24, 0.3], L: "hips" }, { t: 29.65, L: [0.06, 0.36], expr: "angry", speed: 1.5 }, { t: RIP - 0.03, L: "cheer", R: "out", expr: "panic", hop: 0.06, speed: 2 }]);
    if (off) { const u = t - RIP; card(out, "myw", 600, 600, (q) => { q.g.save(); q.g.scale(2, 2); fxDrop(q, "#4a4468", "00:03"); q.g.restore(); }, add(FRONT, -0.12 - 0.5 * u, 1.35 + 2.2 * u - 4.5 * u * u, 0.25 + 0.3 * u), 0.3, 9 * u); } }
  if (id === 21) bigWatch(out, cam, { text: "00:03", col: RED, loose: true }, 0, 0.2 + 0.12 * Math.abs(Math.sin(clamp01((t - T) / 0.3) * Math.PI)), 1.3, 0.16);
  if (id === 22) kid(TOON, FRONT, [{ t: T, expr: "pained", L: "chest", R: "chest", crouch: 0.12 }]);
  if (id === 23) bigWatch(out, cam, { text: t < 32.92 ? "00:01" : "00:00", col: RED, loose: true }, shiver(0.6), 0.18, 1.42 + 0.12 * (t - T), 0.1);
  if (id === 24) kid(TOON, FRONT, [{ t: T, expr: "pained", L: "chest", R: "chest", crouch: 0.12 }, { t: 33.52, expr: "wink" }, { t: 33.9, expr: "neutral", crouch: 0 }]);
  if (id === 25) { old([{ t: T, expr: "laugh", L: "cheer", R: "belly", look: -0.5 }], undefined, { ...SLEEPER }); kid(TOON, add(SPOT, -0.06, 0, 0.1), [{ t: T, expr: "shock", L: "belly", R: "belly" }, { t: 34.52, expr: "laugh", L: "cheer", R: "cheer", hop: 0.16, speed: 1.5 }]); }
  if (id === 26) CROWD.forEach(([o, k, x, z], i) => act(out, cam, t, 70 + i, t > RIPS[i] ? o : wear(o, RED), k, add(ST, x * 1.25, 0, z * 1.1), [{ t: T, expr: "suspicious", R: [0.24, 0.3], L: "hips" }, { t: RIPS[i],  L: "cheer", R: "cheer", expr: i % 2 ? "laugh" : "grin", hop: 0.12, speed: 1.6 }]));
  if (id === 26) rain(out, t, 26, 3.6, [-2.4, 0.4], 36.1, 0.8, 0.24);
  if (id === 27) rain(out, t, 60, 3.4, [-2.2, 0.9], RAIN - 0.85, 1.7, 0.34);
  if (id === 28) { // the ones who "never came back"
    [[LEO, "leo", 0, 0], [GUS, "gus", -0.72, -0.5], [MUM, "mum", 0.72, -0.45]].forEach(([o, k, x, z], i) => { const u = smooth((t - 38.55 - 0.1 * i) / 1.0); act(out, cam, t, 73 + i, o as Outfit, k as string, add(BANK, (x as number) * u, 0, -2.7 + (1.75 + (z as number)) * u), [{ t: T, expr: "neutral", L: "salute", R: "hang" }, { t: 39.45 + 0.1 * i, expr: i ? "laugh" : "grin", L: i === 2 ? "hips" : "cheer", R: "cheer", hop: 0.1 }], u < 0.97 ? { walk: 5 } : {}); });
  }
  if (id === 29) { const f = t >= FLIP, gl = t > FLIP - 0.22 && !f && Math.floor(t * 24) % 2 === 0; bigWatch(out, cam, { text: gl ? "888" : "900", label: "YEARS", top: f ? "YOU OWE US" : "TIME LEFT", col: f ? RED : GOLD, loose: true }, gl ? shiver(2) : 0, 0.2, 1.42 + (f ? 0.1 * spring(t - FLIP, 4, 0.5) : 0), 0.05); }
  if ([3, 7, 9, 14, 15, 20, 22, 24].includes(id)) focusVeil(out, cam, [3, 7, 14].includes(id) ? add(ST, 0.42, 1.35, -1.45) : id === 9 || id === 15 ? add(ST, -0.46, 1.1, -1.05) : add(FRONT, 0, 1.1, 0), 0.6);
  return out;
};
