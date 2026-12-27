// "What If Your Watch Was Your Life? (Part 1)". Video folder made by `npm run new`.
import type { VideoDef } from "../../src/engine/video";
import { scene } from "./scene";
import { SHOTS, XFADE, TOTAL } from "./scene/story";
import words from "./voice/words.json";

const video: VideoDef = {
  slug: "life-watch-1",
  folder: "2026-12-28_life-watch-1",
  title: "What If Your Watch Was Your Life? (Part 1)",
  scene,
  words,
  captions: { emphasis: ["zero", "nine", "hundred", "breathing", "crime"] },
  coverFrame: 1055, // words that always get the accent colour, e.g. ["lost", "birds"]
  qa: {
    shots: SHOTS.map(({ id, a, b }) => ({ id, a, b: Math.min(b, TOTAL) })),
    xfade: SHOTS.filter((s) => XFADE[s.id]).map((s) => [s.a - XFADE[s.id] / 2, s.a + XFADE[s.id] / 2] as [number, number]),
  },
};
export default video;
