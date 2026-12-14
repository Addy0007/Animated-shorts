// Shots on the frame timeline: which shot is live at frame f, and crossfades between shots.
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number; sunAz?: number; sunEl?: number };
/** shorthand: sh(id, firstFrame, endFrame, light, extras) */
export const sh = (id: number, a: number, b: number, light: Light = "day", extra: Partial<ShotDef> = {}): ShotDef => ({ id, a, b, light, tau: (t) => t, ...extra });

/** xfade: shot id -> crossfade length in frames, centred on the shot's first frame */
export const makeTimeline = (shots: ShotDef[], xfade: Record<number, number> = {}) => {
  const shotAt = (f: number) => shots.find((s) => f >= s.a && f < s.b) ?? shots[shots.length - 1];
  const layersAt = (f: number): { id: number; alpha: number }[] => {
    for (const s of shots) {
      const x = xfade[s.id];
      if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
    }
    return [{ id: shotAt(f).id, alpha: 1 }];
  };
  return { shotAt, layersAt };
};
