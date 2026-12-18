// Timeline: shots timed to voice/words.json (frame = word onset x 30), cameras and depth of field.
// Camera grammar: hard cuts on big reframes, glides of 18-40 f, every hold creeps in (pushK), punches on key words.
import { FPS } from "../../../src/engine/format";
import { V3 } from "../../../src/engine/math";
import { ShotDef, sh, makeTimeline } from "../../../src/engine/timeline";
import { Key, pushK, dolly, makeKicks, makeCams, Dof, makeDof } from "../../../src/engine/camera";
export { FPS };
export type { V3, ShotDef };

export const TOTAL = 30 * FPS; // set to the voice length (30-60 s)

export const SHOTS: ShotDef[] = [
  sh(1, 0, TOTAL), // hook
];
export const XFADE: Record<number, number> = {};
export const { shotAt, layersAt } = makeTimeline(SHOTS, XFADE);

const S1a = (f: number) => dolly([0, 1.6, 6], [0, 1.2, 0], pushK(f, 0, 0.002), { fov: 40 });
export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }],
};
export const KICKS: [number, number][] = [];
export const kickAt = makeKicks(KICKS);
export const { camAt, keyEnd } = makeCams(CAMS, kickAt);

export const DOF: Dof[] = [{ f: 0, cInf: 8 }];
export const dofAt = makeDof(DOF);
