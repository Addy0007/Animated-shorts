// Interior helpers (moved from hear-thoughts world.ts on second use, 2026-12-21).
import { Batch, V, boxGeo, lam } from "../../engine/build";

const col = (c: string) => lam("c" + c, () => ({ color: c }));
type O = readonly [number, number, number];
/** box from min corner offset + size, relative to a set origin */
export const bx = (b: Batch, o: O, x: number, y: number, z: number, w: number, h: number, d: number, c: string) =>
  b.add(boxGeo(V(o[0] + x, y, o[2] + z), V(o[0] + x + w, y + h, o[2] + z + d)), col(c));
/** open-front room: floor, back wall (z = -back), two side walls, skirting */
export const room = (b: Batch, o: O, w: number, back: number, front: number, h: number, wall: string, floor: string, trim: string) => {
  const [x, , z] = o;
  b.add(boxGeo(V(x - w / 2, -0.1, z - back), V(x + w / 2, 0, z + front)), col(floor));
  b.add(boxGeo(V(x - w / 2, 0, z - back - 0.2), V(x + w / 2, h, z - back)), col(wall));
  b.add(boxGeo(V(x - w / 2, 0, z - back), V(x + w / 2, 0.2, z - back + 0.05)), col(trim));
  for (const s of [-1, 1]) b.add(boxGeo(V(s > 0 ? x + w / 2 : x - w / 2 - 0.2, 0, z - back - 0.2), V(s > 0 ? x + w / 2 + 0.2 : x - w / 2, h, z + front)), col(wall));
};
