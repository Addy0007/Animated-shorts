// Timeline (frame = time x 30, times from voice/words.json). Shot list: ../notes.md. Sets: SPACE (1, 3, 13-15, 23), GARDEN (2, 4-12, 16, 17),
// SEA (18-20), ROOM (21, 22).
import { FPS } from "../../../src/engine/format";
import { V3 } from "../../../src/engine/math";
import { ShotDef, sh, makeTimeline } from "../../../src/engine/timeline";
import { Key, makeKicks, makeCams, Dof, makeDof } from "../../../src/engine/camera";
import { Trans, makeTransitions } from "../../../src/engine/transitions";
export { FPS };
export type { V3, ShotDef };

export const CUT = [0, 1.85, 3.45, 5.6, 7.7, 9.25, 10.95, 12.48, 13.3, 14.2, 14.95, 16.45, 18.4, 20.4, 23.6, 25.82, 28.15, 30.2, 32.6, 35.0, 36.85, 39.1, 40.65, 41.3];
export const TOTAL = Math.round(41.3 * FPS);
export const SHOTS: ShotDef[] = CUT.slice(0, -1).map((a, i) => sh(i + 1, Math.round(a * FPS), Math.round(CUT[i + 1] * FPS)));
export const XFADE: Record<number, number> = { 17: 10 };
export const { shotAt, layersAt } = makeTimeline(SHOTS, XFADE);

export const SPACE: V3 = [0, 0, 0], EAR: V3 = [0.7, -5.3, 0], RIDE: V3 = [200, 0, 0], MOONP: V3 = [400, 0, 0];
export const G: V3 = [2000, 0, 0], SEA: V3 = [4000, 0, 0], ROOM: V3 = [6000, 0, 0];
export const POP = 0.84, SNAP = 21.72, MOONOFF = 17.78, CLICK = 14.95;

const at = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];
const sm = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
type Q = [V3, number, number, number, number?];   // look, azimuth, elevation, distance, fov
/** glide a -> b over the whole shot (already moving at the cut); mid = [time, pose] */
const go = (id: number, a: Q, b: Q, roll = 0, mid?: [number, Q]): Key[] => {
  const t0 = CUT[id - 1], t1 = CUT[id], ks: [number, Q][] = mid ? [[t0 - 0.4, a], [mid[0], mid[1]], [t1 + 0.4, b]] : [[t0 - 0.6, a], [t1 + 0.6, b]];
  return [{ f: 0, s: (f) => {
    const t = f / FPS, i = mid && t > mid[0] ? 1 : 0, [ta, A] = ks[i], [tb, B] = ks[i + 1], u = sm((t - ta) / (tb - ta)), m = (x: number, y: number) => x + (y - x) * u;
    const look: V3 = [m(A[0][0], B[0][0]), m(A[0][1], B[0][1]), m(A[0][2], B[0][2])], az = m(A[1], B[1]), el = m(A[2], B[2]), d = A[3] * (B[3] / A[3]) ** u;
    return { look, pos: at(look, d * Math.sin(az) * Math.cos(el), d * Math.sin(el), d * Math.cos(az) * Math.cos(el)), fov: m(A[4] ?? 38, B[4] ?? 38), roll };
  } }];
};
const LIE: V3 = at(G, 0, 1.02, 0);
export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: (f) => { const k = Math.exp(-0.05 * Math.min(f, 28) / 28) * (1 + 0.55 * sm((f - 30) / 40)); return { pos: [0, 0.1, 7.2 * k], look: [0, 0.1, 0], fov: 38, roll: 0 }; } }],
  2: go(2, [LIE, 0.35, 0.05, 3.3], [at(LIE, 0, 0.03, 0), 0.15, 0.04, 2.7]),
  3: go(3, [[0.5, -2.7, 0], -0.12, 0.05, 13.5], [[0.6, -3.5, 0], 0.1, 0.0, 12]),
  4: go(4, [at(G, -0.75, 1.75, -1), -0.1, -0.05, 9.6, 42], [at(G, -0.7, 1.6, -1), 0.04, -0.05, 8.4, 42]),
  5: go(5, [at(G, -2.5, 1.0, -1.2), 0.3, -0.02, 4.7], [at(G, -2.5, 1.08, -1.2), 0.1, 0.0, 4.1]),
  6: go(6, [at(G, 0.02, 1.06, 0), -0.12, 0.02, 2.3], [at(G, 0.02, 1.08, 0), 0.04, 0.02, 1.95]),
  7: go(7, [at(G, 0.02, 1.05, 0), 0.25, 0.12, 2.9], [at(G, 0.02, 1.02, 0), 0.05, 0.05, 2.5], 0.04),
  8: go(8, [at(G, -2.25, 1.3, -1.2), 0.15, -0.04, 3.4], [at(G, -2.25, 1.32, -1.2), 0.1, -0.04, 2.8]),
  9: go(9, [at(G, 0.02, 1.1, 0), 0.0, 0.02, 2.3], [at(G, 0.02, 1.1, 0), 0.0, 0.02, 2.0]),
  10: [{ f: 0, s: (f) => { const k = 1 - 0.18 * sm((f / 30 - 14.0) / 1.2); return { pos: at(G, 0, 1.4, 6), look: at(G, 1.6, 20.6, -24), fov: 17 * k, roll: 0.03 }; } }],
  11: go(11, [at(G, 0.02, 1.1, 0), 0.0, 0.02, 2.1], [at(G, 0.02, 1.1, 0), 0.0, 0.02, 1.95]),
  12: go(12, [at(G, 0.1, 1.78, 0.9), -0.08, -0.1, 4.3, 40], [at(G, 0.1, 1.74, 0.9), 0.03, -0.1, 3.9, 40]),
  13: go(13, [at(MOONP, 0, -0.1, 0), -0.1, 0, 8.6], [at(MOONP, 0, -0.1, 0), 0.06, 0, 7.4], 0.03),
  14: go(14, [[0.3, -4.0, 0], -0.1, 0.02, 15.5], [[4.2, -4.3, -1], 0.16, 0.05, 17], -0.03, [SNAP, [[0.5, -4.1, 0], 0, 0.02, 13.6]]),
  15: go(15, [at(RIDE, 0.1, 2.0, 0), 0.35, -0.03, 5.2], [at(RIDE, 0, 1.95, 0), -0.15, 0.02, 4.5], 0.08),
  16: go(16, [at(G, 0.03, 0.82, 1.3), -0.25, 0.05, 3.5], [at(G, 0, 0.8, 1.3), 0.02, 0.03, 2.8]),
  17: go(17, [at(G, -0.15, 0.85, 1.4), 0.2, 0.05, 8], [at(G, -0.15, 0.85, 1.4), 0.02, 0.03, 6.4]),
  18: go(18, [at(SEA, 0.05, 21.35, 0), 0.08, 0.05, 6.4], [at(SEA, 0, 0.9, -0.8), -0.1, 0.05, 5.8], 0, [31.75, [at(SEA, 0, 1.0, -0.8), -0.02, 0.04, 7.2]]),
  19: go(19, [at(SEA, 0.02, 0.62, -0.4), -0.3, 0.06, 5.0], [at(SEA, 0, 0.6, -0.4), 0.2, 0.06, 4.1]),
  20: go(20, [at(SEA, 0.02, 0.8, 0.3), 0.1, 0.02, 3.5], [at(SEA, 0.02, 0.8, 0.3), 0, 0.02, 3.0]),
  21: go(21, [at(ROOM, 0.2, 1.12, -1), -0.18, 0.02, 4.9], [at(ROOM, 0.18, 1.12, -1), -0.04, 0.02, 4.1]),
  22: go(22, [at(ROOM, -0.18, 0.95, -1), 0.12, 0.02, 2.8], [at(ROOM, 0.82, 1.86, -2.1), 0.0, 0.0, 1.9], 0, [40.42, [at(ROOM, -0.28, 0.98, -1), 0.04, 0.02, 2.3]]),
  23: [{ f: 0, s: (f) => ({ pos: [0, 0.1, 7.2 + 0.5 * (TOTAL - f) / 20], look: [0, 0.1, 0], fov: 38, roll: 0 }) }],
};
export const KICKS: [number, number][] = [[POP, 1], [9.98, 0.4], [12.53, 0.4], [13.33, 0.4], [14.3, 0.4], [SNAP, 0.9], [29.1, 0.7]];
export const TRANS: Record<number, Trans> = { 2: { kind: "drop" }, 14: { kind: "pull" }, 18: { kind: "drop" }, 21: { kind: "whip", dir: 1 }, 23: { kind: "into" } };
export const FAST: [number, number][] = [[POP - 0.03, POP + 0.2], [9.9, 10.05], [SNAP - 0.02, SNAP + 0.25]];
export const { camAt, blurAt } = makeTransitions(makeCams(CAMS, makeKicks(KICKS)).camAt, SHOTS, TRANS, FAST);
const inf: Record<number, number> = { 2: 7, 5: 7, 6: 8, 7: 8, 8: 9, 9: 9, 16: 6, 19: 4, 20: 8, 21: 4, 22: 5 };
export const DOF: Dof[] = SHOTS.map((s) => ({ f: s.a, cInf: inf[s.id] ?? 0 }));
export const dofAt = makeDof(DOF);
