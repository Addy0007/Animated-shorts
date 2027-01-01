// "He Stayed Awake for 11 Days". Video folder made by `npm run new`.
import type { VideoDef } from "../../src/engine/video";
import { scene } from "./scene";
import { SHOTS, XFADE, TOTAL } from "./scene/story";
import words from "./voice/words.json";

const video: VideoDef = {
  slug: "eleven-days-awake",
  folder: "2027-01-01_eleven-days-awake",
  title: "He Stayed Awake for 11 Days",
  scene,
  words,
  captions: { emphasis: ["eleven", "ten", "wins", "sevens", "forgot", "fifteen"] }, // words that always get the accent colour, e.g. ["lost", "birds"]
  qa: {
    shots: SHOTS.map(({ id, a, b }) => ({ id, a, b: Math.min(b, TOTAL) })),
    xfade: SHOTS.filter((s) => XFADE[s.id]).map((s) => [s.a - XFADE[s.id] / 2, s.a + XFADE[s.id] / 2] as [number, number]),
  },
};
export default video;
