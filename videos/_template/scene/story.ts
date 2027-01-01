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

export const CAMS: Record<number, Key[]> = {
  // lands softly, then ONE clear push + sideways move through most of the shot (settings: toonout-short skill, section 4; `at` = the word that matters). az = round the hero, d = distance in metres
  1: [settled({ look: [0, 1.15, -0.8], az: 0.95, el: 0.06, d: 5.6 }, { look: [0, 1.35, -0.8], az: 0.85, d: 3.4 }, 0, TOTAL / FPS)],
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
