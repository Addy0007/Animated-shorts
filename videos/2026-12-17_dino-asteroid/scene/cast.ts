// Who stands where per frame: pure function of shot id + time.
import { Pen, Expr, PARENT, SCIENTIST } from "../../../src/library/characters/people";
import { pigeon } from "../../../src/library/characters/animals";
import { trex, sauropod, shrew, dinosauroid, fern, fxCrown, fxSheet, TrexOpts, DinoExpr } from "../../../src/library/characters/dinos";
import { Stage, Place, CamInfo, hh, q, lidAt, person, blob, setLightName, tier, light2D, tmp, SU } from "../../../src/engine/cards";
import { V3, SPACE, HOME, LAB, IMPACT, MISS, HIT, OIL, SOOT, SAFE, KING, STOMP, POOF_YOU, SHEET, SMART, POOF_REX, TAP } from "./story";

export type WPlace = Place & { wide?: boolean };
export type WStage = Stage & { places: WPlace[] };
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const u = clamp(x); return u * u * (3 - 2 * u); };
const pop = (u: number) => (u >= 1 ? 1 : u <= 0 ? 0 : 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2);
const fxAt = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, at: V3, w: number, h: number, soft = false, rot = 0) =>
  out.fx.push({ key, cw, ch, draw, x: at[0], y: at[1], z: at[2], w, h, soft, rot });

// ---------------- the valley cast (origin) ----------------
export const REX = { x: 0.6, z: 0, s: 2 };
const K = SU * REX.s; // metres per T-Rex design unit
/** world position of a T-Rex design point (not mirrored) */
const rexPt = (dx: number, dy: number, bob = 0): V3 => [REX.x + (dx - 750) * K, (975 - dy + bob) * K, REX.z + 0.05];
const wideSize = (d: number): [number, number, number] => { const [, h, k] = tier(d); return [Math.round(1500 * k), h, k]; };

const rex = (cam: CamInfo, out: WStage, o: TrexOpts, x = REX.x, z = REX.z, s = REX.s, mirror = false) => {
  const d = cam.pos.distanceTo(tmp.set(x, 2, z)) / s, light = light2D(cam, mirror);
  const oo = { ...o, light, phase: q(o.phase ?? 0, 24), bob: q(o.bob ?? 0, 2), head: q(o.head ?? 0, 1), roar: q(o.roar ?? 0, 20), arms: q(o.arms ?? 0, 10) };
  out.places.push({ key: `rex|${JSON.stringify(oo)}`, x, y: 0, z, scale: s, mirror, wide: true, size: wideSize(d), draw: (p) => trex(p, oo) });
  blob(out, x + (mirror ? -1 : 1) * 0.3, 0, z, s * 1.6, 0.8);
};
const sauro = (cam: CamInfo, out: WStage, t: number, x: number, z: number, s: number, expr: DinoExpr, mirror = false, sway = 0) => {
  const d = cam.pos.distanceTo(tmp.set(x, 3, z)) / s, light = light2D(cam, mirror);
  const o = { phase: 0, neck: q(sway, 12), expr, light };
  out.places.push({ key: `sau|${JSON.stringify(o)}`, x, y: 0, z, scale: s, mirror, wide: true, size: wideSize(d), draw: (p) => sauropod(p, o) });
};
const FERNS: [number, number, number][] = [...Array.from({ length: 26 }, (_, i): [number, number, number] => [(hh(i, 1) - 0.5) * 26, -2 - hh(i, 2) * 26, 0.8 + hh(i, 3) * 0.9]),
  [-2.6, 8.5, 1.0], [3.6, 9.2, 1.1], [0.9, 11.2, 0.75], [-1.0, 12.4, 0.6]]; // the last four: foreground clumps
const ferns = (cam: CamInfo, out: WStage, t: number, extra: [number, number, number][] = [], only = false) => {
  for (const [i, [x, z, s]] of [...(only ? [] : FERNS), ...extra].entries()) {
    const sway = q(Math.sin(t * 1.3 + i), 3);
    out.places.push({ key: `fern|${i % 3}|${sway}`, x, y: 0, z, scale: s, size: tier(cam.pos.distanceTo(tmp.set(x, 0.5, z)) / s),
      draw: (p) => fern(p, { sway, col: ["#4f9a4a", "#5fae4e", "#3f8a4a"][i % 3] }) });
  }
};
/** volcano smoke + the herd in the distance */
const backdrop = (cam: CamInfo, out: WStage, t: number, happy = false) => {
  sauro(cam, out, t, -9, -30, 4.5, happy ? "happy" : "neutral", false, happy ? Math.sin(t * 3) : 0);
  sauro(cam, out, t, 16, -58, 4, "neutral", true);
  for (let k = 0; k < 6; k++) {
    const u = ((t * 0.12 + k / 6) % 1);
    fxAt(out, `vsmoke${k}`, 256, 256, smoke("#7d7480", 0.75), [-40 + u * 6 + k, 62 + u * 40, -160], 16 + u * 30, 16 + u * 30, true);
  }
};
const crownOnRex = (out: Stage, bob: number, headDeg = 0) => {
  const [x, y, z] = rexPt(1120, 268 + headDeg * 2.2, bob);
  fxAt(out, "crown", 500, 400, fxCrown, [x, y + 0.22, z + 0.1], 0.8, 0.64, false, -0.12);
};

// ---------------- effect drawings ----------------
const glow = (inner: string, outer: string) => (p: Pen) => {
  const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, inner); gr.addColorStop(0.45, outer); gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
};
const smoke = (col: string, a: number) => (p: Pen) => {
  const g = p.g;
  for (let j = 0; j < 6; j++) {
    const an = j * 1.05, x = 128 + 46 * Math.cos(an), y = 128 + 40 * Math.sin(an), r = 52 + 10 * (j % 2);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, col); gr.addColorStop(0.7, col); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
};
const puff = (a: number) => (p: Pen) => {
  for (let j = 0; j < 7; j++) {
    const an = j * 0.9, d = 30 + 80 * a, r = (60 + 18 * (j % 2)) * (1 - 0.55 * a);
    p.ell(150 + d * Math.cos(an), 150 + d * 0.8 * Math.sin(an), r, r * 0.85, `rgba(250,246,238,${(1 - a * a).toFixed(3)})`, a < 0.6 ? 8 : 0);
  }
};
const tick = (p: Pen) => { p.ell(250, 250, 200, 200, "#fbf3dc", 14); p.line([[150, 260], [225, 335], [360, 170]], "#3f9a4c", 46); };
const label = (text: string, col: string, size = 150) => (p: Pen) => {
  const g = p.g;
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.font = `900 ${size}px Arial Black, Arial`;
  g.lineWidth = size * 0.26; g.strokeStyle = "#241726"; g.strokeText(text, 300, 150); g.fillStyle = col; g.fillText(text, 300, 150);
};
/** arrow pointing down with "YOU" on it, 400 x 500 */
const youArrow = (p: Pen) => {
  p.poly([[140, 40], [260, 40], [260, 300], [350, 300], [200, 470], [50, 300], [140, 300]], "#ffd84a", 14);
  const g = p.g; g.save(); g.translate(200, 175); g.rotate(-Math.PI / 2); g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "900 96px Arial Black, Arial"; g.fillStyle = "#241726"; g.fillText("YOU", 0, 6); g.restore();
};
/** a city skyline the size of the rock, 600 x 600 */
const skyline = (p: Pen) => {
  const cols = ["#8fa8c8", "#c9d6e8", "#6f88ad", "#aab8cc"];
  const B: [number, number, number][] = [[40, 120, 330], [120, 90, 420], [200, 70, 250], [260, 110, 520], [360, 80, 300], [430, 120, 400], [540, 50, 220]];
  for (const [i, [x, w, h]] of B.entries()) {
    p.poly([[x, 560], [x, 560 - h], [x + w, 560 - h], [x + w, 560]], cols[i % 4], 10);
    for (let yy = 560 - h + 30; yy < 540; yy += 46) for (let xx = x + 16; xx < x + w - 20; xx += 30) p.poly([[xx, yy], [xx + 14, yy], [xx + 14, yy + 20], [xx, yy + 20]], "#ffe9a8", 0);
  }
  p.poly([[10, 560], [590, 560], [590, 590], [10, 590]], "#5d7a3a", 10);
};
const approx = (p: Pen) => { for (const y of [120, 200]) p.line([[60, y], [100, y - 30], [160, y + 10], [220, y - 20]], "#ffffff", 26); };
/** black oil splash, 500 x 500, u 0..1 */
const oilSplash = (u: number) => (p: Pen) => {
  for (let j = 0; j < 9; j++) {
    const an = -Math.PI / 2 + (j - 4) * 0.32, d = 60 + 170 * u, y0 = 420;
    p.ell(250 + d * Math.cos(an), y0 + d * Math.sin(an) + 140 * u * u, 26 - j % 3 * 5, 34 - j % 3 * 6, "#1d1a22", 8);
  }
  p.ell(250, 440, 150 + 40 * u, 46, "#1d1a22", 10);
  p.ell(220, 430, 40, 10, "#55506a", 0);
};
const sandwich = (p: Pen) => {
  p.ell(300, 330, 280, 60, "#f6f4ee", 12);
  p.poly([[70, 300], [530, 300], [520, 250], [80, 250]], "#e8b765", 12);
  p.line([[80, 238], [200, 225], [330, 245], [520, 230]], "#5fae4e", 26);
  p.poly([[90, 215], [510, 215], [500, 230], [100, 232]], "#e2453c", 8);
  p.poly([[70, 210], [530, 210], [500, 120], [100, 120]], "#f0c06a", 12);
  for (const x of [180, 280, 380]) p.ell(x, 150, 10, 5, "#fff3cf", 0);
};
const confettiCols = ["#e2453c", "#3f8fe0", "#ffd84a", "#3fb45a", "#b56ae0"];
const confetti = (out: Stage, t: number, t0: number, cx: number, cz: number, n = 60) => {
  if (t < t0) return;
  for (let i = 0; i < n; i++) {
    const s = t - t0 - hh(i, 5) * 0.6; if (s < 0) continue;
    const x = cx + (hh(i, 1) - 0.5) * 12 + Math.sin(s * 3 + i) * 0.4, y = 9 + hh(i, 2) * 2 - s * (1.6 + hh(i, 3)), z = cz + (hh(i, 4) - 0.5) * 6;
    if (y < 0) continue;
    const c = confettiCols[i % 5];
    fxAt(out, `cf${c}`, 32, 20, (p) => p.poly([[0, 0], [32, 0], [32, 20], [0, 20]], c, 0), [x, y, z], 0.22, 0.14, false, q(s * 4 + i, 4));
  }
};

/** fire trail behind a moving rock: puffs along the path behind it */
const trail = (out: Stage, path: (t: number) => V3, t: number, size: number, n = 12) => {
  for (let k = 0; k < n; k++) {
    const p = path(t - k * 0.03), a = 1 - k / n;
    fxAt(out, k < 3 ? "glowW" : k < 7 ? "glowO" : "glowS", 256, 256,
      k < 3 ? glow("#fff6c8", "rgba(255,190,80,.8)") : k < 7 ? glow("rgba(255,150,40,.9)", "rgba(220,70,30,.5)") : glow("rgba(140,120,120,.6)", "rgba(90,80,90,.3)"),
      p, size * (1.6 + 1.4 * (1 - a)), size * (1.6 + 1.4 * (1 - a)), true);
  }
};
/** asteroid paths (shared with world.ts, which moves the rock mesh) */
export const ROCK = {
  hook: (t: number): V3 => { const u = (t - 0.1) / 2.4; return [-70 + 160 * u, 38 - 18 * u, -90 - 40 * u]; },
  space: (t: number): V3 => { const u = (t - 4.0) / (6.33 - 4.0); return [SPACE[0] + 26 - 13 * u, 20 - 10 * u, -4 + 5 * u]; },
  fall: (t: number): V3 => { const u = (t - (HIT - 0.45)) / 0.45; return [IMPACT[0] - 40 + 30 * u, 140 * (1 - u), -170 + 50 * u]; },
  safe: (t: number): V3 => { const u = (t - (SAFE - 0.7)) / 0.7; return [SPACE[0] + 9 - 4.6 * u, 9 - 6.5 * u, 6 + 2.2 * u]; },
};

export const stage = (id: number, t: number, cam: CamInfo): WStage => {
  const out: WStage = { places: [], fx: [] };
  setLightName("day");
  if (id === 1) {
    // the rock streaks over and misses; the T-Rex follows it with its eyes, then looks smug
    const u = clamp((t - 0.3) / 1.4);
    rex(cam, out, { expr: t < MISS + 0.2 ? "shock" : "smug", head: t < MISS + 0.3 ? -18 * ease(u * 3) : -18 + 18 * ease((t - MISS - 0.3) / 0.5), look: t < MISS ? -1 + 2 * u : 0.3 });
    backdrop(cam, out, t); ferns(cam, out, t);
    if (t > 0.1 && t < 2.6) trail(out, ROCK.hook, t, 5);
  } else if (id === 2) {
    trail(out, ROCK.space, t, 1.3);
  } else if (id === 3) {
    const k = q(pop((t - 6.4) / 0.3), 30);
    if (k > 0) {
      fxAt(out, "skyline", 600, 600, skyline, [SPACE[0] + 62.1, 0.1, 0], 4.2 * k, 4.2 * k);
      fxAt(out, "approx", 280, 280, approx, [SPACE[0] + 60, 0.6, 0.5], 1.1 * k, 1.1 * k);
    }
    trail(out, (s) => [SPACE[0] + 57.7 - 0.3 * (s - 6.33), 0, -0.6], t, 0.9, 6);
  } else if (id === 4) {
    if (t < HIT) trail(out, ROCK.fall, t, 7);
    else {
      const a = clamp((t - HIT) / 1.6);
      for (let k = 0; k < 10; k++) {
        const an = (k / 10) * Math.PI, r = 10 + 60 * a;
        fxAt(out, `dust${k % 2}`, 256, 256, smoke(k % 2 ? "#c9a77a" : "#a88a66", 0.9), [IMPACT[0] - 10 + Math.cos(an) * (r + 30), 4 + 12 * a * Math.sin(an), -150 - 10 * Math.sin(an)], 18 + 30 * a, 18 + 30 * a, true);
      }
      if (t < HIT + 0.12) fxAt(out, "flash", 256, 256, glow("#fffbe8", "rgba(255,220,150,.9)"), [IMPACT[0] - 10, 20, -100], 260, 260, true);
    }
  } else if (id === 5) {
    // the oil-rich rock goes up as soot and covers the sun
    const a = clamp((t - 9.7) / 4.2);
    for (let k = 0; k < 34; k++) {
      const s = clamp(a * 1.4 - hh(k, 1) * 0.4), an = hh(k, 2) * Math.PI;
      const x = IMPACT[0] - 10 + Math.cos(an) * (20 + 120 * s) * (k % 3 ? 1 : 0.4), y = 10 + s * (40 + 90 * hh(k, 3)), z = -140 - hh(k, 4) * 60;
      if (s > 0) fxAt(out, `soot${k % 3}`, 256, 256, smoke(["#2b2630", "#3d3540", "#57494a"][k % 3], 0.95), [x, y, z], 30 + 70 * s, 30 + 70 * s, true);
    }
    const o = clamp((t - OIL + 0.1) / 0.9);
    if (o > 0 && o < 1) fxAt(out, `oil${q(o, 20)}`, 500, 500, oilSplash(q(o, 20)), [IMPACT[0], 10, 52], 4.5, 4.5);
    if (t > OIL - 0.1 && t < SOOT) fxAt(out, "oilLabel", 600, 300, label("OIL!", "#ffd84a"), [IMPACT[0], 13.2, 52], 3, 1.5);
  } else if (id === 6) {
    if (t < SAFE) trail(out, ROCK.safe, t, 0.35, 8);
    else {
      const a = clamp((t - SAFE) / 0.5);
      fxAt(out, `splash${q(a, 10)}`, 300, 300, puff(q(a, 10)), [SPACE[0] + 2.6, -1, 8.6], 1.6 + 1.6 * a, 1.6 + 1.6 * a, true);
      const k = q(pop((t - SAFE - 0.15) / 0.35), 30);
      if (k > 0) fxAt(out, "tick", 500, 500, tick, [SPACE[0] + 3.6, 2.6, 9], 3 * k, 3 * k);
    }
  } else if (id === 7) {
    const b = Math.abs(Math.sin(t * 7)) * 45;
    rex(cam, out, { expr: "happy", bob: b, arms: 1, phase: t * 1.2, head: -6 });
    backdrop(cam, out, t, true); ferns(cam, out, t);
    confetti(out, t, 16.5, 0, -2);
  } else if (id === 8) {
    const lands = t >= KING;
    rex(cam, out, { expr: lands ? "smug" : "neutral", head: lands ? -4 : 0 });
    backdrop(cam, out, t, true); ferns(cam, out, t);
    const u = clamp((t - (KING - 0.4)) / 0.4), [x, y, z] = rexPt(1120, 268);
    if (u > 0) fxAt(out, "crown", 500, 400, fxCrown, [x, y + 0.22 + (1 - u * u) * 3, z + 0.1], 0.8, 0.64, false, -0.12 * u);
    if (lands && t < KING + 0.5) {
      const a = (t - KING) / 0.5;
      for (let k = 0; k < 6; k++) fxAt(out, "spark", 256, 256, glow("#fffbe0", "rgba(255,216,74,.7)"), [x + Math.cos(k) * (0.4 + a), y + 0.3 + Math.sin(k) * (0.3 + a * 0.6), z + 0.2], 0.5 * (1 - a), 0.5 * (1 - a), true);
    }
  } else if (id === 9) {
    // under the fern: a tiny ancestor; then a T-Rex foot lands right behind it
    const walk = clamp((t - (STOMP - 1.1)) / 1.1), rx = 8.5 - 5.0 * ease(walk);
    rex(cam, out, { expr: "smug", walk: walk > 0 && walk < 1 ? 1 : 0, phase: walk * 1.5 }, rx, -0.6, 2, true);
    if (t > STOMP && t < STOMP + 0.8) {
      const a = q((t - STOMP) / 0.8, 12);
      for (let k = 0; k < 4; k++) fxAt(out, `ft${a}`, 300, 300, puff(a), [rx - 0.6 + k * 0.4, 0.2, -0.4], 1.2, 1.2, true);
    }
    const hide = clamp((t - STOMP - 0.05) / 0.25);
    const scared = t > STOMP;
    out.places.push({ key: `shrew|${scared}|${q(t, 15)}`, x: 3.95 - 0.12 * hide, y: 0, z: 2.75, scale: 0.22, mirror: scared,
      size: tier(cam.pos.distanceTo(tmp.set(3.95, 0.1, 2.75)) / 0.22), draw: (p) => shrew(p, { shake: scared ? 1 : 0.3, t: q(t, 15), expr: scared ? "shock" : "scared" }) });
    ferns(cam, out, t, [[4.25, 2.35, 0.38], [3.3, 2.0, 0.5], [5.3, 1.6, 0.6]], true);
    const k = q(pop((t - 22.45) / 0.3), 30);
    if (k > 0 && t < 24.35) fxAt(out, "you", 400, 500, youArrow, [3.98, 0.4 + 0.03 * Math.sin(t * 8), 2.75], 0.16 * k, 0.2 * k);
  } else if (id === 10) {
    const b = Math.abs(Math.sin(t * 6.5)) * 60;
    rex(cam, out, { expr: "happy", bob: b, arms: 1, phase: t * 1.4, head: -8 + 6 * Math.sin(t * 6.5) });
    crownOnRex(out, b, -8 + 6 * Math.sin(t * 6.5));
    backdrop(cam, out, t, true); ferns(cam, out, t);
    confetti(out, t, 27.4, -1, -3, 80);
  } else if (id === 11) {
    const gone = t >= POOF_YOU;
    if (!gone) {
      out.places.push(person(cam, { i: 3, o: PARENT, okey: "parent" }, HOME[0], 0, HOME[2], { side: false, mirror: false },
        { mode: "stand", expr: (t > 30.6 ? "shock" : "grin") as Expr, blink: lidAt(t, 3), prop: t > 30.6 ? null : "hips" } as never, {}));
      blob(out, HOME[0], 0, HOME[2]);
    } else if (t < POOF_YOU + 0.7) {
      const a = q((t - POOF_YOU) / 0.7, 14);
      fxAt(out, `poof${a}`, 300, 300, puff(a), [HOME[0], 1.0, HOME[2] + 0.1], 2.2, 2.2, true);
    }
    fxAt(out, "sandwich", 600, 400, sandwich, [HOME[0] - 0.25, 0.86, HOME[2] - 1.3], 0.42, 0.28);
  } else if (id === 12) {
    const lift = ease((t - SHEET) / 0.5), smart = t >= SMART;
    const fig: [number, number, number] = [LAB[0] + 0.45, 0.9, LAB[2]];
    const blink = smart && t < SMART + 0.2 ? 1 : 0, wave = t > SMART + 0.5 ? q(t, 15) : 0;
    out.places.push({ key: `droid|${blink}|${wave}`, x: fig[0], y: fig[1], z: fig[2], scale: 0.85, size: tier(cam.pos.distanceTo(tmp.set(...fig)) / 0.85),
      draw: (p) => dinosauroid(p, { blink, wave }) });
    if (lift < 1) out.fx.push({ key: `sheet${q(lift, 20)}`, cw: 600, ch: 1000, draw: (p) => fxSheet(p, q(lift, 20)), x: fig[0], y: fig[1] + 1000 * SU * 0.85 * 0.5 - 0.05, z: fig[2] + 0.06, w: 600 * SU * 0.88, h: 1000 * SU * 0.88 });
    out.places.push(person(cam, { i: 4, o: SCIENTIST, okey: "sci" }, LAB[0] - 0.38, 0, LAB[2] + 0.35, { side: false, mirror: false },
      { mode: "stand", expr: (smart ? "shock" : t > SHEET ? "grin" : "neutral") as Expr, blink: lidAt(t, 4), wave: t > SHEET - 0.3 && t < SHEET + 0.6 ? 0.5 : undefined } as never, {}));
    blob(out, LAB[0] - 0.38, 0, LAB[2] + 0.35);
    fxAt(out, "plaque", 600, 300, label("1982", "#f4e3b0", 120), [fig[0], 0.74, fig[2] + 0.36], 0.46, 0.23);
  } else if (id === 13) {
    // never really left: the T-Rex goes poof and a pigeon is left, still wearing the crown
    const gone = t >= POOF_REX;
    backdrop(cam, out, t); ferns(cam, out, t);
    if (!gone) { rex(cam, out, { expr: t > 38.4 ? "shock" : "smug" }); crownOnRex(out, 0); }
    else {
      const px = 1.7, ps = 0.42, hop = t < POOF_REX + 0.4 ? 0 : Math.max(0, Math.sin((t - POOF_REX - 0.4) * 9)) * 0.06;
      out.places.push({ key: `pig|${q(t * 1.5, 8)}`, x: px, y: hop, z: 0, scale: ps, size: tier(cam.pos.distanceTo(tmp.set(px, 0.3, 0)) / ps), draw: (p) => pigeon(p, q(t * 1.5, 8) % 1) });
      blob(out, px, 0, 0, 0.35);
      fxAt(out, "crown", 500, 400, fxCrown, [px + (455 - 300) * SU * ps, (975 - 600) * SU * ps + 0.12 + hop, 0.05], 0.16, 0.13, false, 0.15);
      if (t < POOF_REX + 0.55) {
        const a = q((t - POOF_REX) / 0.55, 14);
        fxAt(out, `poofB${a}`, 300, 300, puff(a), [REX.x + 1, 2.2, -1.2], 7, 7, true);
      }
    }
  } else if (id === 14 || id === 15) {
    // the pigeon on the sill outside, eyes on the sandwich on the sill inside; taps the glass
    const tapU = id === 15 && t > TAP && t < TAP + 0.7 ? Math.max(0, Math.sin((t - TAP) * 18)) : 0;
    const px = HOME[0] + 0.12 - tapU * 0.06, ps = 0.4, hz = HOME[2] - 2.62;
    out.places.push({ key: `pigw|${id}`, x: px, y: 0.94, z: hz, scale: ps, mirror: true,
      size: tier(cam.pos.distanceTo(tmp.set(px, 1.1, hz)) / ps), draw: (p) => pigeon(p, 0) });
    fxAt(out, "sandwich", 600, 400, sandwich, [HOME[0] - 0.12, 1.06, HOME[2] - 2.3], 0.34, 0.23);
    if (tapU > 0.5) fxAt(out, "tapT", 600, 300, label("TAP", "#ffffff", 140), [px - 0.2, 1.42, hz + 0.2], 0.3, 0.15);
  }
  return out;
};
export { MISS, HIT, SOOT };
