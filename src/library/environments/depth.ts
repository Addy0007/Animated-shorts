// Depth and focus: a soft dark veil BEHIND the hero (calms a busy set so the character pops) and blurred objects in FRONT of
// the lens (foreground layer). Both are effect cards: push them into the stage of a shot.
import * as THREE from "three";
import type { Stage } from "../../engine/cards";
import { Pen } from "../characters/people";

type Basis = { pos: THREE.Vector3; right: THREE.Vector3; up: THREE.Vector3; fwd: THREE.Vector3; fov: number };
type V3 = [number, number, number];

/** veil behind the hero at `at` (chest height): clear in the middle, dark at the edges. k 0.6 light .. 0.9 strong (blended in linear light, so it looks softer than the number) */
export const focusVeil = (out: Stage, cam: Basis, at: V3, k = 0.8, col = "18,14,44", behind = 0.45, clear = 0.14) => {
  const p = new THREE.Vector3(...at).addScaledVector(cam.fwd, behind), d = p.distanceTo(cam.pos), h = 2.3 * d * Math.tan((cam.fov * Math.PI) / 360);
  // the card is much wider than the frame, so its edges stay off screen when the hero stands to one side
  out.fx.push({ key: `veil|${col}|${k}|${clear}`, cw: 512, ch: 384, x: p.x, y: p.y, z: p.z, w: h * 1.6, h: h * 1.2, soft: true, draw: (pen) => {
    const g = pen.g; g.save(); g.translate(256, 182); g.scale(0.62, 1); const r = g.createRadialGradient(0, 0, 384 * clear, 0, 0, 170);
    r.addColorStop(0, `rgba(${col},0)`); r.addColorStop(0.4, `rgba(${col},${(k * 0.72).toFixed(3)})`); r.addColorStop(1, `rgba(${col},${k})`); g.fillStyle = r; g.fillRect(-600, -300, 1200, 700); g.restore();
    const v = g.createLinearGradient(0, 200, 0, 290); v.addColorStop(0, "rgba(0,0,0,1)"); v.addColorStop(1, "rgba(0,0,0,0)"); // gone before it meets the floor
    g.globalCompositeOperation = "destination-in"; g.fillStyle = v; g.fillRect(0, 0, 512, 384); g.globalCompositeOperation = "source-over";
  } });
};

export type FgKind = "leaves" | "pine" | "cable" | "shoulder" | "blob";
/** out-of-focus foreground object at the edge of the frame. u, v = position in the frame (-1..1), size = part of the frame
 *  width. It slides `par` times faster than the picture as the camera moves, which is what makes the depth readable. */
export const foreground = (out: Stage, cam: Basis, kind: FgKind, u: number, v: number, size = 0.7, col = "#1c1838", anchor?: V3, par = 0.5, rot = 0) => {
  const d = 0.9, hh = d * Math.tan((cam.fov * Math.PI) / 360), hw = (hh * 9) / 16;
  if (anchor) { const a = new THREE.Vector3(...anchor).sub(cam.pos), z = Math.max(0.3, a.dot(cam.fwd)), T = Math.tan((cam.fov * Math.PI) / 360); u += (par * a.dot(cam.right)) / (z * T * 0.5625); v += (par * a.dot(cam.up)) / (z * T); }
  const p = cam.pos.clone().addScaledVector(cam.fwd, d).addScaledVector(cam.right, u * hw).addScaledVector(cam.up, v * hh), w = size * 2 * hw;
  out.fx.push({ key: `fg|${kind}|${col}`, cw: 400, ch: 400, draw: (pen) => fxFg(pen, kind, col), x: p.x, y: p.y, z: p.z, w, h: w, rot, soft: true });
};
const fxFg = (p: Pen, kind: FgKind, col: string) => {
  const g = p.g; g.save(); g.filter = "blur(11px)"; g.fillStyle = col; g.strokeStyle = col; g.lineCap = "round";
  if (kind === "blob") { g.beginPath(); g.ellipse(200, 200, 140, 140, 0, 0, 7); g.fill(); }
  if (kind === "shoulder") { g.beginPath(); g.ellipse(200, 130, 78, 84, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(200, 370, 150, 165, 0, 0, 7); g.fill(); }
  if (kind === "cable") { g.lineWidth = 26; g.beginPath(); g.moveTo(-10, 90); g.quadraticCurveTo(200, 330, 410, 110); g.stroke(); }
  if (kind === "leaves" || kind === "pine") for (let i = 0; i < 11; i++) {
    const a = -1.25 + i * 0.25, l = 190 + 50 * Math.sin(i * 2.3), pine = kind === "pine"; g.save(); g.translate(200, 350); g.rotate(a);
    g.beginPath(); g.ellipse(0, -l / 2, pine ? 11 : 30, l / 2, 0, 0, 7); g.fill(); g.restore();
  }
  g.restore();
};

/** lettering or an icon pinned to the frame: u, v in -1..1, size = part of the frame width. Always use this for on-screen text: it sits
 *  0.5 m from the lens, where the lens blur is switched off (HUD in post/lensblur.ts), so it can never go soft. */
export const pin = (out: Stage, cam: Basis, key: string, cw: number, ch: number, draw: (p: Pen) => void, u: number, v: number, size: number, rot = 0) => {
  const d = 0.5, hh = d * Math.tan((cam.fov * Math.PI) / 360), hw = hh * 0.5625, p = cam.pos.clone().addScaledVector(cam.fwd, d).addScaledVector(cam.right, u * hw).addScaledVector(cam.up, v * hh), w = size * 2 * hw;
  out.fx.push({ key, cw, ch, draw, x: p.x, y: p.y, z: p.z, w, h: (w * ch) / cw, rot });
};
