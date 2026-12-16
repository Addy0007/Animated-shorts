// "What If Everyone Jumped at Once?". Video folder made by `npm run new`.
import type { VideoDef } from "../../src/engine/video";
import { scene } from "./scene";
import { SHOTS, XFADE, TOTAL } from "./scene/story";
import words from "./voice/words.json";

const video: VideoDef = {
  slug: "everyone-jumps",
  folder: "2026-12-16_everyone-jumps",
  title: "What If Everyone Jumped at Once?",
  scene,
  words,
  captions: { emphasis: ["everyone","jumped","billion","jump","atom","flea","bus"] }, // words that always get the accent colour, e.g. ["lost", "birds"]
  coverFrame: 540,
  qa: {
    shots: SHOTS.map(({ id, a, b }) => ({ id, a, b: Math.min(b, TOTAL) })),
    xfade: SHOTS.filter((s) => XFADE[s.id]).map((s) => [s.a - XFADE[s.id] / 2, s.a + XFADE[s.id] / 2] as [number, number]),
  },
};
export default video;
