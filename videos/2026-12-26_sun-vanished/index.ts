// "What If the Sun Vanished Right Now?". Video folder made by `npm run new`.
import type { VideoDef } from "../../src/engine/video";
import { scene } from "./scene";
import { SHOTS, XFADE, TOTAL } from "./scene/story";
import words from "./voice/words.json";

const video: VideoDef = {
  slug: "sun-vanished",
  folder: "2026-12-26_sun-vanished",
  title: "What If the Sun Vanished Right Now?",
  scene,
  coverFrame: 674,
  words,
  captions: { emphasis: ["sun", "vanished.", "eight", "twenty", "Click.", "moon.", "borrowing", "thirty", "freezing.", "seventy.", "never", "eight", "old."] }, // words that always get the accent colour, e.g. ["lost", "birds"]
  qa: {
    shots: SHOTS.map(({ id, a, b }) => ({ id, a, b: Math.min(b, TOTAL) })),
    xfade: SHOTS.filter((s) => XFADE[s.id]).map((s) => [s.a - XFADE[s.id] / 2, s.a + XFADE[s.id] / 2] as [number, number]),
  },
};
export default video;
