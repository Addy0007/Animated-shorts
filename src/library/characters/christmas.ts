// Christmas cast: flying reindeer, Santa's sleigh, gift boxes, heat glow. First used: santa-one-night.
// Santa himself is an outfit (SANTA in people.ts: hat "santa" + beard).
import { Pen, INK, blobPts, thickAngle, mul, shade } from "./people";

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const DEF_LIGHT = rad(-120);
const FUR = "#9a6a44", BELLY = "#ecdcc0", ANTLER = "#d9b98a";

export type DeerOpts = {
  /** gallop phase 0..1 (legs swing) */ phase?: number;
  /** 0..1: fur turns orange-hot (meteor) */ heat?: number;
  /** 0..1: covered in soot after the burn */ soot?: number;
  /** red nose (the lead one) */ nose?: boolean;
  /** eye: "open" | "shock" | "dazed" */ eye?: "open" | "shock" | "dazed";
  light?: number;
};

/** flying reindeer, side view facing right, on a 1000 x 700 canvas (feet ~y 620) */
export const reindeer = (p: Pen, o: DeerOpts = {}) => {
  const { phase = 0, heat = 0, soot = 0, nose = false, eye = "open", light = DEF_LIGHT } = o;
  const thick = thickAngle(light), ow = 11, sw = Math.sin(phase * Math.PI * 2);
  const hot = (c: string) => mix3(c, "#ff8a2a", heat * 0.85, "#3a3236", soot * 0.8);
  const fur = hot(FUR), belly = hot(BELLY), leg = hot(shade(FUR, 0.8));
  // legs: front pair reaching forward, hind pair kicked back (flying gallop)
  const legPair = (hip: P2, dir: number, k: number) => {
    for (const s of [0, 1]) {
      const a = rad(dir * (48 + 18 * sw * (s ? -1 : 1)) + k);
      const knee: P2 = [hip[0] + Math.sin(a) * 95, hip[1] + Math.cos(a) * 95];
      const foot: P2 = [knee[0] + Math.sin(a + rad(dir * 30)) * 85, knee[1] + Math.cos(a + rad(dir * 30)) * 85];
      p.stroke([hip, knee, foot], 34 + ow, INK); p.stroke([hip, knee, foot], 34, s ? shade(leg, 0.85) : leg);
      p.ell(foot[0], foot[1], 18, 12, "#2e2a2c", 5);
    }
  };
  legPair([620, 420], 1, 0);
  legPair([350, 420], -1, 0);
  // tail
  p.ell(225, 330, 34, 22, belly, ow, 0, 360, -30);
  // body
  const body = blobPts(480, 380, { a: 240, b: 118, nTop: 2.1, nBot: 1.9, egg: 0.04, asym: 0.06, rot: rad(-4), noise: 0.01, seed: 7 });
  p.shadedFill(body, fur, mul(fur, [0.7, 0.68, 0.78]), light, 240);
  p.clip(body, () => p.ell(500, 470, 210, 60, belly, 0));
  p.inkRing(body, ow, thick);
  // neck + head
  const neck: P2[] = [[640, 330], [720, 200], [790, 230], [720, 380]];
  p.poly(neck, fur, ow);
  const hc: P2 = [800, 190];
  // antlers (behind the head)
  for (const [dx, k] of [[-30, 0.9], [10, 1]] as [number, number][]) {
    const c = k < 1 ? shade(ANTLER, 0.85) : ANTLER, b: P2 = [hc[0] + dx, hc[1] - 50];
    const top: P2 = [b[0] - 60, b[1] - 120];
    p.stroke([b, [b[0] - 20, b[1] - 60], top], 16 + ow, INK); p.stroke([b, [b[0] - 20, b[1] - 60], top], 16, c);
    for (const [t, len] of [[0.35, 55], [0.7, 45]] as [number, number][]) {
      const q: P2 = [b[0] - 20 * t * 2 - 10, b[1] - 120 * t];
      p.stroke([q, [q[0] + len * 0.6, q[1] - len]], 13 + ow, INK); p.stroke([q, [q[0] + len * 0.6, q[1] - len]], 13, c);
    }
  }
  p.ell(hc[0] - 40, hc[1] - 30, 22, 36, shade(fur, 0.9), ow, 0, 360, -40); // ear
  const hp = blobPts(hc[0], hc[1], { a: 78, b: 58, nTop: 2, nBot: 2.2, egg: -0.05, asym: 0.25, rot: rad(8), noise: 0.01, seed: 11 });
  p.shadedFill(hp, fur, mul(fur, [0.7, 0.68, 0.78]), light, 78);
  p.inkRing(hp, ow, thick);
  p.ell(hc[0] + 62, hc[1] + 20, 34, 26, belly, ow * 0.7); // muzzle
  p.ell(hc[0] + 90, hc[1] + 12, 16, 14, nose ? "#e8343c" : "#2e2a2c", 5);
  if (nose && soot < 0.5) p.ell(hc[0] + 86, hc[1] + 8, 5, 4, "#ffb0b0", 0);
  // eye
  const ex = hc[0] + 18, ey = hc[1] - 12;
  if (eye === "shock") { p.ell(ex, ey, 16, 19, "#ffffff", 5); p.ell(ex + 3, ey, 5, 5, INK, 0); }
  else if (eye === "dazed") { p.stroke([[ex - 11, ey - 11], [ex + 11, ey + 11]], 6); p.stroke([[ex - 11, ey + 11], [ex + 11, ey - 11]], 6); }
  else p.ell(ex, ey, 9, 12, INK, 0);
  // harness collar + bell
  p.stroke([[655, 300], [700, 395]], 20, "#c0353a"); p.ell(690, 400, 13, 13, "#e8c45a", 5);
  // soot smudges
  if (soot > 0.3) for (let i = 0; i < 7; i++) p.ell(330 + i * 60, 330 + (i % 3) * 40, 28, 18, "#1e1a1c66", 0);
};

/** Santa's sleigh, side view facing right, 1000 x 600 canvas; the seat back is at x ~260, runners at y ~560 */
export const sleigh = (p: Pen, o: { heat?: number; soot?: number; light?: number } = {}) => {
  const { heat = 0, soot = 0, light = DEF_LIGHT } = o, thick = thickAngle(light);
  const red = mix3("#c8202c", "#ff8a2a", heat * 0.6, "#3a3236", soot * 0.7), gold = mix3("#e8c45a", "#ffd080", heat * 0.5, "#4a4038", soot * 0.7);
  // runners
  p.stroke([[160, 560], [780, 560], [880, 540], [900, 470], [850, 450]], 18 + 10, INK);
  p.stroke([[160, 560], [780, 560], [880, 540], [900, 470], [850, 450]], 18, gold);
  for (const x of [300, 620]) { p.stroke([[x, 470], [x, 560]], 16 + 10, INK); p.stroke([[x, 470], [x, 560]], 16, gold); }
  // body: high back, low front, curled nose
  const body: P2[] = [[180, 480], [150, 200], [200, 150], [300, 170], [330, 320], [620, 330], [760, 260], [840, 240], [850, 300], [780, 420], [720, 480]];
  p.shadedFill(body, red, mul(red, [0.66, 0.6, 0.7]), light, 380);
  p.clip(body, () => p.band([[140, 440], [860, 440]], gold, 26, 0));
  p.inkRing(body, 12, thick);
  p.stroke([[150, 200], [200, 150], [300, 170]], 14, gold);
  p.ell(840, 270, 22, 22, gold, 8); // curl
};

/** wrapped present, 400 x 400 card: box colour + ribbon colour */
export const fxGift = (p: Pen, box = "#3f9a5a", rib = "#e8c45a") => {
  p.poly([[60, 150], [340, 150], [340, 380], [60, 380]], box, 10);
  p.poly([[40, 110], [360, 110], [360, 160], [40, 160]], shade(box, 1.1), 10);
  p.poly([[180, 110], [220, 110], [220, 380], [180, 380]], rib, 6);
  for (const s of [-1, 1]) p.ell(200 + s * 50, 85, 52, 30, rib, 8, 0, 360, s * 25);
  p.ell(200, 100, 18, 16, shade(rib, 0.85), 6);
};

/** soft radial heat glow (400 x 400, use with soft fx) */
export const fxGlow = (p: Pen, col = "#ff8a2a") => {
  const g = p.g, r = g.createRadialGradient(200, 200, 10, 200, 200, 200);
  r.addColorStop(0, col + "ee"); r.addColorStop(0.45, col + "88"); r.addColorStop(1, col + "00");
  g.fillStyle = r; g.fillRect(0, 0, 400, 400);
};

/** meteor fire trail, 600 x 240 card, head at the right edge, flickering tail to the left (ph 0..1) */
export const fxTrail = (p: Pen, ph: number) => {
  const g = p.g, L = 560 - 50 * Math.sin(ph * 6.28);
  for (const [w, c, k] of [[100, "#ff6a2a", 1], [70, "#ffb03a", 0.8], [36, "#fff3b0", 0.55]] as [number, string, number][]) {
    g.beginPath(); g.moveTo(590, 120 - w); g.quadraticCurveTo(590 - L * k * 0.5, 120 - w * 0.9, 590 - L * k, 120 + 8 * Math.sin(ph * 12));
    g.quadraticCurveTo(590 - L * k * 0.5, 120 + w * 0.9, 590, 120 + w); g.closePath(); g.fillStyle = c; g.fill();
  }
};

/** black eyelid (blink), 800 x 500 card: curved lash edge along the bottom (flip with rot PI for the lower lid) */
export const fxLid = (p: Pen) => {
  const g = p.g; g.fillStyle = "#0a0a10"; g.beginPath(); g.moveTo(0, 0); g.lineTo(800, 0); g.lineTo(800, 420); g.quadraticCurveTo(400, 540, 0, 420); g.closePath(); g.fill();
};

const mix3 = (c: string, h: string, kh: number, s: string, ks: number) => mixc(mixc(c, h, kh), s, ks);
const mixc = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1, 7), 16), B = parseInt(b.slice(1, 7), 16), k = Math.max(0, Math.min(1, t));
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - k) + ((B >> s) & 255) * k).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
