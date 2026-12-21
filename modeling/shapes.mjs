import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const { PI, sin, cos } = Math,
  H = PI / 2
export const sides = [-1, 1]
export function paint(color, roughness = 0.46, metalness = 0) {
  return new T.MeshStandardMaterial({ color, roughness, metalness })
}
export const silver = paint(0xe1e2e3, 0.235, 0.88),
  red = paint(0xe61c12, 0.22, 0.17),
  black = paint(0x23202a, 0.38),
  white = paint(0xfff9ee, 0.48),
  gold = paint(0xffb620, 0.29, 0.17)
export const group = (parent, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  const g = new T.Group()
  g.position.set(x, y, z)
  g.rotation.set(rx, ry, rz, 'YXZ')
  parent?.add(g)
  return g
}
const colors = new Map()
export function mesh(p, geo, c, x = 0, y = 0, z = 0) {
  if (typeof c === 'number' && !colors.has(c)) colors.set(c, paint(c))
  const m = new T.Mesh(geo, colors.get(c) || c)
  m.position.set(x, y, z)
  p.add(m)
  return m
}
export function box(p, c, x, y, z, w, h, d, r = 0.04, n = 3) {
  return mesh(p, new RoundedBoxGeometry(w, h, d, n, r), c, x, y, z)
}
export function ball(p, c, x, y, z, w, h = w, d = w, n = 32) {
  const m = mesh(p, new T.SphereGeometry(1, n, Math.ceil(n * 0.69)), c, x, y, z)
  m.scale.set(w, h, d)
  return m
}
export function disk(p, c, x, y, z, r, len, bevel = 0.012, n = 48) {
  const pts = []
  const b = Math.min(bevel, len * 0.5, r * 0.7)
  for (let s of sides) {
    pts.push(...(s < 0 ? [new T.Vector2(0, -len / 2)] : []))
    for (let i = 0; i <= 4; i++) {
      const a = ((s - 1) * H) / 2 + (i * H) / 4
      pts.push(new T.Vector2(r - b + b * cos(a), s * (len / 2 - b) + b * sin(a)))
    }
  }
  pts.push(new T.Vector2(0, len / 2))
  const m = mesh(p, new T.LatheGeometry(pts, n), c, x, y, z)
  m.rotation.x = H
  return m
}
export function ring(p, c, x, y, z, r, t) {
  return mesh(p, new T.TorusGeometry(r, t, 10, 56), c, x, y, z)
}
export function path(p, c, points, radii, detail = 24, edges = 10) {
  const curve = new T.CatmullRomCurve3(points.map((a) => new T.Vector3(...a)))
  const tube = new T.TubeGeometry(curve, detail, 1, edges, false)
  const attr = tube.attributes.position
  const v = new T.Vector3()
  for (let i = 0; i <= detail; i++) {
    const a = i / detail
    const origin = curve.getPointAt(a)
    let r = radii
    if (Array.isArray(r)) {
      const t = a * (r.length - 1),
        j = Math.min(r.length - 2, Math.floor(t))
      r = T.MathUtils.lerp(r[j], r[j + 1], t - j)
    }
    for (let j = 0; j <= edges; j++) {
      const k = i * (edges + 1) + j
      v.fromBufferAttribute(attr, k).sub(origin).multiplyScalar(Math.max(0.0002, r)).add(origin)
      attr.setXYZ(k, v.x, v.y, v.z)
    }
  }
  tube.computeVertexNormals()
  return mesh(p, tube, c)
}
export function slab(p, c, pts, z, depth, b = 0.03) {
  const shape = new T.Shape(pts.map((a) => new T.Vector2(...a)))
  return mesh(
    p,
    new T.ExtrudeGeometry(shape, { depth, bevelSize: b, bevelThickness: b, bevelSegments: 5 }),
    c,
    0,
    0,
    z - depth / 2,
  )
}
export function heart(p, x, y, z, size) {
  const g = group(p, x, y, z)
  g.scale.setScalar(size)
  const geo = new T.SphereGeometry(1, 72, 40)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const a = ((i % 73) * 2 * PI) / 72,
      b = (Math.floor(i / 73) * PI) / 40
    const w = sin(b),
      h = 0.86 * cos(a) - 0.31 * cos(a * 2) - 0.125 * cos(a * 3) - 0.06 * cos(4 * a) + 0.12
    pos.setXYZ(i, -w * sin(a) ** 3, h * w, 0.49 * cos(b) * (1 - 0.2 * cos(a) * w))
  }
  geo.computeVertexNormals()
  mesh(g, geo, red)
  return g
}
