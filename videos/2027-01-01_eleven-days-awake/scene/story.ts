// Timeline: shots timed to voice/words.json (frame = word onset x 30), cameras, transitions, blur, depth of field.
// Read .claude/skills/toonout-short/SKILL.md first. Check the rhythm with `npm run pace -- <slug>`.
import { FPS } from "../../../src/engine/format";
import { V3 } from "../../../src/engine/math";
import { ShotDef, sh, makeTimeline } from "../../../src/engine/timeline";
import { Key, settled, withShake, makeKicks, makeCams, Dof, makeDof } from "../../../src/engine/camera";
import { type Atmos } from "../../../src/engine/atmos";
import { Trans, makeTransitions } from "../../../src/engine/transitions";
export { FPS };
export type { V3, ShotDef };

/** where the sets stand */
export const DEN: V3 = [0, 0, 0], ARC: V3 = [60, 0, 0], BED: V3 = [120, 0, 0];
//                  1  2    3     4    5     6      7      8     9      10    11     end
export const CUT = [0, 2.1, 4.24, 5.9, 9.05, 10.08, 14.22, 15.6, 18.16, 20.55, 22.14, 24.4];
export const SHOTS: ShotDef[] = CUT.slice(0, -1).map((a, i) => sh(i + 1, Math.round(a * FPS), Math.round(CUT[i + 1] * FPS)));
export const TOTAL = SHOTS[SHOTS.length - 1].b;
/** moments that picture and sound share */
export const WIN = 9.3, ASK = 11.59, STOP = 15.62, FORGOT = 16.75, FALL = 21.27;
/** the numbers he says: [second, number] */
export const COUNT: [number, string][] = [[12.95, "100"], [14.28, "93"], [14.48, "86"], [14.68, "79"], [14.84, "72"], [15.02, "65"]];
export const XFADE: Record<number, number> = {};
export const { shotAt, layersAt } = makeTimeline(SHOTS, XFADE);

/** the standard move (user approved 2027-01-01; skill, section 4): lands softly, pushes in about 25 % and travels sideways through most of the shot.
 *  p = look at the end of the push, az = middle angle round the hero, d = distance in metres at the end, t0..t1 = the shot in s.
 *  dir = 1 right / -1 left, TOWARDS an off-centre hero; 0 = push only (text to read); +-0.35 = two subjects or a shot under 1 s.
 *  from = start distance (default d / 0.75); at = second the move starts (the word that matters) */
export const travel = (p: V3, az: number, el: number, d: number, dir: number, t0: number, t1: number, x: { from?: number; at?: number; dur?: number } = {}): Key => {
  const d0 = x.from ?? d / 0.75, h = 0.05 * d0 * dir, L = (k: number): V3 => [p[0] + Math.cos(az) * k, p[1], p[2] - Math.sin(az) * k];
  return settled({ look: L(-h), az: az + 0.15 * dir, el, d: d0 }, { look: L(h), az: az - 0.15 * dir, el, d }, t0, t1, { hold: 0.3, dur: x.dur ?? 0.6 * (t1 - t0), drift: 0.5, at: x.at });
};
const o = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z], c = (i: number) => [CUT[i - 1], CUT[i]] as const;
export const CAMS: Record<number, Key[]> = {
  1: [travel(o(DEN, 0.12, 1.32, -0.6), 0.05, 0.0, 2.9, 0.5, ...c(1), { from: 3.9 })],                 // hook: eyes held open, friend leans in
  2: [travel(o(DEN, 0.05, 1.12, -0.9), -0.1, 0.02, 3.7, -0.6, ...c(2), { from: 4.8 })],               // two friends write
  3: [travel(o(DEN, 0, 1.3, -0.9), 0.1, 0.04, 5.0, 0.4, ...c(3), { from: 6.4 })],                     // the whole project
  4: [travel(o(ARC, -0.2, 1.05, -0.6), 0.16, 0.13, 4.5, 0.35, ...c(4), { from: 6.2, at: 6.6 })],          // pinball
  5: [travel(o(ARC, -0.5, 1.3, -0.8), -0.12, -0.04, 2.9, -0.35, ...c(5), { from: 3.4 })],             // he wins
  6: [travel(o(DEN, -0.1, 1.3, -0.8), -0.06, 0.02, 3.9, -0.5, ...c(6), { from: 6.4, at: ASK, dur: 2.2 })], // long shot: the question
  7: [travel(o(DEN, -0.3, 1.45, -0.8), 0.04, 0.0, 3.6, 0, ...c(7), { from: 4.5 })],                  // the numbers fall (text: push only)
  8: [travel(o(DEN, -0.45, 1.36, -0.8), -0.05, 0.0, 2.3, 0.3, ...c(8), { from: 3.0, at: 16.3, dur: 1.5 })], // nothing behind the eyes
  9: [travel(o(BED, 0, 1.3, -0.1), 0.04, 0.02, 3.3, 0, ...c(9), { from: 4.2 })],                      // the clock (text: push only)
  10: [settled({ look: o(BED, -0.72, 1.05, -1.1), az: -0.06, el: 0.07, d: 6.9 }, { look: o(BED, -0.12, 1.05, -1.1), az: -0.04, el: 0.07, d: 5.9 }, ...c(10), { hold: 0.3, dur: 0.8, drift: 0.5, at: 20.95 })], // falls into bed: the camera follows the fall
  11: [travel(o(BED, 0.62, 1.0, -1.7), 0.06, 0.2, 5.1, 0, ...c(11), { from: 6.6 })],                // asleep, still being written down
};
export const KICKS: [number, number][] = [];
/** transition INTO a shot, 3-5 per video, e.g. { 4: { kind: "whip", dir: 1 }, 9: { kind: "into" } } */
export const TRANS: Record<number, Trans> = { 4: { kind: "whip", dir: 1 }, 6: { kind: "whip", dir: -1 }, 9: { kind: "into" } };
/** windows [from s, to s] of quick actions (a grab, a jump) that get motion blur */
export const FAST: [number, number][] = [];
/** the ground shakes: [second, strength 0.3 .. 1, length s]; always with a cause on screen */
export const SHAKES: [number, number, number?][] = [];
const cut = makeTransitions(makeCams(CAMS, makeKicks(KICKS)).camAt, SHOTS, TRANS, FAST);
export const camAt = withShake(cut.camAt, SHAKES), blurAt = cut.blurAt;

/** light and weather per shot (engine/atmos.ts). mood: day dawn golden dusk night overcast storm; weather: rain snow fog leaves dust embers.
 *  On the street the sun comes from the road side (negative az), otherwise the shops shade the pavement. */
const air = (mood: Atmos["mood"], sun: V3): Atmos => ({ shadows: true, mood, sun });
export const AIR: Record<number, Atmos> = Object.fromEntries(SHOTS.map(({ id }) => [id, id >= 9 ? air("night", [-0.5, 0.75, 0.6]) : id === 4 || id === 5 ? air("dusk", [0.4, 0.8, 0.6]) : air("day", [-0.45, 0.8, 0.6])]));

export const DOF: Dof[] = [{ f: 0, cInf: 2 }];
export const dofAt = makeDof(DOF);
