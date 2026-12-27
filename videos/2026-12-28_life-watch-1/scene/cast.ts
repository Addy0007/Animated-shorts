// Who acts in each shot of Part 1. Nobody is ever SHOWN dying at zero: the poster in shot 2 is the only "proof" (Part 2 needs that).
import { Beat, spring } from "../../../src/engine/perform";
import { Stage, setLightName } from "../../../src/engine/cards";
import { clamp01, smooth } from "../../../src/engine/math";
import { focusVeil } from "../../../src/library/environments/depth";
import { dustKick } from "../../../src/library/environments/impact";
import { BANK, DOOR, NURS, ST } from "../../../src/library/environments/timecity";
import { BOSS, GUS, IVY, LEO, MAX, TOON } from "../../../src/library/characters/people";
import { type CamX, GOLD, GREEN, GUARD, GUARD2, OFF, RED, SLEEPER, THIEF, act, add, baby, bigWatch, card, clock, flow, fxBurger, fxCash, shout, snore, wear } from "../../../src/library/characters/watches";
import { BUMP, CUT, GRAB, OPEN, TIMER, ZERO, type V3 } from "./story";
export type { CamX };

const T_G = wear(TOON, GREEN), T_R = wear(TOON, RED), SEAT: V3 = add(ST, 0.45, 0.46, -1.45), SPOT: V3 = add(ST, -0.46, 0, -1.05);
/** wrists that meet over the bench: his left, the kid's right */
const HIS: V3 = add(ST, 0.06, 1.0, -1.2), MINE: V3 = add(ST, -0.06, 1.0, -0.95);
const SLEEP: Beat[] = [{ t: 0, expr: "asleep", L: [-0.72, 0.42], R: "belly", head: 9, lean: 0 }];
const old = (out: Stage, cam: CamX, t: number, watch: string, beats = SLEEP, breath = 0) => { act(out, cam, t, 40, wear(SLEEPER, watch), "old", SEAT, beats, { sit: true }); const p = out.places[out.places.length - 1]; p.sy = (p.sy ?? 1) * (1 + breath); };

export const stage = (id: number, videoT: number, cam: CamX): Stage => {
  const t = videoT - OPEN; // story time
  const out: Stage = { places: [], fx: [] }; setLightName("day"); const T = CUT[id - 1];
  const kid = (o: typeof TOON, p: V3, b: Beat[], e = {}) => act(out, cam, t, 60, o, "toon", p, b, e);
  if (id === 1 && t >= TIMER) { const k = 1 - spring(t - TIMER + 0.04, 4, 0.7); bigWatch(out, cam, { text: "80", label: "YEARS LEFT", col: GREEN, sleeve: "#a9dcf5" }, -0.9 * k, 0.12, 1.62 + 0.06 * (t - TIMER), 0.03); }
  if (id === 1 && t < TIMER) { const w = videoT > 0.72 ? 1 : 0, f = spring(videoT - 0.05, 3.2, 0.5); card(out, `baby|${w}|${Math.round(f * 40)}|${videoT < 1.0 ? 0 : 1}`, 1400, 1400, (p) => { p.g.save(); p.g.scale(2, 2); baby(p, { wake: w, fist: Math.round(f * 40) / 40, text: videoT < 1.0 ? "80:00" : "79:59" }); p.g.restore(); }, add(NURS, 0, 1.08, -0.42), 1.36); }
  if (id === 2) kid(T_G, add(ST, -0.52, 0, -1.7), [{ t: T, expr: "neutral", L: "hips", R: "hang", look: 0.9 }, { t: 2.32, expr: "nervous", R: "chest", L: "chest" }, { t: 2.92, expr: "terror", L: "cheek", R: "cheek", hop: 0.09, speed: 1.5, look: 0 }]);
  if (id === 3) {
    act(out, cam, t, 50, wear(MAX, GREEN), "max", add(ST, 0.42, 0.12, -1.85), [{ t: T, expr: "smile", L: "desk", R: "desk", look: -0.7 }, { t: 3.95, expr: "deadpan", R: "desk", L: "stop" }, { t: 4.66, L: [-0.9, 0.05], speed: 1.8, expr: "smug" }, { t: 5.0, L: "hips" }]);
    act(out, cam, t, 51, wear(GUS, GREEN), "gus", add(ST, -0.62, 0, -0.5), [{ t: T, expr: "grin", R: [0.6, -0.05], L: "belly", look: 0.7 }, { t: 4.72, expr: "shock", R: "shrug", L: "shrug", hop: 0.07, speed: 1.5 }]);
    for (let k = 0; k < 5; k++) { const u = clamp01((t - 4.7 - 0.02 * k) / 0.75), a = add(ST, -0.2 + 0.03 * k, 1.08 + 0.015 * k, -0.35), x = (k - 2) * 0.34 * u; card(out, "cash", 400, 210, fxCash, [a[0] + x, a[1] + 1.6 * u - 2.6 * u * u + (u >= 1 ? 0 : 0), a[2] + 0.05 * k + 0.2 * u], 0.32, -0.25 + 0.12 * k + (k - 2) * 1.3 * u); }
  }
  if (id === 4) {
    act(out, cam, t, 50, wear(MAX, GREEN), "max", add(ST, -0.55, 0.12, -1.85), [{ t: T, expr: "smile", L: "desk", R: "hips", look: 0.6 }, { t: 6.0, expr: "wink" }]);
    kid(T_G, add(ST, 0.12, 0, -0.62), [{ t: T, expr: "smile", L: "hips", R: "chest", look: 0.6 }, { t: 5.66, R: [0.98, -0.02], look: 0.9, speed: 1.5 }, { t: 6.12, expr: "grin", head: 5 }]);
    flow(out, t, add(ST, 0.56, 0.98, -0.55), add(ST, 0.86, 1.18, -0.9), 5.75, 6.6, { n: 11, size: 0.12, dur: 0.45, lift: 0.16, spread: 0.12 });
  }
  if (id === 5) { const bite = t > 8.28;
    kid(T_G, add(ST, 0, 0, -0.4), [{ t: T, expr: "grin", L: [-0.24, 0.12], R: [0.24, 0.12] }, { t: 7.86, expr: "smile", look: 0.4 }, { t: 8.2, L: [-0.24, -0.14], R: [0.24, -0.14], expr: "laugh", speed: 1.7 }, { t: 8.38, L: [-0.24, 0.12], R: [0.24, 0.12], expr: "smile_closed" }]);
    const y = 0.86 + 0.13 * (smooth((t - 8.14) / 0.12) - smooth((t - 8.34) / 0.14)); card(out, `burger|${bite}`, 1000, 840, (p) => { p.g.save(); p.g.scale(2, 2); fxBurger(p, bite); p.g.restore(); }, add(ST, 0, y, -0.2), 0.42); shout(out, cam, t, 7.84, "-20 MIN", 0, 0.7, 0.62, "#ff8a7a", -0.04); }
  if (id === 6) {
    act(out, cam, t, 52, wear(BOSS, GOLD), "boss", add(DOOR, 0.52, 0, -1.2), [{ t: T, expr: "smug", L: "hips", R: "hips", look: -0.7 }, { t: 9.05, L: [-0.78, 0.2], expr: "deadpan" }, { t: 10.1, expr: "smug" }]);
    kid(T_G, add(DOOR, -0.55, 0, -0.55), [{ t: T, expr: "smile", L: "hang", R: "hips", look: 0.7 }, { t: 9.82, expr: "terror", L: "head", R: "head", hop: 0.11, speed: 1.6, look: 0 }]);
    shout(out, cam, t, 9.75, "-2 WEEKS", 0, 0.76, 0.68, "#ff8a7a", 0.03);
  }
  if (id === 7) { act(out, cam, t, 53, GUARD, "g1", add(BANK, -0.62, 0, -0.8), [{ t: T, expr: "stern", L: "belly", R: "belly" }, { t: 12.5, expr: "mean" }]); act(out, cam, t, 54, GUARD2, "g2", add(BANK, 0.62, 0, -0.8), [{ t: T, expr: "stern", L: "belly", R: "belly" }, { t: 12.95, expr: "suspicious", look: -0.7 }]); }
  if (id === 8) {
    act(out, cam, t, 53, GUARD, "g1", add(BANK, 0.52, 0, -0.9), [{ t: T, expr: "stern", L: "belly", R: "belly", look: 0 }, { t: 14.18, expr: "mean", look: -1, lean: -9, L: "hips", R: "hips", speed: 1.5 }]);
    kid(T_G, add(BANK, -0.42, 0, -0.35), [{ t: T, expr: "neutral", L: "hips", R: "hang", look: 0.8 }, { t: 13.62, expr: "smile", R: "pointUp", pointR: true }, { t: 14.36, expr: "nervous", R: "pockets", L: "pockets", pointR: false, look: -0.8, crouch: 0.18, speed: 1.5 }]);
  }
  const shiver = (k: number) => 0.012 * k * Math.sin(t * 70), slide = (d = 0.18) => 1 - spring(t - T + 0.04, 4, 0.7) + d * 0;
  if (id === 9) bigWatch(out, cam, { text: clock(86400 - Math.max(0, Math.floor((t - 15.7) * 2))), label: "1 DAY LEFT", col: GREEN }, -0.9 * slide(), 0.12, 1.62);
  if (id === 10) {
    const x = 2.6 - 4.6 * clamp01((t - 16.95) / 1.35), hit = t > BUMP; act(out, cam, t, 55, wear(THIEF, GREEN), "thief", add(ST, x, 0, -0.45), [{ t: T, expr: "suspicious", L: "chest", R: "belly", look: -0.8, lean: -9 }, { t: BUMP, expr: "smug" }], { walk: 6 });
    kid(hit && t > BUMP + 0.35 ? T_R : T_G, add(ST, 0, 0, -0.95), [{ t: T, expr: "whistle", L: "hips", R: "pockets", look: -0.4 }, { t: BUMP, expr: "shock", L: "shrug", R: "shrug", x: -0.16, lean: -11, hit: 0.16, speed: 1.8 }, { t: 18.1, expr: "angry", lean: 0, x: 0, look: -1, R: "up", L: "hips" }]);
    flow(out, t, add(ST, 0.22, 0.78, -0.6), add(ST, -0.95, 0.85, -0.3), BUMP, BUMP + 0.4, { n: 22, size: 0.13, dur: 0.45, lift: -0.04, spread: 0.15 }); if (hit) dustKick(out, t, { at: add(ST, 0, 0, -0.9), t0: BUMP });
  }
  if (id === 11) { kid(T_R, add(ST, 0, 0, -0.7), [{ t: T, expr: "neutral", R: [0.3, 0.12], L: "hips", look: 0.5 }, { t: 18.78, expr: "terror", speed: 1.6 }]); }
  if (id === 12) bigWatch(out, cam, { text: clock(180 - Math.max(0, t - 19.55)), label: "MINUTES", col: RED }, shiver(1), 0.12, 1.62, 0.05);
  if (id === 13) {
    const yank = smooth((t - 21.5) / 0.18); act(out, cam, t, 53, GUARD, "g1", add(ST, -0.78, 0, -0.95), [{ t: T, expr: "mean", R: [0.62, 0.3], L: "hips", look: 0.8 }, { t: 21.5, R: [0.55, 0.05], lean: -5 }]); act(out, cam, t, 54, GUARD2, "g2", add(ST, 0.78, 0, -0.95), [{ t: T, expr: "stern", L: [-0.62, 0.3], R: "hips", look: -0.8 }, { t: 21.5, L: [-0.55, 0.05], lean: 5 }]);
    act(out, cam, t, 55, wear(THIEF, GREEN), "thief", add(ST, 0, 0.16 * yank, -0.8), [{ t: T, expr: "nervous", L: [-0.5, 0.3], R: [0.5, 0.3] }, { t: 21.48, expr: "terror", L: [-0.72, 0.02], R: [0.72, 0.02], speed: 1.6 }, { t: 22.1, look: 0.8 }]);
  }
  if (id === 14) {
    const c = t < 23.75 ? GREEN : t < 24.55 ? RED : OFF; act(out, cam, t, 56, { ...wear(GUS, c) }, "gus", add(ST, -0.55, 0, -0.8), [{ t: T, expr: "smile", R: [0.62, 0.3], L: "hips", look: 0.6 }, { t: 23.3, expr: "shock", L: "shrug", speed: 1.5 }, { t: 24.5, expr: "terror", L: "head", R: "chest", look: 0 }]);
    act(out, cam, t, 57, { ...wear(BOSS, GOLD), watchL: true }, "bossL", add(ST, 0.6, 0, -0.8), [{ t: T, expr: "smug", L: [-0.45, 0.3], R: "hips", look: -0.7 }, { t: 23.15, L: [-0.68, 0.16], expr: "mean", speed: 1.6 }, { t: 24.2, expr: "laugh" }]);
    flow(out, t, add(ST, -0.18, 1.12, -0.55), add(ST, 0.28, 1.16, -0.55), 23.2, 24.5, { n: 16, size: 0.13, dur: 0.45, spread: 0.2 });
  }
  if (id === 15) { kid(T_R, add(ST, 0, 0, -2.6 + 1.9 * (t - T) / 0.6), [{ t: T, expr: "panic", L: "shrug", R: [0.6, -0.2] }], { walk: 7 }); bigWatch(out, cam, { text: clock(120 - (t - 25.4) * 1), col: RED, loose: true }, 0, 0.64, 0.8, 0); }
  if (id === 16) bigWatch(out, cam, { text: t < 26.0 ? "01:01" : t < 26.25 ? "01:00" : "00:59", label: "MINUTE", col: RED }, shiver(1.6), 0.12, 1.7, -0.06);
  if (id >= 17 && id <= 26 && ![19, 24, 25].includes(id)) {
    const c = id < 26 ? GOLD : OFF; old(out, cam, t, c, SLEEP, id === 26 ? 0.022 * Math.sin((t - 38.9) * 2.6) : 0); if (id !== 23) snore(out, t, add(ST, id === 18 || id === 26 ? 0.62 : 0.72, id === 18 || id === 26 ? 1.62 : 1.72, -1.3), id >= 21 && id < 26 ? 33.2 : 1e9);
  }
  if (id === 17) { const u = 1 - (1 - clamp01((t - 26.45) / 0.55)) ** 2; kid(T_R, add(SPOT, -0.9 * (1 - u), 0, 0.2), [{ t: T, expr: "panic", L: "shrug", R: "shrug", lean: 8, look: 0.8 }, { t: 27.0, lean: 0, expr: "neutral", L: "hips", R: "hips", hit: 0.1 }, { t: 27.75, expr: "shock", R: "point", pointR: true, L: "cheek" }], u < 0.95 ? { walk: 7 } : {}); dustKick(out, t, { at: add(SPOT, 0, 0, 0.25), t0: 26.98 }); }
  if (id === 19) bigWatch(out, cam, { text: "900", label: "YEARS", col: GOLD, sleeve: SLEEPER.jacket }, 0.7 * slide(), 0.12, 1.62, 0.04);
  if (id === 20) kid(T_R, add(SPOT, 0.05, 0, 0.15), [{ t: T, expr: "suspicious", L: "chest", R: "chest", look: -1 }, { t: 31.45, look: 1 }, { t: 31.95, look: 0.3, expr: "smug", L: "chin", R: "belly" }]);
  if (id === 21) kid(T_R, SPOT, [{ t: T, expr: "nervous", L: "chest", R: "chest", look: 0.8 }, { t: 33.02, R: [0.35, -0.1], lean: -5 }, { t: GRAB, R: [0.88, -0.24], lean: 7, expr: "grin", speed: 2, hit: 0.06 }, { t: 33.85, expr: "shock" }]);
  if (id === 22) kid(wear(TOON, GREEN), SPOT, [{ t: T, expr: "shock", R: [0.88, -0.3], L: "shrug", lean: 5, look: 0.8 }, { t: 34.5, L: "head", lean: -8, expr: "panic" }]);
  if (id === 23) kid(wear(TOON, GOLD), add(SPOT, 0, 0.14 * spring(t - T, 3, 0.8), 0), [{ t: T, expr: "terror", R: [0.88, -0.24], L: "cheer", lean: -7 }]);
  if (id >= 21 && id <= 23) flow(out, t, HIS, MINE, GRAB + 0.08, 40, { n: id === 23 ? 60 : 20, col: id === 23 ? GOLD : GREEN, size: id === 23 ? 0.19 : 0.13, lift: id === 23 ? 1.0 : 0.3, spread: id === 23 ? 0.9 : 0.35, dur: id === 23 ? 0.7 : 0.45 });
  if (id === 24) { const u = clamp01((t - T) / 0.72); bigWatch(out, cam, { text: String(Math.round(900 * u ** 2.2)).padStart(3, "0"), label: "YEARS", col: GOLD }, shiver(1.2 * (1 - u) + 0.2), 0.12, 1.62, -0.04); }
  if (id === 25) { const dead = t > ZERO + 0.42 && Math.floor(t * 12) % 2 === 0 && t < ZERO + 0.75 || t >= ZERO + 0.75; bigWatch(out, cam, { text: t < 37.2 ? "00:02" : t < ZERO ? "00:01" : "00:00", col: dead ? "#5a3040" : RED, sleeve: SLEEPER.jacket }, 0, 0.12, 1.62, 0.04); }
  if (id === 26) kid(wear(TOON, GOLD), add(SPOT, -0.12, 0, 0.1), [{ t: T, expr: "terror", R: "chest", L: "cheek", look: 0.9 }]);
  if ([11, 18, 22, 26].includes(id)) focusVeil(out, cam, id === 18 || id === 26 ? add(ST, 0.42, 1.35, -1.45) : id === 22 ? add(ST, -0.5, 1.1, -1.05) : add(ST, 0, 1.1, -0.7), 0.6);
  return out;
};
