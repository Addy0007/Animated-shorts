// Cast and props of the night flight: Maya, the man in grey, the note, the hand that finds it, seat belts. First used: seat-14b-1 / -2.
import { INK, IVY, Outfit, Pen } from "./people";

export const MAYA: Outfit = { ...IVY, dress: undefined };
export const GREY: Outfit = { jacket: "#9297aa", pants: "#5c6076", boots: "#1e1c22", hat: "hair", hair: "#2a2430", hairdo: "part", wear: "suit", tie: "#3c3a56", skin: "#f5d6bc" };
const SKIN = "#ffe7c8", ink = (g: CanvasRenderingContext2D, w: number) => { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = g.lineCap = "round"; g.stroke(); };
const rnd = (k: number) => { const v = Math.sin(k * 127.1) * 43758.5; return v - Math.floor(v) - 0.5; };
/** the writer's hand: same wobble for the same words, always */
const scrawl = (g: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, c = "#1d1a2c") => {
  g.font = `900 ${px}px "Marker Felt", "Comic Sans MS", sans-serif`; g.textBaseline = "middle"; g.textAlign = "left"; g.fillStyle = c; const w = [...s].reduce((a, ch) => a + g.measureText(ch).width + px * 0.03, 0); let X = x - w / 2;
  [...s].forEach((ch, i) => { const k = i * 7 + s.length * 13; g.save(); g.translate(X, y + rnd(k) * px * 0.13); g.rotate(rnd(k + 3) * 0.16); g.lineWidth = px * 0.05; g.strokeStyle = c; g.lineJoin = "round"; g.strokeText(ch, 0, 0); g.fillText(ch, 0, 0); g.restore(); X += g.measureText(ch).width + px * 0.03; });
};
/** 1000 x 1200 note held in two hands (sleeve = colour of the sleeves; none = paper only). lines: what it says, `red` = index of the underlined line */
export const fxNote14 = (p: Pen, sleeve?: string, lines = ["THE PERSON", "NEXT TO YOU", "ISN'T A", "PASSENGER."], red = 2, skin = SKIN) => {
  const g = p.g; g.save(); g.beginPath(); g.moveTo(92, 66); g.lineTo(906, 48); g.lineTo(922, 1010); g.lineTo(500, 1030); g.lineTo(78, 1004); g.closePath(); const f = g.createLinearGradient(90, 0, 920, 1000); f.addColorStop(0, "#fffbe8"); f.addColorStop(1, "#f2e2b8"); g.fillStyle = f; g.fill(); ink(g, 20); g.clip();
  g.fillStyle = "rgba(120,90,60,.13)"; g.fillRect(500, 0, 430, 1100); g.fillRect(0, 530, 1000, 500); g.strokeStyle = "rgba(120,90,60,.35)"; g.lineWidth = 6; g.beginPath(); g.moveTo(500, 40); g.lineTo(500, 1040); g.moveTo(70, 530); g.lineTo(930, 530); g.stroke(); g.restore();
  const step = 800 / lines.length; lines.forEach((l, i) => { const y = 100 + step * (i + 0.42), px = Math.min(190, 1300 / l.length); scrawl(g, l, 500, y, px, i === red ? "#c9202c" : "#1d1a2c"); if (i === red) { g.beginPath(); g.moveTo(250, y + px * 0.55); g.quadraticCurveTo(500, y + px * 0.48, 760, y + px * 0.6); g.strokeStyle = "#c9202c"; g.lineWidth = 16; g.lineCap = "round"; g.stroke(); } });
  if (sleeve) for (const s of [-1, 1]) { g.save(); g.translate(500, 0); g.scale(s, 1); // hand behind the paper, thumb in front
    g.beginPath(); g.moveTo(420, 1240); g.lineTo(330, 1090); g.lineTo(470, 1000); g.lineTo(640, 1240); g.closePath(); g.fillStyle = sleeve; g.fill(); ink(g, 20); g.beginPath(); g.ellipse(425, 1010, 92, 82, -0.5, 0, 7); g.fillStyle = skin; g.fill(); ink(g, 18); g.beginPath(); g.ellipse(372, 968, 84, 38, 0.55, 0, 7); g.fill(); ink(g, 18); g.restore(); }
};
/** 200 x 240 the same note, seen from its blank back, for people who hold it */
export const fxNoteBack = (p: Pen) => { const g = p.g; g.beginPath(); g.moveTo(22, 20); g.lineTo(180, 14); g.lineTo(184, 220); g.lineTo(18, 226); g.closePath(); g.fillStyle = "#fff6d8"; g.fill(); ink(g, 13); g.strokeStyle = "rgba(120,90,60,.5)"; g.lineWidth = 6; g.beginPath(); g.moveTo(100, 18); g.lineTo(100, 222); g.moveTo(22, 120); g.lineTo(182, 118); g.stroke(); };
/** 700 x 460 folded note with a strip of tape on it */
export const fxFolded = (p: Pen, tape = true) => { const g = p.g; g.beginPath(); g.moveTo(40, 60); g.lineTo(660, 40); g.lineTo(650, 410); g.lineTo(50, 420); g.closePath(); g.fillStyle = "#fff6d8"; g.fill(); ink(g, 22); g.beginPath(); g.moveTo(44, 62); g.lineTo(350, 250); g.lineTo(656, 44); ink(g, 12); scrawl(g, "READ ME", 350, 335, 116, "#c9202c"); if (tape) { g.fillStyle = "rgba(242,181,60,.92)"; g.fillRect(280, 0, 140, 130); g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(280, 0, 140, 130); } };
/** 700 x 1400 arm that reaches down from above; grip 0 open .. 1 closed. Finger tips near (350, 1300) */
export const fxReach = (p: Pen, sleeve: string, grip = 0) => {
  const g = p.g; g.fillStyle = sleeve; g.beginPath(); g.moveTo(230, -20); g.lineTo(560, -20); g.lineTo(480, 890); g.lineTo(225, 890); g.closePath(); g.fill(); ink(g, 22); g.beginPath(); g.roundRect(205, 850, 295, 90, 34); g.fill(); ink(g, 20); g.fillStyle = SKIN;
  const x = 60 * (1 - grip); g.beginPath(); g.ellipse(200 - x * 0.6, 1130, 42, 105, 0.35 - 0.5 * grip + 0.25, 0, 7); g.fill(); ink(g, 18); g.beginPath(); g.ellipse(352, 1050, 138, 130, 0, 0, 7); g.fill(); ink(g, 20);
  for (const i of [0, 1, 2]) { g.beginPath(); g.ellipse(290 + i * 72 + x * 0.4 * (i - 0.6), 1190 - 34 * grip, 41, 112 - 26 * grip, -0.05 * (i - 1) * (1 - grip), 0, 7); g.fill(); ink(g, 18); } g.beginPath(); g.ellipse(355, 1055, 112, 88, 0, 0, 7); g.fill();
};
/** 1400 x 2600 (fills the frame) seat belt on a lap; u 0 shut .. 1 open (the tongue slides out) */
export const fxBuckle = (p: Pen, coat: string, u = 0) => {
  const g = p.g, d = 210 * u; g.save(); g.fillStyle = coat; g.fillRect(0, 0, 1400, 2600); g.translate(0, 700); g.fillStyle = "rgba(20,10,50,.25)"; g.beginPath(); g.moveTo(-20, 760); g.quadraticCurveTo(700, 640, 1420, 760); g.lineTo(1420, 1900); g.lineTo(-20, 1900); g.fill(); g.beginPath(); g.moveTo(700, 1900); g.lineTo(700, 700); ink(g, 16);
  const strap = (x: number, w: number) => { g.fillStyle = "#3c3a66"; g.fillRect(x, 380, w, 230); g.strokeStyle = INK; g.lineWidth = 22; g.strokeRect(x, 380, w, 230); g.fillStyle = "#5a578c"; g.fillRect(x + 12, 425, w - 24, 18); g.fillRect(x + 12, 548, w - 24, 18); };
  strap(-40, 500); strap(930 + d, 700); g.fillStyle = "#c8cede"; g.beginPath(); g.roundRect(760 + d, 415, 210, 160, 18); g.fill(); ink(g, 20); g.beginPath(); g.roundRect(800 + d, 460, 60, 70, 12); g.fillStyle = "#2a2540"; g.fill();
  const m = g.createLinearGradient(0, 320, 0, 680); m.addColorStop(0, "#fafcff"); m.addColorStop(0.5, "#c4cadc"); m.addColorStop(1, "#8890aa"); g.beginPath(); g.roundRect(410, 320, 440, 350, 48); g.fillStyle = m; g.fill(); ink(g, 26);
  g.save(); g.translate(470, 0); g.scale(1 - 0.55 * u, 1); g.beginPath(); g.roundRect(0, 372, 320, 246, 34); g.fillStyle = u > 0.3 ? "#ffffff" : "#dfe4f0"; g.fill(); ink(g, 20); g.restore(); if (u > 0.3) { g.beginPath(); g.roundRect(650, 390, 150, 210, 20); g.fillStyle = "#2a2540"; g.fill(); } else { g.beginPath(); g.ellipse(630, 495, 62, 40, 0, 0, 7); g.fillStyle = "#e8625a"; g.fill(); ink(g, 14); }
  const v = g.createRadialGradient(630, 495, 200, 630, 495, 1000); v.addColorStop(0, "rgba(8,8,40,.12)"); v.addColorStop(1, "rgba(8,8,40,.88)"); g.fillStyle = v; g.fillRect(-10, -720, 1420, 2700); g.restore(); // the lights are out
};
