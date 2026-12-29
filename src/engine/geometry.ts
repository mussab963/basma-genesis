import * as T from "three";
import { TAU, sin, cos } from "../model";
export type Surface = T.MeshStandardMaterial | T.MeshBasicMaterial;
export type Solid = T.Mesh<T.BufferGeometry, Surface>;
export type ArtTexture = T.CanvasTexture & {
  userData: Record<string, boolean>;
};
export const vector = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export function paintCanvas(
  w: number,
  h: number,
  paint: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
) {
  let c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  paint(c.getContext("2d")!, w, h);
  return c;
}
export function texture(c: HTMLCanvasElement) {
  let t = new T.CanvasTexture(c) as ArtTexture;
  t.userData = {};
  t.anisotropy = 4;
  return t;
}
export function group(parent?: T.Object3D) {
  let g = new T.Group();
  if (parent) parent.add(g);
  return g;
}
export function part<M extends T.Material>(
  g: T.Object3D,
  geo: T.BufferGeometry,
  m: M,
  x = 0,
  y = 0,
  z = 0,
) {
  let o = new T.Mesh(geo, m);
  o.position.set(x, y, z);
  g.add(o);
  return o;
}
export function donut(
  g: T.Object3D,
  r: number,
  w: number,
  m: T.Material,
  z = 0,
  start = 0,
  end = TAU,
  n = 100,
) {
  let o = part(g, new T.TorusGeometry(r, w, 8, n, end), m, 0, 0, z);
  o.rotation.z = start;
  return o;
}
export function line3(
  g: T.Object3D,
  ps: T.Vector3[],
  w: number,
  m: T.Material,
  closed = false,
) {
  if (ps.length < 2) return;
  return part(
    g,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(ps, closed),
      Math.max(28, ps.length * 2),
      w,
      6,
      closed,
    ),
    m,
  );
}
export function ticks(
  g: T.Object3D,
  n: number,
  r: number,
  len: number,
  width: number,
  z: number,
  mat: T.Material,
  every = 5,
) {
  let b = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), mat, n),
    dummy = new T.Object3D();
  for (let i = 0; i < n; i++) {
    let a = (i * TAU) / n,
      d = len * (i % every ? 0.46 : 1);
    dummy.position.set(cos(a) * r, sin(a) * r, z);
    dummy.rotation.z = a;
    dummy.scale.set(d, width, width * 1.3);
    dummy.updateMatrix();
    b.setMatrixAt(i, dummy.matrix);
  }
  g.add(b);
  return b;
}
export function clearObject(g?: T.Object3D | null) {
  if (!g) return;
  g.parent?.remove(g);
  let mats = new Set<T.Material & { map?: T.Texture | null }>();
  g.traverse((node) => {
    const o = node as Solid;
    if (o.userData.origin && !o.userData.origin.userData.keep)
      mats.add(o.userData.origin);
    if (o.geometry) o.geometry.dispose();
    if (node instanceof T.InstancedMesh)
      node.dispatchEvent({ type: "dispose" });
    if (o.material && !o.material.userData.keep) mats.add(o.material);
  });
  for (let m of mats) {
    if (m.map && !(m.map as ArtTexture).userData?.keep) m.map.dispose();
    m.dispose();
  }
}
export function basic(c: number) {
  return new T.MeshBasicMaterial({
    color: c,
    side: T.DoubleSide,
    toneMapped: false,
  });
}
