// "What If All of Humanity Fit in One Box?". Video folder made by `npm run new`.
import type { VideoDef } from "../../src/engine/video";
import { scene } from "./scene";
import { SHOTS, XFADE, TOTAL } from "./scene/story";
import words from "./voice/words.json";

const video: VideoDef = {
  slug: "everyone-in-a-box",
  folder: "2026-12-20_everyone-in-a-box",
  title: "What If All of Humanity Fit in One Box?",
  scene,
  words,
  captions: { emphasis: ["box", "country", "kilometre", "half", "speck", "dust", "armrest"] }, // words that always get the accent colour, e.g. ["lost", "birds"]
  qa: {
    shots: SHOTS.map(({ id, a, b }) => ({ id, a, b: Math.min(b, TOTAL) })),
    xfade: SHOTS.filter((s) => XFADE[s.id]).map((s) => [s.a - XFADE[s.id] / 2, s.a + XFADE[s.id] / 2] as [number, number]),
  },
};
export default video;
