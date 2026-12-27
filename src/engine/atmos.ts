// Atmosphere of a shot, laid over any world after it has posed itself: real shadows of the cast, where the sun stands, a mood
// (time of day) and the weather. A video asks for it per shot with SceneDef.atmosOf; without it nothing here runs and the picture is
// exactly what the world made. Everything is a function of the time, so frames can be drawn in any order.
import * as THREE from "three";
import type { Cam } from "./camera";
import { V3, clamp01 } from "./math";
import { castActors, setRealShadows, setSunOverride, sunOf } from "./cards";
import { LIGHTS } from "./look/lights";
import { CHAR, TONE, untone } from "./look/shade";
import { NOINK } from "./post/ink";

export type Mood = "day" | "dawn" | "golden" | "dusk" | "night" | "overcast" | "storm";
export type Weather = "rain" | "snow" | "fog" | "leaves" | "dust" | "embers";
export type Atmos = {
  /** the cast throws real shadows on the set (faces themselves always stay bright) */ shadows?: boolean;
  /** direction toward the sun or moon, e.g. sunBehind(camAt(id, firstFrame)) */ sun?: V3;
  mood?: Mood; weather?: Weather;
  /** weather: 0.5 light .. 1 normal .. 1.6 heavy */ strength?: number;
  /** m/s along x */ wind?: number;
  /** height of the ground, for splashes and flakes */ ground?: number;
  /** snow lying on everything that faces up, 0..1 (default 0.9 while it snows) */ snowCover?: number;
  /** lightning strikes: seconds of the film */ lightning?: number[];
};

/** sun beyond the subject, a little to one side: shadows run toward the lens. az = radians off the view line (+ right), el = height.
 *  az about 2.4 puts the sun behind the camera (flat and friendly), 1.2 to one side (form). */
export const sunBehind = (c: Pick<Cam, "pos" | "look">, az = 0.6, el = 0.6): V3 => {
  const a = Math.atan2(c.look[0] - c.pos[0], c.look[2] - c.pos[2]) - az;
  return [Math.sin(a) * Math.cos(el), Math.sin(el), Math.cos(a) * Math.cos(el)];
};

type C3 = [number, number, number];
type Look = { lit: C3; shade: C3; lift: C3; tint: C3; charShade?: number; sun: string; sunI: number; sky: string; ground: string; hemi: number;
  hor: string; top: string; fog: string; near: number; far: number; glow: string; glowK: number; stars: number; grade: "day" | "golden" };
const L = LIGHTS.day;
const MOODS: Record<Mood, Look> = {
  day: { lit: L.lit, shade: L.shade, lift: L.lift, tint: L.charTint, sun: L.sunCol, sunI: L.sunI, sky: L.sky, ground: L.ground, hemi: L.hemiI, hor: "#b8d8f4", top: "#3f86dc", fog: "#b8d0ec", near: 30, far: 320, glow: "#fff4d0", glowK: 0.35, stars: 0, grade: "day" },
  dawn: { lit: [1.36, 1.1, 1.02], shade: [0.34, 0.33, 0.52], lift: [0.06, 0.05, 0.1], tint: [1, 0.92, 0.9], sun: "#ffd8c0", sunI: 2.2, sky: "#e8d8f0", ground: "#a89898", hemi: 0.6, hor: "#ffd2b8", top: "#86a8e4", fog: "#f2d6cc", near: 14, far: 150, glow: "#fff0c8", glowK: 0.8, stars: 0, grade: "day" },
  golden: { lit: [1.62, 1.04, 0.56], shade: [0.36, 0.25, 0.4], lift: [0.07, 0.05, 0.08], tint: [1, 0.85, 0.68], sun: "#ffb870", sunI: 3.6, sky: "#e0b8b8", ground: "#8a6a60", hemi: 0.5, hor: "#ffc070", top: "#8a78b4", fog: "#f4b888", near: 26, far: 260, glow: "#fff0b0", glowK: 1.2, stars: 0, grade: "golden" },
  dusk: { lit: [0.98, 0.62, 0.74], shade: [0.22, 0.18, 0.4], lift: [0.04, 0.03, 0.08], tint: [0.96, 0.84, 0.92], sun: "#ff9a80", sunI: 1.6, sky: "#8a78b8", ground: "#4a4060", hemi: 0.45, hor: "#f88a6c", top: "#38356e", fog: "#a8708a", near: 20, far: 220, glow: "#ffb070", glowK: 1, stars: 0.35, grade: "day" },
  night: { lit: [0.25, 0.33, 0.72], shade: [0.08, 0.1, 0.28], lift: [0.02, 0.03, 0.09], tint: [0.78, 0.84, 1.04], sun: "#a8c0ff", sunI: 0.8, sky: "#4a5ca8", ground: "#1c2040", hemi: 0.3, hor: "#3a4a9c", top: "#10163e", fog: "#2c387c", near: 16, far: 190, glow: "#c8d8ff", glowK: 0.5, stars: 1, grade: "day" },
  overcast: { lit: [1.0, 1.02, 1.08], shade: [0.56, 0.58, 0.7], lift: [0.05, 0.05, 0.07], tint: [0.96, 0.97, 1], sun: "#e8eefa", sunI: 1.6, sky: "#d8e0ec", ground: "#a09c98", hemi: 0.9, hor: "#d0d8e2", top: "#94a4ba", fog: "#c8d0dc", near: 16, far: 200, glow: "#ffffff", glowK: 0.15, stars: 0, grade: "day" },
  storm: { lit: [0.56, 0.64, 0.84], shade: [0.27, 0.31, 0.46], lift: [0.03, 0.04, 0.07], tint: [0.88, 0.93, 1.03], sun: "#a8b8d8", sunI: 1, sky: "#7888a8", ground: "#3c4050", hemi: 0.5, hor: "#7886a0", top: "#2c3550", fog: "#667490", near: 12, far: 130, glow: "#c0d0f0", glowK: 0.1, stars: 0, grade: "day" },
};
/** a strike: two flickers, then gone in a third of a second */
const strike = (t: number, at: number[] = []) => { let k = 0; for (const t0 of at) { const f = Math.floor((t - t0) * 30 + 1e-6); if (f >= 0 && f < 10) k = Math.max(k, [1, 0.8, 0.25, 0.9, 0.7, 0.45, 0.3, 0.18, 0.1, 0.05][f]); } return k; };

// ---------------- sky ----------------
const SKY_VERT = "varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";
const SKY_FRAG = /* glsl */ `
uniform vec3 hor, top, glow, sunD; uniform float glowK, stars, flash; varying vec3 vD;
float h3(vec3 p){ p = fract(p * vec3(443.897, 441.423, 437.195)); p += dot(p, p.yzx + 19.19); return fract((p.x + p.y) * p.z); }
void main(){
  vec3 d = normalize(vD); vec3 c = mix(hor, top, smoothstep(-0.02, 0.55, d.y));
  float s = max(dot(d, normalize(sunD)), 0.0); c += glow * glowK * (0.35 * pow(s, 8.0) + 0.5 * pow(s, 60.0));
  if (stars > 0.0) { vec3 q = d * 90.0, i = floor(q), f = fract(q) - 0.5; float r = h3(i); float w = fwidth(length(q)) ;
    if (r > 0.965) { float R = 0.1 + 0.16 * h3(i + 7.0); c += stars * smoothstep(-0.05, 0.25, d.y) * vec3(0.9, 0.95, 1.1) * smoothstep(R, R * 0.4, length(f)); } }
  gl_FragColor = vec4(c * (1.0 + 1.6 * flash) + 0.25 * flash, 1.0);
}`;

// ---------------- particles: a box of them that travels with the camera, each one fixed in the world ----------------
type Kind = { id: number; n: number; box: V3; vel: V3; size: number; long: number; sway: number; col: string; col2: string; a: number };
const KINDS: Record<Exclude<Weather, "fog">, Kind> = {
  rain: { id: 0, n: 2600, box: [16, 10, 16], vel: [-1.2, -13, 0.6], size: 0.011, long: 0.5, sway: 0, col: "#d8e8ff", col2: "#a8c8f4", a: 0.6 },
  snow: { id: 1, n: 2200, box: [15, 9, 15], vel: [0.35, -1.05, 0.15], size: 0.034, long: 0, sway: 0.28, col: "#ffffff", col2: "#e4eeff", a: 0.95 },
  leaves: { id: 2, n: 130, box: [16, 7, 14], vel: [3.2, -0.7, 0.5], size: 0.075, long: 0, sway: 0.5, col: "#f0a02c", col2: "#d8542c", a: 1 },
  dust: { id: 3, n: 420, box: [12, 6, 12], vel: [0.25, 0.06, 0.1], size: 0.014, long: 0, sway: 0.3, col: "#fff0c0", col2: "#ffe0a0", a: 0.75 },
  embers: { id: 4, n: 420, box: [12, 8, 12], vel: [0.5, 1.5, 0.1], size: 0.018, long: 0, sway: 0.45, col: "#ffb040", col2: "#ff5a1c", a: 1 },
};
const PV = /* glsl */ `
attribute vec4 seed; uniform float t, size, len, sway, ground, share; uniform vec3 box, vel, mid; uniform int kind; varying vec2 vU; varying float vA, vR;
void main(){
  float r = seed.w; vec3 v = vel * (0.8 + 0.4 * r); vec3 p = seed.xyz * box + v * t;
  p.x += sway * sin(t * (1.1 + r) + r * 40.0); p.z += sway * 0.7 * cos(t * (0.9 + r) + r * 23.0);
  p = mid + mod(p - mid + box * 0.5, box) - box * 0.5;
  vec3 toC = cameraPosition - p; float d = length(toC); toC /= d;
  vec3 ax = kind == 0 ? normalize(v) : normalize(vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]));
  vec3 si = normalize(cross(ax, toC)); vec2 q = position.xy; float s = size * (0.7 + 0.7 * fract(r * 17.0));
  if (kind == 2) { float a = t * (2.0 + 3.0 * r) + r * 30.0; q = vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a)); q.x *= 0.35 + 0.65 * abs(sin(a * 0.7 + r)); }
  vec3 w = p + si * q.x * s + ax * q.y * (kind == 0 ? len * 0.5 : s);
  vU = position.xy; vR = fract(r * 31.0);
  vec3 e = abs(p - mid) / (box * 0.5);
  vA = smoothstep(0.7, 1.6, d) * (1.0 - smoothstep(0.86, 1.0, max(e.x, e.z))) * step(ground, p.y) * step(fract(r * 53.0), share);
  if (kind == 4) vA *= 0.6 + 0.4 * sin(t * 9.0 + r * 60.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;
const PF = /* glsl */ `
uniform vec3 col, col2; uniform float a; uniform int kind; varying vec2 vU; varying float vA, vR;
void main(){
  float m, r = length(vU);
  if (kind == 0) m = (1.0 - smoothstep(0.5, 1.0, abs(vU.x))) * smoothstep(-1.0, -0.2, -vU.y) * (1.0 - smoothstep(0.9, 1.0, abs(vU.y)));
  else if (kind == 2) { float k = length(vec2(vU.x * 1.9 / max(0.15, 1.0 - vU.y * vU.y), vU.y)); m = 1.0 - smoothstep(0.9, 1.0, k); }
  else m = 1.0 - smoothstep(0.72, 1.0, r);
  vec3 c = mix(col, col2, vR); if (kind == 2) c *= smoothstep(0.03, 0.1, abs(vU.x)) * 0.35 + 0.65;
  if (m * vA < 0.01) discard; gl_FragColor = vec4(c, m * vA * a);
}`;
const SV = /* glsl */ `
attribute vec4 seed; uniform float t, ground, share; uniform vec3 box, mid; varying vec2 vU; varying float vL, vA;
float h(float n){ return fract(sin(n) * 43758.5453); }
void main(){
  float q = t * 2.4 + seed.w, n = floor(q); vL = fract(q); vec3 p = vec3(h(n * 1.7 + seed.x * 91.0), 0.0, h(n * 2.3 + seed.z * 57.0)) * box;
  p = mid + mod(p - mid + box * 0.5, box) - box * 0.5; p.y = ground + 0.02; float s = 0.03 + 0.13 * vL; vU = position.xy;
  vA = step(fract(seed.w * 53.0), share); gl_Position = projectionMatrix * viewMatrix * vec4(p + vec3(position.x, 0.0, position.y) * s, 1.0);
}`;
const SF = "varying vec2 vU; varying float vL, vA; void main(){ float r = length(vU), m = smoothstep(0.62, 0.74, r) * (1.0 - smoothstep(0.88, 1.0, r)) * (1.0 - vL) * vA; if (m < 0.02) discard; gl_FragColor = vec4(0.86, 0.93, 1.0, m * 0.8); }";
const swarm = (n: number, vertexShader: string, fragmentShader: string, uniforms: Record<string, THREE.IUniform>) => {
  const g = new THREE.InstancedBufferGeometry(), s = new Float32Array(n * 4); let r = 77;
  for (let i = 0; i < s.length; i++) { r = (r * 16807) % 2147483647; s[i] = r / 2147483647; }
  g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute("seed", new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = n;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  m.frustumCulled = false; m.layers.set(NOINK); m.renderOrder = 4; m.visible = false; return m;
};
const U = <T,>(value: T) => ({ value });

type Saved = { tone: unknown[]; char: unknown[]; fog: THREE.Scene["fog"]; sun?: { p: THREE.Vector3; q: THREE.Vector3; c: THREE.Color; i: number }; hemi?: { c: THREE.Color; g: THREE.Color; i: number } };
const copyOf = (o: Record<string, THREE.IUniform>) => Object.values(o).map((u) => (typeof u.value === "number" ? u.value : u.value.clone()));
const putBack = (o: Record<string, THREE.IUniform>, v: unknown[]) => Object.values(o).forEach((u, i) => { if (typeof u.value === "number") u.value = v[i]; else u.value.copy(v[i]); });

/** one per rendered layer. Each frame: before(a) -> world.update() -> after(a, ...) */
export class Atmosphere {
  private group = new THREE.Group(); private saved: Saved | null = null; private scene: THREE.Scene | null = null;
  private sun: THREE.DirectionalLight | null = null; private hemi: THREE.HemisphereLight | null = null;
  private on = false; private used = false; private fog = new THREE.Fog("#ffffff", 10, 100); private parts = new Map<string, THREE.Mesh>();
  private sky = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), new THREE.ShaderMaterial({ vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false, depthTest: false,
    uniforms: { hor: U(new THREE.Color()), top: U(new THREE.Color()), glow: U(new THREE.Color()), sunD: U(new THREE.Vector3(0, 1, 0)), glowK: U(0), stars: U(0), flash: U(0) } }));
  constructor(private root: THREE.Object3D) {
    this.sky.visible = false; this.sky.renderOrder = -0.9; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); this.group.add(this.sky); root.add(this.group);
    root.traverse((o) => { if (!this.hemi && o instanceof THREE.HemisphereLight) this.hemi = o; }); this.sun = sunOf(root);
  }
  /** undo the last frame (worlds that set their light once must not inherit it), tell the cast where the light will be */
  before(a: Atmos) {
    this.on = Object.keys(a).length > 0; const s = this.saved;
    if (s) {
      putBack(TONE, s.tone); putBack(CHAR, s.char); if (this.scene) this.scene.fog = s.fog;
      if (s.sun && this.sun) { this.sun.position.copy(s.sun.p); this.sun.target.position.copy(s.sun.q); this.sun.color.copy(s.sun.c); this.sun.intensity = s.sun.i; }
      if (s.hemi && this.hemi) { this.hemi.color.copy(s.hemi.c); this.hemi.groundColor.copy(s.hemi.g); this.hemi.intensity = s.hemi.i; }
      this.saved = null;
    }
    setRealShadows(!!a.shadows); setSunOverride(a.sun ?? null);
  }
  after(a: Atmos, scene: THREE.Scene, cam: THREE.PerspectiveCamera, focus: THREE.Vector3, t: number) {
    if (!this.on && !this.used) return; // nothing asked for, now or earlier: hands off
    this.used = this.on; this.scene = scene; const sun = this.sun, hemi = this.hemi;
    this.saved = { tone: copyOf(TONE), char: copyOf(CHAR), fog: scene.fog, sun: sun ? { p: sun.position.clone(), q: sun.target.position.clone(), c: sun.color.clone(), i: sun.intensity } : undefined, hemi: hemi ? { c: hemi.color.clone(), g: hemi.groundColor.clone(), i: hemi.intensity } : undefined };
    const S = a.strength ?? 1, M = a.mood ? MOODS[a.mood] : null, k = strike(t, a.lightning), snow = a.snowCover ?? (a.weather === "snow" ? 0.9 : 0);
    const dir = a.sun ? new THREE.Vector3(...a.sun).normalize() : sun ? sun.position.clone().sub(sun.target.position).normalize() : new THREE.Vector3(0.4, 0.8, 0.4).normalize();
    if (M) {
      TONE.uLitCol.value.set(...M.lit); TONE.uShadeCol.value.set(...M.shade); TONE.uShadeLift.value.set(...M.lift); CHAR.uCharTint.value.set(...M.tint); TONE.uBounce.value.set(0, 0, 0);
      if (sun) { sun.color.set(M.sun); sun.intensity = M.sunI; } if (hemi) { hemi.color.set(M.sky); hemi.groundColor.set(M.ground); hemi.intensity = M.hemi; }
      const u = (this.sky.material as THREE.ShaderMaterial).uniforms; untone(M.hor, u.hor.value); untone(M.top, u.top.value); u.glow.value.set(M.glow); u.glowK.value = M.glowK; u.stars.value = a.weather && a.weather !== "dust" ? 0 : M.stars; u.sunD.value.copy(dir); u.flash.value = k;
      this.sky.position.copy(cam.position); this.sky.scale.setScalar(cam.far * 0.8); this.sky.updateMatrixWorld();
    }
    this.sky.visible = !!M;
    if (k) { TONE.uLitCol.value.multiplyScalar(1 + 1.3 * k); TONE.uShadeCol.value.multiplyScalar(1 + 0.8 * k); }
    if (snow) TONE.uSnow.value = snow;
    if (M || a.weather === "fog") {
      const f = this.fog, foggy = a.weather === "fog", wet = a.weather === "rain" || a.weather === "snow"; untone(M?.fog ?? "#c8d0dc", f.color);
      f.near = (M?.near ?? 16) * (foggy ? 0.22 / S : wet ? 0.6 : 1); f.far = (M?.far ?? 200) * (foggy ? 0.14 / S : wet ? 0.45 : 1); scene.fog = f;
    }
    if (sun && (a.sun || a.shadows)) {
      // a tight, sharp shadow map round the action; bias as in the measured presets
      const d = cam.position.distanceTo(focus), R = THREE.MathUtils.clamp(d * 1.1 + 5, 7, 60), D = 200, c = sun.shadow.camera;
      sun.target.position.copy(focus); sun.position.copy(focus).addScaledVector(dir, D); sun.target.updateMatrixWorld();
      if (sun.shadow.mapSize.x < 4096) { sun.shadow.mapSize.set(4096, 4096); sun.shadow.map?.dispose(); sun.shadow.map = null; }
      c.left = c.bottom = -R; c.right = c.top = R; c.near = D - R * 2; c.far = D + R * 2; c.updateProjectionMatrix(); sun.shadow.bias = L.bias; sun.shadow.normalBias = L.normalBias;
    }
    castActors(this.root, dir, !!a.shadows, cam);
    this.weather(a, S, cam, t);
  }
  private weather(a: Atmos, S: number, cam: THREE.PerspectiveCamera, t: number) {
    for (const m of this.parts.values()) m.visible = false;
    const w = a.weather; if (!w || w === "fog") return;
    const K = KINDS[w], fwd = cam.getWorldDirection(new THREE.Vector3()), mid = cam.position.clone().addScaledVector(fwd.setY(0).normalize(), K.box[2] * 0.36), ground = a.ground ?? 0;
    let m = this.parts.get(w);
    if (!m) { m = swarm(Math.round(K.n * 1.6), PV, PF, { t: U(0), size: U(K.size), len: U(K.long), sway: U(K.sway), ground: U(0), share: U(1), box: U(new THREE.Vector3(...K.box)), vel: U(new THREE.Vector3()), mid: U(new THREE.Vector3()), kind: U(K.id), a: U(K.a), col: U(new THREE.Color(K.col)), col2: U(new THREE.Color(K.col2)) });
      if (w === "embers") for (const c of ["col", "col2"]) (m.material as THREE.ShaderMaterial).uniforms[c].value.multiplyScalar(2.4); this.parts.set(w, m); this.group.add(m); }
    const u = (m.material as THREE.ShaderMaterial).uniforms; m.visible = true;
    u.t.value = t + 50; u.ground.value = ground; u.share.value = clamp01(S / 1.6); u.mid.value.copy(mid); u.vel.value.set(K.vel[0] + (a.wind ?? 0), K.vel[1], K.vel[2]);
    if (w === "rain") {
      let s = this.parts.get("splash"); if (!s) { s = swarm(900, SV, SF, { t: U(0), ground: U(0), share: U(1), box: U(new THREE.Vector3(...K.box)), mid: U(new THREE.Vector3()) }); this.parts.set("splash", s); this.group.add(s); }
      const v = (s.material as THREE.ShaderMaterial).uniforms; s.visible = true; v.t.value = t + 50; v.ground.value = ground; v.share.value = clamp01(S / 1.6); v.mid.value.copy(mid);
    }
  }
}
/** colour grade that goes with a mood (undefined = keep the shot's own) */
export const gradeOf = (a?: Atmos) => (a?.mood ? MOODS[a.mood].grade : undefined);
