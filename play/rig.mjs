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
  if (grip) {
    const a = s.map.hooks[s.hook],
      dx = a.x - s.x
    const pull = ease((110 - dx) / 94)
    const swing = mix(hang, gather, pull)
    swing[0] += 0.16 * sin(age * 0.14)
    swing[6] += sin(age * 0.14) * 4
    swing[8] -= sin(age * 0.15) * 6
    // Redirect just the hand on an early catch so the kick can finish.
    const afterKick = fire < 27 && s.bull && turn >= 30
    const launch = afterKick ? kick : fire <= 25 ? snap : reach
    key = sample(age, [
      [0, launch],
      [4, afterKick ? kick : reach],
      [13, swing],
    ])
    if (afterKick && age < 15)
      key = mix(key, kick, ease((fire - 4) / 6) * (1 - ease((age - 6) / 9)))
    const angle = atan2(a.y - s.y, Math.max(0, dx))
    key[2] = 35 + cos(angle) * 9 + (1 - ease(age / 10)) * 3
    key[3] = sin(angle) * (23 - 10 * pull) * (0.48 + 0.52 * ease(age / 5))
    face = pull > 0.4 ? 1 : 0
  } else if (s.dive) {
    key = mix(glide, fall, ease((33 - s.dive) / 7))
    face = 2
  } else if (s.flip || turn < 22) {
    const n = s.flip ? 22 - s.flip : turn
    spin = motion ? PI * 2 * ease((n - 1) / 19) : 0
    key = sample(n, [
      [0, fall],
      [5, ball],
      [12, ball],
      [16, kick],
      [19, kick],
      [22, glide],
    ])
    face = 3
  } else if (fire < 26 && s.dash) {
    key = sample(fire, [
      [0, gather],
      [3, snap],
      [7, snap],
      [11, s.bull ? kick : snap],
      [16, s.bull ? kick : snap],
      [26, glide],
    ])
    face = 1
  }
  if (slam < 12 && !s.flip && turn >= 30) {
    const next = mix(key, kick, 1 - ease((slam - 4) / 8))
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
  if (!s.armor && !s.dive) face = 3
  if (s.map && motion && s.t < 10) {
    const breath = sin(clock * 3)
    key = mix(
      [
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
      ],
      key,
      ease(s.t / 10),
    )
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
export function drawKito(g, s, tint, motion, rig, faces, gear, { oval, path, ring }) {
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
    const width = (6 - 0.26 * i) * (0.8 + 0.2 * cos(i * 0.84 - t * 10))
    const dx = sin(tilt) * width,
      dy = cos(tilt) * width
    edge.push(x + dx, y - dy)
    back.unshift(x - dx, y + dy)
  }
  const band = edge.concat(back)
  path(ink, band.concat(band.slice(0, 2)), 2)
  path(tint, band)
  path('#fff7e272', edge, 1)
  path('#3311487a', back, 2)
  path(cream, edge.slice(18, 22).concat(back.slice(4, 8)))
  g.save()
  g.rotate(spin)
  const tail = []
  for (let i = 0; i <= 16; i++) {
    const u = i / 16
    tail.push(px - 47 * u, py + u * (13 + sin(7 * t - 4 * u) * 10 - 16 * u * u - s.vy * 0.035))
  }
  path(ink, tail, 8)
  path('#292328', tail, 6)
  path('#97643d', tail.slice(-8), 1.1)
  // Joint-local transforms keep the coat and cuffs attached.
  function segment(x, y, u, v, sx, sy, w, h, size, top, bottom) {
    if (!gear.naturalWidth) return
    g.save()
    g.translate(x, y)
    g.rotate(atan2(v - y, u - x) - PI / 2)
    g.drawImage(gear, sx, sy, w, h, -size / 2, -top, size, hypot(u - x, v - y) + top + bottom)
    g.restore()
  }
  function leg(ex, ey, near) {
    const [kx, ky] = joint(px, py, ex, ey, -1, 15)
    const p = [px, py, kx, ky, ex, ey]
    path(ink, p, 13)
    path(near ? '#343441' : '#171d28', p, 9)
    segment(px, py, kx, ky, 470, 20, 198, 340, 14, 4, 4)
    g.save()
    g.translate(ex, ey)
    g.rotate(s.t < 10 && s.map ? 0 : atan2(ey - ky, ex - kx) - 1.38)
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
  const scarf = [-17, -1, 4, 4, 16, 0, 11, 8, -5, 10, -17, 5, -17, -1]
  path(ink, scarf, 2)
  path(tint, scarf)
  path('#310d185c', [-14, 3, 7, 7, 14, 2, 10, 8, -4, 9])
  path('#fffad782', [-14, 1, 3, 6, 13, 3], 0.85)
  g.restore()
  arm(hx, hy, true)
  g.restore()
}
