// Camera transitions hidden in motion blur, and the list of frames that need blur. A transition belongs to the shot it leads
// INTO: { 4: { kind: "whip", dir: 1 } } joins shots 3 and 4. Use 3-5 per video, each with a reason (LOOK there, go INTO this,
// time jumps); plain cuts do the rest.
import type { Cam } from "./camera";
import { FPS } from "./format";
import { V3, clamp01 } from "./math";
import type { ShotDef } from "./timeline";

/** whip = fast pan sideways (dir 1 right, -1 left) · drop = fast tilt (1 down, -1 up) · into = dive into the picture and out
 *  of the next one · pull = the reverse · roll = quarter spin */
export type Trans = { kind: "whip" | "drop" | "into" | "pull" | "roll"; dir?: 1 | -1; amount?: number };
export type BlurAt = (f: number) => number;
const OUT = 6, IN = 7;

export const makeTransitions = (camAt: (id: number, f: number) => Cam, shots: ShotDef[], list: Record<number, Trans>, fast: [number, number][] = []) => {
  const apply = (c: Cam, tr: Trans, k: number, out: boolean): Cam => {
    const s = (tr.dir ?? 1) * (out ? 1 : -1) * k, A = tr.amount ?? 1;
    const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
    if (tr.kind === "whip") { const a = -s * 0.75 * A, C = Math.cos(a), S = Math.sin(a); return { ...c, look: [c.pos[0] + d[0] * C + d[2] * S, c.look[1], c.pos[2] - d[0] * S + d[2] * C] }; }
    if (tr.kind === "drop") return { ...c, look: [c.look[0], c.look[1] - s * 0.8 * A * Math.hypot(...d), c.look[2]] };
    if (tr.kind === "roll") return { ...c, roll: c.roll + s * 0.9 * A };
    const z = tr.kind === "into" ? (out ? 1 - 0.68 * k * A : 1 + 0.7 * k * A) : out ? 1 + 0.7 * k * A : 1 - 0.68 * k * A;
    return { ...c, fov: Math.min(100, (360 / Math.PI) * Math.atan(Math.tan((c.fov * Math.PI) / 360) * Math.max(0.12, z))) };
  };
  const cam = (id: number, f: number): Cam => {
    let c = camAt(id, f);
    const n = shots.findIndex((s) => s.id === id), here = shots[n], next = shots[n + 1];
    if (next && list[next.id]) { const u = clamp01((f - (here.b - OUT)) / OUT); if (u > 0) c = apply(c, list[next.id], u ** 3, true); }
    if (list[id]) { const u = clamp01((f - here.a) / IN); if (u < 1) c = apply(c, list[id], (1 - u) ** 3, false); }
    return c;
  };
  /** sub-frames to blend at frame f (1 = none). `fast` = extra windows in seconds for quick actions */
  const blurAt: BlurAt = (f) => {
    for (const s of shots) if (list[s.id] && f >= s.a - 3 && f < s.a + 3) return Math.abs(f - s.a + 0.5) < 1.6 ? 20 : 10;
    for (const [a, b] of fast) if (f >= a * FPS && f <= b * FPS) return 8;
    return 1;
  };
  return { camAt: cam, blurAt };
};
