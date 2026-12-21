import * as T from 'three'
import {
  group,
  paint,
  ball,
  disk,
  ring,
  path,
  heart,
  red,
  white,
  black,
  silver,
  PI,
  H,
  sin,
  cos,
  sides,
} from './shapes.mjs'
const hair = paint(0x1d171b, 0.35),
  lock = paint(0x2c2026, 0.325),
  ink = paint(0x21151a, 0.41),
  skin = paint(0xffceb0, 0.55)
const cream = paint(0xffead4, 0.73),
  pink = paint(0xff9890, 0.57)
function face(head) {
  const face = ball(head, skin, 0, 0, 0.115, 0.826, 0.823, 0.748, 92)
  const v = face.geometry.attributes.position
  const tint = new T.Float32BufferAttribute(new Float32Array(v.count * 3), 3)
  const cheek = new T.Color(0xe34e48)
  for (let j = 0; j < v.count; j++) {
    const x = v.getX(j),
      y = v.getY(j),
      z = v.getZ(j)
    const blush =
      Math.exp(-(((Math.abs(x) - 0.586) * 3.42) ** 2 + ((y + 0.271) * 5.1) ** 2)) * Math.max(0, z) * 0.66
    const c = new T.Color(0xffffff).lerp(cheek, blush)
    tint.setXYZ(j, c.r, c.g, c.b)
    v.setXYZ(
      j,
      x * (1 - 0.215 * Math.max(0, -y - 0.23) ** 2),
      y,
      z + 0.044 * Math.exp(-((x * 11) ** 2 + ((y + 0.23) * 14) ** 2)) * Math.max(0, z),
    )
  }
  face.geometry.setAttribute('color', tint)
  face.geometry.computeVertexNormals()
  for (let s of sides) {
    const eye = group(head, s * 0.34, -0.063, 0.764, 0.073, s * 0.426, s * 0.04)
    ball(eye, 0xfff4e8, 0, 0, -0.009, 0.166, 0.15, 0.05)
    ball(eye, ink, -s * 0.007, 0.004, 0.016, 0.136, 0.147, 0.057)
    ball(eye, paint(0x603322, 0.28), -s * 0.007, -0.034, 0.053, 0.112, 0.102, 0.031)
    ball(eye, paint(0x200f14, 0.26), -s * 0.007, 0.021, 0.062, 0.105, 0.112, 0.033)
    ball(eye, white, -0.047, 0.066, 0.094, 0.032, 0.033, 0.011, 16)
    ball(eye, white, 0.048, -0.029, 0.09, 0.012, 0.012, 0.006, 12)
    path(
      eye,
      ink,
      [
        [-s * 0.166, -0.016, -0.001],
        [-s * 0.096, 0.112, 0.026],
        [0, 0.151, 0.022],
        [s * 0.126, 0.105, 0.016],
        [s * 0.184, 0.025, 0],
        [s * 0.211, 0.048, 0],
      ],
      [0, 0.012, 0.019, 0.019, 0.016, 0],
      24,
      9,
    )
    for (let k = 0; k < 2; k++)
      path(
        eye,
        ink,
        [
          [s * (0.118 + 0.025 * k), 0.107 - 0.029 * k, 0.018],
          [s * (0.159 + 0.025 * k), 0.117 - 0.03 * k, 0.009],
          [s * (0.172 + 0.027 * k), 0.147 - 0.029 * k, 0.01],
        ],
        [0.011, 0.009, 0],
        9,
        7,
      )
    path(
      eye,
      hair,
      [
        [-s * 0.15, 0.241, -0.01],
        [-s * 0.061, 0.278, -0.016],
        [s * 0.039, 0.284, -0.018],
        [s * 0.155, 0.24, -0.018],
      ],
      [0, 0.027, 0.03, 0.021, 0],
      25,
      10,
    )
    for (let k = 0; k < 3; k++) {
      const x = 0.383 + k * 0.042,
        y = -0.237 + k * 0.01
      const depth = (a, b) => 0.115 + 0.748 * Math.sqrt(1 - (a / 0.826) ** 2 - (b / 0.823) ** 2)
      path(
        head,
        0xc96053,
        [
          [s * (x - 0.012), y - 0.021, depth(x - 0.012, y - 0.021)],
          [s * x, y, depth(x, y) + 0.003],
          [s * (x + 0.012), y + 0.021, depth(x + 0.012, y + 0.021)],
        ],
        [0.003, 0.009, 0.003],
        8,
        8,
      )
    }
  }
  path(
    head,
    0x8e3b36,
    [
      [-0.154, -0.343, 0.782],
      [-0.106, -0.373, 0.777],
      [0, -0.393, 0.774],
      [0.104, -0.375, 0.777],
      [0.155, -0.337, 0.786],
    ],
    [0.003, 0.016, 0.018, 0.018, 0.016, 0.003],
    32,
    12,
  )
}
function waves(h) {
  ball(h, hair, 0, 0.081, -0.174, 0.978, 1.014, 0.827, 52)
  ball(h, hair, 0, 0.512, -0.152, 0.918, 0.621, 0.772, 52)
  for (let i = -5; i <= 5; i++) {
    const a = i * 0.286
    const x = sin(a),
      z = -cos(a)
    const m = i % 2 === 0 ? hair : lock
    path(
      h,
      m,
      [
        [0.21, 0.984, -0.09],
        [x * 0.65, 0.762, z * 0.53 - 0.17],
        [x * 0.807, 0.16, z * 0.73 - 0.17],
        [x * 0.851, -0.386, z * 0.723 - 0.12],
        [x * 0.99 - 0.062, -0.887, z * 0.748 - 0.059],
        [x * 0.92 + 0.05, -1.367, z * 0.641],
        [x * 0.749, -1.58, z * 0.525],
      ],
      [0.065, 0.18, 0.212, 0.223, 0.229, 0.239, 0.189, 0.004],
      40,
      16,
    )
  }
  for (let s of sides) {
    for (let j = 0; j < 3; j++) {
      const x = s * (0.732 + j * 0.11)
      path(
        h,
        j === 1 ? lock : hair,
        [
          [x * 0.72, 0.65, 0.26],
          [x, 0.15, 0.24 - j * 0.18],
          [x * 0.96, -0.446, 0.245 - j * 0.169],
          [x * 1.073, -0.81, 0.34 - j * 0.094],
          [x * 1.097, -1.174, 0.282 - j * 0.095],
          [x * 0.92, -1.396, 0.19 - j * 0.12],
          [x * 0.857, -1.549, 0.15 - j * 0.14],
        ],
        [0.062, 0.16, 0.17, 0.191, 0.177, 0.153, 0.087, 0.002],
        38,
        16,
      )
    }
    for (let j = 0; j < 5; j++) {
      const a = j * 0.063
      const pts = [
        [0.096, 0.79 + a * 0.65, 0.587 - a],
        [s * 0.305 + 0.069, 0.718 + a * 0.72, 0.626 - a * 0.52],
        [s * 0.582, 0.495 + a * 0.96, 0.586 - a * 0.44],
        [s * (0.757 + a * 0.55), 0.21 + a * 0.64, 0.445 - a * 0.64],
        [s * (0.841 + a * 0.35), -0.18, 0.291 - a * 0.32],
        [s * 0.903, -0.59, 0.416 - a * 0.39],
        [s * 0.936, -1.133, 0.543 - a * 0.49],
        [s * 0.738, -1.622, 0.541 - a * 0.79],
      ]
      path(
        h,
        j === 2 ? lock : hair,
        pts,
        [0.092, 0.156, 0.159, 0.137, 0.117, 0.163, 0.174, 0.158, 0.003],
        56,
        16,
      )
    }
    path(
      h,
      lock,
      [
        [0.095, 0.814, 0.645],
        [s * 0.351 + 0.081, 0.663, 0.755],
        [s * 0.599, 0.438, 0.681],
        [s * 0.769, 0.076, 0.513],
        [s * 0.79, -0.236, 0.426],
        [s * 0.903, -0.67, 0.509],
      ],
      [0.001, 0.059, 0.062, 0.048, 0.032, 0.001],
      34,
      12,
    )
  }
}
function headset(h) {
  const crown = (r, z) =>
    Array.from({ length: 17 }, (_, i) => [r * cos((i * PI) / 16), r * sin((i * PI) / 16), z])
  path(h, red, crown(1.137, -0.015), 0.08, 56, 20)
  path(h, cream, crown(1.128, -0.131), 0.124, 56, 18)
  for (let s of sides) {
    const can = group(h, 1.007 * s, -0.004, 0.088, 0, s * 1.325, 0.008)
    disk(can, black, 0, 0, -0.028, 0.408, 0.245, 0.087)
    disk(can, silver, 0, 0, 0.073, 0.417, 0.092, 0.038)
    disk(can, red, 0, 0, 0.176, 0.392, 0.231, 0.104)
    disk(can, silver, 0, 0, 0.291, 0.216, 0.043, 0.02)
    disk(can, red, 0, 0, 0.309, 0.175, 0.044, 0.021)
    const logo = group(can, 0, 0, 0.33)
    ball(logo, white, 0, -0.038, 0, 0.085, 0.059, 0.015, 22)
    for (let k of sides)
      ball(logo, white, k * 0.039, 0.035, 0, 0.023, 0.077, 0.015, 18).rotation.z = -k * 0.24
    for (let k of sides) ball(logo, ink, k * 0.032, -0.037, 0.016, 0.008, 0.012, 0.003, 10)
    path(
      h,
      silver,
      [
        [s * 1.072, 0.384, -0.021],
        [s * 1.136, 0.256, 0.009],
        [s * 1.14, 0.156, 0.051],
      ],
      0.079,
      15,
      14,
    )
  }
  const ear = group(h, -0.545, 1.048, -0.15, -0.1, 0, 0.683)
  ball(ear, cream, 0, 0.33, 0, 0.242, 0.461, 0.154)
  ball(ear, pink, 0, 0.353, 0.091, 0.142, 0.355, 0.069)
  const flop = group(h, 0.421, 1.031, -0.18, -0.09, 0, -0.29)
  path(
    flop,
    cream,
    [
      [0, -0.066, 0],
      [0.029, 0.244, 0],
      [0.158, 0.511, 0.014],
      [0.361, 0.58, 0.116],
      [0.559, 0.479, 0.234],
      [0.717, 0.294, 0.312],
    ],
    [
      0.154, 0.19, 0.2, 0.206, 0.206, 0.209, 0.208, 0.206, 0.201, 0.195, 0.19, 0.186, 0.18, 0.167, 0.151,
      0.116, 0.001,
    ],
    43,
    24,
  )

  ball(flop, pink, 0.063, 0.218, 0.149, 0.117, 0.219, 0.063).rotation.z = -0.34
}
function sweater(g) {
  const base = group(g, 0, -0.83, 0)
  const contour = [
    [0, -0.789],
    [0.675, -0.789],
    [0.798, -0.78],
    [0.877, -0.73],
    [0.91, -0.64],
    [0.93, -0.51],
    [0.939, -0.348],
    [0.927, -0.22],
    [0.906, -0.143],
    [0.876, -0.035],
    [0.812, 0.078],
    [0.697, 0.174],
    [0.566, 0.268],
    [0.44, 0.303],
    [0.307, 0.353],
    [0, 0.36],
  ]
  const shape = new T.LatheGeometry(
    contour.map((p) => new T.Vector2(...p)),
    80,
  )
  const body = new T.Mesh(shape, cream)
  body.scale.z = 0.872
  base.add(body)
  const badge = heart(base, 0.286, -0.314, 0.783, 0.106)
  badge.rotation.y = 0.276
  badge.rotation.z = -0.143
  for (let s of sides)
    ball(base, cream, s * 0.657, -0.364, 0.19, 0.34, 0.448, 0.488).rotation.z = s * 0.394

  const arm = group(g, -0.575, -0.905, 0.758, -0.122, 0, 0.095)
  ball(arm, cream, 0, -0.145, 0, 0.313, 0.508, 0.325)
  const cuff = group(arm, 0, 0.184, 0)
  disk(cuff, cream, 0, 0, 0, 0.339, 0.315, 0.085).rotation.x = 0
  for (let j = 0; j < 40; j++) {
    const x = cos((j * PI) / 20),
      z = sin((j * PI) / 20)
    path(
      cuff,
      cream,
      [
        [x * 0.314, -0.126, z * 0.314],
        [x * 0.338, -0.086, z * 0.338],
        [x * 0.338, 0.071, z * 0.338],
        [x * 0.316, 0.133, z * 0.316],
      ],
      [0.007, 0.014, 0.015, 0.015, 0.006],
      10,
      7,
    )
  }
  const hand = group(arm, 0, 0.43, 0.011, -0.137, -0.387, -0.194)
  ball(hand, skin, 0, 0.053, 0, 0.184, 0.203, 0.116)
  for (let i = 0; i < 4; i++) {
    const len = [0.205, 0.285, 0.322, 0.27][i]
    const v = group(hand, (i - 1.5) * 0.076, 0.091, 0, -0.31, 0, -0.092 + (i - 1) * 0.044)
    ball(v, skin, 0, len * 0.491, 0, 0.049, len * 0.63, 0.067, 21)
  }
  ball(hand, skin, 0.141, 0.096, -0.072, 0.065, 0.146, 0.065).rotation.z = -0.48
}
export function portrait() {
  const g = group(null, 0, 0, 0, 0.014, -0.11)
  sweater(g)
  const h = group(g, 0, 0.171, 0, -0.038, -0.12, -0.236)
  waves(h)
  face(h)
  headset(h)
  heart(g, -1.324, 1.091, 0.325, 0.298).rotation.z = 0.24
  return g
}
