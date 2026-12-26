// Puts a Stage (characters + effect cards) on screen each frame: the block every world.ts used to copy.
import * as THREE from "three";
import { Actor, Fx, Pool, Stage } from "./cards";

export class Stagehand {
  private pool = new Pool(); private actors: Actor[] = []; private fxs: Fx[] = [];
  constructor(private root: THREE.Object3D) {}
  show(st: Stage, cam: THREE.PerspectiveCamera) {
    st.places.forEach((p, n) => {
      const a = (this.actors[n] ??= new Actor(this.root)), s = p.scale ?? 1, [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw); a.mesh.visible = true; a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z) + (p.yaw ?? 0), p.roll ?? 0);
      a.mesh.scale.set((p.mirror ? -s : s) * (p.sx ?? 1), s * (p.sy ?? 1), s);
    });
    st.fx.forEach((p, n) => {
      const e = (this.fxs[n] ??= new Fx(this.root)); e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw); e.use(!!p.soft);
      e.mesh.visible = true; e.mesh.position.set(p.x, p.y, p.z); e.mesh.scale.set(p.w, p.h, 1);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0); else { e.mesh.quaternion.copy(cam.quaternion); if (p.rot) e.mesh.rotateZ(p.rot); }
    });
    for (let i = st.places.length; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    for (let i = st.fx.length; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    st.places.forEach((_, i) => this.actors[i].bind()); st.fx.forEach((_, i) => this.fxs[i].bind());
  }
}
