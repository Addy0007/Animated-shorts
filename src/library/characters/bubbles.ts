// Thought clouds, speech bubbles and a light bulb: flat cards that float above heads (billboarded by the engine).
// Canvas 640 x 440 for bubbles (fxThought / fxSpeech), 400 x 400 for fxBulb. Text is `\n`-separated lines.
import { Pen, INK } from "./people";

export type BubbleOpts = { fill?: string; tail?: -1 | 0 | 1; ink?: string };

/** shrink the font until every line fits the box */
const fit = (g: CanvasRenderingContext2D, lines: string[], maxW: number, maxH: number, start = 78) => {
  let px = start;
  for (; px > 26; px -= 2) {
    g.font = `800 ${px}px Arial Rounded MT Bold, Arial Black, Arial`;
    if (Math.max(...lines.map((l) => g.measureText(l).width)) <= maxW && lines.length * px * 1.08 <= maxH) break;
  }
  return px;
};
const textBlock = (g: CanvasRenderingContext2D, lines: string[], cx: number, cy: number, maxW: number, maxH: number, col: string) => {
  const px = fit(g, lines, maxW, maxH);
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = col;
  lines.forEach((l, i) => g.fillText(l, cx, cy + (i - (lines.length - 1) / 2) * px * 1.08));
};

/** thought cloud with a trail of three dots toward the head (tail: -1 left, 0 centre, 1 right) */
export const fxThought = (p: Pen, text: string, o: BubbleOpts = {}) => {
  const g = p.g, ink = o.ink ?? INK, fill = o.fill ?? "#ffffff", tx = (o.tail ?? 0) * 110, cx = 320, cy = 165;
  const shapes: [number, number, number, number][] = [[cx, cy, 235, 112]];
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + 0.2; shapes.push([cx + Math.cos(a) * 218, cy + Math.sin(a) * 92, 64, 56]); }
  shapes.push([cx + tx * 0.62 - 20, 318, 30, 27], [cx + tx * 0.82 - 20, 365, 20, 18], [cx + tx - 20, 405, 12, 11]);
  const draw = (stroke: boolean) => {
    for (const [x, y, rx, ry] of shapes) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); if (stroke) g.stroke(); else g.fill(); }
  };
  g.lineJoin = "round"; g.lineWidth = 17; g.strokeStyle = ink; draw(true);
  g.fillStyle = fill; draw(false);
  textBlock(g, text.split("\n"), cx, cy + 2, 400, 175, ink);
};

/** rounded speech bubble with a pointed tail */
export const fxSpeech = (p: Pen, text: string, o: BubbleOpts = {}) => {
  const g = p.g, ink = o.ink ?? INK, fill = o.fill ?? "#ffffff", tx = 320 + (o.tail ?? 0) * 110;
  const body = () => {
    g.beginPath(); g.roundRect(40, 28, 560, 270, 70);
    g.moveTo(tx - 46, 290); g.lineTo(tx - 6 + (o.tail ?? 0) * 40, 412); g.lineTo(tx + 38, 290);
  };
  g.lineJoin = "round"; g.lineWidth = 17; g.strokeStyle = ink; body(); g.stroke();
  g.fillStyle = fill; body(); g.fill();
  textBlock(g, text.split("\n"), 320, 163, 480, 200, ink);
};

/** idea light bulb (400 x 400) with rays */
export const fxBulb = (p: Pen, glow = 1) => {
  const g = p.g;
  g.lineCap = "round";
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * 0.95 + (i / 8) * Math.PI * 0.9, r0 = 130 + 10 * glow, r1 = r0 + 42 * glow;
    p.line([[200 + Math.cos(a) * r0, 170 + Math.sin(a) * r0], [200 + Math.cos(a) * r1, 170 + Math.sin(a) * r1]], "#ffb703", 14);
  }
  p.line([[170, 318], [230, 318]], INK, 34); p.line([[170, 318], [230, 318]], "#9aa0aa", 20);
  p.line([[178, 348], [222, 348]], INK, 30); p.line([[178, 348], [222, 348]], "#9aa0aa", 16);
  p.ell(200, 170, 98, 108, "#ffe66d", 17);
  p.line([[170, 255], [172, 308]], INK, 12); p.line([[230, 255], [228, 308]], INK, 12);
  p.stroke([[170, 195], [190, 150], [200, 185], [212, 150], [232, 195]], 9, INK);
};
