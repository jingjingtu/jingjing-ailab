// A static, perspective-projected surface beneath the project reflections.
;(() => {
  const water = document.querySelector('#water')
  const ctx = water.getContext('2d')
  const grid = new Float32Array(65536)
  let seed = 3624
  for (let i = 0; i < grid.length; i++) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    grid[i] = seed / 4294967296
  }
  function noise(x, y) {
    const x0 = Math.floor(x),
      y0 = Math.floor(y)
    const i = (x0 + y0 * 256) & 65535
    const u = x - x0,
      v = y - y0
    const s = u * u * (3 - 2 * u),
      t = v * v * (3 - 2 * v)
    return (
      (1 - t) * ((1 - s) * grid[i] + s * grid[(i + 1) & 65535]) +
      t * ((1 - s) * grid[(i + 256) & 65535] + s * grid[(i + 257) & 65535])
    )
  }
  function render() {
    const w = (water.width = Math.min(2048, Math.round(water.clientWidth * 1.3)))
    const h = (water.height = 380)
    const frame = ctx.createImageData(w, h)
    for (let row = 0; row < h; row++) {
      const d = row / h,
        z = 1 / (d + 0.26)
      const fade = Math.min(1, d * 14) * (1 - d) ** 2
      for (let col = 0; col < w; col++) {
        const x = (col - w * 0.5) * 0.009 * z,
          y = z * 29
        const wave = noise(x * 1.1, y * 0.52)
        const q = y + 3 * wave
        const slope = noise(x * 2, q) + 0.58 * noise(x * 5.4, q * 2.5) + 0.26 * noise(x * 12, q * 6)
        const peak = Math.max(0, slope - 1.18)
        const light = 10 + 46 * slope ** 2 + 3500 * peak ** 3
        const reflect = 0.28 + 0.72 * Math.min(1, Math.abs(col / w - 0.5) * 4)
        const i = (row * w + col) * 4
        frame.data[i] = light * 0.7
        frame.data[i + 1] = light * 0.95 + 9
        frame.data[i + 2] = light + 8
        frame.data[i + 3] = fade * reflect * 155
      }
    }
    ctx.putImageData(frame, 0, 0)
  }
  let pending
  const resize = new ResizeObserver(() => {
    clearTimeout(pending)
    pending = setTimeout(render, 100)
  })
  const lazy = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        resize.observe(water)
        lazy.disconnect()
      }
    },
    { rootMargin: '500px' },
  )
  lazy.observe(water)
})()
