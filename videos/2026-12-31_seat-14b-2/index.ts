// "Seat 14A Got the Same Note (Part 2)". Video folder made by `npm run new`.
import type { VideoDef } from "../../src/engine/video";
import { scene } from "./scene";
import { SHOTS, XFADE, TOTAL } from "./scene/story";
import words from "./voice/words.json";

const video: VideoDef = {
  slug: "seat-14b-2",
  folder: "2026-12-31_seat-14b-2",
  title: "Seat 14A Got the Same Note (Part 2)",
  scene,
  words,
  captions: { emphasis: ["ghost.", "same", "invited", "hope"] },
  coverFrame: 300,
  qa: {
    shots: SHOTS.map(({ id, a, b }) => ({ id, a, b: Math.min(b, TOTAL) })),
    xfade: SHOTS.filter((s) => XFADE[s.id]).map((s) => [s.a - XFADE[s.id] / 2, s.a + XFADE[s.id] / 2] as [number, number]),
  },
};
export default video;
