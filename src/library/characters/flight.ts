// Cast and props of the night flight: Maya, the man in grey, the note, the hand that finds it, seat belts. First used: seat-14b-1 / -2.
import * as THREE from "three";
import type { Stage } from "../../engine/cards";
import { pin } from "../environments/depth";
import { fxEyesDark } from "./cosmos";
import { INK, IVY, Outfit, Pen } from "./people";
import type { CamX } from "./watches";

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

/** turn the person that was just placed into a silhouette with moonlight on one edge (from the right, `side` -1 = left). */
export const silhouette = (out: Stage, side = 1, dark = "8,10,46", rim = "92,132,255") => {
  const p = out.places[out.places.length - 1], draw = p.draw; p.key = `sil${side}${dark}|${p.key}`;
  p.draw = (q) => { draw(q); const g = q.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const w = g.canvas.width, h = g.canvas.height, body = document.createElement("canvas"); body.width = w; body.height = h; const b = body.getContext("2d")!; b.drawImage(g.canvas, 0, 0); // inner shape = the drawing pushed away from the light
    g.globalCompositeOperation = "source-atop"; g.fillStyle = `rgba(${rim},.95)`; g.fillRect(0, 0, w, h); b.globalCompositeOperation = "source-in"; b.fillStyle = `rgb(${dark})`; b.fillRect(0, 0, w, h); g.globalAlpha = 1; g.drawImage(body, -side * w * 0.012, h * 0.004); g.restore(); };
  return p;
};
/** white eyes on the head of a placed person, in front of everything. lid 0 open .. 1 shut, look -1..1 */
export const eyesOn = (out: Stage, cam: CamX, p: Stage["places"][number], lid = 0, look = 0, size = 0.62) => {
  const [hx, hy] = p.head ?? [300, 300], v = new THREE.Vector3(p.x, p.y + (975 - hy) * 0.00216, p.z).addScaledVector(cam.right, (hx - 300) * 0.00216).sub(cam.pos), z = v.dot(cam.fwd), T = Math.tan((cam.fov * Math.PI) / 360) * z, k = Math.round(look * 8) / 8;
  pin(out, cam, `eye|${lid}|${k}`, 400, 200, (q) => fxEyesDark(q, lid, [k, 0]), (v.dot(cam.right) + 0.05 * look) / (T * 0.5625), v.dot(cam.up) / T, size / (2 * T * 0.5625));
};
// ---------------- part 2 ----------------
/** the Ghost: the pilot. Only ever shown as a silhouette */
export const PILOT: Outfit = { jacket: "#2c3564", pants: "#252c50", boots: "#1e1c22", hat: "peaked", cap: "#f4f0fa", buttons: "#f2c84a", wear: "tunic", hair: "#2a2430" };
const say = (g: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, c: string, max = 9e3) => { g.font = `900 ${px}px "Arial Black", Arial`; const w = g.measureText(s).width; if (w > max) g.font = `900 ${(px * max) / w}px "Arial Black", Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = c; g.fillText(s, x, y); };
const box = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, c: string | CanvasGradient, k = 20) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = c; g.fill(); if (k) ink(g, k); };
/** 600 x 700 agent badge in a leather wallet */
export const fxBadge = (p: Pen, leather = "#5a3a2c") => { const g = p.g; box(g, 40, 30, 520, 640, 50, leather, 24); g.beginPath(); for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8 - Math.PI / 2, r = i % 2 ? 150 : 215; g.lineTo(300 + r * Math.cos(a), 285 + r * Math.sin(a)); } g.closePath(); const m = g.createLinearGradient(100, 80, 500, 500); m.addColorStop(0, "#fff2b0"); m.addColorStop(0.5, "#f2c84a"); m.addColorStop(1, "#c88a24"); g.fillStyle = m; g.fill(); ink(g, 18); g.beginPath(); g.arc(300, 285, 98, 0, 7); g.fillStyle = "#2c3564"; g.fill(); ink(g, 14); g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, r = i % 2 ? 32 : 74; g.lineTo(300 + r * Math.cos(a), 285 + r * Math.sin(a)); } g.closePath(); g.fillStyle = "#fff6d8"; g.fill(); box(g, 85, 520, 430, 112, 20, "#fff6d8", 14); say(g, "AGENT", 300, 580, 88, "#c9202c"); };
/** 1000 x 1250 wanted poster of somebody nobody has seen; q 0..1 = the question mark pops */
export const fxWanted = (p: Pen, q = 1) => { const g = p.g; box(g, 50, 40, 900, 1170, 14, "#f4e2b4", 24); g.strokeStyle = "#8a5a34"; g.lineWidth = 10; g.strokeRect(88, 78, 824, 1094); say(g, "WANTED", 500, 185, 170, "#3a2418", 780); box(g, 190, 300, 620, 620, 10, "#c8b088", 18); g.save(); g.beginPath(); g.rect(199, 309, 602, 602); g.clip(); g.fillStyle = "#1d1a3a"; g.beginPath(); g.ellipse(500, 560, 150, 175, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(500, 960, 290, 240, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(500, 470, 235, 38, 0, 0, 7); g.fill(); g.beginPath(); g.roundRect(370, 335, 260, 140, 40); g.fill(); g.restore();
  if (q > 0) { g.save(); g.translate(500, 590); g.scale(q, q); g.font = `900 300px "Arial Black", Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 34; g.strokeStyle = INK; g.lineJoin = "round"; g.strokeText("?", 0, 0); g.fillStyle = "#ff4a4a"; g.fillText("?", 0, 0); g.restore(); } say(g, "THE GHOST", 500, 1040, 150, "#c9202c", 760); };
/** 700 x 1250 phone with a secret message */
export const fxTip = (p: Pen, lines = ["THE GHOST", "IS ON", "FLIGHT 14"], c = "#e8625a") => { const g = p.g; box(g, 40, 30, 620, 1190, 90, "#2a2540", 26); box(g, 84, 100, 532, 1050, 44, "#cfe0ff", 0); g.fillStyle = c; g.fillRect(84, 200, 532, 130); say(g, "SECRET TIP", 350, 268, 82, "#fff", 480); box(g, 120, 400, 460, 430, 50, "#ffffff", 14); lines.forEach((l, i) => say(g, l, 350, 490 + i * 125, 96, i === 0 ? "#c9202c" : "#241726", 400)); say(g, "from: a friend", 350, 910, 50, "#4a4468"); for (const [x, y, r] of [[350, 1040, 34]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = "#4a4468"; g.fill(); } };
/** 1400 x 2600 (fills the frame) ceiling loudspeaker; on = lamp and sound rings, ph = phase of the rings */
export const fxSpeaker = (p: Pen, on = 0, ph = 0) => { const g = p.g, bg = g.createLinearGradient(0, 0, 0, 2600); bg.addColorStop(0, "#cfc4e4"); bg.addColorStop(1, "#8a7cb4"); g.fillStyle = bg; g.fillRect(0, 0, 1400, 2600); g.strokeStyle = "rgba(36,23,38,.45)"; g.lineWidth = 10; for (const y of [330, 1960]) { g.beginPath(); g.moveTo(0, y); g.lineTo(1400, y); g.stroke(); }
  if (on) for (let i = 0; i < 3; i++) { const u = (ph + i / 3) % 1; g.beginPath(); g.arc(700, 1010, 470 + 330 * u, 0, 7); g.strokeStyle = `rgba(255,210,58,${(0.85 * (1 - u)).toFixed(2)})`; g.lineWidth = 26; g.stroke(); }
  box(g, 190, 430, 1020, 1330, 120, "#f4eef8", 28); g.beginPath(); g.arc(700, 1010, 400, 0, 7); g.fillStyle = "#4a4468"; g.fill(); ink(g, 26); g.fillStyle = "#1d1a2c"; for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) if (i * i + j * j < 46) { g.beginPath(); g.arc(700 + i * 50, 1010 + j * 50, 15, 0, 7); g.fill(); }
  g.beginPath(); g.arc(700, 520, 42, 0, 7); g.fillStyle = on ? "#ffd23a" : "#8a7a5a"; if (on) { g.shadowColor = "#ffd23a"; g.shadowBlur = 60; } g.fill(); g.shadowBlur = 0; ink(g, 16); box(g, 330, 1500, 740, 170, 40, "#2c3564", 18); say(g, "CAPTAIN", 700, 1588, 118, "#ffd23a", 640); };
/** 900 x 640 tape player; ph turns the reels, on = red lamp */
export const fxTape = (p: Pen, ph = 0, on = true) => { const g = p.g; g.beginPath(); g.moveTo(230, 70); g.quadraticCurveTo(450, -40, 670, 70); ink(g, 34); box(g, 40, 70, 820, 530, 60, "#e8625a", 26); box(g, 90, 120, 720, 290, 34, "#3c3a56", 20); for (const x of [290, 610]) { g.beginPath(); g.arc(x, 265, 104, 0, 7); g.fillStyle = "#fff3d8"; g.fill(); ink(g, 16); g.fillStyle = INK; for (let i = 0; i < 3; i++) { const a = ph * 6.283 + (i * 6.283) / 3; g.beginPath(); g.arc(x + 58 * Math.cos(a), 265 + 58 * Math.sin(a), 24, 0, 7); g.fill(); } g.beginPath(); g.arc(x, 265, 22, 0, 7); g.fill(); } for (let i = 0; i < 4; i++) box(g, 110 + i * 110, 460, 88, 86, 14, i === 1 ? "#ffd23a" : "#f4eef8", 14); g.beginPath(); g.arc(720, 503, 34, 0, 7); g.fillStyle = on ? "#ff2a3a" : "#5a2430"; g.shadowColor = "#ff2a3a"; g.shadowBlur = on ? 40 : 0; g.fill(); g.shadowBlur = 0; ink(g, 12); };
/** 1200 x 1300 parachute, lines meet at (600, 1240) */
export const fxChute = (p: Pen) => { const g = p.g; for (const x of [60, 330, 600, 870, 1140]) { g.beginPath(); g.moveTo(x, 560); g.lineTo(600, 1240); ink(g, 9); } const C = ["#e8625a", "#fff3d8", "#e8625a", "#fff3d8", "#e8625a"]; const X = [40, 264, 488, 712, 936, 1160]; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(600, 60); g.quadraticCurveTo(X[i] + (i < 2.5 ? -20 : 60), 160, X[i], 560); g.quadraticCurveTo((X[i] + X[i + 1]) / 2, 470, X[i + 1], 560); g.quadraticCurveTo(X[i + 1] + (i + 1 < 2.5 ? -20 : 60), 160, 600, 60); g.closePath(); g.fillStyle = C[i]; g.fill(); ink(g, 18); } };
/** 220 x 280 loose sheet blown about */
export const fxSheetFly = (p: Pen) => { const g = p.g; g.beginPath(); g.moveTo(20, 40); g.quadraticCurveTo(110, 0, 200, 40); g.lineTo(190, 250); g.quadraticCurveTo(100, 215, 25, 255); g.closePath(); g.fillStyle = "#fffbe8"; g.fill(); ink(g, 13); g.strokeStyle = "rgba(80,70,120,.5)"; g.lineWidth = 9; for (const y of [90, 130, 170]) { g.beginPath(); g.moveTo(52, y); g.lineTo(165, y - 6); g.stroke(); } };
