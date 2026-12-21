// The sets: the toy world map (shots 1-8), the tech field with jet / computer / rocket / Moon (9, 10),
// the grandparents' living room (11) and the classroom with the alternate-world wall map (12).
import * as THREE from "three";
import { Batch, Kit, V, lam, addVeg } from "../../../src/engine/build";
import { ctex } from "../../../src/engine/look/paint";
import { LIGHTS, LOOK } from "../../../src/engine/look/lights";
import { TONE, CHAR, untone } from "../../../src/engine/look/shade";
import { NOINK } from "../../../src/engine/post/ink";
import { Pool, Actor, Fx, SUN } from "../../../src/engine/cards";
import { WorldMap, Flagpole, BORDERS, merc, paintMap } from "../../../src/library/environments/worldmap/map";
import { FlagCode } from "../../../src/library/characters/flags";
import { jet, computer, rocket, moon } from "../../../src/library/environments/props/tech";
import { room, bx } from "../../../src/library/environments/rooms";
import { mountains, hills, clouds, village } from "../../../src/library/environments/scenery";
import { stage } from "./cast";
import { tileAt, altColor, ALT_LATE, centreOf } from "./mapstate";
import {
  FPS, camAt, MAP, MS, MD, FIELD, HOME, CLASS, mp, NEVER, FRANCE, ONE, WALL, KOREA, SPLIT, TWO, POLAND, OLD, EAST,
  EMPIRE, INDIA, AFRICA, UN, UN_X, COLD, JETS, COMPUTERS, ROCKETS, MOON, SLIP, V3,
} from "./story";

export const loadKit = async (): Promise<Kit> => ({});

const col = (c: string) => lam("c" + c, () => ({ color: c }));
const cl = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
const pop = (u: number) => (u >= 1 ? 1 : u <= 0 ? 0 : 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2);
const rnd = (() => { let s = 41; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
const MOON_POS: V3 = [FIELD[0] + 2, 120, FIELD[2] - 170];

/** a rocket's height above its pad at time t (lift-off on "Moon", sputters and sags on "slip") */
export const rocketY = (t: number) => {
  if (t < MOON - 0.25) return 0;
  const up = 34 * ease((t - MOON + 0.25) / 1.6) ** 1.4;
  const sag = t > SLIP ? 7 * ease((t - SLIP) / 1.4) : 0;
  return up - sag;
};

type Fl = { code: FlagCode; pos: V3; s: number; yaw?: number };

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi = new THREE.HemisphereLight("#ffffff", "#b49a78", 0.55);
  private sun = new THREE.DirectionalLight("#fff3e0", 2.8);
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 40, 400);
  private map: WorldMap; private flags: Flagpole[] = [];
  private berlin: THREE.Mesh[] = []; private dmz: THREE.Mesh[] = []; private curtain: THREE.Mesh[] = [];
  private field = new THREE.Group(); private jet: THREE.Group; private comp: THREE.Group; private rocket: THREE.Group; private moon: THREE.Group;
  private home = new THREE.Group(); private klass = new THREE.Group(); private ground: THREE.Mesh;

  constructor(_kit: Kit) {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform vec3 c0, c1; varying vec3 vP; void main(){ gl_FragColor = vec4(mix(c0, c1, smoothstep(0.0, 0.55, normalize(vP).y)), 1.0); }",
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(5000, 32, 16), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.sky, this.hemi, this.sun, this.sun.target);

    // ---- the map ----
    this.map = new WorldMap(MAP, { S: MS, depth: MD });
    R.add(this.map.group);
    this.berlin = [...this.map.wall(BORDERS.DEU, 0.9, 0.3, "#b9b4ac", 0.7), ...this.map.ring(13.4, 52.5, 0.32, 0.7, 0.22, 12)];
    this.dmz = this.map.wall(BORDERS.KOR, 0.45, 0.12, "#6f7480", 0.35);
    const ic = [10.9, 54.0, 10.95, 53.6, 10.6, 53.37, 11.6, 53.04, 10.95, 52.6, 10.6, 51.9, 10.2, 51.4, 9.95, 51.0, 10.6, 50.35, 12.1, 50.32, 13.8, 48.8, 15, 49, 16.9, 48.6, 16.5, 47.5, 16.1, 46.9, 13.8, 45.6];
    this.curtain = this.map.wall(ic.map((v, i) => (i % 2 ? merc(v) : v)), 1.6, 0.35, "#7a7f88", 1.1);
    for (let i = 0; i < 12; i++) this.flags.push(new Flagpole(R, 4, 2.4));

    // ---- tech field: grass, runway, launch pad, props, Moon ----
    const b = new Batch();
    bx(b, FIELD, -80, -0.05, -4, 160, 0.06, 8, "#5a5f6a");                       // runway
    for (let i = -9; i <= 9; i++) bx(b, FIELD, i * 8 - 1.5, 0.02, -0.25, 3, 0.04, 0.5, "#f4f2ec");
    bx(b, FIELD, -1, 0, -12, 8, 0.6, 8, "#9aa0aa");                                // launch pad
    for (const x of [-0.4, 6]) bx(b, FIELD, x, 0.6, -11.4, 0.4, 16, 0.4, "#d8473f"); // gantry legs
    for (let y = 2; y < 16; y += 3) bx(b, FIELD, -0.4, 0.6 + y, -11.4, 6.8, 0.25, 0.4, "#d8473f");
    hills(b, FIELD, 16, 90, 260, 20, 40, 61); mountains(b, FIELD, 14, 420, 700, 90, 180, 62);
    village(b, FIELD, -70, -120, 8, 40, 1.4, 63);
    for (let i = 0; i < 40; i++) { const a = rnd() * 6.28, r = 40 + rnd() * 60; addVeg(b, i % 3 ? "round" : "cone", FIELD[0] + Math.cos(a) * r, 0, FIELD[2] - Math.abs(Math.sin(a)) * r - 20, 5 + rnd() * 4, i); }
    b.build(this.field);
    this.jet = jet(); this.comp = computer(); this.rocket = rocket(); this.moon = moon(20);
    this.comp.position.set(FIELD[0] - 5, 0, FIELD[2] - 3);
    this.rocket.position.set(FIELD[0] + 3, 0.6, FIELD[2] - 8);
    this.moon.position.set(...MOON_POS);
    this.field.add(this.jet, this.comp, this.rocket, this.moon);
    const cg = new THREE.Group(); clouds(cg, FIELD, 12, 80, 600, 60, 140, 64); this.field.add(cg);
    R.add(this.field);

    // ---- living room ----
    const hb = new Batch();
    room(hb, HOME, 11, 3.4, 9, 3.6, "#f3dcb0", "#b07a4a", "#fff6e2");
    bx(hb, HOME, -3.4, 0, -1.8, 6.8, 0.5, 1.2, "#6a8a5a");                       // sofa seat
    bx(hb, HOME, -3.4, 0.5, -2.1, 6.8, 0.75, 0.4, "#5a7a4a");                     // sofa back
    for (const x of [-3.6, 3.4]) bx(hb, HOME, x, 0, -2.1, 0.3, 0.85, 1.5, "#5a7a4a");
    bx(hb, HOME, -3.0, 0.0, -0.4, 6.0, 0.02, 3.2, "#c46a5a");                    // rug
    bx(hb, HOME, -1.3, 2.0, -3.38, 2.6, 1.2, 0.05, "#8fd0f5");                    // window
    bx(hb, HOME, -1.4, 1.9, -3.36, 2.8, 0.12, 0.06, "#fff6e2"); bx(hb, HOME, -1.4, 3.2, -3.36, 2.8, 0.12, 0.06, "#fff6e2");
    for (const [x, c] of [[-4.6, "#e9a84a"], [3.4, "#7aa0d8"], [4.4, "#d8587a"]] as [number, string][]) { bx(hb, HOME, x, 2.0, -3.37, 0.8, 0.9, 0.04, "#6a4a30"); bx(hb, HOME, x + 0.08, 2.08, -3.35, 0.64, 0.74, 0.04, c); }
    bx(hb, HOME, 4.0, 0, -2.6, 0.8, 0.7, 0.8, "#8a5a3a"); bx(hb, HOME, 4.3, 0.7, -2.4, 0.08, 1.0, 0.08, "#2e2a2c"); // side table + lamp
    hb.build(this.home);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.45, 16, 1, true), col("#f6e6b8")); shade.position.set(HOME[0] + 4.34, 1.85, HOME[2] - 2.36); this.home.add(shade);
    R.add(this.home);

    // ---- classroom: wall map of the other world, desks ----
    const kb = new Batch();
    room(kb, CLASS, 12, 4.2, 8, 3.8, "#e6e0c6", "#c49a6a", "#ffffff");
    bx(kb, CLASS, -3.05, 1.05, -4.18, 6.1, 3.2, 0.06, "#6a4a30");                  // map frame
    for (const [x, z] of [[0, 0.3], [-2.2, -1.2], [2.2, -1.2], [-2.2, 1.6], [2.2, 1.6]] as [number, number][]) {
      bx(kb, CLASS, x - 0.6, 0.7, z - 0.35, 1.2, 0.06, 0.7, "#d8a868");             // desk top
      for (const [dx, dz] of [[-0.55, -0.3], [0.5, -0.3], [-0.55, 0.25], [0.5, 0.25]]) bx(kb, CLASS, x + dx, 0, z + dz, 0.05, 0.7, 0.05, "#6a6f7a");
      bx(kb, CLASS, x - 0.3, 0.42, z - 0.9, 0.6, 0.05, 0.45, "#6a8ab0");           // chair (behind the desk: students face the camera)
    }
    bx(kb, CLASS, 4.2, 1.2, -4.18, 1.4, 1.0, 0.05, "#2f5a48");                     // little chalkboard
    kb.build(this.klass);
    const wm = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 2.9), new THREE.MeshBasicMaterial({
      map: ctex("altWallMap", 2048, 1024, (g) => paintMap(g, 2048, 1024, [-170, 180, -56, 78], altColor, "#8cc4f2", ALT_LATE)) }));
    wm.position.set(CLASS[0], 2.65, CLASS[2] - 4.1); wm.layers.set(NOINK); this.klass.add(wm);
    const glob = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 16), col("#5aa5f0")); glob.position.set(CLASS[0] + 4.8, 1.0, CLASS[2] - 3.6); this.klass.add(glob);
    R.add(this.klass);

    // one grass ground for the field (the rooms have floors)
    const gm = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), lam("ww2Ground", () => ({ color: "#7cc65a" })));
    gm.rotation.x = -Math.PI / 2; gm.position.set(FIELD[0], -0.06, FIELD[2]); gm.receiveShadow = true; this.ground = gm; R.add(gm);
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** which flags stand where, per shot */
  private flagsAt(id: number, t: number): Fl[] {
    const p = (u: number) => pop(cl(u));
    const top = (k: string, y = 0): V3 => { const c = centreOf(k); return [MAP[0] + c[0] * MS, MAP[1] + MD + y, MAP[2] - c[1] * MS]; };
    const out: Fl[] = [];
    if (id === 2) out.push({ code: "FRA", pos: mp(2.4, 46.8), s: 1.6 * p((t - FRANCE + 0.1) / 0.4) });
    if (id === 4) {
      const g = top("DEU");
      if (t >= ONE + 0.3) out.push({ code: "DEU", pos: [g[0] - 2, g[1], g[2] + 2], s: 1.5 * p((t - ONE - 0.3) / 0.4) });
    }
    if (id === 5) {
      const n = top("PRK"), s = top("KOR"), sep = 1 - ease((t - SPLIT) / 0.5), gone = 1 - cl((t - SPLIT - 0.4) / 0.3);
      out.push({ code: "KOR_N", pos: [n[0], n[1], n[2] - 0.6 * sep], s: 1.2 * gone });
      out.push({ code: "KOR_S", pos: [s[0] + 0.5, s[1], s[2] + 0.6 * sep], s: 1.2 * gone });
      out.push({ code: "KOR_U", pos: mp(127.2, 38.6), s: 1.5 * p((t - TWO + 0.4) / 0.4) });
    }
    if (id === 6) {
      // the Polish flag rides on Poland as it moves
      const a = centreOf("POL"), b = centreOf("POL38"), u = ease((t - OLD) / (EAST - OLD));
      const up = 2.2 * Math.sin(Math.PI * cl((t - OLD) / (EAST - OLD + 0.05)));
      out.push({ code: "POL", pos: [MAP[0] + (a[0] + (b[0] - a[0]) * u) * MS, MD + up + 0.06, MAP[2] - (a[1] + (b[1] - a[1]) * u) * MS], s: 2.2 * p((t - POLAND + 0.6) / 0.4) });
      out.push({ code: "DEU", pos: top("DEU"), s: 2.0 });
    }
    if (id === 7) {
      out.push({ code: "GBR", pos: mp(-1.8, 52.8), s: 1.8 * p((t - EMPIRE) / 0.4) });
      out.push({ code: "GBR", pos: mp(78, 22), s: 5 * p((t - INDIA) / 0.4) });
      for (const [k, d] of [["NGA", 0], ["KEN", 0.2], ["ZAF", 0.4], ["SDN", 0.6]] as [string, number][]) out.push({ code: "GBR", pos: top(k), s: 9 * p((t - AFRICA - d) / 0.4) });
    }
    if (id === 8) {
      const sink = 1 - ease((t - UN_X - 0.2) / 0.5);
      out.push({ code: "UN", pos: mp(-74, 40.7), s: 1.6 * p((t - UN + 1.0) / 0.4) * sink });
      const shrink = 1 - ease((t - COLD - 0.6) / 0.6);
      out.push({ code: "USA", pos: mp(9.5, 50.5), s: 5 * shrink, yaw: 0.3 });
      out.push({ code: "SOV", pos: mp(25.5, 53.5), s: 5 * shrink, yaw: -0.3 });
    }
    void KOREA;
    return out;
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, L = LIGHTS.day, K = LOOK.day, c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = THREE.MathUtils.clamp(cam.position.distanceTo(V(...c.look)) * 0.04, 0.05, 20); cam.far = 8000;
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    const onMap = id <= 8, inField = id === 9 || id === 10, indoor = id === 11 || id === 12;
    cam.layers.enable(NOINK);
    const sunDir = indoor ? V(-0.3, 0.8, 0.7).normalize() : onMap ? V(0.35, 0.85, 0.4).normalize() : V(0.55, 0.7, 0.45).normalize();
    SUN.copy(sunDir);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = indoor ? 0.95 : L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = indoor ? L.sunI * 0.7 : L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.2 + 7, 10, 500), SD = Math.max(220, Rr * 1.6);
    this.sun.position.copy(focus).addScaledVector(sunDir, SD); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = Math.max(5, SD - Rr * 1.6); sc.far = SD + Rr * 1.6; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    untone(indoor ? "#cdbfa4" : "#cfeaff", this.skyMat.uniforms.c0.value);
    untone(indoor ? "#a89c88" : "#5aa5f0", this.skyMat.uniforms.c1.value);
    this.sky.position.copy(cam.position);
    untone(onMap ? "#cfe4f6" : L.fog, this.fog.color); this.fog.near = onMap ? 500 : 150; this.fog.far = onMap ? 2600 : 1400;
    scene.fog = indoor ? null : this.fog; scene.background = null;

    this.map.group.visible = onMap; this.field.visible = inField; this.home.visible = id === 11; this.klass.visible = id === 12;
    this.ground.visible = inField;

    // ---- map tiles ----
    if (onMap) for (const [k, tile] of Object.entries(this.map.tiles)) {
      const s = tileAt(k, id, t);
      if (!s) { tile.g.visible = false; continue; }
      tile.set(s.color, s.lift, s.scale, s.dx, s.dz);
    }
    // the wall between the Germanies (falls on "No Berlin Wall"), the DMZ fence, the iron curtain
    this.berlin.forEach((m, i) => {
      m.visible = id === 4;
      const u = ease((t - WALL - 0.05 - (i % 7) * 0.05) / 0.45), r = m.userData.rest as THREE.Vector3;
      m.rotation.x = u * 1.45 * (i % 2 ? 1 : -1); m.position.set(r.x, r.y - u * 0.5, r.z); m.scale.y = 1 - 0.6 * u;
    });
    this.dmz.forEach((m, i) => { m.visible = id === 5 && t < SPLIT + 0.6; const r = m.userData.rest as THREE.Vector3; const u = ease((t - SPLIT - (i % 5) * 0.03) / 0.35); m.position.set(r.x, r.y - u * 0.5, r.z); m.scale.y = Math.max(0.01, 1 - u); });
    this.curtain.forEach((m, i) => {
      m.visible = id === 8 && t > 33.8;
      const r = m.userData.rest as THREE.Vector3, up = ease((t - 34.0 - (i % 9) * 0.02) / 0.35), down = ease((t - COLD - 0.05 - (i % 6) * 0.05) / 0.5);
      m.rotation.x = down * 1.45 * (i % 2 ? 1 : -1); m.position.set(r.x, r.y - (1 - up) * 1.6 - down * 0.7, r.z); m.scale.y = Math.max(0.01, up * (1 - 0.5 * down));
    });
    // flags
    const fl = onMap ? this.flagsAt(id, t) : [];
    this.flags.forEach((p, i) => { const q = fl[i]; if (!q) { p.g.visible = false; return; } p.set(q.code, q.pos, q.s, t + i, q.yaw ?? 0.35); });

    // ---- tech field ----
    if (inField) {
      const jx = -90 + 140 * cl((t - JETS + 0.4) / 1.6);
      this.jet.position.set(FIELD[0] + jx, 15 + Math.sin(t * 2) * 0.3, FIELD[2] - 18); this.jet.rotation.set(0.05, 0, Math.sin(t * 3) * 0.05);
      this.jet.visible = id === 9 && t > JETS - 0.5 && jx < 45;
      const cs = pop(cl((t - COMPUTERS + 0.1) / 0.4)); this.comp.scale.set(cs, Math.max(0.001, cs), cs); this.comp.visible = cs > 0.01;
      const rs = id === 10 ? 1 : pop(cl((t - ROCKETS + 0.1) / 0.4)), ry = rocketY(t), wob = t > SLIP ? Math.sin(t * 23) * 0.06 * (1 - cl((t - SLIP - 1.2) / 1)) : 0;
      this.rocket.scale.set(rs, Math.max(0.001, rs), rs); this.rocket.visible = rs > 0.01;
      this.rocket.position.set(FIELD[0] + 3 + (t > SLIP ? (t - SLIP) * 0.4 : 0), 0.6 + ry, FIELD[2] - 8); this.rocket.rotation.z = wob + (t > SLIP ? -0.12 * ease((t - SLIP) / 1.2) : 0);
      this.moon.visible = id === 10;
    }

    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, t, { pos: cam.position, right, sun: sunDir }, this.rocket.position);
    let n = 0;
    for (const p of st.places) {
      const a2 = this.actor(n++), s = p.scale ?? 1;
      const [w, h, kk] = p.size ?? [300, 500, 0.5];
      a2.r = this.pool.req(p.key, w, h, kk, p.draw);
      a2.mesh.visible = true;
      a2.mesh.position.set(p.x, p.y, p.z);
      a2.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0);
      a2.mesh.scale.set(p.mirror ? -s : s, s, s);
    }
    for (let i = n; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let m = 0;
    for (const p of st.fx) {
      const e = this.fx(m++);
      e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e.use(!!p.soft);
      e.mesh.visible = true;
      e.mesh.position.set(p.x, p.y, p.z);
      e.mesh.scale.set(p.w, p.h, 1);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e.mesh.quaternion.copy(cam.quaternion); if (p.rot) e.mesh.rotateZ(p.rot); }
    }
    for (let i = m; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (let i = 0; i < n; i++) this.actors[i].bind();
    for (let i = 0; i < m; i++) this.fxs[i].bind();
    void NEVER; void COLD;
    return focus;
  }
}
