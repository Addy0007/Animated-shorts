// Sets: kitchen, bathroom, nursery (library home.ts), the street (library) and the gut city (library gut.ts). One is visible at a time.
import * as THREE from "three";
import type { Kit } from "../../../src/engine/build";
import { NOINK } from "../../../src/engine/post/ink";
import { SUN } from "../../../src/engine/cards";
import { Stagehand } from "../../../src/engine/stagehand";
import { street } from "../../../src/library/environments/street";
import { bathroom, kitchen, nursery } from "../../../src/library/environments/home";
import { type Gut, gutCity } from "../../../src/library/environments/gut";
import { BATH, FPS, GUT, KIT, NURS, SLAM, camAt } from "./story";
import { stage } from "./cast";

export const loadKit = async (): Promise<Kit> => ({});
export class World {
  root = new THREE.Group();
  private hand = new Stagehand(this.root); private sets: [THREE.Object3D, number[]][]; private gut: Gut;
  constructor(_kit: Kit) {
    const sun = new THREE.DirectionalLight("#fff3e0", 2.8); sun.position.set(-3, 7, 5); sun.castShadow = true;
    this.root.add(new THREE.HemisphereLight("#dcecff", "#b49a78", 0.55), sun, sun.target); this.gut = gutCity(this.root, GUT);
    this.sets = [[kitchen(this.root, KIT), [1, 2, 3, 4, 22]], [bathroom(this.root, BATH), [6, 8, 9, 18, 19]], [nursery(this.root, NURS), [15]], [street(this.root).group, [5, 7, 20, 21]], [this.gut.group, [10, 11, 12, 13, 14, 16, 17]]];
  }
  update(id: number, f: number, cam: THREE.PerspectiveCamera, _scene: THREE.Scene) {
    const c = camAt(id, f), t = f / FPS, look = new THREE.Vector3(...c.look);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    for (const [g, ids] of this.sets) g.visible = ids.includes(id);
    this.gut.exit(id !== 10); this.gut.door(id < 16 ? 0 : Math.min(1, Math.max(0, (t - SLAM + 0.13) / 0.13)) ** 2); this.gut.update(t);
    const ax = (i: number) => new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, i), sun = new THREE.Vector3(-0.35, 0.8, 0.5).normalize(); SUN.copy(sun);
    this.hand.show(stage(id, t, { pos: cam.position, right: ax(0), up: ax(1), fwd: ax(2).negate(), fov: cam.fov, sun }), cam);
    return look;
  }
}
