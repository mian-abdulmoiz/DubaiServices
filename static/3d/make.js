// Small tools for building smooth 3D things out of code: rods, bent tubes, lofted bodies, springs.
// Metres everywhere. For vehicles: x = forward, y = up, z = the right-hand side.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
export { THREE };
export const { sin, cos, tan, min, max, abs, floor, PI, exp, round, hypot, atan2, sign, pow, sqrt } = Math;
export const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), mix = (a, b, k) => a + (b - a) * k;
export const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, step = (x, a, b) => smooth((x - a) / (b - a));
export const back = (x) => { x = clamp(x); return 1 + 2.4 * pow(x - 1, 3) + 1.4 * pow(x - 1, 2); };
export const rng = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const V3 = (p) => p.isVector3 ? p : new THREE.Vector3(...p);

/** a closed body made of cross-sections along x. Each: x, y (middle), w (half width), up, dn (half heights), e (2 = oval, 4 = boxy), tuck (narrower below), crown (narrower on top) */
export function loft(S, { rings = 40, seg = 40, from = 0, to = 2 * PI, grow = 0, caps = true } = {}) {
  const keys = ["x", "y", "w", "up", "dn", "e", "tuck", "crown", "z"], open = to - from < 2 * PI - .001, n = S.length;
  const at = (u, k) => { const f = clamp(u) * (n - 1), i = min(n - 2, floor(f)), t = f - i, v = (j) => S[min(n - 1, max(0, j))][k] ?? (k === "e" ? 2.4 : 0), a = v(i - 1), b = v(i), c = v(i + 1), d = v(i + 2); return b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); };
  const pos = [], uv = [], idx = [], cols = open ? seg + 1 : seg;
  for (let r = 0; r <= rings; r++) { const q = Object.fromEntries(keys.map((k) => [k, at(r / rings, k)])); for (let i = 0; i < cols; i++) { const t = from + (to - from) * i / seg, c = cos(t), s = sin(t), ex = 2 / max(.6, q.e), w = max(.0005, q.w) + grow; pos.push(q.x, q.y + sign(s) * pow(abs(s), ex) * (max(.0005, s > 0 ? q.up : q.dn) + grow), q.z + sign(c) * pow(abs(c), ex) * w * (s < 0 ? 1 + q.tuck * s : 1 - q.crown * s)); uv.push(r / rings, i / seg); } }
  for (let r = 0; r < rings; r++) for (let i = 0; i < seg; i++) { const a = r * cols + i, b = r * cols + (i + 1) % cols, c = a + cols, d = b + cols; idx.push(a, b, c, b, d, c); }
  if (caps && !open) for (const r of [0, rings]) { const m = pos.length / 3; let y = 0, z = 0; for (let i = 0; i < cols; i++) { y += pos[(r * cols + i) * 3 + 1]; z += pos[(r * cols + i) * 3 + 2]; } pos.push(pos[r * cols * 3], y / cols, z / cols); uv.push(0, 0); for (let i = 0; i < cols; i++) { const a = r * cols + i, b = r * cols + (i + 1) % cols; r ? idx.push(a, b, m) : idx.push(b, a, m); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** a limb: a tube through points whose thickness changes along the way */
export function limb(P, R, { seg = 26, sides = 18, flat = 1 } = {}) {
  const c = new THREE.CatmullRomCurve3(P.map(V3), false, "centripetal"), f = c.computeFrenetFrames(seg), g = new THREE.TubeGeometry(c, seg, 1, sides), a = g.attributes.position, p = new THREE.Vector3(), q = new THREE.Vector3(), n = R.length;
  for (let i = 0; i <= seg; i++) { const u = i / seg, k = u * (n - 1), j = min(n - 2, floor(k)), r = mix(R[j], R[j + 1], smooth(k - j)); c.getPointAt(u, p); for (let s = 0; s <= sides; s++) { const m = i * (sides + 1) + s; q.fromBufferAttribute(a, m).sub(p); const b = f.binormals[i], d = q.dot(b); q.addScaledVector(b, d * (flat - 1)).multiplyScalar(r).add(p); a.setXYZ(m, q.x, q.y, q.z); } }
  g.computeVertexNormals(); return g;
}
class Coil extends THREE.Curve { constructor(r, h, n) { super(); Object.assign(this, { r, h, n }); } getPoint(t, o = new THREE.Vector3()) { const a = t * this.n * 2 * PI; return o.set(cos(a) * this.r, (t - .5) * this.h, sin(a) * this.r); } }
const up = new THREE.Vector3(0, 1, 0), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();

/** one part of a thing: collect shapes by material, then done() merges them into very few meshes */
export class Part extends THREE.Group {
  constructor(name, mats) { super(); this.name = name; this.mats = mats; this.bag = {}; }
  put(m, g, at = [0, 0, 0], rot = [0, 0, 0], scale = 1) { g = g.index ? g.toNonIndexed() : g.clone(); for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k); g.applyMatrix4(M.compose(V3(at), Q.setFromEuler(E.set(...rot)), Array.isArray(scale) ? V3(scale) : new THREE.Vector3(scale, scale, scale))); (this.bag[m] ??= []).push(g); return this; }
  /** a straight round bar from a to b */
  rod(m, a, b, r, r2 = r, n = 20) { a = V3(a); b = V3(b); const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r2, r, d.length(), n); g.applyQuaternion(Q.setFromUnitVectors(up, d.clone().normalize())); return this.put(m, g, a.add(b).multiplyScalar(.5)); }
  tube(m, pts, r, seg = 40, sides = 12) { return this.put(m, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V3), false, "centripetal"), seg, r, sides)); }
  box(m, w, h, d, at, rot, r = .008) { r = min(r, w / 2.05, h / 2.05, d / 2.05); return this.put(m, max(w, h, d) < .055 || r < .0045 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 2, r), at, rot); }
  ball(m, r, at, scale = 1, n = 28) { return this.put(m, new THREE.SphereGeometry(r, n, n * .7 | 0), at, [0, 0, 0], scale); }
  ring(m, R, r, at, rot = [0, 0, 0], n = 64, s = 14) { return this.put(m, new THREE.TorusGeometry(R, r, s, n), at, rot); }
  /** a turned shape: points [radius, along], turned round the z axis */
  turn(m, pts, at = [0, 0, 0], rot = [0, 0, 0], n = 64) { const g = new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), n); g.rotateX(PI / 2); return this.put(m, g, at, rot); }
  spring(m, a, b, r, wire, turns) { a = V3(a); b = V3(b); const d = b.clone().sub(a), g = new THREE.TubeGeometry(new Coil(r, d.length(), turns), turns * 16, wire, 8); g.applyQuaternion(Q.setFromUnitVectors(up, d.normalize())); return this.put(m, g, a.clone().add(b).multiplyScalar(.5)); }
  /** a flat outline [x, y] given a thickness along z */
  plate(m, pts, th, at = [0, 0, 0], r = .02, bevel = .004) { const s = new THREE.Shape(), n = pts.length; pts.forEach((b, i) => { const a = pts[(i + n - 1) % n], c = pts[(i + 1) % n], la = hypot(a[0] - b[0], a[1] - b[1]), lc = hypot(c[0] - b[0], c[1] - b[1]), k = min(r, la * .48, lc * .48), p = [b[0] + (a[0] - b[0]) / la * k, b[1] + (a[1] - b[1]) / la * k], q = [b[0] + (c[0] - b[0]) / lc * k, b[1] + (c[1] - b[1]) / lc * k]; i ? s.lineTo(...p) : s.moveTo(...p); s.quadraticCurveTo(...b, ...q); }); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: th - 2 * bevel, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 8 }); g.translate(0, 0, -(th - 2 * bevel) / 2); return this.put(m, g, at); }
  done(shadow = true) { for (const m in this.bag) { const q = new THREE.Mesh(mergeGeometries(this.bag[m]), this.mats[m]); q.castShadow = shadow; q.receiveShadow = true; q.name = m; this.add(q); } this.bag = {}; return this; }
}
/** something made of separate parts that can burst open. part(name, out, swing): out = where the part flies to, swing = how it turns on the way */
export class Thing extends THREE.Group {
  constructor(mats) { super(); this.mats = mats; this.parts = []; }
  part(name, out = [0, 0, 0], swing = [0, 0, 0]) { const p = new Part(name, this.mats); p.out = new THREE.Vector3(...out); p.swing = swing; this.parts.push(p); this.add(p); return p; }
  /** call once, after every part is built */
  finish() { for (const p of this.parts) { p.done(); p.home = p.position.clone(); p.mid = new THREE.Box3().setFromObject(p).getCenter(new THREE.Vector3()).sub(p.home); } this.by = Object.fromEntries(this.parts.map((p) => [p.name, p])); return this; }
  /** k = 0 whole, 1 burst open. wide and high stretch the burst to suit the screen */
  burst(k, t = 0, wide = 1, high = 1) { this.parts.forEach((p, i) => { const e = smooth(k * 1.35 - (i % 7) * .05); p.quaternion.setFromEuler(E.set(p.swing[0] * e, p.swing[1] * e, p.swing[2] * e)); const m = p.mid.clone(); p.position.copy(p.home).add(m).sub(m.clone().applyQuaternion(p.quaternion)); p.position.x += p.out.x * wide * e; p.position.y += p.out.y * high * e + sin(t * 1.4 + i) * e * .012; p.position.z += p.out.z * e; }); }
}
/** a picture drawn on a canvas, as a texture */
export function drawn(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
