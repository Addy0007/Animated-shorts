// Night flight (library set cabin.ts): the cabin, and the plane from outside in shot 2.
import * as THREE from "three";
import type { Kit } from "../../../src/engine/build";
import { NOINK } from "../../../src/engine/post/ink";
import { SUN } from "../../../src/engine/cards";
import { Stagehand } from "../../../src/engine/stagehand";
import { type Cabin, cabin, nightFlight } from "../../../src/library/environments/cabin";
import { DARK, FPS, camAt } from "./story";
import { stage } from "./cast";

export const loadKit = async (): Promise<Kit> => ({});
export class World {
  root = new THREE.Group();
  private hand = new Stagehand(this.root); private cab: Cabin; private sky: ReturnType<typeof nightFlight>;
  constructor(_kit: Kit) {
    const sun = new THREE.DirectionalLight("#fff3e0", 2.8); sun.position.set(-3, 7, 5); sun.castShadow = true;
    this.root.add(new THREE.HemisphereLight("#dcecff", "#b49a78", 0.55), sun, sun.target); this.cab = cabin(this.root); this.sky = nightFlight(this.root);
  }
  update(id: number, f: number, cam: THREE.PerspectiveCamera, _scene: THREE.Scene) {
    const c = camAt(id, f), t = f / FPS, look = new THREE.Vector3(...c.look), dark = DARK.includes(id);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    this.cab.group.visible = id !== 2; this.sky.group.visible = id === 2; this.sky.update(t); this.cab.light(dark ? 0 : 1); this.cab.alarm(id === 19 ? 0.55 + 0.45 * Math.sin(t * 5) : 0);
    const ax = (i: number) => new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, i), sun = new THREE.Vector3(-0.35, 0.8, 0.5).normalize(); SUN.copy(sun);
    this.hand.show(stage(id, t, { pos: cam.position, right: ax(0), up: ax(1), fwd: ax(2).negate(), fov: cam.fov, sun }), cam);
    return look;
  }
}
