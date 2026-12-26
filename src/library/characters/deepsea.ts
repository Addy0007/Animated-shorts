// Deep-sea vent party: round microbe critters with wobbling whiskers and tube worms with red plumes. First used: sun-vanished.
import { Pen, INK } from "./people";
type P2 = [number, number];
export type CritterMood = "happy" | "smile" | "puzzled";
/** 500 x 500 round critter; ph = dance phase (whiskers + arms), talk 0..1 opens the mouth */
export const critter = (p: Pen, c = "#ff8ac0", ph = 0, mood: CritterMood = "happy", look = 0, lid = 0, talk = 0) => {
  const g = p.g;
  for (let i = 0; i < 9; i++) { const a = Math.PI * (1.08 + 0.84 * (i / 8)), w = 16 * Math.sin(ph * 6.283 + i * 0.9), x = 250 + Math.cos(a) * 140, y = 270 + Math.sin(a) * 130; p.stroke([[x, y], [x + Math.cos(a) * 34 + w * 0.4, y + Math.sin(a) * 34], [x + Math.cos(a) * 60 + w, y + Math.sin(a) * 58]], 11, INK); p.dot(x + Math.cos(a) * 62 + w, y + Math.sin(a) * 60, 11, "#fff0a0"); }
  const arm = 60 * Math.sin(ph * 6.283); for (const s of [-1, 1]) { const e: P2 = [250 + s * 212, 250 - s * arm - 40]; p.stroke([[250 + s * 130, 290], [250 + s * 185, 300], e], 17, INK); p.dot(e[0], e[1], 17, INK); p.dot(e[0], e[1], 10, c); }
  p.ell(250, 280, 152, 140, c, 0); const gr = g.createRadialGradient(200, 220, 20, 250, 280, 160); gr.addColorStop(0, "rgba(255,255,255,.65)"); gr.addColorStop(0.5, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(60,10,90,.35)"); g.beginPath(); g.ellipse(250, 280, 152, 140, 0, 0, 7); g.fillStyle = gr; g.fill(); g.lineWidth = 15; g.strokeStyle = INK; g.stroke();
  for (const s of [-1, 1]) { p.ell(250 + s * 105, 318, 24, 15, "rgba(255,80,110,.55)", 0); const x = 250 + s * 56;
    if (mood === "happy") p.arc(x, 272, 26, 24, 200, 340, 12); else if (lid > 0.7) p.stroke([[x - 26, 262], [x + 26, 262]], 11); else { p.ell(x, 260, 33, 36, "#ffffff", 9); p.dot(x + look * 13, 263, 15); }
    if (mood === "puzzled") p.stroke([[x - 26, 208 - (s > 0 ? 16 : 0)], [x + 26, 208 - (s > 0 ? 24 : 2)]], 12); }
  if (talk > 0.08) p.ell(250, 338, 26, 6 + 26 * talk, "#5a1e28", 9); else if (mood === "puzzled") p.arc(262, 352, 22, 12, 200, 340, 11); else p.arc(250, 318, 42, 32, 15, 165, 12);
};
/** tube worm 200 x 600, base at the bottom; sway -1..1, out 0..1 = plume out of the tube */
export const tubeWorm = (p: Pen, sway = 0, out = 1) => {
  const top: P2 = [100 + 26 * sway, 250], q: P2[] = []; for (let i = 0; i <= 12; i++) { const u = i / 12; q.push([100 + 26 * sway * (1 - u) ** 2, 250 + 340 * u]); }
  for (let i = -3; i <= 3; i++) p.stroke([top, [top[0] + i * 13, top[1] - 70 * out], [top[0] + i * 21 + 16 * sway, top[1] - 150 * out]], 22, INK); for (let i = -3; i <= 3; i++) p.stroke([top, [top[0] + i * 13, top[1] - 70 * out], [top[0] + i * 21 + 16 * sway, top[1] - 150 * out]], 11, i % 2 ? "#ff5a4a" : "#d8323a");
  p.stroke(q, 62, INK); p.stroke(q, 44, "#f4ead8"); for (let i = 2; i < 12; i += 2) p.stroke([[q[i][0] - 18, q[i][1]], [q[i][0] + 18, q[i][1]]], 5, "#c8b498");
};
/** glowing jellyfish, 300 x 500 (soft card); ph = pulse phase 0..1 */
export const jelly = (p: Pen, c = "#8fe8ff", ph = 0) => {
  const g = p.g, s = 1 + 0.12 * Math.sin(ph * 6.283), w = 95 * s, h = 90 / s;
  for (let i = 0; i < 5; i++) { const x = 150 + (i - 2) * 34 * s, q: P2[] = []; for (let k = 0; k <= 8; k++) q.push([x + 13 * Math.sin(ph * 6.283 + k * 0.9 + i), 170 + k * (i % 2 ? 24 : 34)]); p.stroke(q, 13, INK); p.stroke(q, 6, c); }
  g.beginPath(); g.moveTo(150 - w, 175); g.bezierCurveTo(150 - w, 175 - h * 1.6, 150 + w, 175 - h * 1.6, 150 + w, 175); g.quadraticCurveTo(150, 200, 150 - w, 175); g.closePath(); const q = g.createLinearGradient(0, 60, 0, 190); q.addColorStop(0, "#ffffff"); q.addColorStop(0.5, c); q.addColorStop(1, c); g.fillStyle = q; g.fill(); g.lineWidth = 12; g.lineJoin = "round"; g.strokeStyle = INK; g.stroke();
  for (const e of [-1, 1]) p.dot(150 + e * 30, 146, 9); p.arc(150, 150, 12, 10, 20, 160, 6);
};
