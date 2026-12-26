import { SPEED, slotTick, puffer, END } from './rules.mjs'
let g
const pi = Math.PI,
  ta = pi * 2,
  sin = Math.sin,
  cos = Math.cos
export const ink = '#292244'
const white = '#fffef2',
  golden = '#ffba22',
  peach = '#ff7551'
export const skins = [
  ['Mango', '#ffda35', '#ff9418', '#1777dd'],
  ['Berry', '#ff9fbe', '#ed487d', '#8741cf'],
  ['Mint', '#a1ffbb', '#21c4ae', '#ff6e41'],
  ['Sky', '#92e9ff', '#4386ff', '#ff4f76'],
  ['Plum', '#deb0ff', '#9b58fc', '#19cbbb'],
  ['Midnight', '#5a5689', '#2d2b51', '#f95062'],
]
const palettes = [
  [
    '#3caaf8',
    '#72defa',
    '#ffeeb6',
    '#fffce6',
    '#ceeff6',
    '#71cbd4',
    '#329eb0',
    '#00b5bf',
    '#54efdb',
    '#99ee40',
    '#36b540',
    '#176a67',
    '#d87b4e',
  ],
  [
    '#7761de',
    '#ff9889',
    '#ffef9b',
    '#fff7c5',
    '#ffccc2',
    '#df7892',
    '#a85886',
    '#7d6bc8',
    '#ffb094',
    '#ffe147',
    '#ff852d',
    '#b64b5a',
    '#a04b52',
  ],
  [
    '#181953',
    '#5148b3',
    '#f89dcc',
    '#a095e4',
    '#716ac2',
    '#514894',
    '#40377e',
    '#282882',
    '#6071d7',
    '#7fffd9',
    '#12bdba',
    '#3b5190',
    '#503475',
  ],
]
export function use(ctx) {
  g = ctx
  g.lineJoin = g.lineCap = 'round'
}
function finish(f, s, l) {
  if (f) {
    g.fillStyle = f
    g.fill()
  }
  if (s) {
    g.strokeStyle = s
    g.lineWidth = l || 2
    g.stroke()
  }
}
function oval(x, y, r, h, f, s, l) {
  g.beginPath()
  g.ellipse(x, y, r, h, 0, 0, ta)
  finish(f, s, l)
}
function dot(x, y, r, f, s, l) {
  oval(x, y, r, r, f, s, l)
}
function box(x, y, w, h, r, f, s, l) {
  g.beginPath()
  if (g.roundRect) g.roundRect(x, y, w, h, r)
  else g.rect(x, y, w, h)
  finish(f, s, l)
}
function poly(a, f, s, l) {
  g.beginPath()
  g.moveTo(a[0], a[1])
  for (let i = 2; i < a.length; i += 2) g.lineTo(a[i], a[i + 1])
  if (f) g.closePath()
  finish(f, s, l)
}
function path(d, f, s, l) {
  let p = new Path2D(d)
  if (f) {
    g.fillStyle = f
    g.fill(p)
  }
  if (s) {
    g.lineWidth = l || 2
    g.strokeStyle = s
    g.stroke(p)
  }
}
function grad(a, b, ...colors) {
  let p = g.createLinearGradient(0, a, 0, b)
  colors.forEach((c, i) => p.addColorStop(i / (colors.length - 1), c))
  return p
}
function at(x, y, k = 1, r = 0, sy = k) {
  g.save()
  g.translate(x, y)
  g.rotate(r)
  g.scale(k, sy)
}
const end = () => g.restore()
function seed(i) {
  return Math.abs(sin(i * 37.1 + 4.7) * 43758.54) % 1
}
export function star(x, y, r, f = white, s, l = 2, n = 5) {
  let a = []
  for (let i = 0; i < n * 2; i++) {
    let v = (i * pi) / n - pi / 2,
      w = r * (i % 2 ? (n === 4 ? 0.28 : 0.58) : 1)
    a.push(x + w * cos(v), y + w * sin(v))
  }
  poly(a, f, s, l)
}
export function label(text, x, y, size, col = white, stroke = ink, weight = 4) {
  g.font = size + 'px Lilita, sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  if (stroke) {
    g.strokeStyle = stroke
    g.lineWidth = weight
    g.strokeText(text, x, y)
  }
  g.fillStyle = col
  g.fillText(text, x, y)
}
function leaf(x, y, scale, r, a, b) {
  at(x, y, scale, r)
  path('M0 0 Q-22 -20 2 -49 Q24 -23 0 0', a, b, 1.8)
  path('M0 -1 Q-1 -20 2 -45 Q-16 -20 0 -1', b)
  end()
}
function flower(x, y, k, col) {
  at(x, y, k, 0.4)
  for (let j = 0; j < 5; j++) {
    g.rotate(ta / 5)
    oval(0, 6, 4.5, 6, col)
  }
  dot(0, 0, 4, '#ffb212')
  end()
}
function bushes(x, y, k, dark = false) {
  at(x, y, k)
  for (let i = 0; i < 9; i++) {
    let a = i % 2 === 0
    leaf(
      (i - 4) * 3,
      0,
      0.52 + seed(i + 21) * 0.55,
      (i - 4) * 0.38,
      dark ? (a ? '#107d7a' : '#18a986') : a ? '#90e542' : '#45ce64',
      dark ? '#085e69' : '#169a57',
    )
  }
  flower(14, -13, 0.82, '#ff5875')
  flower(-14, -8, 0.62, '#fff6d3')
  end()
}
function tendril(x, y, length, t, theme) {
  let dir = sin(length) * 0.22
  at(x, y, 1, dir * 0.4 + sin(t * 1.6 + length) * 0.04)
  for (let j = 0; j < length; j++) {
    let a = sin(j * 0.85 + x) * 5
    poly([a, 0, sin((j + 1) * 0.85 + x) * 5, 13], null, '#145562', 3)
    at(a, 0, 0.45, j % 2 ? 2.5 : -2.5)
    path(
      'M0 0 Q-22 -20 2 -42 Q24 -23 0 0',
      theme === 2 ? '#35d7cd' : j % 2 ? '#45c953' : '#9beb41',
      '#10665f',
      4,
    )
    end()
    g.translate(0, 13)
  }
  end()
}
function palm(x, y, k, r) {
  at(x, y, k, r)
  path('M-11 2 Q12 -46 -5 -105 L2 -106 Q21 -45 10 2Z', '#ad6054', '#593856', 2.5)
  for (let j = 0; j < 7; j++) {
    let q = j / 7
    poly(
      [-6 + 8 * sin(q * pi) - q * 3, -j * 14, 6 + 8 * sin(q * pi) - q * 3, -j * 14 - 2],
      null,
      '#e89556',
      4,
    )
  }
  at(0, -104)
  for (let i = 0; i < 8; i++) {
    let right = i % 2 === 0
    at(
      0,
      0,
      (right ? 1 : -1) * (i < 4 ? 1 : 0.81),
      (right ? 1 : -1) * [0.48, 0.28, -0.1, -0.22, -0.7, -0.99, 0.95, 0.84][i],
      1,
    )
    path(
      'M0 0 Q46 -46 78 14 L56 7 L48 -2 L51 7 L34 5 L24 -5 L27 4Z',
      i < 2 ? '#08796e' : i < 4 ? '#23ab63' : '#64db54',
      '#126467',
      2,
    )
    path('M2 0 Q42 -38 76 12 Q46 -21 2 0', '#acfa58')
    end()
  }
  dot(-8, 5, 7, '#b96940', '#703c48')
  dot(5, 8, 8, '#c37546', '#703c48')
  end()
  end()
}
function cloud(x, y, k, p) {
  at(x, y, k)
  for (let y0 of [6, 0]) {
    const f = y0 ? p[4] : p[3]
    box(-92, y0 - 6, 180, 17, 9, f)
    for (let [a, b, r] of [
      [-51, -11, 19],
      [-26, -21, 29],
      [5, -32, 40],
      [38, -15, 25],
      [61, -7, 15],
    ])
      dot(a, b + y0, r, f)
  }
  end()
}
function cliff(x, y, k, p, front) {
  at(x, y, k)
  const c = front ? p[6] : p[5]
  path(
    'M-93 0Q-70 -13 -68 -52Q-64 -67 -52 -65L-39 -65Q-40 -119 -13 -117L9 -117Q29 -119 31 -96L42 -53L64 -50L73 -15L90 0Z',
    c,
  )
  path('M-87 0 L-55 -57 L-44 -63L-44 -23L-28 -98L-10 -110L-18 -40L-28 0Z', '#ffffff24')
  for (let a of [
    [-52, -65, 19],
    [-19, -116, 24],
    [7, -111, 26],
    [37, -55, 21],
    [62, -49, 12],
    [-73, -30, 14],
  ]) {
    dot(...a, front ? '#129977' : c)
    oval(a[0] - 3, a[1] - a[2] * 0.65, a[2] * 0.7, a[2] * 0.4, '#ffffff24')
  }
  if (front) {
    path('M-15 -104Q-16 -32 -30 0H-3L-4 -104Z', '#7af7eb')
    poly([-12, -94, -17, -29, -21, -11], null, white, 3)
    oval(-15, 0, 28, 7, '#e5fff3')
  }
  end()
}
// Paint the distant layers only on resize or biome change.
export function backdrop(ctx, w, h, theme) {
  use(ctx)
  const p = palettes[theme],
    u = Math.min(w / 440, h / 760) * 1.12
  const sea = h * 0.62
  box(0, 0, w, h, 0, grad(0, sea, p[0], p[1], p[2]))
  const sx = w * 0.78,
    sy = h * 0.26,
    sr = Math.min(w, h) * 0.076
  for (let i = 5; i > 0; i--) dot(sx, sy, sr * (1 + i * 0.44), '#fffacc10')
  dot(sx, sy, sr, theme === 2 ? '#fdffed' : '#fff9ca')
  if (theme === 2) {
    dot(sx + sr * 0.38, sy - sr * 0.3, sr * 0.9, p[1])
    for (let i = 0; i < 75; i++)
      star(seed(i) * w, seed(i + 80) * sea, 1 + seed(i + 23) * 3, white, null, 0, 4)
  }
  for (let i = 0; i < 8; i++)
    cloud(
      (i * 0.16 - 0.07) * w,
      sea - (0.09 + 0.085 * seed(i)) * h,
      u * (0.35 + 0.58 * seed(i + 51)),
      p,
    )
  cloud(5, h * 0.29, u * 0.83, p)
  cloud(w, h * 0.37, u * 0.76, p)
  for (let i = 0; i < 11; i++) cliff((i * w) / 10, sea + 2, (0.25 + 0.74 * seed(i)) * u, p, false)
  box(0, sea, w, h - sea, 0, grad(sea, h, p[8], p[7], theme === 2 ? '#271d52' : '#0069a3'))
  for (let i = 0; i < 120; i++) {
    let r = seed(i + 17)
    box(
      w * seed(i),
      sea + r * h * 0.36,
      u * (12 + seed(i + 93) * 70),
      u * (1 + r * 3),
      2,
      i % 2 ? '#ffffff40' : '#163d7518',
    )
  }
  for (let i = 0; i < 19; i++)
    oval(
      sx + sin(9 * i) * sr * 0.4,
      sea + i * 6 * u,
      seed(i) * sr * (1 - i / 22),
      1.7 * u,
      '#fff9c576',
    )
  cliff(w * 0.1, sea + 22 * u, 1.05 * u, p, true)
  cliff(w * 0.94, sea + 5 * u, 0.83 * u, p, true)
  if (theme === 1) {
    for (let j = 0; j < 12; j++) {
      at((w * j) / 11, sea, u * (0.42 + seed(j) * 0.5))
      let top = -42 - 72 * seed(j + 5)
      box(-36, top, 72, -top, 5, '#c64f69')
      box(-35, top, 24, -top, 3, '#ed7968')
      poly([-41, top + 6, 0, top - 27, 42, top + 6], '#863e69')
      for (let x = -22; x < 30; x += 21) box(x - 5, top + 16, 10, 16, 4, '#ffcc76')
      for (let x = -34; x < 32; x += 12) box(x, -33, 13, 13, 5, x % 8 ? '#ff9a65' : '#fff2a0')
      end()
    }
  }
  if (theme === 2) {
    at(w * 0.74, sea, u * 0.8)
    poly([-30, 0, -16, -142, 16, -142, 30, 0], '#a599e9', '#382875', 3)
    for (let j = 0; j < 3; j++) {
      const a = 18 + j * 4,
        y = -130 + 44 * j
      poly([-a, y, a, y - 8, a + 1, y + 14, -a - 1, y + 22], '#d75385')
    }
    box(-23, -172, 46, 32, 4, '#fff789', '#3d3281', 4)
    box(-33, -146, 66, 9, 4, '#3d3281')
    poly([-30, -173, 0, -201, 30, -173], '#f36894', '#3d3281', 3)
    dot(0, -201, 4, '#fff699')
    end()
  }
  if (theme !== 0) box(0, 0, w, h, 0, theme === 1 ? '#f855491c' : '#22176544')
}
export function sky(w, h, t, scroll, theme) {
  let u = Math.min(w / 400, h / 700)
  if (theme === 2) {
    at(w * 0.74, h * 0.62 - 156 * u * 0.8, 1, sin(t * 1.8) * 0.14)
    poly([0, 0, -w, -h * 0.23, -w, h * 0.01], '#fff5b72e')
    for (let i = 1; i < 6; i++) dot(0, 0, i * 9 * u, '#fff27917')
    end()
  }
  if (theme === 1) {
    for (let i = 0; i < 11; i++) {
      const x = w * seed(66 + i) + sin(t + i) * 9,
        y = h * (0.49 - ((t * 0.026 + seed(i) * 0.37) % 0.37))
      at(x, y, u * (0.42 + seed(i) * 0.52), sin(t * 2 + i) * 0.12)
      oval(0, 0, 9, 12, '#f15452', '#b64268', 2)
      oval(0, 1, 5, 10, '#ffb04f')
      box(-6, -14, 12, 4, 1, '#7f3562')
      box(-6, 10, 12, 4, 1, '#7f3562')
      end()
    }
  }
  for (let i = 0; i < 5; i++) {
    let x = ((w * 2 + 100 + w * seed(i + 33) + t * 8 - scroll * 0.02) % (w + 140)) - 70,
      y = h * (0.13 + seed(i) * 0.32)
    at(x, y, u * (0.54 + i * 0.11))
    let a = sin(t * 4 + i) * 5
    poly([-10, a, 0, 3, 10, a - 1], null, theme === 2 ? '#ffaeda' : '#375482', 2.2)
    end()
  }
  for (let j = 0; j < 16; j++) {
    let q = sin(j * 7 + t * 2)
    if (q > 0) star(seed(j + 77) * w, h * (0.63 + seed(j + 2) * 0.22), q * 6 * u, white, null, 0, 4)
  }
  at(w * 0.79 - scroll * 0.036, h * 0.67 + sin(t * 2) * 2, u * 0.74, sin(t) * 0.05)
  poly([-24, 0, 25, 0, 15, 10, -15, 10], '#813853')
  poly([0, -39, 0, -3, -21, -3], white)
  poly([4, -30, 19, -4, 4, -4], '#ff6649')
  end()
}
export function ground(x, y, w, h, theme, detail = 1) {
  const p = palettes[theme]
  at(x, y)
  box(1, 3, w - 2, h, Math.min(18, w / 3), grad(0, h, p[12], '#572c50'), ink, 3)
  for (let j = 0; j < Math.ceil(w / 42); j++) {
    const a = 8 + j * 42
    if (a + 23 > w) break
    box(a, 35 + seed(j) * 18, 20, 10, 5, '#541f4c48')
    box(a + 14, 65 + seed(j + 9) * 10, 10, 8, 4, '#ffdf8035')
  }
  box(0, 5, w, 24, 12, p[11], ink, 2)
  for (let j = 12; j < w - 9; j += 30) oval(j, 25, 10, 7 + seed(j) * 11, p[11])
  box(0, 0, w, 23, 11, p[10], ink, 2.5)
  box(1, 0, w - 2, 13, 7, p[9])
  box(8, 1, w - 16, 3, 2, '#ffffa9')
  for (let j = 12; j < w - 12; j += 18) {
    let d = seed(j) * 8
    poly([j, 7, j - 5, 4 - d, j + 2, 7 - d * 0.4, j + 6, 3 - d, j + 4, 7], p[9])
    if (detail && j % 3 === 0) oval(j, 13, 4, 2, '#ffffff55')
  }
  end()
}
export function bird(x, y, size, t, skin = 0, pose = 'idle', jump = 0, tilt = 0, squash = 0) {
  const [name, a, b, scarf] = skins[skin] || skins[0],
    run = pose === 'run',
    air = pose === 'air',
    oops = pose === 'hurt',
    happy = pose === 'win'
  const phase = t * (run ? 21 : 3.4),
    bob = run ? Math.abs(sin(phase)) * 5 : sin(phase) * 1.7
  at(x, y, size, tilt)
  for (let i of [-1, 1]) {
    let step = run ? i * cos(phase) : 0
    at(
      i * 15 + step * 12,
      -6 - (air ? 6 : 0) - Math.max(0, i * sin(phase)) * 8 * (run ? 1 : 0),
      1,
      step * 0.7 + (air ? -i * 0.5 : 0),
    )
    oval(0, 0, 11, 6, '#ff8432', ink, 3)
    end()
  }
  at(0, -43 - bob + 32 * squash, 1 + squash, run ? 0.09 : 0.027 * sin(phase), 1 - squash)
  at(-24, 12, 1, sin(t * 9) * 0.14)
  path('M2 -9 Q-26 -12 -44 -1 L-33 4 L-40 15 Q-21 7 1 7Z', scarf, ink, 3)
  poly([-27, -5, -22, 8], null, white, 3)
  end()
  // springy leaf tuft
  at(-3, -34, 0.75, -0.26 + sin(t * 4) * 0.15 + (run ? -0.45 : 0))
  path('M0 2 Q3 -31 -26 -28 Q-25 -7 0 2 M0 2 Q-1 -38 29 -32 Q27 -6 0 2', '#6ee335', ink, 4)
  poly([2, -5, 17, -21], null, '#25ac5e', 4)
  end()
  if (air || oops) {
    at(32, 7, 1, -0.7 + sin(phase * 4) * 0.18)
    oval(3, -12, 11, 23, a, ink, 3)
    end()
  }
  path(
    'M-38 5 Q-44 -39 -3 -41 Q34 -44 39 -7 Q49 37 4 38 Q-36 41 -38 5',
    grad(-28, 36, a, b),
    ink,
    3.6,
  )
  path('M-29 -18 Q-25 -30 -9 -32', null, '#ffffff88', 5)
  oval(8, 21, 22, 14, '#fff4cf')
  path('M-35 9 Q-4 21 37 9 L36 18 Q5 30 -34 18Z', scarf, ink, 2.4)
  path('M-19 13 Q8 21 30 14', null, '#ffffff62', 2)
  dot(-16, 17, 6, golden, ink, 2)
  star(-16, 17, 4, white)
  at(
    -32,
    13,
    1,
    air || oops
      ? 1.95 + sin(phase * 5) * 0.25
      : run
        ? 1.1 + sin(phase) * 0.43
        : 0.45 + sin(phase) * 0.13,
  )
  oval(0, 6, 10, 16, a, ink, 2.8)
  end()
  at(run || air ? 6 : 2 + sin(t * 1.8) * 2, -7)
  for (let i of [-1, 1]) {
    let xx = i * 15 + 2
    oval(xx + 3 * i, 8, 6.4, 3.4, '#ff7863')
    if (oops) {
      poly([xx - 4, -5, xx + 4, 4], null, ink, 3)
      poly([xx + 4, -5, xx - 4, 4], null, ink, 3)
    } else if (happy || t % 3.8 < 0.13) {
      poly([xx - 5, 0, xx, -4, xx + 5, 0], null, ink, 3.1)
    } else {
      oval(xx, -2, 5.3, 7.2, ink)
      dot(xx + 1.6, -5, 2.2, white)
      dot(xx - 1, 1.8, 1, '#8477bc')
    }
  }
  if (skin === 1) {
    at(-25, -22, 0.91, -0.32)
    path('M0 0 Q-21 -25 -19 5 Q-16 18 0 4 Q18 17 20 -1 Q20 -17 0 0', '#f54368', ink, 3)
    dot(0, 2, 6, '#ffe674', ink, 2)
    end()
  }
  if (skin === 2) {
    for (let i of [-1, 1]) dot(i * 15 + 2, -2, 10, '#bafffa42', ink, 2.4)
    poly([-3, -2, 7, -2], null, ink, 2.4)
  }
  if (skin === 3) {
    at(-3, -20, 1, 0.05)
    path('M-34 -4 Q-32 -27 -8 -26 Q15 -27 23 -9L29 -6Z', '#247adb', ink, 3)
    box(-35, -8, 73, 8, 4, '#8af5ff', ink, 2.4)
    star(-8, -17, 7, '#fff453', ink, 1.4)
    end()
  }
  if (skin === 4) {
    path('M-39 -2 C-43 -55 36 -55 36 -5', null, ink, 6)
    for (let i of [-1, 1]) {
      box(i * 35 - 7, -13, 13, 24, 6, '#34e7c6', ink, 2.6)
      box(i * 35 - 4, -9, 6, 15, 3, '#4761bd')
    }
  }
  if (skin === 5) {
    at(1, -32, 0.9, 0.09)
    poly([-19, 0, -23, -19, -10, -10, 0, -25, 11, -10, 22, -19, 18, 0], golden, ink, 3)
    box(-21, -4, 42, 8, 4, '#fff07b', ink, 2.5)
    dot(0, -7, 4, peach, ink)
    end()
  }
  if (oops || happy) oval(3, 7, 6, 7, '#b33545', ink, 2)
  path('M-5 3 Q2 -4 11 3 Q4 13 -5 3', '#ff8622', ink, 2.3)
  end()
  end()
  end()
}
export function lobby(w, h, t, skin, bounce, theme) {
  const u = Math.min(w / 400, h / 765),
    cx = w / 2,
    y = h * 0.548
  const limit = Math.min(w * 0.49, 364 * u)
  for (let i of [-1, 1]) {
    at(cx + i * limit, y, i < 0 ? u : -u, 0, u)
    palm(18, 13, 1.26, 0.24 + sin(t * 1.7) * 0.023)
    bushes(20, 10, 1.4, true)
    end()
  }
  at(cx, y, u)
  const half = Math.min((w / u) * 0.5 + 12, 395)
  const p = palettes[theme]
  for (let i = -1; i <= 1; i += 2) {
    at(0, 0, i, 0, 1)
    poly(
      [
        0,
        20,
        half - 5,
        20,
        half - 23,
        64,
        half - 66,
        77,
        half - 76,
        132,
        half * 0.66,
        158,
        half * 0.56,
        190,
        half * 0.2,
        218,
        0,
        239,
      ],
      grad(12, 211, p[12], '#54305d'),
      ink,
      3,
    )
    poly(
      [
        half - 40,
        36,
        half - 23,
        64,
        half - 66,
        77,
        half - 76,
        132,
        half * 0.66,
        158,
        half * 0.56,
        190,
        half * 0.2,
        218,
        half * 0.5,
        175,
        half * 0.56,
        118,
        half * 0.7,
        112,
        half * 0.7,
        65,
      ],
      '#44214b44',
    )
    poly(
      [half * 0.56, 52, half * 0.62, 100, half * 0.64, 68, half * 0.87, 51, half * 0.9, 32],
      '#ffdf8166',
    )
    for (let j = 0; j < 8; j++) {
      let a = half * (j + 1) * 0.1
      box(a, 48 + seed(j) * 37, 8 + seed(j + 8) * 15, 8, 5, '#2e154d33')
    }
    end()
  }
  ground(-half, 0, 2 * half, 45, theme)
  for (let d of [-1, 1])
    for (let j = 0; j < 4; j++)
      tendril(d * (half - 12 - j * 21), 23, 3 + Math.floor(seed(j + 2) * 6), t, theme)
  for (let i of [-1, 1]) {
    bushes(i * 132, 4, 1.22)
    bushes(i * 181, 42, 1.45, true)
    flower(i * 91, 1, 0.93, '#fff4c9')
    flower(i * 75, 3, 0.58, '#ff6792')
  }
  oval(0, 2, 62 - 16 * bounce, 9, '#14244050')
  bird(0, -1 - bounce * 62, 1.54, t, skin, bounce > 0.1 ? 'win' : 'idle', 0, sin(bounce * 3) * 0.14)
  let bx = 93 + cos(t * 1.38) * 15,
    by = -113 + sin(t * 2.45) * 10
  at(bx, by, 1, 0.2)
  for (let s of [-1, 1]) oval(s * 6, -2, Math.abs(cos(t * 11)) * 5 + 1, 7, '#ff7395', ink, 1.6)
  oval(0, 1, 2, 6, ink)
  end()
  for (let i = 0; i < 9; i++)
    star(
      (i % 2 ? -1 : 1) * (72 + seed(i + 1) * 89),
      -30 - 128 * seed(i),
      4 + 3 * sin(t * 3 + i),
      white,
      null,
      0,
      4,
    )
  end()
  if (h > 610 || h >= w) {
    const v = Math.min(h / 760, 1.45)
    for (let d of [-1, 1]) {
      at(d === -1 ? 0 : w, h, d === -1 ? v : -v, 0, v)
      for (let i = 0; i < 6; i++) {
        leaf(9 * i, 15, 4 - i * 0.21, 0.03 + i * 0.29, '#087578', '#064766')
      }
      bushes(44, 14, 2.8, true)
      bushes(118, 31, 2.1, true)
      end()
    }
    for (let j = 0; j < 18; j++) {
      let a = (t * 0.071 + seed(j + 9)) % 1
      if (j % 2)
        star(
          seed(j + 102) * w + 15 * sin(a * 6),
          h * (1 - a * 0.29),
          1 + 4 * sin(pi * a),
          '#fff984',
          null,
          0,
          4,
        )
    }
  }
  // Foliage in the corners frames the title without covering the controls.
  if (h > 610 || h >= w)
    for (let i of [-1, 1]) {
      at(i === -1 ? 0 : w, -8, i === -1 ? u : -u, 0, u)
      for (let j = 0; j < 6; j++)
        leaf(j * 11, 0, 1.55 - j * 0.08, pi - 0.32 * j + 0.05 * sin(t + j), '#3bbf76', '#168975')
      end()
    }
}

export function hazard(k, x, y, t) {
  at(x, y)
  if (k === 'g') {
    for (let i = -1; i < 2; i++)
      poly([i * 22 - 9, 58, i * 22, 36 + sin(t * 0.1 + i) * 6, i * 22 + 9, 58], '#f55874', ink, 2)
  } else if (k === 'p') {
    for (let i = -1; i <= 1; i++) {
      at(i * 14, -3)
      poly([-10, 0, 0, -(i ? 29 : 38), 10, 0], '#fc5273', ink, 2.7)
      poly([-6, -4, 0, -24, 0, -5], '#ffd8be')
      end()
    }
    box(-24, -7, 48, 8, 4, '#753353', ink, 2.3)
  } else if (k === 't') {
    for (let i = 0; i < 3; i++) {
      at(sin(0.09 * t + i) * 2, -17 - i * 33)
      box(-17, -17, 34, 34, 7, i === 2 ? '#ff7936' : '#e64155', ink, 2.5)
      for (let x of [-7, 7]) {
        dot(x, -2, 4, white)
        dot(x - 1, -2, 2, ink)
      }
      poly([-14, -10, 0, -5, 13, -10], null, ink, 3)
      box(-8, 7, 16, 4, 1, ink)
      end()
    }
  } else if (k === 'c') {
    for (let i of [-1, 1]) {
      let a = sin(t * 0.17) * 3 * i
      poly([i * 17, 0, i * 10, -10, i * 23, -24 - a], null, ink, 4)
      dot(i * 24, -23 - a, 8, '#ff454d', ink, 2.3)
      dot(i * 19, -27 - a, 4, '#ff8a38', ink)
    }
    oval(0, -13, 18, 13, '#fc5257', ink, 2.5)
    for (let i of [-1, 1]) {
      dot(i * 7, -22, 6.8, white, ink, 2)
      dot(i * 7 - 2, -22, 3, ink)
    }
    poly([-4, -10, 0, -13, 4, -10], null, ink, 2)
  } else if (k === 'b') {
    at(0, -puffer(t), 1, sin(t * 0.09) * 0.16)
    star(0, 0, 24, '#c058fa', ink, 2.5, 10)
    dot(0, 0, 16, '#b95bf3')
    for (let i of [-1, 1]) dot(6 * i, -2, 3.4, ink)
    oval(0, 7, 5, 4, peach, ink)
    end()
  } else {
    at(0, -76 + sin(t * 0.14) * 2)
    for (let i of [-1, 1]) {
      box(i * 16 - 4, -16, 8, 17, 3, '#ff4082', ink)
      oval(i * 16, -16, 11 * Math.abs(cos(t * 0.46)) + 2, 3, white, ink)
    }
    box(-19, -14, 38, 28, 11, '#ff6181', ink, 2.5)
    box(-14, -10, 28, 16, 6, ink)
    for (let i of [-1, 1]) dot(i * 6, -3, 3, '#ffeb69')
    end()
  }
  end()
}
export function game(w, h, s, t, skin, fx, ghost, editor, reduced) {
  const scale = Math.min(h / 338, w / 332, Math.max(1.15, h / 450))
  const base = editor
      ? h < 420
        ? h * 0.61
        : h * 0.54
      : Math.min(h - 60 * scale, Math.max(213 * scale, h * 0.695)),
    pos = editor
      ? h < 610 && w > h
        ? w * 0.37
        : w * 0.5
      : w < 600
        ? w * 0.2
        : Math.min(w * 0.25, 245 * scale)
  const scroll = s.tick * SPEED
  at(pos, base, scale)
  let left = -scroll - 440
  const right = (w - pos) / scale + 200
  const xx = (tick) => (tick - s.tick) * SPEED
  for (let i = 0; i <= s.c.tiles.length; i++) {
    const k = s.c.tiles[i],
      x = xx(slotTick(i))
    if (i === s.c.tiles.length || k === 'g') {
      const edge = i === s.c.tiles.length ? Math.max(right, xx(END) + 400) : x - 36
      if (edge > -pos / scale - 50 && left < right) {
        const l = Math.max(left, -pos / scale - 100)
        const span = Math.min(edge - l, right - l + 110)
        ground(l, 0, span, Math.min(78, (h - base) / scale + 20), s.c.theme)
        if (h - base > 90 * scale)
          for (let f = 0; f < Math.ceil(w / scale / 88) + 3; f++) {
            const tx = (f - 1) * 88 - (scroll % 88) - pos / scale
            if (tx > l + 12 && tx < l + span - 12)
              tendril(tx, 22, 3 + (Math.floor((tx + scroll + pos / scale) / 88) % 3), t, s.c.theme)
          }
      }
      left = edge + 72
    }
  }
  for (let i = -1; i < 17; i++) {
    let x = xx(slotTick(i) - 37)
    if (x < -pos / scale - 100 || x > right) continue
    if (i % 3 === 0) {
      at(x, 0, 0.36)
      palm(0, 1, 1, 0.12)
      end()
    } else if (i % 2) bushes(x, 1, 0.48)
    else flower(x, -3, 0.49, white)
  }
  const finish = xx(END)
  if (finish < right) {
    box(finish - 4, -157, 8, 160, 4, white, ink, 2)
    dot(finish, -159, 7, golden, ink, 2)
    for (let a = 0; a < 6; a++)
      for (let b = 0; b < 3; b++)
        box(
          finish + 3 + a * 12,
          -152 + b * 12 + 3 * sin(t * 5 + a * 0.8),
          12.7,
          12,
          0,
          (a + b) % 2 ? white : ink,
        )
    label('FINISH', finish, -180, 16)
  }
  s.c.tiles.forEach((k, i) => {
    let x = xx(slotTick(i))
    if (x < -pos / scale - 90 || x > right || k === '.') return
    hazard(k, x, 0, editor ? t * 60 : s.tick)
    if (s.c.authors[i])
      label(
        s.c.authors[i],
        x,
        -(k === 't' || k === 'd' || k === 'b' ? 125 : 52),
        14,
        '#fff7a1',
        ink,
        3.4,
      )
  })
  for (let [i, o] of s.c.gems.entries()) {
    let x = xx(o.tick)
    if (s.hits.has(i) || x < -pos / scale - 30 || x > right) continue
    const y = -o.y + sin(t * 5 + i) * 2
    if (o.star) {
      at(x, y, 1, sin(t * 4 + i) * 0.14)
      star(0, 0, 13, '#ffb81f', '#9a4925', 2.6)
      star(0, -1.6, 10, '#ffed42')
      star(-3, -4, 4, white, null, 0, 4)
      end()
    } else {
      oval(x, y, 5.5, 7.5, '#ffbd20', '#bc6123', 1.7)
      oval(x, y - 2, 4, 5, '#ffe948')
      dot(x - 1, y - 4, 1.6, white)
    }
  }
  if (ghost && !editor) {
    g.globalAlpha = 0.48
    bird(xx(ghost.tick) + 17, -ghost.y / 10, 0.43, t, 4, ghost.jumps ? 'air' : 'run')
    g.globalAlpha = 1
  }
  if (editor && h > 675) {
    poly([-9, -195, 0, -186 + sin(t * 5) * 3, 9, -195], null, ink, 4)
  }
  if (!editor) {
    let dt = fx.age,
      dy = s.dead ? Math.max(-110, dt * dt * 730 - dt * 490) : 0
    if (!s.dead) oval(0, 2, 16 - s.y / 180, 3, '#11244455')
    if (s.combo >= 10 && !reduced && !s.dead) {
      for (let i = 0; i < 4; i++) {
        let arr = []
        for (let j = 0; j < 13; j++)
          arr.push(-10 - j * 5, -s.y / 10 - 20 + (i - 1.5) * 3 + sin(t * 15 + j * 0.45) * j * 0.3)
        poly(arr, null, ['#ff6577', '#ffdf4e', '#43ffd5', '#fffde0'][i], 3)
      }
      star(-74, -s.y / 10 - 18, 5 + 2 * sin(13 * t), '#fff979', null, 0, 4)
    }
    if (s.jumps === 2 && !s.dead && !reduced) {
      for (let j = 0; j < 6; j++)
        star(
          -12 - j * 6,
          -s.y / 10 - 12 + 4 * sin(t * 20 + j),
          5 - j * 0.65,
          j % 2 ? white : '#ffee47',
          null,
          0,
          4,
        )
    }
    bird(
      0,
      -s.y / 10 + dy,
      0.48,
      t,
      skin,
      s.dead ? 'hurt' : s.won ? 'win' : s.jumps ? 'air' : s.tick ? 'run' : 'idle',
      0,
      s.dead ? -dt * 8 : s.jumps ? -s.v * 0.002 : 0,
      fx.squash,
    )
  }
  for (let p of fx.bits) {
    g.globalAlpha = Math.min(1, p.life * 3)
    star(p.x - scroll, p.y, p.r * p.life * 2, p.color, null, 0, p.sides)
  }
  g.globalAlpha = 1
  end()
  return { base, scale, pos }
}
