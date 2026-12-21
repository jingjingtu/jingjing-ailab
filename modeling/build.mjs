import * as T from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { writeFileSync, unlinkSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fridge, fox, lens, drawer, camera, mail } from './objects.mjs'
import { portrait } from './portrait.mjs'

// Binary GLTFExporter uses the FileReader interface in both the browser and Node.
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer()
    this.onloadend?.()
  }
}
// Bake soft contact shading into the vertex colors from a sphere of depth maps.
function shade(geo) {
  const { position: p, normal: n, color } = geo.attributes
  const idx = geo.index.array
  geo.computeBoundingSphere()
  const { center, radius } = geo.boundingSphere
  const count = p.count,
    samples = 48,
    res = 384
  const pixel = new Int32Array(count),
    depth = new Float32Array(count),
    buffer = new Float32Array(res * res)
  const hits = new Float32Array(count),
    weight = new Float32Array(count)
  const axis = new T.Vector3(0, 1, 0)
  for (let k = 0; k < samples; k++) {
    const y = ((k + 0.5) * 2) / samples - 1,
      r = Math.sqrt(1 - y * y)
    const view = new T.Vector3(r * Math.cos(k * 2.4), y, r * Math.sin(k * 2.4))
    const u = view.clone().cross(axis).normalize(),
      v = view.clone().cross(u)
    const x = new Float32Array(count),
      h = new Float32Array(count),
      f = (res * 0.49) / radius
    buffer.fill(-1e5)
    for (let j = 0; j < count; j++) {
      const a = p.getX(j) - center.x,
        b = p.getY(j) - center.y,
        c = p.getZ(j) - center.z
      x[j] = (a * u.x + b * u.y + c * u.z) * f + res / 2
      h[j] = (a * v.x + b * v.y + c * v.z) * f + res / 2
      depth[j] = (a * view.x + b * view.y + c * view.z) * f
      pixel[j] = Math.round(x[j]) + Math.round(h[j]) * res
    }
    for (let j = 0; j < idx.length; j += 3) {
      const a = idx[j],
        b = idx[j + 1],
        c = idx[j + 2]
      const x0 = x[a],
        y0 = h[a],
        x1 = x[b] - x0,
        x2 = x[c] - x0,
        y1 = h[b] - y0,
        y2 = h[c] - y0
      const det = x1 * y2 - y1 * x2
      if (Math.abs(det) < 0.000001) continue
      const l = Math.ceil(Math.min(x0, x[b], x[c])),
        right = Math.floor(Math.max(x0, x[b], x[c])),
        bottom = Math.floor(Math.max(y0, h[b], h[c]))
      for (let py = Math.ceil(Math.min(y0, h[b], h[c])); py <= bottom; py++)
        for (let px = l; px <= right; px++) {
          const B = ((px - x0) * y2 - (py - y0) * x2) / det,
            C = ((py - y0) * x1 - (px - x0) * y1) / det
          if (B < 0 || C < 0 || B + C > 1) continue
          const t = py * res + px
          buffer[t] = Math.max(buffer[t], depth[a] * (1 - B - C) + depth[b] * B + depth[c] * C)
        }
    }
    for (let j = 0; j < count; j++) {
      const w = Math.max(0, n.getX(j) * view.x + n.getY(j) * view.y + n.getZ(j) * view.z)
      weight[j] += w
      const diff = buffer[pixel[j]] - depth[j]
      if (diff > 1.6 / Math.max(0.15, w)) hits[j] += w * (0.57 + 0.43 * Math.exp(-diff / 56))
    }
  }
  for (let j = 0; j < count; j++) {
    const a = 1 - Math.min(0.82, (hits[j] / Math.max(1, weight[j])) * 0.92)
    color.setXYZ(j, color.getX(j) * a, color.getY(j) * a ** 1.12, color.getZ(j) * a ** 1.2)
  }
}
async function bake(name, root) {
  root.updateMatrixWorld()
  const pieces = []
  root.traverse((m) => {
    if (!m.isMesh) return
    const g = m.geometry.clone().applyMatrix4(m.matrixWorld)
    g.deleteAttribute('uv')
    const col = new T.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3)
    const c = m.material.color
    for (let j = 0; j < col.count; j++) {
      const tint = g.attributes.color
      col.setXYZ(j, c.r * (tint?.getX(j) ?? 1), c.g * (tint?.getY(j) ?? 1), c.b * (tint?.getZ(j) ?? 1))
    }
    g.setAttribute('color', col)
    pieces.push(g.index ? g : mergeVertices(g))
  })
  const geo = mergeGeometries(pieces)
  const bbox = new T.Box3().setFromBufferAttribute(geo.attributes.position)
  const size = bbox.getSize(new T.Vector3())
  const ratio = 2 / Math.max(size.x, size.y)
  geo.center().scale(ratio, ratio, ratio)
  shade(geo)
  const colors = geo.attributes.color
  const result = new T.Group()
  let offset = 0,
    part = 0
  const batches = new Map()
  root.traverse((m) => {
    if (!m.isMesh) return
    const piece = pieces[part++],
      len = piece.attributes.position.count
    piece.setAttribute(
      'color',
      new T.BufferAttribute(colors.array.slice(offset * 3, (offset + len) * 3), 3),
    )
    offset += len
    const key = m.material.metalness > 0.6 ? 'chrome' : m.material.roughness < 0.3 ? 'lacquer' : 'matte'
    if (!batches.has(key)) batches.set(key, [])
    batches.get(key).push(piece)
  })
  for (let [key, list] of batches) {
    const geometry = mergeGeometries(list)

    geometry.translate(...bbox.getCenter(new T.Vector3()).negate().toArray()).scale(ratio, ratio, ratio)
    const mat = new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: key === 'chrome' ? 0.24 : key === 'lacquer' ? 0.23 : 0.49,
      metalness: key === 'chrome' ? 0.9 : key === 'lacquer' ? 0.15 : 0,
    })
    const obj = new T.Mesh(geometry, mat)
    obj.name = name + '-' + key
    result.add(obj)
  }
  const raw = await new GLTFExporter().parseAsync(result, { binary: true })
  const tmp = join(tmpdir(), 'jj-' + name + '-' + process.pid + '.glb')
  writeFileSync(tmp, Buffer.from(raw))
  execFileSync('./node_modules/.bin/gltfpack', [
    '-i',
    tmp,
    '-o',
    'assets/models/' + name + '.glb',
    '-vp',
    '14',
    '-vn',
    '10',
    '-vc',
    '8',
  ])
  unlinkSync(tmp)
  console.log(name, geo.attributes.position.count)
}
for (const [name, make] of Object.entries({
  fridge,
  fable: fox,
  evallens: lens,
  qifu: drawer,
  still: camera,
  mail,
  portrait,
})) {
  if (process.argv.length <= 2 || process.argv.slice(2).includes(name)) await bake(name, make())
}
