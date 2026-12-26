import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { skins } from '../play/art.mjs'
import { locked, length } from '../play/echo.mjs'
const { sin, cos, PI } = Math
const ink = 0x271e48,
  cream = 0xfff8da,
  coral = 0xff364d,
  blue = 0x135dac,
  aqua = 0x08d3c9,
  wood = 0xa44829,
  yellow = 0xffb300
const lit = new T.MeshPhongMaterial({ vertexColors: true, shininess: 15, specular: 0x191519 })
const flat = new T.MeshBasicMaterial({ vertexColors: true })
const sphere = new T.SphereGeometry(1, 16, 12),
  low = new T.SphereGeometry(1, 8, 5)
const cube = new T.BoxGeometry(),
  tube = new T.CylinderGeometry(1, 1, 1, 12)
const place = (o, x, y, z) => {
  o.position.set(x, y, z)
  return o
}
function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  parent.add(g)
  return place(g, x, y, z)
}
// Bake the static pieces of each articulated part into a single draw.
function sculpt(build, material = lit) {
  const pieces = []
  function add(geo, c, x, y, z, w, h, d, rz = 0, rx = 0, ry = 0) {
    const a = geo.index ? geo.toNonIndexed() : geo.clone()
    a.deleteAttribute('uv')
    const col = new T.Color(c),
      n = a.attributes.position.count,
      colors = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) col.toArray(colors, i * 3)
    a.setAttribute('color', new T.BufferAttribute(colors, 3))
    a.scale(w, h, d).rotateZ(rz).rotateX(rx).rotateY(ry).translate(x, y, z)
    pieces.push(a)
  }
  const box = (...args) => add(cube, ...args),
    ball = (...args) => add(sphere, ...args),
    puff = (...args) => add(low, ...args),
    cyl = (...args) => add(tube, ...args)
  function soft(c, x, y, z, w, h, d, r, rz = 0, rx = 0) {
    add(new RoundedBoxGeometry(w, h, d, 1, r), c, x, y, z, 1, 1, 1, rz, rx)
  }
  build({ add, box, ball, puff, cyl, soft })
  return new T.Mesh(mergeGeometries(pieces), material)
}
function shade() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d'),
    g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(52,20,65,.75)')
  g.addColorStop(0.62, 'rgba(63,24,52,.38)')
  g.addColorStop(1, 'rgba(78,18,47,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  const mesh = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(canvas),
      transparent: true,
      depthWrite: false,
    }),
  )
  mesh.rotation.x = -PI / 2
  return mesh
}
function bird(parent, skin) {
  const root = group(parent),
    body = group(root),
    head = group(body, 0, 1.42, 0)
  const [, gold, tangerine, jacket] = skins[skin] || skins[0]
  body.add(
    sculpt(({ ball, soft, box }) => {
      ball(gold, 0, 0.79, 0, 0.43, 0.49, 0.39)
      ball(cream, 0, 0.74, 0.125, 0.36, 0.38, 0.32)
      ball(jacket, 0, 1.032, 0, 0.51, 0.16, 0.45)
      soft(jacket, 0, 0.84, -0.395, 0.675, 0.705, 0.31, 0.145)
      soft(ink, 0, 0.745, -0.52, 0.579, 0.41, 0.123, 0.053)
      soft(aqua, 0, 0.774, -0.547, 0.538, 0.36, 0.13, 0.064)
      for (const s of [-1, 1]) {
        box(cream, s * 0.222, 0.98, -0.56, 0.075, 0.17, 0.04)
        ball(jacket, s * 0.32, 0.88, 0.16, 0.066, 0.241, 0.144, s * -0.17)
      }
      box(yellow, 0, 0.777, -0.62, 0.177, 0.177, 0.04, 0.785)
    }),
  )
  head.add(
    sculpt(({ ball, cyl }) => {
      ball(gold, 0, 0.12, 0, 0.733, 0.67, 0.654)
      ball(gold, 0, -0.06, 0.048, 0.747, 0.49, 0.63)
      ball(cream, 0, -0.169, 0.407, 0.53, 0.299, 0.287)
      ball(ink, 0, -0.118, 0.664, 0.165, 0.112, 0.073)
      ball(0xff6641, 0, -0.167, 0.697, 0.121, 0.062, 0.061)
      ball(0xff8c0c, 0, -0.044, 0.686, 0.184, 0.085, 0.143)
      ball(0xffcf49, -0.042, -0.01, 0.781, 0.076, 0.025, 0.03)
      for (const s of [-1, 1]) {
        ball(0xff8053, s * 0.455, -0.073, 0.519, 0.13, 0.064, 0.04, 0, 0, s * 0.68)
        ball(0x743526, s * 0.295, 0.402, 0.528, 0.123, 0.037, 0.038, 0.23 * s, 0, 0.42 * s)
        for (let i = 0; i < 3; i++)
          cyl(
            [ink, aqua, blue][i],
            s * (0.707 + i * 0.08),
            0.091,
            -0.04,
            0.269 - i * 0.044,
            0.119,
            0.269 - i * 0.044,
            PI / 2,
          )
        ball(0x1483a9, s * 0.41, 0.592, -0.193, 0.079, 0.285, 0.104, s * 0.75)
      }
      ball(blue, 0, 0.747, -0.158, 0.375, 0.065, 0.087)
      ball(0x15a363, -0.19, 0.835, 0.01, 0.33, 0.123, 0.143, -0.32)
      ball(0x87db28, 0.158, 0.884, 0.02, 0.289, 0.134, 0.152, 0.61)
    }),
  )
  const eyes = group(head, 0, 0.168, 0.57)
  eyes.add(
    sculpt(({ ball }) => {
      for (const s of [-1, 1]) {
        const x = s * 0.263
        ball(cream, x, 0, 0, 0.157, 0.203, 0.084, 0, 0, s * 0.395)
        ball(ink, x, -0.016, 0.047, 0.128, 0.177, 0.082, 0, 0, s * 0.395)
        ball(0x734263, x, -0.096, 0.098, 0.072, 0.054, 0.025, 0, 0, s * 0.395)
        ball(0xffffff, x - 0.026, 0.043, 0.119, 0.045, 0.052, 0.028)
        ball(0xffffff, x + 0.036, -0.053, 0.116, 0.018, 0.02, 0.012)
      }
    }),
  )
  const legs = [],
    arms = []
  for (const s of [-1, 1]) {
    const leg = group(body, s * 0.215, 0.49, 0)
    leg.add(
      sculpt(({ cyl, soft, box }) => {
        cyl(tangerine, 0, -0.14, 0, 0.085, 0.324, 0.085)
        soft(ink, 0, -0.39, 0.06, 0.334, 0.105, 0.496, 0.05)
        soft(cream, 0, -0.35, 0.06, 0.352, 0.11, 0.511, 0.054)
        soft(coral, 0, -0.269, 0.02, 0.323, 0.205, 0.417, 0.09)
        box(cream, 0, -0.199, 0.144, 0.21, 0.04, 0.064)
      }),
    )
    const arm = group(body, s * 0.394, 0.944, 0)
    arm.add(
      sculpt(({ ball }) => {
        ball(tangerine, s * 0.105, -0.155, 0, 0.145, 0.295, 0.19, s * 0.372)
        ball(gold, s * 0.13, -0.195, 0.042, 0.139, 0.25, 0.19, s * 0.372)
      }),
    )
    legs.push(leg)
    arms.push(arm)
  }
  const shadow = shade()
  shadow.scale.set(2.15, 1.05, 1)
  shadow.position.y = 0.022
  root.add(shadow)
  function pose(t, phase, run, bank, lift) {
    const z = sin(phase),
      bounce = run ? Math.abs(z) * 0.105 : 0.038 + 0.037 * sin(t * 3)
    body.position.y = bounce + lift
    body.rotation.z = -bank * 0.36 + (run ? z * 0.058 : 0.034 * sin(t * 2))
    body.rotation.x = run ? 0.094 : 0
    body.rotation.y = run ? 0.135 * z : 0.2 * sin(t * 1.5)
    head.rotation.y = run ? bank * 0.25 : -body.rotation.y * 0.76
    head.rotation.z = run ? -0.04 * z : 0.077 * cos(2 * t)
    head.position.y = 1.42 + 0.035 * sin(phase * 2)
    head.rotation.x = run ? -0.145 : -0.09 + sin(t * 3) * 0.043
    eyes.scale.y = t % 3.7 < 0.125 ? 0.1 : 1
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1
      legs[i].rotation.x = run ? z * s * 1.02 + 0.24 : s * 0.17
      arms[i].rotation.x = run ? -s * z * 1.19 : -0.31
      arms[i].rotation.z = run
        ? s * (0.18 + lift)
        : s * (i === 1 && t % 6 < 2 ? 1.66 + sin(t * 14) * 0.34 : 0.12 + bounce)
    }
    shadow.scale.x = 2.1 - bounce * 2
  }
  return { root, pose }
}

function pier() {
  return sculpt(({ box, cyl, puff }) => {
    box(wood, 0, -0.26, -5.7, 6.32, 0.15, 12)
    for (let j = 0; j < 20; j++) {
      const z = -j * 0.6
      box(
        [0xf2a453, 0xffaf61, 0xfcb36c, 0xffb86a, 0xf9ab5b][j % 5],
        0,
        -0.106,
        z,
        6.32,
        0.202,
        0.589,
      )
      for (const s of [-1, 1]) {
        if (j % 2 === 0) box(cream, s * 0.931, 0.003, z, 0.063, 0.014, 0.53)
        box(wood, s * 2.79, 0, z, 0.066, 0.014, 0.066)
        box(0xe79149, s * (1.25 + sin(j * 9) * 1.45), 0.001, z - 0.2, 0.45, 0.009, 0.021)
      }
    }
    for (const s of [-1, 1]) {
      box(0x0e929e, s * 3.08, 0.054, -5.7, 0.182, 0.23, 12)
      box(wood, s * 3.195, -0.785, -5.7, 0.11, 1.52, 12)
      for (let j = 0; j < 3; j++) {
        const x = 3.044 * s,
          z = -4 * j
        cyl(wood, x, -0.47, z, 0.159, 3.2, 0.159)
        cyl(cream, x, 0.745, z, 0.178, 0.356, 0.178)
        cyl(coral, x, 0.75, z, 0.182, 0.16, 0.182)
        puff(yellow, x, 1.14, z, 0.194, 0.177, 0.194)
        for (const k of [-1, 1])
          box(0xffcb71, x, 0.459, z - 2 + k, 0.069, 0.069, 2.05, 0, -0.198 * k)
      }
    }
  })
}
function villa(color, awning) {
  return sculpt(({ box, cyl, puff }) => {
    box(0xcd653e, 0, -1, 0, 5, 2, 5)
    box(color, 0, 2.78, 0, 4.9, 5.6, 4.88)
    for (const s of [-1, 1]) {
      box(coral, s * 1.31, 6.079, 0, 2.94, 0.31, 5.55, -s * 0.341)
      for (const h of [1.25, 4.23])
        for (const q of [-1, 1]) {
          box(cream, s * 2.46, h, q * 1.15, 0.16, 1.99, 1.42)
          box(0x2464a1, s * 2.56, h, q * 1.15, 0.067, 1.745, 1.15)
          box(aqua, s * 2.62, h + 0.297, q * 1.15, 0.064, 0.94, 1.067)
          box(cream, s * 2.665, h, q * 1.15, 0.04, 1.825, 0.057)
          box(cream, s * 2.65, h - 0.919, q * 1.15, 0.31, 0.168, 1.55)
        }
      for (let j = -4; j <= 4; j++) {
        const c = j % 2 === 0 ? awning : cream
        box(c, 2.99 * s, 2.597, j * 0.54, 1.45, 0.125, 0.542, -s * 0.36)
        puff(c, 3.625 * s, 2.26, j * 0.54, 0.096, 0.213, 0.277)
        puff(0x41b853, 2.696 * s, 3.302, j * 0.466, 0.245, 0.234, 0.349)
        if (j % 2) puff(0xff3a71, 2.866 * s, 3.38, j * 0.466, 0.133, 0.133, 0.133)
      }
    }
    box(cream, 0, 5.598, 0, 5.57, 0.27, 5.52)
  })
}
function palm() {
  return sculpt(({ puff, cyl, add }) => {
    for (let j = 0; j < 8; j++)
      cyl(
        j % 2 ? 0xb66035 : 0xdf8643,
        0.1 * j,
        j * 0.558,
        0,
        0.255 - j * 0.014,
        0.594,
        0.255 - j * 0.014,
        -0.181,
      )
    for (let i = 0; i < 11; i++) {
      const a = (i * PI * 2) / 11,
        r = i % 2 ? 1 : 0.8
      puff(
        i % 2 ? 0x12b168 : 0x8cde29,
        0.71 + r * cos(a),
        4.11 + (i % 2 ? 0.05 : 0.694),
        -r * sin(a),
        1.48,
        0.22,
        0.482,
        i % 2 ? -0.23 : 0.55,
        0,
        a,
      )
    }
    for (let i = -1; i <= 1; i++) puff(0xd9640d, 0.7 + i * 0.346, 3.919, 0.32, 0.24, 0.31, 0.24)
    puff(0x02976b, 0, 0, 0, 1.21, 0.71, 1.1)
    puff(0x9cd725, -0.57, 0.12, 0.41, 0.78, 0.56, 0.61)
  })
}
function floats() {
  return sculpt(({ box, puff, add }) => {
    for (let i = -8; i <= 8; i++) {
      const x = i * 0.495,
        y = 5.22 + x * x * 0.072
      box(wood, x, y, 0, 0.518, 0.026, 0.026, x * 0.144)
      if (i % 2 === 0)
        add(
          new T.ConeGeometry(0.27, 0.587, 4),
          [aqua, yellow, coral, cream][((i + 8) / 2) % 4],
          x,
          y - 0.279,
          0,
          1,
          1,
          1,
          PI + x * 0.14,
        )
    }
  })
}
function jewel(value) {
  return sculpt(({ cyl, box, add }) => {
    const color = value === 5 ? yellow : value === 2 ? 0x05daca : 0xba70ff
    const n = value === 5 ? 12 : 6
    add(
      new T.CylinderGeometry(0.443, 0.443, 0.133, n),
      value === 5 ? 0xff7612 : ink,
      0,
      0,
      0,
      1,
      1,
      1,
      0,
      PI / 2,
    )
    add(new T.CylinderGeometry(0.409, 0.409, 0.182, n), color, 0, 0, 0, 1, 1, 1, 0, PI / 2)
    add(
      new T.CylinderGeometry(0.334, 0.334, 0.207, n),
      value === 5 ? 0xffd718 : color,
      0,
      0,
      0,
      1,
      1,
      1,
      0,
      PI / 2,
    )
    for (const s of [-1, 1]) {
      if (value === 5) {
        const star = new T.Shape()
        for (let j = 0; j < 10; j++) {
          const r = j % 2 ? 0.127 : 0.276
          star[j ? 'lineTo' : 'moveTo'](r * sin((j * PI) / 5), r * cos((j * PI) / 5))
        }
        add(
          new T.ExtrudeGeometry(star, { depth: 0.035, bevelEnabled: false }),
          cream,
          0,
          0,
          s * 0.124 - 0.017,
          1,
          1,
          1,
        )
      } else
        for (let j = 0; j < value; j++)
          box(cream, (j - (value - 1) * 0.5) * 0.159, 0, s * 0.121, 0.092, 0.335, 0.031)
    }
  }, flat)
}
function barrier() {
  return sculpt(({ soft, box }) => {
    soft(0x5d1048, 0, 0, 0, 1.655, 1.45, 0.314, 0.12)
    soft(0xff1642, 0, 0.03, 0.083, 1.53, 1.311, 0.336, 0.105)
    for (const s of [-1, 1]) soft(cream, 0, 0.053, 0.258, 1.15, 0.21, 0.07, 0.031, s * 0.785)
    box(0xa61254, 0, -0.71, 0, 1.77, 0.156, 0.48)
  }, flat)
}

export function island(canvas, skin, motion) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  })
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(45, 1, 0.13, 118)
  scene.fog = new T.FogExp2(0x9bebff, 0.0205)
  scene.add(new T.HemisphereLight(0xfffaff, 0xffc6ea, 1.53))
  scene.add(place(new T.DirectionalLight(0xffeed3, 2.04), 5, 9, 4))
  scene.add(place(new T.DirectionalLight(0x85efff, 3.19), -3, 4, -5))
  const player = bird(scene, skin)
  scene.add(
    sculpt(({ box, puff }) => {
      box(0x00cbd3, 0, -1.25, -21, 140, 0.1, 130)
      for (let i = 0; i < 85; i++)
        box(0x9ef7e6, 18 * sin(i * 433), -1.19, 8 - i * 0.51, 1.125, 0.02, 0.094)
      for (let j = -10; j <= 10; j++) {
        const h = 1.54 + sin(j * 33) * 1.05
        puff(0x0599a9, j * 4, -1, -38, 6, h * 2, 6)
        puff(0x79dc52, j * 4, h - 1, -38, 5, h * 1.3, 6)
        for (let k = -2; k <= 2; k++)
          puff(
            0xffffff,
            j * 14 + k * 1.55 + 5,
            6.1 + cos(j * 4) * 2,
            -27,
            2.58,
            0.83 + (k === 0 ? 1.15 : 0),
            2,
          )
      }
    }, flat),
  )
  const pierModel = pier(),
    palmModel = palm(),
    bunting = floats()
  const houses = [villa(0xffbc27, coral), villa(0xff7454, aqua), villa(0x36d6dc, 0xff4767)]
  const shadows = sculpt(
    ({ box, puff }) => {
      for (const s of [-1, 1]) {
        box(ink, s * 2.84, 0.012, -5.7, 0.52, 0.01, 12)
        for (let j = 0; j < 3; j++)
          box(ink, s * 2.39, 0.013, -4 * j - 0.21, 1.224, 0.009, 0.26, 0, 0, -s * 0.35)
      }
      for (let k = 0; k < 9; k++) {
        const a = (k * PI * 2) / 9
        puff(ink, 2.55 + cos(a) * 0.76, 0.024, -4 + sin(a) * 0.93, 1.12, 0.004, 0.235, 0, 0, -a)
      }
    },
    new T.MeshBasicMaterial({
      color: 0x3e125d,
      transparent: true,
      opacity: 0.19,
      depthWrite: false,
    }),
  )
  const chunks = Array.from({ length: 6 }, (_, i) => {
    const chunk = group(scene)
    chunk.add(pierModel.clone(), shadows.clone())
    if (i % 2 === 1) chunk.add(place(bunting.clone(), 0, 0, -7))
    for (const s of [-1, 1]) {
      const tree = palmModel.clone()
      tree.scale.set(-s * (i % 2 ? 0.84 : 1), 0.82 + (s === 1 ? 0.14 : 0), 1)
      chunk.add(place(tree, s * 4.84, -0.29, -3 - s))
      if ((i + s + 4) % 3) chunk.add(place(houses[(i + s + 3) % 3].clone(), s * 7.61, -0.32, -7))
      else
        chunk.add(
          place(
            sculpt(({ puff, box, add }) => {
              puff(coral, 0, 0, 0, 1.164, 0.75, 2.96)
              puff(cream, 0, 0.281, 0, 1.196, 0.531, 3)
              box(wood, 0, 2.5, 0, 0.131, 5, 0.11)
              add(new T.ConeGeometry(1.44, 3.8, 4), yellow, 0, 2.84, 0, 0.7, 1, 1)
            }),
            s * 6.55,
            -1,
            -9,
          ),
        )
    }
    return chunk
  })
  const models = { 0: barrier(), 1: jewel(1), 2: jewel(2), 5: jewel(5) }
  const rings = Array.from({ length: 4 }, () =>
    Array.from({ length: 3 }, (_, i) => {
      const slot = group(scene, (i - 1) * 1.86)
      for (const k of [0, 1, 2, 5]) slot.add(models[k].clone())
      return slot
    }),
  )
  const bits = Array.from({ length: 32 }, (_, i) => {
    const mesh = new T.Mesh(
      cube,
      new T.MeshBasicMaterial({ color: [coral, 0xffdb00, 0xffffff, aqua][i % 4] }),
    )
    scene.add(mesh)
    mesh.visible = false
    return mesh
  })
  let age = 10,
    from = 0,
    win = false
  const burst = (big = false) => {
    if (!motion) return
    age = 0
    from = player.root.position.x
    win = big
  }
  const echoes = []
  for (let i = 0; i < 2; i++) {
    const ghost = player.root.clone()
    ghost.children[1].visible = false
    ghost.children[0].children[0].children[1].visible = false
    const material = new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.37,
      color: i ? 0xff4c9b : 0x7638ff,
      depthWrite: false,
    })
    ghost.traverse((o) => {
      if (o.isMesh) o.material = material
    })
    scene.add(ghost)
    echoes.push(ghost)
  }
  let t = 1,
    phase = 1,
    w = 0,
    h = 0,
    x = 0,
    previous = false
  function draw(dt, race, run, lane, progress) {
    if (w !== innerWidth || h !== innerHeight) {
      w = innerWidth
      h = innerHeight
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8, Math.sqrt(1550000 / (w * h))))
      renderer.setSize(w, h, false)
      cam.aspect = w / h
    }
    const wide = w / h >= 1.16,
      ratio = w / h
    const target = (lane - 1) * 1.86
    if (previous !== race) {
      x = race ? target : 0
      previous = race
    }
    t += dt
    age += dt
    phase += dt * (race ? 14 : 3)
    if (race) x += (target - x) * (1 - Math.exp(-dt * 21))
    else x = 0
    const bank = motion ? (target - x) * 0.38 : 0
    player.root.scale.setScalar(race ? 0.824 : 1)
    player.root.position.x = x
    player.root.rotation.y = race ? PI + bank * 0.28 : -0.274
    player.pose(t, phase, race, race ? bank : 0, race ? Math.abs(bank) * 0.179 : 0)
    const index = run.tape.length % length,
      lap = Math.floor(run.tape.length / length)
    const distance = race ? (index + progress) * 12 : 0
    for (let i = 0; i < chunks.length; i++)
      chunks[i].position.z = ((distance - i * 12 + 54 + 72) % 72) - 54
    rings.forEach((row, j) =>
      row.forEach((slot, i) => {
        slot.visible = race && index + j < length
        if (!slot.visible) return
        const val = locked(run, index + j, i) ? 0 : run.gates[index + j][i]
        slot.children.forEach((o, n) => (o.visible = val === [0, 1, 2, 5][n]))
        slot.position.z = (progress - j - 1) * 12
        slot.position.y = val ? 0.99 + 0.116 * sin(4 * t + i + j) : 0.745
        slot.rotation.y = val ? 0.51 * sin(t * 4 + i) : 0
      }),
    )
    echoes.forEach((echo, j) => {
      echo.visible = race && j < lap
      if (!echo.visible) return
      const next = +run.tape[j * length + index]
      const last = index ? +run.tape[j * length + index - 1] : 1
      const p = T.MathUtils.smoothstep(progress, 0.12, 0.77)
      echo.position.set(
        (last + (next - last) * p - 1) * 1.86,
        0.06 + 0.14 * Math.abs(sin(phase)),
        -2.84 - j * 1.5,
      )
      echo.rotation.y = PI
      echo.scale.setScalar(0.76)
      echo.children[0].rotation.z = sin(phase) * 0.1
      for (let k = 2; k <= 5; k++)
        echo.children[0].children[k].rotation.x = sin(phase) * (k === 2 || k === 5 ? -1 : 1)
    })
    bits.forEach((o, i) => {
      o.visible = age < (win ? 1.9 : 0.57)
      if (!o.visible) return
      const a = i * 5,
        r = win ? 2.4 : age * 3
      o.position.set(
        from + r * cos(a),
        0.95 + (win ? 6 : 3) * age * (1 + sin(i) * 0.34) - age * age * 4,
        sin(a) * r + 0.55,
      )
      o.rotation.set(a + age * 9, i, t * 8)
      o.scale.set(0.078, 0.16, 0.028)
    })
    cam.clearViewOffset()
    if (race) {
      cam.fov = 56
      const back = Math.max(5.41, (5.4 / Math.max(0.26, ratio * 1.064)) * 0.925)
      cam.position.set(x * 0.103, back * 0.525, back)
      cam.rotation.set(-0.273, 0, -bank * 0.026)
      if (wide) cam.position.y += 0.48
    } else {
      cam.fov = 42
      cam.position.set(0, 1.95, wide ? 6 : 8.49)
      cam.rotation.set(wide ? -0.094 : -0.121, 0, 0)
      if (wide) cam.setViewOffset(w, h, w * 0.203, 0, w, h)
    }
    cam.updateProjectionMatrix()
    renderer.render(scene, cam)
  }
  return { draw, burst }
}
