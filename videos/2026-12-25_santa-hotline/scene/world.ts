// The sets: a 1955 living room (tree, coffee table, phone table), the air-defence control room (glowing plotting board of
// North America, consoles with radar scopes, desks, the colonel's desk with the red phone, a red alarm lamp), the night
// sky above a cloud sea (sleigh), a modern living room (sofa, TV, tree).
import * as THREE from "three";
import { Batch, Kit, V, lam } from "../../../src/engine/build";
import { ctex } from "../../../src/engine/look/paint";
import { LIGHTS, LOOK, LightPreset } from "../../../src/engine/look/lights";
import { TONE, CHAR, untone } from "../../../src/engine/look/shade";
import { NOINK } from "../../../src/engine/post/ink";
import { Pool, Actor, Fx, SUN } from "../../../src/engine/cards";
import { room, bx } from "../../../src/library/environments/rooms";
import { xmasTree } from "../../../src/library/environments/props/winter";
import { paintMap } from "../../../src/library/environments/worldmap/map";
import { seeded } from "../../../src/library/environments/scenery";
import { stage, CamX, DESKS } from "./cast";
import { FPS, camAt, HOME, BASE, SKY, MOD, EMERG, ATTACK } from "./story";

export const loadKit = async (): Promise<Kit> => ({});

const col = (c: string) => lam("c" + c, () => ({ color: c }));

const NIGHT: LightPreset = { ...LIGHTS.day, lit: [0.95, 1.05, 1.4], shade: [0.2, 0.22, 0.4], lift: [0.05, 0.06, 0.14], charTint: [0.88, 0.92, 1.08],
  sunCol: "#c8d8ff", sunI: 2.0, sky: "#8aa0d8", ground: "#3a4068", hemiI: 0.6 };
const COSY: LightPreset = { ...LIGHTS.day, lit: [1.6, 1.32, 1.0], shade: [0.36, 0.26, 0.3], lift: [0.08, 0.05, 0.06], charTint: [1.04, 0.95, 0.86] };
/** fluorescent control room: cool, slightly green */
const BASEL: LightPreset = { ...LIGHTS.day, lit: [1.25, 1.35, 1.4], shade: [0.24, 0.28, 0.36], lift: [0.05, 0.07, 0.1], charTint: [0.95, 1.0, 1.02] };

/** a living room into a Batch: walls, floor, window, rug, armchair */
const livingRoom = (b: Batch, o: [number, number, number], wall: string, floor: string, rug: string, chair: string) => {
  room(b, o, 9, 3.4, 4, 3.2, wall, floor, "#fff6e2");
  bx(b, o, -0.4, 1.4, -3.38, 1.8, 1.2, 0.05, "#1a2450"); bx(b, o, -0.5, 1.3, -3.36, 2.0, 0.1, 0.06, "#fff6e2"); bx(b, o, -0.5, 2.6, -3.36, 2.0, 0.1, 0.06, "#fff6e2");
  bx(b, o, -2.4, 0, -1.4, 4.4, 0.02, 2.8, rug);
  bx(b, o, -3.8, 0, -0.6, 1.2, 0.5, 1.0, chair); bx(b, o, -3.9, 0, -0.6, 0.25, 1.0, 1.0, chair);
};

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi = new THREE.HemisphereLight("#ffffff", "#b49a78", 0.55);
  private sun = new THREE.DirectionalLight("#fff3e0", 2.8);
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#2a3460", 120, 500);
  private stars: THREE.Points; private moon: THREE.Mesh;
  private home = new THREE.Group(); private base = new THREE.Group(); private skySet = new THREE.Group(); private mod = new THREE.Group();
  private lights: THREE.Mesh[] = []; private alarm: THREE.Mesh; private alarmMat = new THREE.MeshBasicMaterial({ color: "#5a1a1a" });
  private clouds: THREE.Mesh[] = [];

  constructor(_kit: Kit) {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform vec3 c0, c1; varying vec3 vP; void main(){ gl_FragColor = vec4(mix(c0, c1, smoothstep(-0.05, 0.5, normalize(vP).y)), 1.0); }",
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(5000, 32, 16), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.sky, this.hemi, this.sun, this.sun.target);
    const r0 = seeded(7), sp = new Float32Array(1400 * 3);
    for (let i = 0; i < 1400; i++) { const a = r0() * 6.283, e = Math.asin(r0() * 1.1 - 0.1), d = 3000; sp[i * 3] = Math.cos(a) * Math.cos(e) * d; sp[i * 3 + 1] = Math.sin(e) * d; sp[i * 3 + 2] = Math.sin(a) * Math.cos(e) * d; }
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
    this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: "#ffffff", size: 2.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.9 }));
    this.stars.layers.set(NOINK); this.stars.frustumCulled = false; R.add(this.stars);
    this.moon = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: "#fff4cc", fog: false }));
    this.moon.layers.set(NOINK); R.add(this.moon);

    // ---- 1955 living room: green wallpaper, tree, coffee table (newspaper), phone table ----
    const hb = new Batch();
    livingRoom(hb, HOME, "#b8c99a", "#8a5a3a", "#a8444a", "#a86a4a");
    bx(hb, HOME, -0.6, 0.38, 0.05, 1.2, 0.09, 1.1, "#7a4a2a"); for (const [x, z] of [[-0.5, 0.1], [0.5, 0.1], [-0.5, 1.05], [0.5, 1.05]]) bx(hb, HOME, x, 0, z, 0.06, 0.38, 0.06, "#5a3a20"); // coffee table
    bx(hb, HOME, 1.7, 0.7, -1.75, 0.8, 0.06, 0.6, "#7a4a2a"); for (const [x, z] of [[1.75, -1.7], [2.4, -1.7], [1.75, -1.25], [2.4, -1.25]]) bx(hb, HOME, x, 0, z, 0.05, 0.7, 0.05, "#5a3a20"); // phone table
    bx(hb, HOME, 2.9, 1.5, -3.37, 0.9, 1.1, 0.04, "#6a4a30"); bx(hb, HOME, 2.98, 1.58, -3.35, 0.74, 0.94, 0.04, "#e8c88a");                 // picture
    hb.build(this.home);
    const t1 = xmasTree(2.5); t1.group.position.set(HOME[0] - 1.9, 0, HOME[2] - 2.5); this.lights.push(...t1.lights); this.home.add(t1.group);
    R.add(this.home);

    // ---- control room ----
    const cb = new Batch();
    room(cb, BASE, 14, 5, 5, 4.4, "#3f4a5e", "#5a606c", "#2a303c");
    bx(cb, BASE, -1.1, 0, -0.1, 2.2, 0.78, 0.9, "#6a5a48"); bx(cb, BASE, -1.15, 0.78, -0.15, 2.3, 0.06, 1.0, "#8a7a62");                 // colonel's desk
    for (const x of [-5.0, -3.6, 2.4, 3.8]) {                                                                                            // consoles along the back
      bx(cb, BASE, x, 0, -3.0, 1.2, 1.1, 0.8, "#7a8494"); bx(cb, BASE, x, 1.1, -3.1, 1.2, 0.9, 0.5, "#8a94a4");
    }
    for (const [x, z] of DESKS) { bx(cb, BASE, x - 0.7, 0.75, z - 0.4, 1.4, 0.06, 0.8, "#8a7a62"); bx(cb, BASE, x - 0.6, 0, z - 0.3, 1.2, 0.75, 0.6, "#6a5a48"); } // airmen's desks
    bx(cb, BASE, -3.2, 1.0, -4.98, 6.4, 3.2, 0.08, "#20262e");                                                                          // board frame
    cb.build(this.base);
    const board = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 2.9), new THREE.MeshBasicMaterial({ map: ctex("plotBoard", 2048, 1000, (g) => {
      paintMap(g, 2048, 1000, [-140, -50, 12, 66], (k) => (k === "USA" ? "#2f7a8a" : k === "CAN" ? "#2a6a7a" : k === "MEX" ? "#25606e" : "#1e4a56"), "#0c1a26");
      g.strokeStyle = "rgba(120,220,255,0.25)"; g.lineWidth = 2; for (let x = 0; x < 2048; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1000); g.stroke(); } for (let y = 0; y < 1000; y += 125) { g.beginPath(); g.moveTo(0, y); g.lineTo(2048, y); g.stroke(); }
      g.fillStyle = "#8cf0ff"; g.font = "900 54px Arial Black, Arial"; g.fillText("NORTH AMERICAN AIR DEFENSE", 60, 80);
      g.fillStyle = "#ffd84a"; g.beginPath(); g.arc(830, 560, 14, 0, 7); g.fill();
    }) }));
    board.position.set(BASE[0], 2.6, BASE[2] - 4.92); board.layers.set(NOINK); this.base.add(board);
    this.alarm = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), this.alarmMat); this.alarm.position.set(BASE[0] + 3.6, 3.9, BASE[2] - 4.8); this.base.add(this.alarm);
    for (const x of [-4, 0, 4]) { const l = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.3), new THREE.MeshBasicMaterial({ color: "#eaf4ff" })); l.position.set(BASE[0] + x, 4.35, BASE[2] - 1); this.base.add(l); }
    R.add(this.base);

    // ---- sky: cloud sea ----
    const rc = seeded(31), cm = col("#c8d2ee");
    for (let i = 0; i < 140; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), cm);
      const s = 4 + rc() * 7; m.scale.set(s * 1.6, s * 0.55, s);
      m.userData.base = [(rc() - 0.5) * 400, -22 - rc() * 14, -rc() * 200 - 10];
      this.clouds.push(m); this.skySet.add(m);
    }
    R.add(this.skySet);

    // ---- modern living room: grey walls, sofa, TV, tree ----
    const mb = new Batch();
    livingRoom(mb, MOD, "#d8d4cc", "#b08a62", "#5a7aa8", "#7a8a9a");
    bx(mb, MOD, -1.6, 0, -1.9, 3.2, 0.45, 0.9, "#5a6a7a"); bx(mb, MOD, -1.6, 0.45, -2.2, 3.2, 0.6, 0.3, "#4a5a6a");                      // sofa
    for (const x of [-1.8, 1.6]) bx(mb, MOD, x, 0, -2.2, 0.25, 0.7, 1.2, "#4a5a6a");
    bx(mb, MOD, 2.4, 1.2, -3.37, 1.6, 0.95, 0.06, "#1a1a20");                                                                           // TV
    mb.build(this.mod);
    const t2 = xmasTree(2.4); t2.group.position.set(MOD[0] - 3.0, 0, MOD[2] - 2.6); this.lights.push(...t2.lights); this.mod.add(t2.group);
    R.add(this.mod);
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = THREE.MathUtils.clamp(cam.position.distanceTo(V(...c.look)) * 0.03, 0.02, 1.5); cam.far = 8000;
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    const atHome = id <= 3 || id === 6, atBase = [4, 5, 7, 8, 9, 12].includes(id), inSky = id === 10, atMod = id === 11, indoor = !inSky;
    const L = atBase ? BASEL : inSky ? NIGHT : COSY, K = LOOK.day;
    cam.layers.enable(NOINK);
    const sunDir = indoor ? V(-0.35, 0.8, 0.5).normalize() : V(-0.45, 0.7, 0.55).normalize();
    SUN.copy(sunDir);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = indoor ? 0.95 : L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI * (indoor ? 0.75 : 1);
    const Rr = THREE.MathUtils.clamp(dist * 1.2 + 7, 10, 120), SD = Math.max(220, Rr * 1.6);
    this.sun.position.copy(focus).addScaledVector(sunDir, SD); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = Math.max(5, SD - Rr * 1.6); sc.far = SD + Rr * 1.6; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    untone(indoor ? "#cdb090" : "#3a4a8a", this.skyMat.uniforms.c0.value);
    untone(indoor ? "#a88c70" : "#0c1238", this.skyMat.uniforms.c1.value);
    this.sky.position.copy(cam.position);
    this.stars.visible = inSky; this.stars.position.copy(cam.position);
    untone("#33407a", this.fog.color);
    scene.fog = inSky ? this.fog : null; scene.background = null;
    this.home.visible = atHome; this.base.visible = atBase; this.skySet.visible = inSky; this.mod.visible = atMod;

    this.moon.visible = inSky;
    if (inSky) {
      const fwd = V(0, 0, -1).applyQuaternion(cam.quaternion), right = V(1, 0, 0).applyQuaternion(cam.quaternion);
      const dir = fwd.clone().setY(0).normalize().addScaledVector(right.setY(0).normalize(), -0.22); dir.y = 0.3; dir.normalize();
      this.moon.position.copy(cam.position).addScaledVector(dir, 1500); this.moon.scale.setScalar(70); this.moon.lookAt(cam.position);
      const off = 70 * t;
      for (const m of this.clouds) { const b = m.userData.base as number[], x = ((b[0] - off + 200) % 400 + 400) % 400 - 200; m.position.set(SKY[0] + x, SKY[1] + b[1], SKY[2] + b[2]); }
    }
    // red alarm lamp flashes on "emergencies, like an attack"
    const alarmOn = t > EMERG - 0.1 && t < ATTACK + 0.6 && Math.floor(t * 4) % 2 === 0;
    this.alarmMat.color.set(alarmOn ? "#ff2a2a" : "#5a1a1a");
    this.lights.forEach((m, i) => { (m.material as THREE.MeshBasicMaterial).color.set((Math.floor(t * 2.5) + i) % 3 === 0 ? "#fff6c0" : ["#ffd56a", "#ff6a6a", "#7ac8ff"][i % 3]); });

    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), up = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 1), fwd = V(0, 0, -1).applyQuaternion(cam.quaternion);
    const ci: CamX = { pos: cam.position, right, sun: sunDir, up, fwd, fov: cam.fov };
    const st = stage(id, t, ci);
    let n = 0;
    for (const p of st.places) {
      const a2 = this.actor(n++), s = p.scale ?? 1, sx = p.sx ?? 1, sy = p.sy ?? 1;
      const [w, h, kk] = p.size ?? [300, 500, 0.5];
      a2.r = this.pool.req(p.key, w, h, kk, p.draw);
      a2.mesh.visible = true;
      a2.mesh.position.set(p.x, p.y, p.z);
      a2.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0);
      a2.mesh.scale.set((p.mirror ? -s : s) * sx, s * sy, s);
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
    return focus;
  }
}
