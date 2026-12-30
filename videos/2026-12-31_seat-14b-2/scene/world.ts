// Night flight, part 2 (library set cabin.ts): cabin, cockpit (door side / window side), and the sky with a parachute in it.
import * as THREE from "three";
import type { Kit } from "../../../src/engine/build";
import { NOINK } from "../../../src/engine/post/ink";
import { SUN } from "../../../src/engine/cards";
import { clamp01 } from "../../../src/engine/math";
import { spring } from "../../../src/engine/perform";
import { Stagehand } from "../../../src/engine/stagehand";
import { cabin, cockpit, nightFlight } from "../../../src/library/environments/cabin";
import { BANG, FPS, KICK, camAt } from "./story";
import { stage } from "./cast";

export const loadKit = async (): Promise<Kit> => ({});
export class World {
  root = new THREE.Group();
  private hand = new Stagehand(this.root); private cab; private pit; private sky;
  constructor(_kit: Kit) {
    const sun = new THREE.DirectionalLight("#fff3e0", 2.8); sun.position.set(-3, 7, 5); sun.castShadow = true;
    this.root.add(new THREE.HemisphereLight("#dcecff", "#b49a78", 0.55), sun, sun.target); this.cab = cabin(this.root); this.pit = cockpit(this.root); this.sky = nightFlight(this.root);
  }
  update(id: number, f: number, cam: THREE.PerspectiveCamera, _scene: THREE.Scene) {
    const c = camAt(id, f), t = f / FPS, look = new THREE.Vector3(...c.look);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const back = id === 16 || id >= 20, front = id === 17 || id === 19; this.pit.back.visible = back; this.pit.front.visible = front; this.sky.group.visible = id === 18; this.cab.group.visible = !back && !front && id !== 18;
    this.cab.light(id === 2 ? 0 : 1); this.cab.alarm(0); this.pit.blink(t); this.pit.door(id === 16 ? 0.03 * Math.sin(Math.PI * clamp01((t - BANG) / 0.15)) + spring(t - KICK, 2.6, 0.5) : 1);
    this.sky.update(t); if (id === 18) { this.sky.plane.scale.setScalar(0.13); this.sky.plane.position.set(1.3 + 0.35 * (t - 31.5), 10.1 + 0.5 * (t - 31.5), -6 - (t - 31.5)); this.sky.plane.rotation.set(-0.1, 2.5, 0.25); }
    const ax = (i: number) => new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, i), sun = new THREE.Vector3(-0.35, 0.8, 0.5).normalize(); SUN.copy(sun);
    this.hand.show(stage(id, t, { pos: cam.position, right: ax(0), up: ax(1), fwd: ax(2).negate(), fov: cam.fov, sun }), cam);
    return look;
  }
}
