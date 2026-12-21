import {
  group,
  paint,
  box,
  ball,
  disk,
  ring,
  slab,
  path,
  heart,
  red,
  white,
  gold,
  black,
  silver,
  PI,
  H,
  sin,
  cos,
  sides,
} from './shapes.mjs'
export function fridge() {
  const g = group(null, 0, 0, 0, 0.13, -0.38, 0.095)
  const mint = paint(0x69d79d, 0.27, 0.12),
    green = paint(0x42ae7b, 0.3, 0.18)
  box(g, green, 0, 0, -0.11, 1.52, 2.33, 1.08, 0.195, 6)
  box(g, 0x385247, 0, 0, 0.404, 1.45, 2.19, 0.09, 0.04)
  for (const [y, h] of [
    [0.78, 0.75],
    [-0.39, 1.51],
  ]) {
    box(g, mint, 0, y, 0.52, 1.52, h, 0.38, 0.15, 6)
    const height = y + (y < 0 ? 0.41 : -0.11)
    for (let i of sides) {
      disk(g, silver, -0.43 + 0.174 * i, height, 0.74, 0.065, 0.11, 0.02)
      box(g, silver, 0.761, y + 0.16 * i, 0.395, 0.052, 0.215, 0.113, 0.023)
    }
    box(g, silver, -0.43, height, 0.819, 0.49, 0.095, 0.11, 0.045)
  }
  for (const i of sides)
    for (const j of sides) disk(g, silver, i * 0.54, -1.18, j * 0.37, 0.117, 0.144, 0.045).rotation.x = 0
  const egg = group(g, 0.31, 0.783, 0.714, 0, 0, 0.32)
  ball(egg, white, 0, 0, 0, 0.205, 0.134, 0.034)
  ball(egg, white, -0.049, 0.028, 0, 0.114, 0.16, 0.034)
  ball(egg, gold, 0, 0.018, 0.02, 0.085, 0.084, 0.053)
  const carrot = group(g, 0.262, -0.095, 0.736, 0, 0, -0.48)
  path(
    carrot,
    0xff7122,
    [
      [0, -0.28, 0],
      [0, 0, 0],
      [0, 0.135, 0],
    ],
    [0, 0.055, 0.088, 0.111, 0.106, 0.006],
    26,
    20,
  )
  for (let i of [-1, 0, 1])
    ball(carrot, 0x71af27, i * 0.065, 0.165, 0.003, 0.044, 0.113, 0.039).rotation.z = -i * 0.57
  box(g, green, 0, -0.6, -0.657, 1.1, 0.6, 0.044, 0.018)
  for (let j = 0; j < 5; j++) box(g, 0x226852, 0, -0.8 + j * 0.1, -0.682, 0.89, 0.035, 0.02, 0.009, 1)
  return g
}

export function lens() {
  const g = group(null, 0, 0, 0, -0.21, -0.38, -0.68)
  const blue = paint(0x1264ed, 0.19, 0.31)
  const glass = paint(0x50d6fd, 0.14, 0.38)
  ring(g, blue, 0, 0.54, 0, 0.788, 0.126)
  for (let s of sides) {
    ring(g, blue, 0, 0.54, 0.11 * s, 0.78, 0.066)
    ring(g, silver, 0, 0.54, 0.087 * s, 0.689, 0.022)
  }
  ball(g, glass, 0, 0.54, 0, 0.776, 0.776, 0.165, 64)
  disk(g, silver, 0, -0.435, 0, 0.148, 0.33, 0.034).rotation.x = 0
  disk(g, gold, 0, -1.03, 0, 0.207, 1.03, 0.145).rotation.x = 0
  for (let i = 0; i < 3; i++) ring(g, 0xf19706, 0, -0.68 - 0.054 * i, 0, 0.204, 0.007).rotation.x = H
  return g
}

export function drawer() {
  const g = group(null, 0, 0, 0, 0.33, -0.44, -0.12)
  const purple = paint(0x945cea, 0.3, 0.14),
    lilac = paint(0xc193ff, 0.34, 0.09)
  box(g, purple, 0, 0, 0, 1.83, 2, 1.45, 0.18, 5)
  box(g, 0x562690, 0, -0.015, 0.706, 1.64, 1.78, 0.12, 0.058)
  box(g, purple, 0, -0.455, 0.774, 1.515, 0.809, 0.22, 0.09)
  for (const i of sides) {
    const d = i === 1 ? 1.41 : 0.887
    const y = i * 0.435 - 0.01
    box(g, lilac, 0, y, d, 1.53, 0.792, 0.145, 0.072, 4)
    for (let k of sides) {
      box(g, silver, k * 0.314, y, d + 0.141, 0.093, 0.113, 0.21, 0.04)
      disk(g, silver, k * 0.67, -1.02, i * 0.55, 0.112, 0.121, 0.04).rotation.x = 0
    }
    box(g, silver, 0, y, d + 0.253, 0.723, 0.11, 0.094, 0.043)
  }
  for (const s of sides) box(g, purple, s * 0.718, 0.35, 1.029, 0.085, 0.658, 0.73, 0.037)
  box(g, purple, 0, 0.041, 1.01, 1.506, 0.09, 0.72, 0.04)
  ;[0xffc031, 0x6addd3, 0xff796d, 0xffde8b].forEach((color, i) => {
    const f = group(g, 0, 0.57, 0.89 + i * 0.122, -0.09 + i * 0.088)
    box(f, color, 0, 0, 0, 1.28, 0.79, 0.089, 0.043)
    box(f, color, -0.38 + i * 0.256, 0.384, 0, 0.42, 0.194, 0.089, 0.044)
  })
  for (let i = 0; i < 2; i++) box(g, 0x783fc2, 0, 0.46 - i * 0.86, -0.727, 1.35, 0.032, 0.02, 0.01)
  return g
}

export function camera() {
  const g = group(null, 0, 0, 0, 0.225, -0.34, -0.143)
  box(g, gold, 0, 0, 0, 2.33, 1.38, 0.78, 0.174, 5)
  for (let s of sides) {
    box(g, silver, 0, s * 0.68, 0, 2.36, s === 1 ? 0.38 : 0.2, 0.82, 0.099, 5)
    ring(g, silver, 1.168 * s, 0.264, 0, 0.122, 0.035)
  }
  box(g, black, 0.698, 0.687, 0.412, 0.585, 0.24, 0.084, 0.04)
  box(g, 0x455576, 0.688, 0.69, 0.456, 0.304, 0.158, 0.029, 0.014)
  box(g, white, -0.62, 0.693, 0.419, 0.43, 0.182, 0.067, 0.027)
  for (const s of sides) {
    disk(g, silver, s * 0.733, 0.912, 0, 0.217, 0.157, 0.028).rotation.x = 0
    disk(g, s < 0 ? red : silver, s * 0.733, 1.015, 0, 0.153, 0.092, 0.032).rotation.x = 0
  }
  disk(g, silver, -0.811, 0.24, 0.391, 0.126, 0.12, 0.02)
  disk(g, black, -0.811, 0.24, 0.456, 0.083, 0.018)
  for (const [z, r, l, c] of [
    [0.41, 0.748, 0.15, silver],
    [0.535, 0.681, 0.2, black],
    [0.68, 0.677, 0.157, silver],
    [0.804, 0.621, 0.117, black],
    [0.856, 0.484, 0.056, 0x10101b],
  ])
    disk(g, c, 0.08, -0.04, z, r, l, 0.02, 68)
  for (let j = 0; j < 6; j++)
    ring(g, j === 4 ? silver : 0x34323b, 0.08, -0.04, 0.86, 0.572 - 0.042 * j, 0.012)
  ball(g, paint(0x152d60, 0.1, 0.65), 0.08, -0.04, 0.867, 0.34, 0.34, 0.122, 56)
  ball(g, paint(0x80bfff, 0.15, 0.25), 0.002, 0.072, 0.985, 0.079, 0.044, 0.012).rotation.z = 0.4
  box(g, black, -0.21, -0.04, -0.397, 1.59, 1.026, 0.09, 0.04)
  box(g, paint(0x203339, 0.18, 0.4), -0.21, -0.04, -0.447, 1.45, 0.89, 0.028, 0.014)
  for (let j = 0; j < 3; j++)
    disk(g, j === 0 ? red : black, 0.841, 0.294 - 0.24 * j, -0.41, 0.07, 0.074, 0.015)
  return g
}
export function mail() {
  const g = group(null, 0, 0, 0, 0.06, -0.29, -0.255)
  const cream = paint(0xffedd4, 0.6)
  box(g, cream, 0, -0.25, -0.17, 2.44, 1.328, 0.209, 0.102)
  slab(
    g,
    0xf6cca3,
    [
      [-1.14, 0.34],
      [0, 1.29],
      [1.14, 0.34],
      [0, -0.481],
    ],
    -0.153,
    0.08,
    0.074,
  )
  const h = heart(g, 0, 0.434, 0.131, 0.781)
  h.rotation.z = 0.066
  slab(
    g,
    cream,
    [
      [-1.15, 0.359],
      [0, -0.354],
      [1.15, 0.359],
      [1.15, -0.836],
      [-1.15, -0.836],
    ],
    0.38,
    0.051,
    0.061,
  )
  slab(
    g,
    0xfff3df,
    [
      [-1.113, -0.831],
      [0, -0.143],
      [1.113, -0.831],
    ],
    0.48,
    0.041,
    0.054,
  )
  for (let s of sides) {
    box(g, cream, s * 1.148, -0.235, 0.12, 0.135, 1.284, 0.545, 0.066)
  }
  box(g, cream, 0, -0.84, 0.137, 2.4, 0.132, 0.584, 0.063)
  return g
}

export function fox() {
  const g = group(null, 0, 0, 0, 0.193, 0.323, 0.055)
  const book = group(g, 0, -0.88, 0, 0, -0.73)
  const leather = paint(0xba2e22, 0.34, 0.1),
    copper = paint(0xf47622, 0.43),
    paws = 0x4b2923
  box(book, 0xffe1b5, 0.022, 0, 0, 1.71, 0.434, 1.28, 0.05)
  for (const i of sides) box(book, leather, 0, i * 0.224, 0, 1.91, 0.091, 1.43, 0.045)
  box(book, leather, -0.907, 0, 0, 0.246, 0.52, 1.41, 0.116, 5)
  for (const i of sides) box(book, gold, -0.91, 0, 0.452 * i, 0.259, 0.537, 0.068, 0.031)
  box(book, 0x3069e1, 0.278, -0.05, 0.67, 0.21, 0.045, 0.41, 0.02)
  box(book, 0x3069e1, 0.278, -0.297, 0.861, 0.21, 0.51, 0.068, 0.032).rotation.x = -0.12
  const f = group(g, 0.04, -0.14, 0)
  path(
    f,
    copper,
    [
      [-0.1, -0.29, -0.34],
      [-0.591, -0.29, -0.28],
      [-0.862, -0.064, -0.13],
      [-0.873, 0.144, 0.006],
    ],
    [0.11, 0.24, 0.292, 0.226, 0.093],
    30,
    24,
  )
  path(
    f,
    white,
    [
      [-0.884, 0.068, -0.056],
      [-0.837, 0.292, 0.066],
      [-0.677, 0.48, 0.11],
    ],
    [0.224, 0.217, 0.147, 0.077, 0],
    20,
    22,
  )
  ball(f, copper, 0, -0.085, 0, 0.49, 0.62, 0.421)
  ball(f, white, 0, 0.008, 0.198, 0.332, 0.465, 0.257)
  for (let s of sides) {
    ball(f, copper, s * 0.347, -0.234, 0, 0.191, 0.26, 0.274)
    ball(f, copper, s * 0.206, -0.131, 0.341, 0.123, 0.35, 0.148)
    ball(f, paws, s * 0.198, -0.407, 0.431, 0.134, 0.125, 0.161)
    ball(f, paws, s * 0.422, -0.38, 0.231, 0.105, 0.11, 0.139)
  }
  const head = group(f, 0, 0.636, 0.024, 0, -0.04, 0.175)
  ball(head, copper, 0, 0.025, 0, 0.675, 0.575, 0.571, 56)
  for (const s of sides) {
    const ear = group(head, s * 0.42, 0.415, -0.02, 0, 0, -s * 0.39)
    path(
      ear,
      copper,
      [
        [0, -0.162, 0],
        [0, 0.135, 0],
        [0, 0.504, 0],
      ],
      [0.17, 0.226, 0.2, 0.131, 0.068, 0.001],
      32,
      28,
    )
    ball(ear, 0x914531, 0, 0.175, 0.112, 0.125, 0.192, 0.049).rotation.x = -0.26
    ball(ear, 0xffccad, 0, 0.151, 0.142, 0.097, 0.146, 0.041).rotation.x = -0.26
    ball(head, copper, s * 0.442, -0.114, 0.032, 0.291, 0.247, 0.411)
    ball(head, white, s * 0.283, -0.241, 0.173, 0.401, 0.235, 0.352).rotation.z = s * 0.235
    ball(head, 0x2e1720, s * 0.297, 0.062, 0.511, 0.067, 0.091, 0.057)
    ball(head, white, s * 0.297 - 0.016, 0.095, 0.56, 0.018)
    ball(head, 0xffaa86, s * 0.404, -0.069, 0.448, 0.052, 0.024, 0.017)
  }
  ball(head, white, 0, -0.231, 0.423, 0.264, 0.18, 0.2)
  ball(head, paws, 0, -0.129, 0.611, 0.093, 0.063, 0.056)
  path(
    head,
    paws,
    [
      [-0.092, -0.225, 0.603],
      [0, -0.274, 0.619],
      [0.096, -0.225, 0.603],
    ],
    [0, 0.012, 0.014, 0.012, 0],
  )
  ball(head, 0xf26862, 0, -0.297, 0.608, 0.046, 0.047, 0.012)
  return g
}
