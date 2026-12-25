// "The Wrong Number That Started Santa Tracking". Video folder made by `npm run new`.
import type { VideoDef } from "../../src/engine/video";
import { scene } from "./scene";
import { SHOTS, XFADE, TOTAL } from "./scene/story";
import words from "./voice/words.json";

const video: VideoDef = {
  slug: "santa-hotline",
  folder: "2026-12-25_santa-hotline",
  title: "The Wrong Number That Started Santa Tracking",
  scene,
  coverFrame: 660,
  words,
  captions: { emphasis: ["1955,", "Santa!", "typo.", "top-secret", "hotline.", "emergencies,", "attack.", "Santa", "Ho", "ho.", "Yes,", "radar", "sleigh.", "seventy", "Millions", "colonel"] },
  qa: {
    shots: SHOTS.map(({ id, a, b }) => ({ id, a, b: Math.min(b, TOTAL) })),
    xfade: SHOTS.filter((s) => XFADE[s.id]).map((s) => [s.a - XFADE[s.id] / 2, s.a + XFADE[s.id] / 2] as [number, number]),
  },
};
export default video;
