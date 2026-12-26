// Timeline: shots timed to voice/words.json (frame = word onset x 30), cameras, transitions, blur, depth of field.
// Read .claude/skills/toonout-short/SKILL.md first. Check the rhythm with `npm run pace -- <slug>`.
import { FPS } from "../../../src/engine/format";
import { V3 } from "../../../src/engine/math";
import { ShotDef, sh, makeTimeline } from "../../../src/engine/timeline";
import { Key, pushK, dolly, makeKicks, makeCams, Dof, makeDof } from "../../../src/engine/camera";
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
  1: [{ f: 0, s: (f) => dolly([0.3, 1.35, 3.4], [0, 1.15, 0], pushK(f, 0, 0.002), { fov: 38 }) }],
};
export const KICKS: [number, number][] = [];
/** transition INTO a shot, 3-5 per video, e.g. { 4: { kind: "whip", dir: 1 }, 9: { kind: "into" } } */
export const TRANS: Record<number, Trans> = {};
/** windows [from s, to s] of quick actions (a grab, a jump) that get motion blur */
export const FAST: [number, number][] = [];
export const { camAt, blurAt } = makeTransitions(makeCams(CAMS, makeKicks(KICKS)).camAt, SHOTS, TRANS, FAST);

export const DOF: Dof[] = [{ f: 0, cInf: 8 }];
export const dofAt = makeDof(DOF);
