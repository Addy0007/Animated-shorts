// "Never Steal From a Sleeping Man (Part 2)". Video folder made by `npm run new`.
import type { VideoDef } from "../../src/engine/video";
import { scene } from "./scene";
import { SHOTS, XFADE, TOTAL } from "./scene/story";
import words from "./voice/words.json";

const video: VideoDef = {
  slug: "life-watch-2",
  folder: "2026-12-29_life-watch-2",
  title: "Never Steal From a Sleeping Man (Part 2)",
  scene,
  words,
  captions: { emphasis: ["zero", "hundred", "bait", "enough", "crime"] },
  coverFrame: 142, // words that always get the accent colour, e.g. ["lost", "birds"]
  qa: {
    shots: SHOTS.map(({ id, a, b }) => ({ id, a, b: Math.min(b, TOTAL) })),
    xfade: SHOTS.filter((s) => XFADE[s.id]).map((s) => [s.a - XFADE[s.id] / 2, s.a + XFADE[s.id] / 2] as [number, number]),
  },
};
export default video;
