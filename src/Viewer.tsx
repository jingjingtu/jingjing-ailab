import React, { useEffect, useRef, useState } from 'react'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { Box, Image as ImageIcon, RotateCcw } from 'lucide-react'

const modelURL = (name: string) => 'assets/models/' + name + '.glb'
const limit = (v: number) => Math.min(1, Math.max(0, v))
const identity = new T.Quaternion()
type Entry = { mesh: T.Group; points: T.Vector3[] }
function prepare(mesh: T.Group): Entry {
  mesh.updateMatrixWorld()
  const points: T.Vector3[] = []
  mesh.traverse((o) => {
    if (!(o instanceof T.Mesh)) return
    const v = o.geometry.attributes.position
    for (let j = 0; j < v.count; j += Math.max(1, Math.floor(v.count / 650))) {
      points.push(new T.Vector3().fromBufferAttribute(v, j).applyMatrix4(o.matrixWorld))
    }
  })
  return { mesh, points }
}
function dispose(entry: Entry) {
  entry.mesh.traverse((o) => {
    if (o instanceof T.Mesh) {
      o.geometry.dispose()
      o.material.dispose()
    }
  })
}

function createStage(
  canvas: HTMLCanvasElement,
  ready: (value: boolean) => void,
  mark: (value: boolean) => void,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1.34, 1.34, 1.34, -1.34, 0.1, 30)
  camera.position.z = 7
  const room = new RoomEnvironment()
  const pmrem = new T.PMREMGenerator(renderer)
  const environment = pmrem.fromScene(room, 0.04)
  scene.environment = environment.texture
  scene.environmentIntensity = 0.615
  room.dispose()
  pmrem.dispose()
  function light(hex: number, intensity: number, x: number, y: number, z: number) {
    const lamp = new T.DirectionalLight(hex, intensity)
    lamp.position.set(x, y, z)
    scene.add(lamp)
  }
  light(0xfff4e6, 1.26, -4, 5, 4)
  light(0xfff6ff, 0.44, 4, 1, 4)
  light(0xfff4de, 1.79, 2, 3, -4)
  const pivot = new T.Group(),
    departing = new T.Group()
  scene.add(pivot, departing)
  const loader = new GLTFLoader()
  const cache = new Map<string, Promise<Entry>>()
  let disposed = false,
    visible = true,
    frame = 0,
    last = 0
  const load = (id: string) => {
    if (!cache.has(id)) {
      const path = modelURL(id)
      const source = window.offlineAssets?.[path] || path
      const entry = loader.loadAsync(source).then((gltf) => {
        const obj = prepare(gltf.scene)
        obj.mesh.name = id
        if (disposed) dispose(obj)
        return obj
      })
      cache.set(id, entry)
    }
    return cache.get(id)!
  }
  let active: Entry | undefined
  let start = 0,
    direction = 1,
    animating = false
  const initial = new T.Quaternion(),
    origin = new T.Vector3()
  let initialScale = 1
  let reduce = false,
    rotated = false,
    resetting = false,
    dragging = false
  const spin = new T.Quaternion(),
    delta = new T.Quaternion(),
    axis = new T.Vector3()
  const velocity = new T.Vector2()
  const v = new T.Vector3()
  const dirty = (flag: boolean) => {
    if (flag !== rotated) {
      rotated = flag
      mark(flag)
    }
  }
  const draw = () => {
    if (!frame && !disposed && visible) frame = requestAnimationFrame(tick)
  }
  const activate = (entry: Entry, dir: number) => {
    if (active === entry) return
    // Continue from the visible pose when a second selection interrupts a transition.
    const source =
      animating && departing.children.length && departing.scale.x > pivot.scale.x ? departing : pivot
    const previous = source.children[0]
    animating = !!previous && !reduce && previous !== entry.mesh
    departing.clear()
    if (previous && animating) {
      departing.add(previous)
      initial.copy(source.quaternion)
      origin.copy(source.position)
      initialScale = source.scale.x
    }
    pivot.clear()
    active = entry
    pivot.add(entry.mesh)
    spin.identity()
    velocity.set(0, 0)
    dirty(false)
    resetting = false
    start = performance.now()
    direction = dir
    draw()
  }
  const turn = (x: number, y: number) => {
    const magnitude = Math.hypot(x, y)
    if (magnitude === 0) return
    axis.set(y, x, 0).normalize()
    spin.premultiply(delta.setFromAxisAngle(axis, magnitude)).normalize()
  }
  function tick(now: number) {
    frame = 0
    if (!active || !visible || disposed) return
    const dt = Math.min(0.04, (now - last) / 1000)
    last = now
    let size = 1,
      offset = 0,
      yaw = 0
    if (animating) {
      const t = reduce ? 1 : limit((now - start) / 590)
      const a = limit(t / 0.61),
        out = a * a * (3 - 2 * a)
      const b = limit((t - 0.115) / 0.885),
        enter = 1 - (1 - b) ** 3 * (1 + 2 * b)
      departing.scale.setScalar(Math.max(0.0001, initialScale * (1 - out)))
      departing.position.copy(origin).multiplyScalar(1 - out)
      departing.position.x -= direction * out * 1.125
      departing.position.y += 0.19 * Math.sin(a * Math.PI)
      departing.quaternion.copy(initial)
      departing.rotateY(-direction * out * 1.75)
      size = enter + 0.043 * Math.sin(b * Math.PI) ** 2
      offset = direction * (1 - enter) * 1.13
      yaw = direction * (1 - enter) * 1.64
      if (a === 1) departing.clear()
      if (t === 1) animating = false
    }
    if (resetting) {
      spin.slerp(identity, reduce ? 1 : 1 - Math.exp(-12 * dt))
      if (spin.angleTo(identity) < 0.003) {
        spin.identity()
        resetting = false
        dirty(false)
      }
    } else if (!dragging && velocity.length() > 0.014) {
      turn(velocity.x * dt, velocity.y * dt)
      velocity.multiplyScalar(Math.exp(-7.8 * dt))
    }
    pivot.quaternion.copy(spin)
    pivot.rotateY(yaw)
    // Keep the silhouette inside the clear area even on diagonal or end-on views.
    let extent = 1
    for (const point of active.points) {
      v.copy(point).applyQuaternion(pivot.quaternion)
      extent = Math.max(extent, Math.abs(v.x) * 0.87, Math.abs(v.y) * 0.97)
    }
    pivot.position.x = offset
    pivot.scale.setScalar(Math.max(0.0001, size / extent))
    renderer.render(scene, camera)
    canvas.dataset.rendered = active.mesh.name
    ready(true)
    if (animating || resetting || (!dragging && velocity.length() > 0.014)) draw()
  }
  let ticket = 0
  async function show(id: string, dir: number, reduced: boolean) {
    const req = ++ticket
    reduce = reduced
    if (!id) {
      active = undefined
      animating = false
      pivot.clear()
      departing.clear()
      dirty(false)
      ready(false)
      return
    }
    try {
      const entry = await load(id)
      if (disposed || req !== ticket) return
      activate(entry, dir)
    } catch (err) {
      if (req === ticket && !disposed) {
        active = undefined
        pivot.clear()
        departing.clear()
        ready(false)
        dirty(false)
        console.warn('模型读取失败，显示预览图', id, err)
      }
    }
  }
  const resize = new ResizeObserver(() => {
    const pixels = Math.min(
      1350,
      Math.round(canvas.clientWidth * Math.min(2, Math.max(1.4, devicePixelRatio))),
    )
    if (pixels > 0 && pixels !== canvas.width) {
      renderer.setSize(pixels, pixels, false)
      draw()
    }
  })
  resize.observe(canvas)
  const watch = new IntersectionObserver(([record]) => {
    visible = record.isIntersecting
    if (visible) draw()
  })
  watch.observe(canvas)
  return {
    show,
    warm(ids: string[]) {
      const pending = ids.filter(Boolean)
      const warm = () => {
        if (disposed || !pending.length) return
        const id = pending.shift()!
        load(id)
          .catch(() => cache.delete(id))
          .finally(() => setTimeout(warm, 120))
      }
      warm()
    },
    begin() {
      dragging = true
      velocity.set(0, 0)
      resetting = false
    },
    drag(dx: number, dy: number, ms: number) {
      const f = 4.9 / Math.max(100, canvas.clientWidth / 1.34)
      turn(dx * f, dy * f)
      dirty(true)
      if (!reduce)
        velocity
          .lerp(new T.Vector2(dx, dy).multiplyScalar((f * 1000) / Math.max(12, ms)), 0.6)
          .clampLength(0, 5)
      draw()
    },
    end(stop: boolean) {
      dragging = false
      if (stop) velocity.set(0, 0)
      draw()
    },
    reset() {
      velocity.set(0, 0)
      resetting = true
      draw()
    },
    destroy() {
      disposed = true
      resize.disconnect()
      watch.disconnect()
      cancelAnimationFrame(frame)
      for (const job of cache.values()) job.then(dispose).catch(() => {})
      environment.dispose()
      renderer.dispose()
    },
  }
}

type Props = {
  id: string
  ids: string[]
  poster: string
  label: string
  action: string
  visit: () => void
  dir: number
  reduced: boolean
}
export function Viewer({ id, ids, poster, label, action, visit, dir, reduced }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const stage = useRef<ReturnType<typeof createStage> | null>(null)
  const [rendered, setReady] = useState(false)
  const [available, setAvailable] = useState(false)
  const [showModel, setShowModel] = useState(false)
  const isPortrait = id === 'portrait'
  const model = isPortrait && !showModel ? '' : id
  const ready = rendered && !!model
  useEffect(() => {
    if (!isPortrait) setShowModel(false)
  }, [isPortrait])
  const [changed, setChanged] = useState(false)
  const drag = useRef<{ id: number; x: number; y: number; time: number; moved: boolean } | null>(null)
  const preventClick = useRef(false)
  useEffect(() => {
    const el = canvas.current!
    if (location.protocol === 'file:' && !window.offlineAssets) return
    let engine: ReturnType<typeof createStage>
    try {
      engine = createStage(el, setReady, setChanged)
    } catch (error) {
      console.warn('当前设备无法启动 3D，使用预览图', error)
      return
    }
    stage.current = engine
    setAvailable(true)
    const timer = setTimeout(() => engine.warm(ids.filter((key) => key !== 'portrait')), 850)
    const lost = (e: Event) => {
      e.preventDefault()
      setReady(false)
    }
    const recover = () => {
      engine.reset()
    }
    el.addEventListener('webglcontextlost', lost)
    el.addEventListener('webglcontextrestored', recover)
    return () => {
      clearTimeout(timer)
      el.removeEventListener('webglcontextlost', lost)
      el.removeEventListener('webglcontextrestored', recover)
      engine.destroy()
      stage.current = null
    }
  }, [])
  useEffect(() => {
    stage.current?.show(model, dir, reduced)
  }, [model, dir, reduced])
  const finish = (e: React.PointerEvent<HTMLButtonElement>) => {
    const state = drag.current
    if (!state || e.pointerId !== state.id) return
    stage.current?.end(!state.moved || e.timeStamp - state.time > 65 || e.type === 'pointercancel')
    drag.current = null
  }
  return (
    <div className={'viewer' + (ready ? ' live' : '')} data-model={model || 'poster'}>
      <button
        className="model"
        title={ready ? '拖动旋转 · 点击' + action : action}
        aria-label={label + '，' + (ready ? '拖动旋转，点击' : '') + action}
        onClick={(e) => {
          if (e.detail === 0 || !preventClick.current) visit()
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return
          preventClick.current = false
          if (!ready) return
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, time: e.timeStamp, moved: false }
          stage.current?.begin()
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d || d.id !== e.pointerId) return
          const dx = e.clientX - d.x,
            dy = e.clientY - d.y
          if (!d.moved && Math.hypot(dx, dy) < 4) return
          d.moved = preventClick.current = true
          stage.current?.drag(dx, dy, e.timeStamp - d.time)
          d.x = e.clientX
          d.y = e.clientY
          d.time = e.timeStamp
        }}
        onPointerUp={finish}
        onPointerCancel={finish}
        onLostPointerCapture={finish}
        onKeyDown={(e) => {
          if (!ready) return
          if (e.key === 'Home' || e.key === 'r') {
            e.preventDefault()
            stage.current?.reset()
          }
          if (e.key.startsWith('Arrow')) {
            e.preventDefault()
            e.stopPropagation()
            stage.current?.drag(
              e.key === 'ArrowLeft' ? -18 : e.key === 'ArrowRight' ? 18 : 0,
              e.key === 'ArrowUp' ? -18 : e.key === 'ArrowDown' ? 18 : 0,
              100,
            )
            stage.current?.end(true)
          }
        }}
      >
        {!ready && <img className="poster" src={poster} alt={label} />}
        <canvas ref={canvas} aria-hidden="true" />
      </button>
      {isPortrait && available && (
        <button
          className="portrait-mode"
          type="button"
          onClick={() => setShowModel((on) => !on)}
          aria-label={showModel ? '返回原图' : '查看可旋转的 3D 公仔'}
          aria-pressed={showModel}
        >
          {showModel ? (
            <>
              <ImageIcon size={14} />
              原图
            </>
          ) : (
            <>
              <Box size={14} />
              3D
            </>
          )}
        </button>
      )}
      {changed && ready && (
        <button
          className="restore"
          onClick={() => stage.current?.reset()}
          aria-label="恢复正面"
          title="恢复正面"
        >
          <RotateCcw size={15} />
          复位
        </button>
      )}
    </div>
  )
}
