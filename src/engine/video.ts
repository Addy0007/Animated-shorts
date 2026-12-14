// The contract between a video folder (videos/<date>_<slug>/index.ts) and the project. Root.tsx registers, per video:
//   <slug>           the 3D picture only (rendered once, slow)
//   <slug>-captions  the caption layer only (transparent, fast)
//   <slug>-preview   picture + captions together (studio preview / quick checks)
import type { SceneDef } from "./Renderer";
import type { Word, CaptionStyle } from "./Captions";

export type VideoDef = {
  slug: string;            // composition id: lower-case letters, digits, hyphens (e.g. "emu-war")
  folder: string;          // videos/<folder>
  title: string;
  scene: SceneDef;
  words: Word[];           // voice/words.json
  captions?: CaptionStyle | false;
  /** frame used for the thumbnail / cover (default: a third in) */
  coverFrame?: number;
  /** QA hints for tools/short_qa.py: shot ranges, crossfades, flash, planned cuts and kicks */
  qa?: { shots: { id: number; a: number; b: number }[]; xfade?: [number, number][]; flash?: [number, number]; planned?: [number, number][] };
};
