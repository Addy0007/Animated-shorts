// The sets: snowy night town street (1, 5, 6), snow plain where kids turn into homes (2, 3), the globe with night
// sweeping round (4), the sky above a cloud sea (7-10), the living room with the tree and a front door (11, 12).
import * as THREE from "three";
import { Batch, Kit, V, lam } from "../../../src/engine/build";
import { LIGHTS, LOOK, LightPreset } from "../../../src/engine/look/lights";
import { TONE, CHAR, untone } from "../../../src/engine/look/shade";
import { NOINK } from "../../../src/engine/post/ink";
import { Pool, Actor, Fx, SUN } from "../../../src/engine/cards";
import { room, bx } from "../../../src/library/environments/rooms";
import { snowHouse, snowPine, HouseCrowd, xmasTree, WINDOW } from "../../../src/library/environments/props/winter";
import { globe, globeTexture } from "../../../src/library/environments/worldmap/globe";
import { seeded } from "../../../src/library/environments/scenery";
import { stage, CamX } from "./cast";
import { FPS, camAt, TOWN, PLAIN, SPACE, SKY, HOME, GLOBE_R, HOUSE_DX, HOMES_280, ZONES, DARK, X3000, V3 } from "./story";

export const loadKit = async (): Promise<Kit> => ({});

const col = (c: string) => lam("c" + c, () => ({ color: c }));
const cl = (x: number) => Math.max(0, Math.min(1, x));
const pop = (u: number) => (u >= 1 ? 1 : u <= 0 ? 0 : 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2);

/** moonlit night: cool lit side, deep blue shade */
const NIGHT: LightPreset = { ...LIGHTS.day, lit: [0.95, 1.05, 1.4], shade: [0.2, 0.22, 0.4], lift: [0.05, 0.06, 0.14], charTint: [0.88, 0.92, 1.08],
  sunCol: "#c8d8ff", sunI: 2.0, sky: "#8aa0d8", ground: "#3a4068", hemiI: 0.6 };
/** warm room lamp light */
const COSY: LightPreset = { ...LIGHTS.day, lit: [1.6, 1.32, 1.0], shade: [0.36, 0.26, 0.3], lift: [0.08, 0.05, 0.06], charTint: [1.04, 0.95, 0.86] };

/** street houses: x of house k, and its chimney top */
export const STREET_N = 70;
export const streetX = (k: number) => TOWN[0] - 24 + k * HOUSE_DX;
export const CHIMNEYS: THREE.Vector3[] = [];
/** plain houses grid */
export const PLAIN_N = 900;
export const plainSpot = (i: number): [number, number, number] => {
  const cols = 30, r = Math.floor(i / cols), c = i % cols, jit = seeded(i + 3);
  return [PLAIN[0] + (c - cols / 2 + 0.5) * 10 + (jit() - 0.5) * 3, PLAIN[2] - 16 - r * 10 + (jit() - 0.5) * 3, (r * 0.05 + (c % 7) * 0.02 + jit() * 0.15)];
};

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi = new THREE.HemisphereLight("#ffffff", "#b49a78", 0.55);
  private sun = new THREE.DirectionalLight("#fff3e0", 2.8);
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#2a3460", 40, 400);
  private stars: THREE.Points; private moon: THREE.Mesh;
  private town = new THREE.Group(); private plain = new THREE.Group(); private space = new THREE.Group(); private skySet = new THREE.Group(); private home = new THREE.Group();
  private crowd: HouseCrowd; private night: THREE.Mesh; private globeG: THREE.Group; private clouds: THREE.Mesh[] = [];
  private treeLights: THREE.Mesh[] = []; private shock: THREE.Mesh;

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
    // stars (follow the camera) and a big friendly moon (placed per shot)
    const r0 = seeded(7), sp = new Float32Array(1400 * 3);
    for (let i = 0; i < 1400; i++) { const a = r0() * 6.283, e = Math.asin(r0() * 1.1 - 0.1), d = 3000; sp[i * 3] = Math.cos(a) * Math.cos(e) * d; sp[i * 3 + 1] = Math.sin(e) * d; sp[i * 3 + 2] = Math.sin(a) * Math.cos(e) * d; }
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
    this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: "#ffffff", size: 2.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.9 }));
    this.stars.layers.set(NOINK); this.stars.frustumCulled = false; R.add(this.stars);
    this.moon = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: "#fff4cc", fog: false }));
    this.moon.layers.set(NOINK); R.add(this.moon);

    // ---- town: snow, a street of houses along +x (doors facing the camera at +z), pines and back rows ----
    const tb = new Batch();
    tb.add(new THREE.BoxGeometry(1400, 0.1, 400).translate(TOWN[0] + 500, -0.05, TOWN[2] - 100), col("#e8eefa"));
    for (let k = 0; k < STREET_N; k++) {
      const x = streetX(k), h = 3.0 + (k % 3) * 0.5;
      CHIMNEYS.push(snowHouse(tb, x, 0, TOWN[2] - 6, k, 0, 1, 5, 4.5, h));
      if (k % 2) snowPine(tb, x + 4, 0, TOWN[2] - 3.5, 3 + (k % 3));
      snowHouse(tb, x + 3, 0, TOWN[2] - 22 - (k % 4) * 3, k + 3, 0.2 * ((k % 3) - 1), 1.1);
      snowPine(tb, x + 1, 0, TOWN[2] - 34 - (k % 5) * 2, 7 + (k % 4) * 1.5);
    }
    tb.build(this.town);
    // lit windows on the street houses
    const wb = new Batch(), wm = new THREE.MeshBasicMaterial({ color: WINDOW });
    for (let k = 0; k < STREET_N; k++) for (const dx of [-1.4, 1.4]) wb.add(new THREE.BoxGeometry(0.9, 0.9, 0.06).translate(streetX(k) + dx, 1.8, TOWN[2] - 6 + 2.27), wm);
    wb.build(this.town, false);
    R.add(this.town);

    // ---- plain: snow to the horizon, instanced houses that pop in, pines far away ----
    const pb = new Batch();
    pb.add(new THREE.BoxGeometry(2000, 0.1, 2000).translate(PLAIN[0], -0.05, PLAIN[2] - 600), col("#e8eefa"));
    const rp = seeded(21);
    for (let i = 0; i < 60; i++) snowPine(pb, PLAIN[0] + (rp() - 0.5) * 700, 0, PLAIN[2] - 330 - rp() * 200, 12 + rp() * 10);
    pb.build(this.plain);
    this.crowd = new HouseCrowd(PLAIN_N);
    this.plain.add(this.crowd.group);
    R.add(this.plain);

    // ---- space: the globe, a night half-shell that sweeps round, a thin atmosphere ----
    this.globeG = globe(GLOBE_R, globeTexture("globeSanta"));
    const shell = new THREE.SphereGeometry(GLOBE_R * 1.004, 64, 48, 0, Math.PI);
    this.night = new THREE.Mesh(shell, new THREE.MeshBasicMaterial({ color: "#0a1030", transparent: true, opacity: 0.62, depthWrite: false }));
    this.night.layers.set(NOINK);
    const atmo = new THREE.Mesh(new THREE.SphereGeometry(GLOBE_R * 1.05, 64, 48), new THREE.MeshBasicMaterial({ color: "#8cc8ff", transparent: true, opacity: 0.18, side: THREE.BackSide, depthWrite: false }));
    atmo.layers.set(NOINK);
    this.space.add(this.globeG, this.night, atmo); this.space.position.set(...SPACE);
    R.add(this.space);

    // ---- sky: a sea of cloud puffs below the team (they stream past), set position SKY ----
    const rc = seeded(31), cm = col("#c8d2ee");
    for (let i = 0; i < 140; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), cm);
      const s = 4 + rc() * 7; m.scale.set(s * 1.6, s * 0.55, s);
      m.userData.base = [(rc() - 0.5) * 400, -22 - rc() * 14, -rc() * 200 - 10];
      this.clouds.push(m); this.skySet.add(m);
    }
    // bow shock: a translucent paraboloid in front of the lead reindeer (grows after "3,000")
    const pts: THREE.Vector2[] = []; for (let i = 0; i <= 16; i++) { const y = i / 16 * 3.2; pts.push(new THREE.Vector2(y * 0.55, -0.3 * y * y)); }
    this.shock = new THREE.Mesh(new THREE.LatheGeometry(pts, 32).rotateZ(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#eaf4ff", transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }));
    this.shock.layers.set(NOINK); this.skySet.add(this.shock);
    R.add(this.skySet);

    // ---- living room: tree, fireplace with stockings, sofa, window, a front wall with the door (seen in 12) ----
    const hb = new Batch();
    room(hb, HOME, 10, 3.6, 4.2, 3.4, "#e8c8a0", "#9a6a44", "#fff6e2");
    bx(hb, HOME, -5, 0, 4.2, 3.4, 3.4, 0.2, "#e8c8a0"); bx(hb, HOME, 0.6, 0, 4.2, 4.4, 3.4, 0.2, "#e8c8a0");    // front wall, door gap at x -1.6..0.6
    bx(hb, HOME, -1.6, 2.4, 4.2, 2.2, 1.0, 0.2, "#e8c8a0");
    bx(hb, HOME, -1.75, 0, 4.15, 0.15, 2.45, 0.3, "#fff6e2"); bx(hb, HOME, 0.6, 0, 4.15, 0.15, 2.45, 0.3, "#fff6e2"); bx(hb, HOME, -1.75, 2.4, 4.15, 2.5, 0.15, 0.3, "#fff6e2");
    bx(hb, HOME, -1.6, 0, 4.6, 2.2, 2.4, 0.1, "#3a2a50");                                                  // dark hallway behind the door
    for (const x of [-4.4, 2.6]) { bx(hb, HOME, x, 1.0, 4.18, 1.4, 1.2, 0.05, "#6a4a30"); bx(hb, HOME, x + 0.1, 1.1, 4.16, 1.2, 1.0, 0.05, ["#d8587a", "#7aa0d8"][x < 0 ? 0 : 1]); } // pictures on the front wall
    bx(hb, HOME, 1.6, 0, -3.6, 2.4, 1.4, 0.6, "#b8584a"); bx(hb, HOME, 2.1, 0, -3.1, 1.4, 0.9, 0.12, "#2a1a1a"); bx(hb, HOME, 1.4, 1.4, -3.65, 2.8, 0.15, 0.8, "#f4ece0"); // fireplace
    for (let i = 0; i < 3; i++) bx(hb, HOME, 1.75 + i * 0.75, 0.85, -2.95, 0.35, 0.5, 0.05, ["#d8323a", "#3f9a5a", "#d8323a"][i]); // stockings
    bx(hb, HOME, -1.0, 1.5, -3.58, 1.8, 1.2, 0.05, "#1a2450"); bx(hb, HOME, -1.1, 1.4, -3.56, 2.0, 0.1, 0.06, "#fff6e2"); bx(hb, HOME, -1.1, 2.7, -3.56, 2.0, 0.1, 0.06, "#fff6e2"); // night window
    bx(hb, HOME, 2.8, 0, 1.0, 1.6, 0.5, 1.0, "#5a7aa8"); bx(hb, HOME, 4.2, 0, 1.0, 0.3, 0.9, 1.0, "#4a6a98");     // armchair
    bx(hb, HOME, -3.0, 0.0, -1.6, 5.0, 0.02, 3.0, "#c4485a");                                              // rug
    hb.build(this.home);
    const tree = xmasTree(2.7); tree.group.position.set(HOME[0] - 1.9, 0, HOME[2] - 2.7); this.treeLights = tree.lights; this.home.add(tree.group);
    const fire = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.6, 8), new THREE.MeshBasicMaterial({ color: "#ff9a3a" })); fire.position.set(HOME[0] + 2.8, 0.3, HOME[2] - 3.2); this.home.add(fire);
    R.add(this.home);
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = THREE.MathUtils.clamp(cam.position.distanceTo(V(...c.look)) * 0.03, 0.05, 1.5); cam.far = 8000;
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    const inTown = id === 1 || id === 5 || id === 6, onPlain = id === 2 || id === 3, inSpace = id === 4, inSky = id >= 7 && id <= 10, indoor = id >= 11;
    const L = indoor ? COSY : NIGHT, K = LOOK.day;
    cam.layers.enable(NOINK);
    const sunDir = indoor ? V(-0.4, 0.75, 0.55).normalize() : inSpace ? V(0.8, 0.3, 0.5).normalize() : V(-0.45, 0.7, 0.55).normalize();
    SUN.copy(sunDir);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = indoor ? 0.95 : L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.2 + 7, 10, inSpace ? 40 : 160), SD = Math.max(220, Rr * 1.6);
    this.sun.position.copy(focus).addScaledVector(sunDir, SD); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = Math.max(5, SD - Rr * 1.6); sc.far = SD + Rr * 1.6; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    untone(indoor ? "#cdb090" : inSpace ? "#05081a" : "#3a4a8a", this.skyMat.uniforms.c0.value);
    untone(indoor ? "#a88c70" : inSpace ? "#05081a" : "#0c1238", this.skyMat.uniforms.c1.value);
    this.sky.position.copy(cam.position);
    this.stars.visible = !indoor; this.stars.position.copy(cam.position);
    untone("#33407a", this.fog.color); this.fog.near = inSky ? 120 : 60; this.fog.far = inSky ? 500 : onPlain ? 700 : 260;
    scene.fog = indoor || inSpace ? null : this.fog; scene.background = null;

    this.town.visible = inTown; this.plain.visible = onPlain; this.space.visible = inSpace; this.skySet.visible = inSky; this.home.visible = indoor;

    // the moon: a disc far away, up and to the left of the view
    this.moon.visible = inTown || inSky || onPlain;
    if (this.moon.visible) {
      const fwd = V(0, 0, -1).applyQuaternion(cam.quaternion), right = V(1, 0, 0).applyQuaternion(cam.quaternion);
      const dir = fwd.clone().setY(0).normalize().addScaledVector(right.setY(0).normalize(), -0.22); dir.y = inSky ? 0.28 : 0.36; dir.normalize();
      this.moon.position.copy(cam.position).addScaledVector(dir, 1500); this.moon.scale.setScalar(70); this.moon.lookAt(cam.position);
    }

    // plain: houses pop in (wave from the front) on "two hundred eighty million"
    if (onPlain) {
      for (let i = 0; i < PLAIN_N; i++) {
        const [x, z, d] = plainSpot(i), u = (t - HOMES_280 - d * 2.2) / 0.35;
        this.crowd.set(i, x, 0, z, pop(cl(u)) * (0.9 + 0.2 * seeded(i)()), (seeded(i + 9)() - 0.5) * 0.5);
      }
      this.crowd.flush();
    }
    // globe: spins slowly, night shell sweeps a full turn over the shot
    if (inSpace) {
      this.globeG.rotation.y = 0.4 + t * 0.12;
      this.night.rotation.y = -1.2 + 2.6 * cl((t - ZONES + 0.2) / (DARK + 1.0 - ZONES)) + t * 0.12;
    }
    // sky: clouds stream backwards (faster after "3,000"), the bow shock grows
    if (inSky) {
      const v = 60 + (t > X3000 ? 260 : 0) * cl((t - X3000) / 0.6);
      const off = 60 * t + 260 * Math.max(0, t - X3000 - 0.3);
      for (const m of this.clouds) {
        const b = m.userData.base as number[], x = ((b[0] - off + 200) % 400 + 400) % 400 - 200;
        m.position.set(SKY[0] + x, SKY[1] + b[1], SKY[2] + b[2]);
      }
      const s = id === 7 ? pop(cl((t - X3000 - 0.1) / 0.5)) : id === 8 ? 1 + 0.5 * cl((t - 33.6) / 1.6) : id === 9 ? 1.5 : 1.2;
      this.shock.visible = s > 0.01; this.shock.scale.set(s, s, s); this.shock.position.set(SKY[0] + 9.0, SKY[1] + 1.05, SKY[2]);
      (this.shock.material as THREE.MeshBasicMaterial).opacity = id === 9 ? 0.12 + 0.12 * cl((t - 37) / 1.5) : 0.16;
      (this.shock.material as THREE.MeshBasicMaterial).color.set(id === 9 ? "#ffd0a0" : "#eaf4ff");
      void v;
    }
    if (indoor) this.treeLights.forEach((m, i) => { (m.material as THREE.MeshBasicMaterial).color.set((Math.floor(t * 2.5) + i) % 3 === 0 ? "#fff6c0" : ["#ffd56a", "#ff6a6a", "#7ac8ff"][i % 3]); });

    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), up = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 1), fwd = V(0, 0, -1).applyQuaternion(cam.quaternion);
    const ci: CamX = { pos: cam.position, right, sun: sunDir, up, fwd, fov: cam.fov };
    const st = stage(id, t, ci);
    let n = 0;
    for (const p of st.places) {
      const a2 = this.actor(n++), s = p.scale ?? 1, sx = (p as { sx?: number }).sx ?? 1, sy = (p as { sy?: number }).sy ?? 1;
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
export type { V3 };
