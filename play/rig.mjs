import { attack } from './flight.mjs'
// Poses use 60 Hz keys in Kito's local space. Torso, neck, two wrists
// and two foot targets. Joint angles are derived after interpolation.
const { cos, sin, PI, atan2, hypot } = Math
const clamp = (x) => Math.max(0, Math.min(1, x))
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const mix = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f)
const glide = [0.24, -0.19, 31, 6, -26, -1, 6, 37, -26, 27]
const hang = [-0.06, -0.18, 26, -29, -25, 17, 15, 33, -14, 39]
const gather = [-0.32, 0.09, 23, -20, -26, 5, 24, 19, 0, 32]
const reach = [0.48, -0.46, 38, -12, -21, 21, -16, 36, -32, 24]
const snap = [0.66, -0.5, 39, -2, -35, 9, -11, 26, -35, 18]
const kick = [-0.48, 0.32, 19, 5, -28, -7, 41, 15, -11, 31]
const ball = [0.03, 0.16, 19, 14, -9, 19, 14, 21, -4, 23]
const fall = [0.94, -0.36, 17, 25, -27, -6, -27, 0, -28, 21]
const backswing = [-0.42, 0.12, 27, -20, -38, 1, 29, 23, -22, 34]
const vault = [0.55, -0.24, 32, -15, -26, 24, -22, 36, 15, 21]
const skid = [0.56, -0.51, 27, 23, -32, 2, 18, 25, -19, 24]
const spring = [0.78, -0.41, 37, -14, -24, 19, 8, 13, -32, 25]
const brake = [-0.41, 0.22, 23, 2, -27, -17, 28, 24, 1, 36]
const brace = [-0.55, 0.32, 30, -20, 23, -13, 24, 26, -12, 34]
const counterKick = [-0.72, 0.45, 18, 10, -31, 1, 40, -9, -9, 26]
const palm = [0.63, -0.46, 43, -15, -29, 9, -3, 26, -36, 20]
const stagger = [-0.68, 0.44, 25, -9, -27, -11, 33, 12, 6, 37]
function sample(t, track) {
  for (let i = 1; i < track.length; i++) {
    const [a, from] = track[i - 1],
      [b, to] = track[i]
    if (t <= b) return mix(from, to, ease((t - a) / (b - a)))
  }
  return track.at(-1)[1].slice()
}
export function pose(s, motion, clock = 0) {
  const age = s.t - s.caught,
    fire = s.t - s.fired,
    hit = s.t - s.wounded,
    slam = s.t - s.punched
  const turn = s.t - s.strike,
    t = s.t / 60,
    grip = s.hook >= 0
  let spin = 0,
    key = glide.slice(),
    face = 0
  key[0] += 0.44 * atan2(s.vy, s.vx)
  key[1] += 0.05 * sin(t * 7)
  key[7] += 3 * sin(t * 10)
  key[9] -= 4 * sin(t * 10)
  const wave = s.map ? attack(s) : null
  const bounce = s.t - s.bounced
  if (grip) {
    const a = s.map.hooks[s.hook],
      dx = a.x - s.x
    const pull = ease((110 - dx) / 94)
    const side = s.hook % 2
    const swing = mix(side ? vault : hang, side ? backswing : gather, pull)
    // Hips lag behind the grip until the line takes the body's weight.
    const load = Math.sin(Math.min(1, age / 22) * PI)
    swing[0] -= 0.34 * load
    swing[6] += sin(age * 0.14) * 4
    swing[8] -= sin(age * 0.15) * 6
    swing[4] -= load * 5
    const afterKick = fire < 24 && s.bull && turn >= 30
    const launch = afterKick ? kick : fire < 25 ? snap : reach
    key = sample(age, [
      [0, launch],
      [4, afterKick ? kick : reach],
      [11, side ? hang : vault],
      [20, swing],
    ])
    if (afterKick && age < 15)
      key = mix(key, kick, ease((fire - 4) / 6) * (1 - ease((age - 6) / 9)))
    const angle = atan2(a.y - s.y, Math.max(0, dx))
    key[2] = 33 + cos(angle) * 8 + 4 * (1 - ease(age / 8)) - 5 * load
    key[3] = sin(angle) * (28 - 12 * pull) * (0.48 + 0.52 * ease(age / 5)) - load * 6
    face = pull > 0.4 ? 1 : 0
  } else if (s.dive) {
    key = sample(33 - s.dive, [
      [0, gather],
      [4, ball],
      [10, fall],
      [22, [1.08, -0.58, 9, 33, -27, -10, -33, -7, -20, 19]],
      [32, ball],
    ])
    face = 1
  } else if (s.flip) {
    const n = 22 - s.flip
    spin = motion ? PI * 2 * ease((n - 1) / 18) : 0
    key = sample(n, [
      [0, fall],
      [4, ball],
      [10, ball],
      [14, kick],
      [19, spring],
      [22, glide],
    ])
    face = 3
  } else if (turn < 22) {
    // Absorb a blue hit and drive the heel up. A cut uses a forward
    // strike, leaving a distinct silhouette even with motion reduced.
    key = s.blocked
      ? sample(turn, [
          [0, brace],
          [3, ball],
          [6, counterKick],
          [11, counterKick],
          [17, brake],
          [22, glide],
        ])
      : sample(turn, [
          [0, brake],
          [3, gather],
          [6, palm],
          [11, palm],
          [16, snap],
          [22, glide],
        ])
    face = turn < 13 ? 1 : 3
  } else if (fire < 26 && s.dash) {
    key = sample(fire, [
      [0, gather],
      [3, snap],
      [6, snap],
      [10, s.bull ? kick : spring],
      [16, s.bull ? kick : spring],
      [26, glide],
    ])
    face = 1
  }
  if (wave && wave.left < 40 && s.held === wave.brace) {
    const tension = ease((40 - wave.left) / 24)
    key = mix(key, wave.brace ? brace : brake, tension)
    face = 1
  }
  if (slam < 13 && !s.flip && turn >= 22) {
    const o = s.map.items[s.contact]
    const strike = o.y > s.y + 12 ? kick : counterKick
    const next = mix(key, strike, 1 - ease((slam - 5) / 8))
    if (grip) {
      next[2] = key[2]
      next[3] = key[3]
    }
    key = next
    face = 1
  }
  if (hit < 24) {
    const next = mix(stagger, key, ease((hit - 6) / 18))
    if (grip) {
      next[2] = key[2]
      next[3] = key[3]
    }
    key = next
    face = 2
  }
  if (bounce < 16 && !grip) {
    key = sample(bounce, [
      [0, skid],
      [3, skid],
      [9, spring],
      [16, key],
    ])
  }
  if (!s.armor && !s.dive && turn > 11) face = s.t - s.sortie < 12 ? 1 : 3
  if (s.map && motion && s.t < 10) {
    const breath = sin(clock * 3)
    const crouch = [
      0.43 + breath * 0.045,
      -0.4 + sin(clock * 1.7) * 0.08,
      28 + breath,
      23,
      -25,
      12,
      17,
      29,
      -17,
      28,
    ]
    key = sample(s.t, [
      [0, crouch],
      [3, skid],
      [7, spring],
      [10, key],
    ])
  }
  // Limit the target distance before solving elbows and knees. The
  // renderer uses this same constrained wrist as the rope endpoint.
  const ang = key[0]
  for (let i = 2; i <= 8; i += 2) {
    const d = i === 2 ? 8 : -8
    const x = i < 6 ? d * cos(ang) : -17 * sin(ang),
      y = i < 6 ? 5 + d * sin(ang) : 17 * cos(ang)
    const radius = i < 6 ? 43 : 37
    const dx = key[i] - x,
      dy = key[i + 1] - y
    const k = Math.min(1, radius / Math.max(1, hypot(dx, dy)))
    key[i] = x + dx * k
    key[i + 1] = y + dy * k
  }
  return { key, spin, face, grip, clock }
}

// Store each runner's cloth separately in world space. Drawing the
// same simulation tick twice must not add any energy to the chain.
const cloth = new WeakMap()
function silk(s, x, y, motion) {
  const n = 13
  let f = cloth.get(s)
  if (!f || s.t - f.tick > 6 || !motion) {
    f = {
      tick: s.t,
      p: Array.from({ length: n }, (_, i) => ({
        x: x - i * 7,
        y: y + i + 3 * sin(i * 0.7),
        vx: 0,
        vy: 0,
      })),
    }
    if (motion) cloth.set(s, f)
  }
  const p = f.p
  while (f.tick < s.t) {
    const left = s.t - f.tick++
    p[0].x += (x - p[0].x) / left
    p[0].y += (y - p[0].y) / left
    for (let i = 1; i < n; i++) {
      const q = p[i],
        prev = p[i - 1]
      const dx = Math.min(-4, q.x + q.vx * 0.63 - 2.5 - prev.x)
      const dy = q.y + q.vy * 0.69 + 0.13 + 0.58 * sin(0.22 * f.tick - i * 0.64) - prev.y
      const k = 7.5 / hypot(dx, dy)
      const nx = prev.x + dx * k,
        ny = prev.y + dy * k
      q.vx = nx - q.x
      q.vy = ny - q.y
      q.x = nx
      q.y = ny
    }
  }
  return p.map((q, i) => {
    if (!i || i === n - 1) return [q.x - s.x, q.y - s.y]
    return [
      (p[i - 1].x + q.x * 2 + p[i + 1].x) / 4 - s.x,
      (p[i - 1].y + q.y * 2 + p[i + 1].y) / 4 - s.y,
    ]
  })
}
const ink = '#09131c',
  cream = '#fff6de',
  gold = '#dc9947'
function joint(x, y, ex, ey, bend, length) {
  const dx = ex - x,
    dy = ey - y,
    r = Math.max(1, hypot(dx, dy))
  const h = (bend * Math.min(10, Math.sqrt(Math.max(0, length * length - (r * r) / 4)))) / r
  return [(x + ex) * 0.5 - dy * h, (y + ey) * 0.5 + dx * h]
}
export function drawKito(g, s, tint, motion, rig, faces, gear, kit, { oval, path, ring }) {
  const { key, spin, face, grip } = rig
  const [angle, look, hx, hy, bx, by, fx, fy, rx, ry] = key
  const px = -17 * sin(angle),
    py = 17 * cos(angle)
  const t = motion && !s.t ? rig.clock : s.t / 60
  const ribbon = silk(s, s.x - 11 * cos(angle + spin), s.y - 11 * sin(angle + spin) + 4, motion)
  const edge = [],
    back = []
  for (let i = 0; i < ribbon.length; i++) {
    if (!s.t && motion) ribbon[i][1] += i * 0.7 * sin(t * 4 - i * 0.49)
    const [x, y] = ribbon[i],
      a = ribbon[Math.max(0, i - 1)],
      b = ribbon[Math.min(i + 1, ribbon.length - 1)]
    const tilt = atan2(a[1] - b[1], a[0] - b[0])
    const width = (6.6 - 0.32 * i) * (0.8 + 0.2 * cos(i * 0.84 - t * 10))
    const dx = sin(tilt) * width,
      dy = cos(tilt) * width
    edge.push(x + dx, y - dy)
    back.unshift(x - dx, y + dy)
  }
  const band = edge.concat(back)
  path(ink, band.concat(band.slice(0, 2)), 1.3)
  const silkLight = g.createLinearGradient(
    band[0],
    band[1],
    edge[edge.length - 2],
    edge[edge.length - 1],
  )
  for (let i = 0; i <= 8; i++) {
    const f = i / 8
    const shade = 0.26 + 0.24 * sin(f * 17 - t * 9)
    silkLight.addColorStop(f, i % 2 ? tint : '#401127')
    if (i < 8) silkLight.addColorStop(f + shade / 8, tint)
  }
  path(silkLight, band)
  path('#fff7e267', edge, 0.8)
  path('#280d2399', back, 1.6)
  path(cream, edge.slice(18, 22).concat(back.slice(4, 8)))
  g.save()
  g.rotate(spin)
  const tail = []
  for (let i = 0; i <= 16; i++) {
    const u = i / 16
    tail.push(px - 47 * u, py + u * (13 + sin(7 * t - 4 * u) * 10 - 16 * u * u - s.vy * 0.035))
  }
  // Paint the complete contour before adding a continuous rim light.
  for (const [color, width] of [
    ['#100e16', 9],
    ['#30232a', 7],
  ]) {
    for (let i = 2; i < tail.length; i += 2)
      path(color, tail.slice(i - 2, i + 2), width - (4 * i) / tail.length)
  }
  path(
    '#c7773e99',
    tail.map((n, i) => (i % 2 ? n - 3 + (2 * i) / tail.length : n)),
    0.95,
  )
  // Joint-local transforms keep the coat and cuffs attached.
  function segment(x, y, u, v, sx, sy, w, h, size, top, bottom, img = gear) {
    if (!img.naturalWidth) return
    g.save()
    g.translate(x, y)
    g.rotate(atan2(v - y, u - x) - PI / 2)
    g.drawImage(img, sx, sy, w, h, -size / 2, -top, size, hypot(u - x, v - y) + top + bottom)
    g.restore()
  }
  function leg(ex, ey, near) {
    const [kx, ky] = joint(px, py, ex, ey, -1, 15)
    const p = [px, py, kx, ky, ex, ey]
    path(ink, p, 13)
    path(near ? '#343441' : '#171d28', p, 9)
    segment(px, py, kx, ky, 65, 4, 249, 378, 18, 6, 5, kit)
    segment(kx, ky, ex, ey, 490, 3, 189, 378, 14, 6, 5, kit)
    g.save()
    g.translate(ex, ey)
    const extension = atan2(ey - ky, ex - kx) - PI / 2
    const planted = rig.planted || (s.map && s.t < 7)
    g.rotate(planted ? 0 : Math.max(-1.05, Math.min(1.21, extension)) + 0.12)
    if (gear.naturalWidth) g.drawImage(gear, 385, 385, 381, 381, -9, -13, 27, 26)
    else oval(ink, 2, 1, 9, 5)
    g.restore()
  }
  function arm(ex, ey, near) {
    const sx = (near ? 8 : -8) * cos(angle),
      sy = 5 + (near ? 8 : -8) * sin(angle)
    const [kx, ky] = joint(sx, sy, ex, ey, near ? 1 : -1, near && grip ? 22 : 17)
    path(ink, [sx, sy, kx, ky, ex, ey], 10)
    segment(sx, sy, kx, ky, 465, 0, 202, 382, 15, 6, 4)
    segment(kx, ky, ex, ey, 115, 386, 165, 379, 12, 4, 7)
    if (near && grip) {
      ring(gold, ex, ey, 6, 2)
      oval('#aaffff', ex, ey, 3)
    }
  }
  leg(rx, ry, false)
  arm(bx, by, false)
  g.save()
  g.rotate(angle)
  if (gear.naturalWidth) g.drawImage(gear, 65, 0, 263, 382, -17, -10, 32, 36)
  else oval(ink, 0, 8, 14, 13)
  g.restore()
  leg(fx, fy, true)
  g.save()
  g.translate(3 + (grip ? 8 : 13) * sin(angle), -9 * cos(angle) + sin(t * 7))
  g.rotate(angle + look)
  if (faces.naturalWidth)
    g.drawImage(faces, (face % 2) * 320 + 2, (face >> 1) * 320 + 2, 316, 316, -30, -40, 56, 56)
  else {
    oval(ink, 0, -9, 26, 23)
    path(ink, [-24, -12, -26, -38, 0, -23, 22, -38, 21, -12])
    for (const d of [-1, 1]) oval('#83fcff', 5 + d * 9, -7, 4, 6)
  }
  g.restore()
  g.save()
  g.rotate(angle)
  if (tint === '#dd2b21' && kit.naturalWidth) {
    g.drawImage(kit, 391, 421, 354, 317, -17, -4, 34, 18)
  } else {
    const scarf = [-17, -1, 4, 4, 16, 0, 11, 8, -5, 10, -17, 5, -17, -1]
    path(ink, scarf, 2)
    path(tint, scarf)
    path('#310d185c', [-14, 3, 7, 7, 14, 2, 10, 8, -4, 9])
    path('#fffad782', [-14, 1, 3, 6, 13, 3], 0.85)
  }
  g.restore()
  arm(hx, hy, true)
  g.restore()
}

// The score panel has its own clock. Feet share one contact plane
// during compression and recovery, even on a reduced-motion finish.
export function landing(clock, saved) {
  const rest = [0.05, -0.13, 23, 17, -20, 12, 15, 37, -16, 37]
  const perch = saved
    ? [-0.07, 0.12, 35, 4, -20, 15, 15, 37, -16, 37]
    : [0.34, -0.03, 21, 22, -19, 17, 15, 37, -16, 37]
  const t = clock * 60
  const key = sample(t, [
    [0, brake],
    [12, [0.14, -0.34, 32, -2, -29, 9, 15, 37, -16, 37]],
    [17, [0.58, -0.47, 28, 27, -29, 2, 15, 24, -16, 24]],
    [30, rest],
    [45, perch],
    [58, perch.map((v, i) => (i === 3 && saved ? v + 6 : v))],
    [70, perch],
  ])
  const x = 145 - (saved ? 0 : -18) - 115 * (1 - clamp(t / 18)) ** 2
  const y = t < 12 ? 66 - 81 * (1 - (t / 12) ** 2) : 103 - key[7]
  if (saved && t > 70) key[3] += sin((t - 70) * 0.07) * 1.4
  return {
    x,
    y,
    key,
    clock,
    spin: 0,
    planted: t >= 12,
    grip: false,
    face: t < 24 ? 1 : saved ? 3 : 2,
  }
}
