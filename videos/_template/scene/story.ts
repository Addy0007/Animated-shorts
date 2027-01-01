// Timeline: shots timed to voice/words.json (frame = word onset x 30), cameras, transitions, blur, depth of field.
// Read .claude/skills/toonout-short/SKILL.md first. Check the rhythm with `npm run pace -- <slug>`.
import { FPS } from "../../../src/engine/format";
import { V3 } from "../../../src/engine/math";
import { ShotDef, sh, makeTimeline } from "../../../src/engine/timeline";
import { Key, settled, withShake, makeKicks, makeCams, Dof, makeDof } from "../../../src/engine/camera";
import { type Atmos, sunBehind } from "../../../src/engine/atmos";
import { Trans, makeTransitions } from "../../../src/engine/transitions";
export { FPS };
export type { V3, ShotDef };

export const TOTAL = 30 * FPS; // set to the voice length (30-60 s)

export const SHOTS: ShotDef[] = [
  sh(1, 0, TOTAL), // hook: the strangest picture of the story, already moving on frame 0
];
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
export const CAMS: Record<number, Key[]> = {
  1: [travel([0, 1.35, -0.8], 0.9, 0.06, 3.7, 1, 0, TOTAL / FPS)],
};
export const KICKS: [number, number][] = [];
/** transition INTO a shot, 3-5 per video, e.g. { 4: { kind: "whip", dir: 1 }, 9: { kind: "into" } } */
export const TRANS: Record<number, Trans> = {};
/** windows [from s, to s] of quick actions (a grab, a jump) that get motion blur */
export const FAST: [number, number][] = [];
/** the ground shakes: [second, strength 0.3 .. 1, length s]; always with a cause on screen */
export const SHAKES: [number, number, number?][] = [];
const cut = makeTransitions(makeCams(CAMS, makeKicks(KICKS)).camAt, SHOTS, TRANS, FAST);
export const camAt = withShake(cut.camAt, SHAKES), blurAt = cut.blurAt;

/** light and weather per shot (engine/atmos.ts). mood: day dawn golden dusk night overcast storm; weather: rain snow fog leaves dust embers.
 *  On the street the sun comes from the road side (negative az), otherwise the shops shade the pavement. */
export const AIR: Record<number, Atmos> = {
  1: { shadows: true, mood: "day", sun: sunBehind(camAt(1, 0), -0.95, 0.75) },
};

export const DOF: Dof[] = [{ f: 0, cInf: 2 }];
export const dofAt = makeDof(DOF);
