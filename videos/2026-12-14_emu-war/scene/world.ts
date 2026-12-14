// The Wheatbelt as one three.js scene: sky, paddocks, the wheat (instanced rows that can be eaten flat), the fence
// along z = 0 (posts that topple in shot 4, three wires), the red dirt road, scrub with gum trees, the farmhouse with a
// windpump and tank, the army camp, the army truck, the fire truck, two Lewis guns on tripods, and the cast.
// update(id, f, camera) poses everything for shot `id` at frame f (pure function of id + f).
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";
import { Batch, Strand, boxGeo, V, lam, Kit, Ray, kitClone, prop, setSight, house, roofMatOf } from "../../../src/engine/build";
import { ctex, cloudHD, rep } from "../../../src/engine/look/paint";
import { scrubHD, stubbleHD, roadHD, soilHD, wheatHD, tinHD, canvasHD, earsRowHD, earsArcHD } from "../../../src/library/environments/farm/paint";
import { Pen } from "../../../src/library/characters/people";
import { LIGHTS, LOOK, LightPreset } from "../../../src/engine/look/lights";
import { TONE, CHAR, twoTone, untone } from "../../../src/engine/look/shade";
import { NOINK } from "../../../src/engine/post/ink";
import { Pool, Actor, Fx, stage } from "./cast";
import {
  FPS, SHOTS, camAt, V3, smooth, FOREGROUND, ShotDef, WHEAT_Z, WHEAT_H, ROAD_Z, GAP_X, TRAMPLE, CAMP, truckX, truckMoving,
  gunsAt, GunPose, FIRE, lin, clamp01,
} from "./story";

// ---------------- assets (Kenney kit optional: cartoon plants are procedural) ----------------
const KENNEY: string[] = [];
let kitP: Promise<Kit> | null = null;
export const loadKit = () => {
  if (!kitP) {
    const loader = new GLTFLoader();
    kitP = Promise.all(KENNEY.map((n) => loader.loadAsync(staticFile(`emu/kenney/${n}.glb`)).then((g) => [n, g.scene] as const).catch(() => [n, null] as const)))
      .then((list) => Object.fromEntries(list.filter((e) => e[1]).map(([n, s]) => [n, s!])) as Kit);
  }
  return kitP;
};

const discTex = () => ctex("sunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const haloTex = () => ctex("sunHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});
/** per-shot sun override (az relative to the shot's mean view direction) */
const SUN_SHOT: Record<number, { az?: number; el?: number }> = { 2: { az: 110 }, 8: { az: 120 }, 15: { az: 10, el: 6 } };

const sightLines = (): Ray[] => {
  const out: Ray[] = [];
  for (const s of SHOTS) for (let f = s.a - 8; f < s.b + 8; f += 2) {
    const c = camAt(s.id, Math.max(0, f)), o = V(...c.pos), look = V(...c.look);
    const fw = look.clone().sub(o), len = fw.length();
    fw.normalize();
    const rt = fw.clone().cross(V(0, 1, 0)).normalize(), up = rt.clone().cross(fw);
    const ty = Math.tan((c.fov * Math.PI) / 360), tx = ty * (9 / 16);
    for (const [sx, sy] of [[0, 0], [-0.6, 0], [0.6, 0], [0, 0.6], [0, -0.4]])
      out.push({ o, d: fw.clone().addScaledVector(rt, sx * tx).addScaledVector(up, sy * ty), len, core: sx === 0 && sy === 0 });
  }
  return out;
};

/** horizontal quad facing up at height y covering x0..x1, z0..z1 with uv repeats (u along x, v along z) */
const quadUp = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y = 0) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(Array(6).fill([0, 1, 0]).flat(), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
};
const beamBetween = (a: THREE.Vector3, b: THREE.Vector3, th: number) => {
  const g = new THREE.BoxGeometry(th, a.distanceTo(b), th);
  const m = new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()), V(1, 1, 1));
  return g.applyMatrix4(m);
};
const hash = (x: number, z: number) => { const v = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return v - Math.floor(v); };

// ---------------- vehicles + guns (own objects, posed per frame) ----------------
const phong = (c: string, sh = 30) => twoTone(new THREE.MeshPhongMaterial({ color: c, specular: "#6b6b6b", shininess: sh }), 0.2);
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; };
/** Lewis gun on a tripod, barrel toward -z; returns the group, the swivel (yaw) and the cradle (pitch, recoil) */
const lewisGun = () => {
  const g = new THREE.Group(), swivel = new THREE.Group(), cradle = new THREE.Group();
  const dark = phong("#3a3d3a", 50), wood = lam("gunwood", () => ({ color: "#8a5a34" })), brass = phong("#a88a46", 60);
  for (let i = 0; i < 3; i++) { // tripod legs
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
    g.add(mesh(beamBetween(V(0, 1.05, 0), V(Math.sin(a) * 0.62, 0, Math.cos(a) * 0.62), 0.05), dark));
  }
  g.add(mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.16, 10), dark, 0, 1.06, 0));
  swivel.position.set(0, 1.15, 0); g.add(swivel); swivel.add(cradle);
  const shroud = new THREE.CylinderGeometry(0.085, 0.085, 0.82, 16); shroud.rotateX(Math.PI / 2);
  cradle.add(mesh(shroud, dark, 0, 0, -0.42));
  const bar = new THREE.CylinderGeometry(0.03, 0.03, 0.3, 8); bar.rotateX(Math.PI / 2);
  cradle.add(mesh(bar, dark, 0, 0, -0.95));
  cradle.add(mesh(new THREE.BoxGeometry(0.12, 0.13, 0.5), dark, 0, -0.01, 0.15));
  const drum = new THREE.CylinderGeometry(0.2, 0.2, 0.07, 22); cradle.add(mesh(drum, dark, 0, 0.11, 0.08));
  cradle.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.075, 10), brass, 0, 0.115, 0.08));
  const stock = new THREE.BoxGeometry(0.07, 0.15, 0.42); cradle.add(mesh(stock, wood, 0, -0.06, 0.58));
  cradle.add(mesh(new THREE.BoxGeometry(0.05, 0.16, 0.06), wood, 0, -0.14, 0.32)); // pistol grip
  return { g, swivel, cradle };
};
const wheel = (r: number, w: number) => { const c = new THREE.CylinderGeometry(r, r, w, 20); c.rotateX(Math.PI / 2); return c; };
/** 1930s army lorry (olive) or fire engine (red), nose toward +x, origin on the ground under the middle */
const truck = (fire: boolean) => {
  const g = new THREE.Group(), body = new THREE.Group(), wheels: THREE.Mesh[] = [];
  const paint = phong(fire ? "#e8251c" : "#6f6f3c", 40), dark = phong("#2c2b2e", 20), tyre = lam("tyre", () => ({ color: "#2e2a2c" }));
  const glass = lam("glass", () => ({ color: "#5a6f9a" })), chrome = phong("#cfd3d6", 80), wood = lam("bedwood", () => ({ color: fire ? "#7a2a22" : "#8a6a3e" }));
  g.add(body);
  body.add(mesh(boxGeo(V(-2.6, 0.55, -0.95), V(2.5, 0.75, 0.95)), dark)); // chassis
  body.add(mesh(boxGeo(V(1.2, 0.75, -0.62), V(2.55, 1.45, 0.62)), paint)); // bonnet
  body.add(mesh(boxGeo(V(2.5, 0.8, -0.55), V(2.62, 1.38, 0.55)), chrome)); // radiator
  body.add(mesh(boxGeo(V(0.1, 0.75, -0.95), V(1.25, 2.15, 0.95)), paint)); // cab
  body.add(mesh(boxGeo(V(1.24, 1.55, -0.75), V(1.27, 2.0, 0.75)), glass)); // windscreen
  for (const s of [-1, 1]) {
    body.add(mesh(boxGeo(V(0.35, 1.5, s > 0 ? 0.94 : -0.97), V(1.0, 1.95, s > 0 ? 0.97 : -0.94)), glass)); // side windows
    const hl = new THREE.CylinderGeometry(0.13, 0.13, 0.12, 14); hl.rotateZ(Math.PI / 2);
    body.add(mesh(hl, chrome, 2.6, 1.32, s * 0.48));
    // mudguards
    for (const x of [1.85, -1.6]) { const mg = new THREE.CylinderGeometry(0.56, 0.56, 0.32, 16, 1, true, -Math.PI / 2, Math.PI); mg.rotateX(Math.PI / 2); body.add(mesh(mg, paint, x, 0.5, s * 0.86)); }
  }
  if (fire) {
    body.add(mesh(boxGeo(V(-2.6, 0.75, -0.95), V(0.1, 1.55, 0.95)), paint));
    const lad = phong("#e2b450", 50);
    for (const s of [-1, 1]) body.add(mesh(boxGeo(V(-3.0, 1.95, s * 0.42 - 0.06), V(1.9, 2.07, s * 0.42 + 0.06)), lad)); // ladder rails (over the cab)
    for (let x = -2.8; x < 1.9; x += 0.4) body.add(mesh(boxGeo(V(x, 1.97, -0.42), V(x + 0.07, 2.05, 0.42)), lad));
    for (const x of [-2.4, 0.4]) for (const s of [-1, 1]) body.add(mesh(boxGeo(V(x, 1.55, s * 0.42 - 0.04), V(x + 0.08, 1.97, s * 0.42 + 0.04)), dark));
    for (const x of [-2.2, 0.0]) body.add(mesh(boxGeo(V(x, 1.55, -0.5), V(x + 0.1, 1.76, 0.5)), dark));
    const bell = new THREE.SphereGeometry(0.24, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2); body.add(mesh(bell, phong("#f0c24a", 90), 2.1, 1.47, 0));
    const reel = new THREE.CylinderGeometry(0.42, 0.42, 1.3, 18); reel.rotateX(Math.PI / 2); body.add(mesh(reel, phong("#f2ece0", 20), -1.4, 1.2, 0));
    for (const z of [-0.4, -0.13, 0.13, 0.4]) { const ring = new THREE.TorusGeometry(0.43, 0.035, 6, 24); body.add(mesh(ring, phong("#b8241c", 20), -1.4, 1.2, z)); }
  } else {
    body.add(mesh(boxGeo(V(-2.6, 0.75, -0.95), V(0.05, 0.85, 0.95)), wood)); // flat bed
    for (const s of [-1, 1]) body.add(mesh(boxGeo(V(-2.6, 0.85, s > 0 ? 0.88 : -0.95), V(0.05, 1.3, s > 0 ? 0.95 : -0.88)), wood)); // bed sides
    body.add(mesh(boxGeo(V(-2.65, 0.85, -0.95), V(-2.58, 1.3, 0.95)), wood));
  }
  for (const [x, z] of [[1.85, 0.86], [1.85, -0.86], [-1.6, 0.86], [-1.6, -0.86]]) {
    const w = mesh(wheel(0.45, 0.26), tyre, x, 0.45, z);
    w.add(mesh(wheel(0.2, 0.28), phong(fire ? "#e8e2d2" : "#5a5a32", 30)));
    wheels.push(w); g.add(w);
  }
  return { g, body, wheels };
};

type Gun = ReturnType<typeof lewisGun>;

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private fgs: { o: THREE.Object3D; a: number; b: number }[] = [];
  private wheat: THREE.InstancedMesh; private ears: THREE.InstancedMesh[] = []; private wheatSeg: { x: number; z: number; n: number }[] = []; private wheatKey = "";
  private posts: THREE.InstancedMesh; private gapPosts: THREE.Mesh[] = []; private wires: Strand[] = [];
  private postX: number[] = [];
  private fan: THREE.Group;
  private army: ReturnType<typeof truck>; private fireTruck: ReturnType<typeof truck>; private truckGun: Gun;
  private guns: Gun[] = [];
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere(); private q = new THREE.Quaternion();

  constructor(kit: Kit) {
    const R = this.root;
    // ---- sky + light (as the bridge short) ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.cloudMaps = { day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)) };
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.3, d = 620 + (i % 3) * 60;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 130 + (i % 4) * 30;
      m.position.set(Math.cos(a) * d, 110 + (i % 4) * 34, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    setSight(sightLines());

    // ---- ground ----
    const b = new Batch();
    const T = (t: THREE.Texture) => { t.anisotropy = 16; return t; };
    const Mscrub = lam("scrubHD", () => ({ map: T(scrubHD()) })), Mstub = lam("stubbleHD", () => ({ map: T(stubbleHD()) }));
    const Mroad = lam("roadHD", () => ({ map: T(roadHD()) })), Msoil = lam("soilHD", () => ({ map: T(soilHD()) }));
    b.add(quadUp(-900, 900, 10.5, 900, 450, 222), Mscrub);                     // scrub south of the road
    b.add(quadUp(-900, 900, 4.5, 10.5, 200, 1, 0.01), Mroad);                    // red dirt road (u along x)
    b.add(quadUp(-900, 900, -1.6, 4.5, 450, 3), Mstub);                          // stubble strip along the fence
    b.add(quadUp(-160, 160, WHEAT_Z[0], -1.6, 160, 47), Msoil);                   // tilled soil under the wheat
    b.add(quadUp(-900, -160, -900, -1.6, 220, 220), Mstub);                        // stubble paddocks around the crop
    b.add(quadUp(160, 900, -900, -1.6, 220, 220), Mstub);
    b.add(quadUp(-160, 160, -900, WHEAT_Z[0], 80, 200), Mscrub);
    // far hills: low ochre-olive domes
    const hill = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
    const hm = [lam("hillA", () => ({ color: "#a99a5c" })), lam("hillB", () => ({ color: "#8f9a5a" })), lam("hillC", () => ({ color: "#b8a26a" }))];
    ([[-360, 300, 220, 30, 120], [160, 420, 260, 38, 140], [460, 180, 180, 26, 130], [-460, -200, 200, 24, 150], [-90, -420, 260, 34, 140],
      [330, -360, 220, 30, 130], [560, -80, 170, 22, 120], [-600, 80, 210, 26, 140]] as const).forEach(([x, z, sx, sy, sz], i) =>
      b.add(hill, hm[i % 3], new THREE.Matrix4().compose(V(x, -2, z), new THREE.Quaternion(), V(sx, sy, sz))));
    // gum trees + bushes in the scrub, a few along the road and around the homestead (sight lines keep them out of shots)
    const r = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
    const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length) % a.length];
    for (let i = 0; i < 170; i++) {
      const x = (r() - 0.5) * 600, z = 16 + r() ** 1.6 * 260;
      prop(b, kit, pick(["tree_oak", "tree-high-round", "tree", "tree_default"]), x, 0, z, 8 + r() * 7, r() * 6);
    }
    for (let i = 0; i < 120; i++) prop(b, kit, pick(["plant_bushLarge", "plant_bush"]), (r() - 0.5) * 300, 0, 13 + r() * 60, 0.9 + r() * 0.7, r() * 6);
    for (let i = 0; i < 40; i++) prop(b, kit, pick(["tree_oak", "tree-high-round"]), (r() - 0.5) * 700, 0, -110 - r() * 200, 9 + r() * 6, r() * 6);
    for (const [x, z, h] of [[-44, -104, 11], [-18, -118, 12], [-50, -122, 10]] as const) prop(b, kit, "tree_oak", x, 0, z, h, x);
    // ---- homestead: house, tin tank, windpump ----
    house(b, -30, -110, 0, 12, 9, 3.6, 0, 0);
    const tin = lam("tinTank", () => ({ map: rep(tinHD("tinTank", "#b7bcc2"), 6, 1) }));
    b.add(new THREE.CylinderGeometry(1.6, 1.6, 2.6, 24), tin, new THREE.Matrix4().makeTranslation(-20.5, 1.3 + 1.2, -106));
    b.add(new THREE.ConeGeometry(1.7, 0.6, 24), roofMatOf("#8f97a8"), new THREE.Matrix4().makeTranslation(-20.5, 2.5 + 1.2 + 0.3, -106));
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(boxGeo(V(-20.5 + dx * 1.1 - 0.08, 0, -106 + dz * 1.1 - 0.08), V(-20.5 + dx * 1.1 + 0.08, 1.2, -106 + dz * 1.1 + 0.08)), lam("wood", () => ({ color: "#8a6a4a" })));
    const steel = phong("#9aa0a6", 30), WP: V3 = [-12, 0, -102];
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(beamBetween(V(WP[0] + dx * 1.3, 0, WP[2] + dz * 1.3), V(WP[0] + dx * 0.25, 10, WP[2] + dz * 0.25), 0.12), steel);
    for (const h of [3, 6, 8.5]) { const w = 1.3 - (h / 10) * 1.05; b.add(boxGeo(V(WP[0] - w, h, WP[2] - w), V(WP[0] + w, h + 0.1, WP[2] + w)), steel); }
    this.fan = new THREE.Group();
    const vane = lam("vane", () => ({ color: "#d9d2c0", side: THREE.DoubleSide }));
    for (let k = 0; k < 14; k++) { const bl = mesh(new THREE.BoxGeometry(0.28, 1.4, 0.03), vane); bl.position.y = 1.0; const arm = new THREE.Group(); arm.rotation.z = (k / 14) * Math.PI * 2; bl.rotation.y = 0.5; arm.add(bl); this.fan.add(arm); }
    this.fan.add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.25, 12).rotateX(Math.PI / 2), steel));
    this.fan.position.set(WP[0], 10.3, WP[2] + 0.4);
    const tail = mesh(boxGeo(V(-0.05, -0.6, 0.5), V(0.05, 0.6, 2.8)), lam("tailvane", () => ({ color: "#c8352c" })));
    tail.position.set(WP[0], 10.3, WP[2]);
    R.add(this.fan, tail);
    // ---- army camp: ridge tent + trestle table + crates ----
    const tentM = lam("tentHD", () => ({ map: canvasHD(), side: THREE.DoubleSide }));
    const [cx, , cz] = CAMP;
    const tz = cz + 3.2;
    const tentG = new THREE.BufferGeometry();
    tentG.setAttribute("position", new THREE.Float32BufferAttribute([
      -1.8, 0, -1.6, -1.8, 2.2, 0, 1.8, 2.2, 0, -1.8, 0, -1.6, 1.8, 2.2, 0, 1.8, 0, -1.6,
      1.8, 0, 1.6, 1.8, 2.2, 0, -1.8, 2.2, 0, 1.8, 0, 1.6, -1.8, 2.2, 0, -1.8, 0, 1.6,
      -1.8, 0, -1.6, -1.8, 0, 1.6, -1.8, 2.2, 0], 3));
    tentG.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0, 0, 1, 0, 0.5, 1], 2));
    tentG.computeVertexNormals();
    b.add(tentG, tentM, new THREE.Matrix4().makeTranslation(cx + 1.2, 0, tz));
    const tbl = lam("table", () => ({ color: "#9a7448" }));
    b.add(boxGeo(V(cx - 0.75, 0.74, cz + 0.05), V(cx + 0.75, 0.8, cz + 0.8)), tbl);
    for (const [dx, dz] of [[-0.68, 0.12], [0.68, 0.12], [-0.68, 0.72], [0.68, 0.72]]) b.add(boxGeo(V(cx + dx - 0.03, 0, cz + dz - 0.03), V(cx + dx + 0.03, 0.74, cz + dz + 0.03)), tbl);
    b.add(boxGeo(V(cx + 2.0, 0, cz + 0.2), V(cx + 2.7, 0.5, cz + 0.8)), lam("crate", () => ({ color: "#7d6a42" })));
    b.add(boxGeo(V(cx + 2.1, 0.5, cz + 0.3), V(cx + 2.6, 0.85, cz + 0.7)), lam("crate", () => ({ color: "#7d6a42" })));
    b.build(R);
    setSight([]);

    // ---- wheat: rounded rows (instanced segments 1.25 m wide x 3 m long), eaten ones squash to stubble ----
    const segG = new THREE.CylinderGeometry(0.84, 0.84, 3.0, 14, 1, false, 0, Math.PI); // closed half-discs at the ends: a cut row reads solid
    segG.rotateX(Math.PI / 2); segG.rotateZ(Math.PI / 2); // half-cylinder along z, dome up, flat side on the soil
    segG.scale(1, WHEAT_H / 0.84, 1);
    const wm = lam("wheatHD", () => ({ map: rep(T(wheatHD()), 1, 1), side: THREE.DoubleSide }));
    const xs: number[] = [], zs: number[] = [];
    for (let x = -158; x <= 158; x += 1.6) xs.push(x);
    for (let z = WHEAT_Z[0] + 1.5; z <= WHEAT_Z[1] - 1.4; z += 3.0) zs.push(z);
    const capM = lam("wheatCap", () => ({ color: "#e2b04c" }));
    this.wheat = new THREE.InstancedMesh(segG, [wm, capM, capM], xs.length * zs.length);
    this.wheat.castShadow = true; this.wheat.receiveShadow = true; this.wheat.frustumCulled = false;
    for (const x of xs) for (const z of zs) this.wheatSeg.push({ x, z, n: hash(Math.round(x * 10), Math.round(z * 10)) });
    this.wheat.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(this.wheatSeg.length * 3), 3);
    R.add(this.wheat);
    // ear fringe (alpha cards, inked in the texture, NOINK): one along the ridge + three across the dome per segment
    const H = WHEAT_H, rowG = new THREE.PlaneGeometry(3.0, 0.55).rotateY(Math.PI / 2).translate(0, H - 0.12 + 0.275, 0);
    const arcs: THREE.BufferGeometry[] = [-1.0, 0, 1.0].map((z) => new THREE.PlaneGeometry(1.68, 1.3 * H).translate(0, 0.65 * H, z));
    const arcG = mergeGeometries(arcs)!;
    const earMat = (key: string, tex: THREE.Texture) => { const m = new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, color: "#ece0c4" }); m.name = key; return m; };
    for (const [g, m] of [[rowG, earMat("earsRow", earsRowHD())], [arcG, earMat("earsArc", earsArcHD())]] as const) {
      const im = new THREE.InstancedMesh(g, m, this.wheatSeg.length);
      im.frustumCulled = false; im.receiveShadow = true; im.layers.set(NOINK);
      this.ears.push(im); R.add(im);
    }

    // ---- fence along z = 0: posts every 3 m, three wires; the gap posts topple (own meshes) ----
    const postM = lam("post", () => ({ color: "#8f7a5e" })), postG = new THREE.BoxGeometry(0.11, 1.3, 0.11).translate(0, 0.65, 0);
    for (let x = -150; x <= 150; x += 3) this.postX.push(x);
    const fixed = this.postX.filter((x) => !GAP_X.includes(x));
    this.posts = new THREE.InstancedMesh(postG, postM, fixed.length);
    fixed.forEach((x, i) => this.posts.setMatrixAt(i, this.m4.makeTranslation(x, 0, 0)));
    this.posts.castShadow = true; this.posts.receiveShadow = true; this.posts.frustumCulled = false; R.add(this.posts);
    for (const x of GAP_X) { const m = mesh(postG, postM, x, 0, 0); this.gapPosts.push(m); R.add(m); }
    const wireM = phong("#6e7378", 60);
    for (let k = 0; k < 3; k++) { const s = new Strand(this.postX.length, 0.022, 0.022, wireM, 1, false); this.wires.push(s); R.add(s.mesh); }

    // ---- vehicles + guns ----
    this.army = truck(false); this.fireTruck = truck(true);
    this.truckGun = lewisGun();
    this.truckGun.g.scale.setScalar(1); this.truckGun.g.position.set(-1.5, 0.85, 0); this.army.body.add(this.truckGun.g);
    for (const t of [this.army, this.fireTruck]) R.add(t.g);
    for (let i = 0; i < 2; i++) { const gun = lewisGun(); this.guns.push(gun); R.add(gun.g); }
    for (const fg of FOREGROUND) {
      const o = kitClone(kit, fg.kit, fg.s ?? 1);
      if (!o) continue;
      o.position.set(...fg.pos); o.rotation.y = fg.yaw ?? 0; o.visible = false;
      this.fgs.push({ o, a: fg.a, b: fg.b }); R.add(o);
    }
  }

  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(s.sunAz ?? SUN_SHOT[id]?.az ?? L.az), el = THREE.MathUtils.degToRad(s.sunEl ?? SUN_SHOT[id]?.el ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** share of the crop eaten by now (0 = untouched); segments with noise below it are flattened */
  private eaten(id: number, t: number) {
    if (id <= 13) return 0;
    if (id === 14 || id === 15) return 0.14;
    if (id === 16) return lin([[57.6, 0.18], [60.1, 0.82]], t);
    return 0.86;
  }
  private poseWheat(id: number, t: number) {
    const p = Math.round(this.eaten(id, t) * 60) / 60, key = `${p}`;
    if (key === this.wheatKey) return;
    this.wheatKey = key;
    const c = new THREE.Color(), cut = new THREE.Color("#b88f55"), whole = new THREE.Color("#ffffff");
    this.wheatSeg.forEach((s, i) => {
      // eaten patches spread from the scrub side (south) of the paddock and from a few seeds: noise + distance bias
      const bias = 0.25 * clamp01((s.z + 60) / 60) + 0.18 * Math.sin(s.x * 0.08 + s.z * 0.05);
      const gone = s.n * 0.75 + (1 - bias) * 0.25 < p;
      const sy = gone ? 0.16 : 0.94 + 0.12 * hash(Math.round(s.x * 10), 7); // one height per row: no seams along it
      this.m4.compose(this.v.set(s.x, 0, s.z), this.q.identity(), new THREE.Vector3(1, sy, 1));
      this.wheat.setMatrixAt(i, this.m4);
      for (const e of this.ears) e.setMatrixAt(i, this.m4);
      c.copy(gone ? cut : whole).multiplyScalar(gone ? 1 : 0.95 + 0.1 * hash(Math.round(s.x * 10), 9));
      this.wheat.setColorAt(i, c);
    });
    this.wheat.instanceMatrix.needsUpdate = true;
    for (const e of this.ears) e.instanceMatrix.needsUpdate = true;
    if (this.wheat.instanceColor) this.wheat.instanceColor.needsUpdate = true;
  }
  /** fence posts in the gap lean over toward the wheat between TRAMPLE[0..1] in shot 4, lie flat afterwards */
  private postLean(id: number, t: number, k: number) {
    if (id < 4) return 0;
    if (id > 4) return 1.35;
    const t0 = TRAMPLE[0] + k * 0.18;
    return 1.35 * smooth((t - t0) / 0.42) ** 1.6;
  }
  private poseFence(id: number, t: number) {
    const tops = (x: number, h: number): THREE.Vector3 => {
      const k = GAP_X.indexOf(x);
      if (k < 0) return V(x, h, 0);
      const a = this.postLean(id, t, k);
      return V(x, h * Math.cos(a), -h * Math.sin(a));
    };
    GAP_X.forEach((x, k) => { const m = this.gapPosts[k]; m.position.set(x, 0, 0); m.rotation.set(-this.postLean(id, t, k), 0, 0); });
    [0.42, 0.78, 1.14].forEach((h, k) => this.wires[k].set(this.postX.map((x) => {
      const p = tops(x, h);
      // slack wire droops between a fallen post and its neighbours
      if (GAP_X.includes(x)) p.y = Math.max(0.03, p.y);
      return p;
    })));
  }
  private poseGun(gun: Gun, g: GunPose | null) {
    gun.g.visible = !!g;
    if (!g) return;
    gun.g.position.set(...g.pos);
    gun.swivel.rotation.set(0, g.yaw, 0);
    gun.cradle.rotation.set(g.pitch, 0, 0);
    gun.cradle.position.z = g.recoil;
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light];
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.15; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- light rig ----
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    if (s.light === "golden") Rr = Math.max(Rr, 30);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, sun, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    const showSun = s.light === "golden";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light][i % 4];
    }
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;
    // ---- set pieces ----
    this.poseWheat(id, t);
    this.poseFence(id, t);
    this.fan.rotation.z = -t * 2.2;
    // army truck: hidden until it arrives in shot 6
    const showTruck = id >= 6 && id !== 13 && !(id === 6 && t < 20.0);
    const ax = truckX(id, t), mv = truckMoving(id, t);
    this.army.g.visible = showTruck;
    this.army.g.position.set(ax, 0, ROAD_Z);
    this.army.body.position.y = mv ? 0.035 * Math.abs(Math.sin(t * 9.0)) + 0.02 * Math.sin(t * 23) : 0;
    this.army.body.rotation.x = mv ? 0.012 * Math.sin(t * 7.3) : 0;
    for (const w of this.army.wheels) w.rotation.z = -ax / 0.45;
    this.truckGun.swivel.rotation.y = id === 11 || id === 12 ? 0.25 * Math.sin(t * 1.3) : 0;
    // fire truck (shot 13 only)
    this.fireTruck.g.visible = id === 13;
    const fxp = FIRE[0] - 7 + 3.2 * Math.max(0, t - 43.7);
    this.fireTruck.g.position.set(fxp, 0, ROAD_Z);
    this.fireTruck.body.position.y = 0.03 * Math.abs(Math.sin(t * 8));
    for (const w of this.fireTruck.wheels) w.rotation.z = -fxp / 0.45;
    // tripod guns
    gunsAt(id, t).forEach((g, i) => this.poseGun(this.guns[i], g));
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, { pos: cam.position, right, sun: sunDir });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5 * Math.max(0.4, sc2)))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e2.use(!!p.soft);
      e2.mesh.visible = true;
      e2.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e2.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p.rot ?? 0); }
      e2.mesh.scale.set(p.w, p.h, 1);
      fused.push(e2);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e2 of fused) e2.bind();
    return focus;
  }
}
// keep the unused import list honest for tsc noUnusedLocals setups
export const _pen = Pen;
