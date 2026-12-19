// Floating labels for explainer shots: a tag with big text (600 x 260), a pulsing marker ring (300 x 300), a crowd texture.
import { Pen, INK } from "./people";

/** rounded tag with one or two lines of big text (`\n`), e.g. "1 km", "less than\n1 km³" */
export const fxTag = (p: Pen, text: string, fill = "#fff6d6", fg = INK) => {
  const g = p.g, lines = text.split("\n");
  g.beginPath(); g.roundRect(20, 20, 560, 220, 60);
  g.lineJoin = "round"; g.lineWidth = 18; g.strokeStyle = INK; g.stroke(); g.fillStyle = fill; g.fill();
  let px = 120;
  for (; px > 30; px -= 4) { g.font = `900 ${px}px Arial Black, Arial`; if (Math.max(...lines.map((l) => g.measureText(l).width)) <= 480 && lines.length * px * 1.05 <= 190) break; }
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = fg;
  lines.forEach((l, i) => g.fillText(l, 300, 130 + (i - (lines.length - 1) / 2) * px * 1.05));
};

/** target ring that pulses outward (t 0..1 loops) */
export const fxMark = (p: Pen, t: number, col = "#ff3b3b") => {
  for (let k = 0; k < 2; k++) {
    const u = (t + k * 0.5) % 1, r = 40 + 100 * u, a = (1 - u).toFixed(3);
    p.g.beginPath(); p.g.arc(150, 150, r, 0, Math.PI * 2);
    p.g.lineWidth = 16 * (1 - 0.5 * u); p.g.strokeStyle = col; p.g.globalAlpha = Number(a); p.g.stroke(); p.g.globalAlpha = 1;
  }
  p.g.beginPath(); p.g.arc(150, 150, 20, 0, Math.PI * 2); p.g.fillStyle = col; p.g.fill();
};

/** tiled texture of a packed crowd (heads and shoulders in rows), for solid "everyone" blocks */
export const paintCrowd = (g: CanvasRenderingContext2D, w: number, h: number, rnd: () => number) => {
  const skins = ["#f5c9a0", "#e8b48a", "#c98f63", "#8d5a3c", "#ecd0b6", "#6b4128"], tops = ["#5d7a3a", "#b5653f", "#4a5568", "#8c3b4a", "#2f5f6a", "#c9a227", "#3f7fb5", "#d8587a", "#7b5ac9"];
  const hairs = ["#2a2a2a", "#5a3b2a", "#c9a86a", "#8a4a2a", "#9aa0aa"];
  g.fillStyle = "#3b3f52"; g.fillRect(0, 0, w, h);
  const cell = 28;
  for (let y = h + 10; y > -cell; y -= cell * 0.78) for (let x = -10; x < w + cell; x += cell * 0.9) {
    const cx = x + (rnd() - 0.5) * 6, cy = y + (rnd() - 0.5) * 4;
    g.fillStyle = tops[Math.floor(rnd() * tops.length)]; g.beginPath(); g.ellipse(cx, cy + cell * 0.55, cell * 0.5, cell * 0.42, 0, Math.PI, 0); g.fill();
    g.fillStyle = skins[Math.floor(rnd() * skins.length)]; g.beginPath(); g.arc(cx, cy, cell * 0.3, 0, Math.PI * 2); g.fill();
    g.fillStyle = hairs[Math.floor(rnd() * hairs.length)]; g.beginPath(); g.arc(cx, cy - cell * 0.06, cell * 0.31, Math.PI * 1.05, Math.PI * 1.95); g.fill();
    g.fillStyle = "#241726"; g.fillRect(cx - cell * 0.13, cy - 1, 3, 3); g.fillRect(cx + cell * 0.1, cy - 1, 3, 3);
  }
};
