// "What If Your Body Absorbed Everything You Eat?". Video folder made by `npm run new`.
import type { VideoDef } from "../../src/engine/video";
import { scene } from "./scene";
import { SHOTS, XFADE, TOTAL } from "./scene/story";
import words from "./voice/words.json";

const video: VideoDef = {
  slug: "absorb-everything",
  folder: "2027-01-01_absorb-everything",
  title: "What If Your Body Absorbed Everything You Eat?",
  scene,
  words,
  captions: { emphasis: ["absorbed", "everything", "zero", "never", "blood", "brown", "yellow", "toilet"] },
  coverFrame: 1034,
  qa: {
    shots: SHOTS.map(({ id, a, b }) => ({ id, a, b: Math.min(b, TOTAL) })),
    xfade: SHOTS.filter((s) => XFADE[s.id]).map((s) => [s.a - XFADE[s.id] / 2, s.a + XFADE[s.id] / 2] as [number, number]),
  },
};
export default video;
