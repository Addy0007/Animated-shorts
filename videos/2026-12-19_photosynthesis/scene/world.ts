// The sets: bedroom (origin), a sunny field, a parking lot, an office with a skylight beam; plus a lawnmower, clouds, the green skin sheet.
import * as THREE from "three";
import { Batch, Kit, V, boxGeo, lam, addVeg } from "../../../src/engine/build";
import { ctex } from "../../../src/engine/look/paint";
import { LIGHTS, LOOK } from "../../../src/engine/look/lights";
import { TONE, CHAR, untone } from "../../../src/engine/look/shade";
import { NOINK } from "../../../src/engine/post/ink";
import { Pool, Actor, Fx, SUN } from "../../../src/engine/cards";
import { stage } from "./cast";
import { FPS, SHIFT, camAt, ROOM, FIELD, PARK, OFFICE, MOWER, CUT, SHEET } from "./story";

export const loadKit = async (): Promise<Kit> => ({});

const rnd = (() => { let s = 17; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
const col = (c: string) => lam("c" + c, () => ({ color: c }));
type O = readonly [number, number, number];
/** box from min corner offset + size, relative to a set origin */
const bx = (b: Batch, o: O, x: number, y: number, z: number, w: number, h: number, d: number, c: string) =>
  b.add(boxGeo(V(o[0] + x, y, o[2] + z), V(o[0] + x + w, y + h, o[2] + z + d)), col(c));
/** open-front room: floor, back wall (z = -back), two side walls, skirting */
const room = (b: Batch, o: O, w: number, back: number, front: number, h: number, wall: string, floor: string, trim: string) => {
  const [x, , z] = o;
  b.add(boxGeo(V(x - w / 2, -0.1, z - back), V(x + w / 2, 0, z + front)), col(floor));
  b.add(boxGeo(V(x - w / 2, 0, z - back - 0.2), V(x + w / 2, h, z - back)), col(wall));
  b.add(boxGeo(V(x - w / 2, 0, z - back), V(x + w / 2, 0.2, z - back + 0.05)), col(trim));
  for (const s of [-1, 1]) b.add(boxGeo(V(s > 0 ? x + w / 2 : x - w / 2 - 0.2, 0, z - back - 0.2), V(s > 0 ? x + w / 2 + 0.2 : x - w / 2, h, z + front)), col(wall));
};
const label = (key: string, text: string, bg: string, fg: string, w: number, h: number) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({
  map: ctex(key, 256, Math.round(256 * h / w), (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, 256, 256); g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = `900 ${Math.round(256 * h / w * 0.62)}px Arial Black, Arial`; g.fillText(text, 128, 128 * h / w + 4);
  }) }));

const ease = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi = new THREE.HemisphereLight("#ffffff", "#b49a78", 0.55);
  private sun = new THREE.DirectionalLight("#fff3e0", 2.8);
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 40, 400);
  private ground: THREE.Mesh; private clouds = new THREE.Group(); private mower = new THREE.Group(); private sheet = new THREE.Group();
  private beam: THREE.Mesh;

  constructor(_kit: Kit) {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform vec3 c0, c1; varying vec3 vP; void main(){ gl_FragColor = vec4(mix(c0, c1, smoothstep(0.0, 0.55, normalize(vP).y)), 1.0); }",
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 32, 16), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.sky, this.hemi, this.sun, this.sun.target);
    const b = new Batch();

    // ---- bedroom (origin) ----
    room(b, ROOM, 8, 3, 9, 3.4, "#f1d9a8", "#c99a62", "#fff6e2");
    bx(b, ROOM, -1.45, 0.25, -3, 2.9, 0.3, 2.55, "#8a5a3a"); bx(b, ROOM, -1.4, 0.55, -2.95, 2.8, 0.22, 2.45, "#f6f1e6");
    bx(b, ROOM, -1.45, 0.25, -3, 2.9, 1.5, 0.12, "#6e4b33");
    bx(b, ROOM, -1.05, 0.77, -2.8, 0.9, 0.2, 0.55, "#ffffff"); bx(b, ROOM, 0.1, 0.77, -2.8, 0.9, 0.2, 0.55, "#ffffff");
    bx(b, ROOM, -1.42, 0.7, -1.55, 2.84, 0.18, 1.06, "#4a86c8");
    bx(b, ROOM, 1.7, 0, -2.95, 0.8, 0.62, 0.7, "#8a5a3a"); bx(b, ROOM, 1.95, 0.62, -2.7, 0.34, 0.26, 0.2, "#e2453c");
    bx(b, ROOM, -0.8, 0.01, 0.2, 2.6, 0.03, 2.2, "#7b5ac9");
    bx(b, ROOM, 2.8, 1.25, -2.98, 1.0, 1.5, 0.06, "#ffffff"); bx(b, ROOM, 2.88, 1.33, -2.92, 0.84, 1.34, 0.04, "#a9dcff");
    bx(b, ROOM, -3.5, 1.7, -2.95, 0.9, 0.7, 0.05, "#c9373a"); bx(b, ROOM, -3.4, 1.8, -2.9, 0.7, 0.5, 0.03, "#f6ecd2");

    // ---- parking lot: asphalt, lines (three spaces end to end along z), two parked cars ----
    bx(b, PARK, -9, 0, -8, 18, 0.03, 18, "#5d5f6b");
    for (let k = 0; k < 4; k++) bx(b, PARK, -2.5, 0.03, -3.9 + k * 2.6 - 0.05, 10, 0.01, 0.1, "#f6ecd2");
    bx(b, PARK, -2.55, 0.03, -3.9, 0.1, 0.01, 7.8, "#f6ecd2");
    for (const [z, c] of [[-2.6, "#3f6fb5"], [0.0, "#d8473f"]] as [number, string][]) {
      bx(b, PARK, 3.0, 0.3, z - 0.9, 4.2, 0.7, 1.8, c); bx(b, PARK, 3.6, 0.95, z - 0.75, 2.2, 0.55, 1.5, "#cfe8ff");
      for (const wx of [3.8, 6.2]) for (const wz of [-0.9, 0.9]) b.add(new THREE.CylinderGeometry(0.34, 0.34, 0.22, 14).rotateX(Math.PI / 2), col("#2e2a2c"), new THREE.Matrix4().makeTranslation(PARK[0] + wx, 0.34, PARK[2] + z + wz));
    }
    for (const [z, c] of [[-6.2, "#3f6fb5"], [-8.9, "#f0b429"]] as [number, string][]) { bx(b, PARK, -2.1, 0.3, z - 0.9, 4.2, 0.7, 1.8, c); bx(b, PARK, -1.5, 0.95, z - 0.75, 2.2, 0.55, 1.5, "#cfe8ff"); for (const wx of [-1.3, 1.1]) for (const wz of [-0.9, 0.9]) b.add(new THREE.CylinderGeometry(0.34, 0.34, 0.22, 14).rotateX(Math.PI / 2), col("#2e2a2c"), new THREE.Matrix4().makeTranslation(PARK[0] + wx, 0.34, PARK[2] + z + wz)); }
    for (let i = 0; i < 8; i++) addVeg(b, i % 2 ? "round" : "fat", PARK[0] - 11 + i * 3.2, 0, PARK[2] - 9, 5 + (i % 3), i * 5);

    // ---- office with a skylight beam, coffee machine left unplugged ----
    room(b, OFFICE, 9, 5, 9, 3.6, "#dfe6ea", "#7a8aa0", "#9aa7b5");
    for (const [dz, xs] of [[-0.6, [-0.95, 0.95]], [-3.0, [-0.95, 0.95]]] as [number, number[]][]) for (const x of xs) {
      bx(b, OFFICE, x - 0.75, 0, dz, 1.5, 0.74, 0.8, "#b8864f"); bx(b, OFFICE, x - 0.75, 0.74, dz, 1.5, 0.04, 0.8, "#d7a25f");
      bx(b, OFFICE, x + 0.2, 0.78, dz + 0.1, 0.5, 0.42, 0.06, "#2e2a2c"); bx(b, OFFICE, x + 0.23, 0.82, dz + 0.16, 0.44, 0.34, 0.02, "#7fd0ff");
      bx(b, OFFICE, x - 0.45, 0.45, dz - 0.62, 0.9, 0.08, 0.7, "#3f6fb5"); bx(b, OFFICE, x - 0.45, 0.45, dz - 0.7, 0.9, 0.9, 0.08, "#3f6fb5");
    }
    bx(b, OFFICE, -0.4, 0, -4.4, 0.8, 1.1, 0.7, "#c9d3da"); bx(b, OFFICE, -0.3, 1.1, -4.3, 0.6, 0.55, 0.5, "#8a2a2a"); bx(b, OFFICE, -0.2, 0.7, -3.75, 0.3, 0.06, 0.3, "#f6ecd2"); // coffee machine
    bx(b, OFFICE, -1.2, 1.5, -4.98, 2.4, 1.3, 0.06, "#ffffff"); bx(b, OFFICE, -1.1, 1.6, -4.92, 2.2, 1.1, 0.04, "#f7fbff");

    // ---- sunny field: grass, hedge row and trees at the back ----
    for (let i = 0; i < 24; i++) addVeg(b, i % 3 ? "round" : "fat", FIELD[0] - 24 + i * 2.2 + rnd() * 1.2, 0, FIELD[2] - 16 - rnd() * 6, 5 + rnd() * 3, i * 7);
    for (let i = 0; i < 10; i++) addVeg(b, "bush", FIELD[0] + (rnd() - 0.5) * 22, 0, FIELD[2] - 9 - rnd() * 3, 1.2, i * 11);
    b.build(R);

    const gm = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), lam("fieldGround", () => ({ color: "#6fbf4a" })));
    gm.rotation.x = -Math.PI / 2; gm.position.set(FIELD[0], -0.02, FIELD[2]); gm.receiveShadow = true; this.ground = gm; R.add(gm);
    const pg = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), col("#9bc96a")); pg.rotation.x = -Math.PI / 2; pg.position.set(PARK[0], -0.05, PARK[2]); pg.receiveShadow = true; R.add(pg);

    // skylight beam (translucent column of sun)
    this.beam = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.6, 3.4), new THREE.MeshBasicMaterial({ color: "#fff2a8", transparent: true, opacity: 0.14, depthWrite: false }));
    this.beam.position.set(OFFICE[0], 1.8, OFFICE[2] - 1.9); this.beam.layers.set(NOINK); R.add(this.beam);

    // clouds
    const cm = lam("cloudGrey", () => ({ color: "#aeb4bb" }));
    for (let k = 0; k < 9; k++) for (let j = 0; j < 4; j++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), cm), s = 3 + rnd() * 2;
      m.position.set(-16 + k * 4 + j * 1.6, 14 + rnd() * 2, -14 - rnd() * 8); m.scale.set(s * 1.4, s * 0.8, s); this.clouds.add(m);
    }
    this.clouds.position.set(FIELD[0], 0, FIELD[2]); this.clouds.visible = false; R.add(this.clouds);

    // green skin sheet (unfurls from the left edge of the three spaces)
    const sm = new THREE.Mesh(new THREE.BoxGeometry(5, 0.05, 7.8).translate(0, 0.05, -3.9), lam("skinSheet", () => ({ color: "#86d06a" })));
    sm.receiveShadow = true; this.sheet.add(sm); this.sheet.position.set(PARK[0], 0, PARK[2] + 3.9); this.sheet.visible = false; R.add(this.sheet);

    // lawnmower (faces +x), starts off-screen
    const mp = (g: THREE.BufferGeometry, c: string, x: number, y: number, z: number) => { const m = new THREE.Mesh(g, col(c)); m.position.set(x, y, z); m.castShadow = true; this.mower.add(m); };
    mp(new THREE.BoxGeometry(1.3, 0.45, 0.9), "#d8473f", 0, 0.45, 0); mp(new THREE.BoxGeometry(1.4, 0.12, 1.0), "#2e2a2c", 0, 0.22, 0);
    mp(new THREE.BoxGeometry(0.5, 0.3, 0.5), "#f0b429", -0.2, 0.8, 0);
    for (const z of [-0.38, 0.38]) mp(new THREE.BoxGeometry(0.06, 0.9, 0.06), "#2e2a2c", -0.85, 0.95, z);
    mp(new THREE.BoxGeometry(0.06, 0.06, 0.9), "#2e2a2c", -1.1, 1.45, 0);
    for (const [x, z] of [[-0.45, -0.52], [0.45, -0.52], [-0.45, 0.52], [0.45, 0.52]]) mp(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 14).rotateX(Math.PI / 2), "#2e2a2c", x, 0.2, z);
    mp(new THREE.BoxGeometry(0.1, 0.05, 1.0), "#c0c4cc", 0.72, 0.15, 0);
    this.mower.position.set(FIELD[0] - 40, 0, FIELD[2]); R.add(this.mower);
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const tAbs = f / FPS, t = tAbs - SHIFT, L = LIGHTS.day, K = LOOK.day, c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.05; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    const opening = id === 1 && t < 0, outdoor = (id >= 2 && id !== 6) || opening, indoor = (id === 1 && !opening) || id === 6;
    const gloomy = id === 7 || id === 9, winter = id === 8;
    cam.layers.enable(NOINK);
    const sunDir = outdoor ? V(0.55, 0.75, 0.45).normalize() : V(-0.4, 0.7, 0.6).normalize();
    SUN.copy(sunDir);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = indoor ? 0.95 : gloomy ? 0.85 : winter ? 0.95 : L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = gloomy ? L.sunI * 0.3 : winter ? L.sunI * 0.55 : L.sunI;
    const Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 10, 160);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat * (gloomy ? 0.75 : 1);
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    untone(indoor ? "#e6dcc8" : gloomy ? "#c9cdd2" : winter ? "#e8eef5" : "#cfeaff", this.skyMat.uniforms.c0.value);
    untone(indoor ? "#cdbfa4" : gloomy ? "#8e959c" : winter ? "#aab8c8" : "#5aa5f0", this.skyMat.uniforms.c1.value);
    this.sky.position.copy(cam.position);
    untone(gloomy ? "#bfc4ca" : winter ? "#e3e9f0" : L.fog, this.fog.color);
    scene.fog = outdoor ? this.fog : null; scene.background = null;
    (this.ground.material as THREE.MeshLambertMaterial).color.set(winter ? "#f1f5fa" : gloomy ? "#5d9e44" : "#6fbf4a");
    this.clouds.visible = gloomy || winter;
    this.beam.visible = id === 6;
    this.sheet.visible = id === 3 && t >= SHEET - 0.05;
    this.sheet.scale.set(1, 1, Math.max(0.001, ease((t - SHEET) / 1.4)));
    // lawnmower: rolls in from the left, through the plant person, out to the right
    const mx = id === 11 ? -0.3 + (t - CUT) * 2.6 : -60;
    this.mower.position.set(FIELD[0] + mx, 0, FIELD[2] + 0.55);
    this.mower.rotation.z = id === 11 ? 0.02 * Math.sin(t * 40) : 0;
    void MOWER;

    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, tAbs, { pos: cam.position, right, sun: sunDir });
    let n = 0;
    for (const p of st.places) {
      const a2 = this.actor(n++), s = p.scale ?? 1;
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a2.r = this.pool.req(p.key, w, h, k, p.draw);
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
    return focus;
  }
}
