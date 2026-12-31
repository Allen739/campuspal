import { AMBUSH, diveWindow, fork, ground, ready, target } from './flight.mjs'
const { sin, cos, PI } = Math,
  tau = PI * 2
const ink = '#110f25',
  milk = '#fff8df',
  gold = '#ffcc36',
  mint = '#50fff4',
  hot = '#ff264b'
export const colors = ['#ff2349', '#35fdd0', '#bf86ff', '#ffbe18', '#d9f6ff']
export function renderer(canvas) {
  const faces = new Image()
  faces.src = 'faces.webp'
  let g = canvas.getContext('2d')
  let w,
    h,
    scale,
    scroll,
    clock = 0
  const sparks = [],
    trail = []
  function path(c, pts, width = 0) {
    g.beginPath()
    for (let i = 0; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1])
    if (width) {
      g.lineWidth = width
      g.strokeStyle = c
      g.stroke()
    } else {
      g.fillStyle = c
      g.fill()
    }
  }
  function oval(c, x, y, a, b = a, rot = 0) {
    g.beginPath()
    g.ellipse(x, y, a, b, rot, 0, tau)
    g.fillStyle = c
    g.fill()
  }
  function ring(c, x, y, r, l, start = 0, end = tau) {
    g.beginPath()
    g.arc(x, y, r, start, end)
    g.strokeStyle = c
    g.lineWidth = l
    g.stroke()
  }
  function rect(c, x, y, a, b) {
    g.fillStyle = c
    g.fillRect(x, y, a, b)
  }
  function fade(x, y, end, c, d) {
    const v = g.createLinearGradient(x, y, x, end)
    v.addColorStop(0, c)
    v.addColorStop(1, d)
    return v
  }
  function label(str, x, y, size, c = milk) {
    g.font = 'italic ' + size + 'px Pop, sans-serif'
    g.textAlign = 'center'
    g.lineWidth = 5
    g.strokeStyle = ink
    g.strokeText(str, x, y)
    g.fillStyle = c
    g.fillText(str, x, y)
  }
  function star(x, y, r, c) {
    path(c, [
      x,
      y - r * 1.4,
      x + r * 0.25,
      y - r * 0.23,
      x + r,
      y,
      x + r * 0.25,
      y + r * 0.23,
      x,
      y + r * 1.4,
      x - r * 0.24,
      y + r * 0.24,
      x - r,
      y,
      x - r * 0.22,
      y - r * 0.24,
    ])
  }
  function arm(x, y, ex, ey, c) {
    path(ink, [x, y, ex, ey], 13)
    path(c, [x, y, ex, ey], 9)
    oval(ink, ex, ey, 7)
    oval('#443a67', ex - 1, ey - 2, 4)
  }
  function cat(s, tint, motion) {
    const t = s.t ? s.t / 60 : clock,
      dx = s.hook < 0 ? 26 : s.map.hooks[s.hook].x - s.x
    const grip = s.hook >= 0,
      dash = s.dash > 0
    const pitch = Math.atan2(s.vy, s.vx) * 0.43
    g.save()
    const twist = motion && s.flip && s.hook < 0 ? tau * (1 - s.flip / 22) : 0
    g.rotate(pitch + (dash ? -0.25 : 0) + twist)
    // Scarf ribbon and tail are separate articulated curves.
    const top = [],
      base = []
    for (let j = 0; j <= 18; j++) {
      const k = j / 18,
        xx = -9 - k * (dash ? 104 : 72),
        yy = 3 + sin(k * 7 - t * 14) * k * 10 + sin(k * 3 + t * 8) * 4 - 13 * k
      top.push(xx, yy)
      base.unshift(xx, yy + 11 - 8 * k)
    }
    path(ink, top.concat(base), 3)
    path(tint, top.concat(base))
    path(milk, top, 1)
    g.beginPath()
    g.moveTo(-6, 13)
    g.bezierCurveTo(-37, 19, -41, 39, -57, 17 + 13 * sin(t * 8))
    g.strokeStyle = ink
    g.lineWidth = 7
    g.stroke()
    g.strokeStyle = '#57507b'
    g.lineWidth = 2
    g.stroke()
    for (const d of [-1, 1]) {
      const f = d * (grip ? 1 : sin(t * 11)),
        legX = -9 + f * 12 - (dash ? 14 : 0) + (s.dive ? d * 9 : 0),
        legY = 28 + f * 4 - (dash ? 7 : 0)
      path(ink, [-4, 10, legX - 3, legY - 3, legX, legY], 11)
      path('#493563', [-6, 10, legX - 4, legY - 5], 5)
      oval(ink, legX, legY, 12, 7, -0.25)
      oval('#ff3041', legX, legY - 1, 9, 4, -0.25)
      path(milk, [legX - 3, legY - 2, legX - 2, legY + 1, legX + 2, legY - 3], 1.5)
      path(milk, [legX - 8, legY + 5, legX + 9, legY + 1], 2)
    }
    arm(-4, 4, -24, 9 + sin(t * 9) * 4, '#373abe')
    oval(ink, -3, 6, 14, 14)
    oval(fade(0, -2, 17, '#2ed2ff', '#3021ad'), -4, 6, 13, 13)
    path(milk, [1, 5, 8, 6, 4, 16, 1, 17])
    path(ink, [-14, 15, -4, 16, 9, 9], 4)
    rect(gold, -4, 14, 4, 4)
    path(gold, [-12, 7, -3, 9, 7, 1, 4, 7, -4, 12])
    if (grip) arm(4, 4, dx * 0.12 + 18, -30, '#355cf0')
    else arm(9, 8, dash ? 29 : 18, dash ? 1 : 13, '#364fea')
    g.save()
    g.translate(3, -10 + sin(t * 7))
    g.rotate(-pitch * 0.42)
    // Select an expression on the head joint without deforming the art.
    const pose =
      s.guard > 53 || s.dive ? 2 : s.flip || (s.t - s.strike < 28 && !s.armor) ? 3 : dash ? 1 : 0
    if (faces.naturalWidth) {
      g.drawImage(faces, (pose % 2) * 320 + 2, (pose >> 1) * 320 + 2, 316, 316, -27, -38, 54, 54)
    } else {
      path(ink, [-19, -6, -20, -27, -3, -17, 8, -17, 20, -25, 18, -5])
      path('#b73358', [-16, -12, -17, -22, -7, -15, -16, -12])
      oval(ink, 0, -2, 23, 19)
      oval(fade(0, -21, 11, '#44375b', '#18142b'), 0, -3, 21, 17)
      path('#19162e', [-20, -9, 4, -18, -4, -8, 21, -8, 20, 0, -18, 10])
      ring(gold, 0, -2, 19, 2, 3.6, 5.31)
      oval(ink, -17, 0, 8, 11)
      oval(gold, -18, 0, 6, 9)
      oval('#3c2148', -19, 0, 4, 6)
      path(mint, [-21, 0, -18, -5, -18, -1, -16, -1, -20, 4, -19, 0])
      for (const d of [-1, 1]) {
        const x = 6 + d * 9
        oval(mint, x, -1, d === 1 ? 3.6 : 5.7, (s.t + 30) % 181 < 4 ? 1 : 6, d * -0.41)
        oval(ink, x + 1, -1, 1.75, (s.t + 30) % 181 < 4 ? 0.55 : 4)
        path(ink, [x - d * 6, -3, x + d * 6, -8], 2.5)
      }
      path(gold, [5, -19, 11, -20, 6, -15, 10, -16, 2, -9, 5, -14, 1, -13])
      path(milk, [4, 7, 11, 6, 8, 10])
      path('#ffcc83', [-19, -8, -20, -26, -10, -20], 1.5)
    }
    g.restore()
    path(ink, [-14, 0, 5, 5, 16, 1, 10, 9, -5, 10, -17, 6])
    path(tint, [-16, 0, 8, 6, 15, 2, 9, 8, -8, 7])
    if (grip) {
      oval(gold, dx * 0.12 + 18, -30, 5)
      oval(mint, dx * 0.12 + 18, -30, 3)
    }
    g.restore()
  }
  function size() {
    const d = Math.min(2, devicePixelRatio, Math.sqrt(1640000 / (innerWidth * innerHeight)))
    scale = Math.min(innerHeight / 750, innerWidth / 383)
    h = innerHeight / scale
    w = innerWidth / scale
    canvas.width = Math.round(innerWidth * d)
    canvas.height = Math.round(innerHeight * d)
    g.setTransform(scale * d, 0, 0, scale * d, 0, 0)
    g.lineCap = g.lineJoin = 'round'
  }
  size()
  // Parallax layers are cached once, then tiled with a continuous phase.
  function towers(layer) {
    const buffer = document.createElement('canvas')
    buffer.width = 1800
    buffer.height = 700
    const c = buffer.getContext('2d')
    c.scale(2, 2)
    for (let i = 0; i < 12; i++) {
      const y = 55 + Math.floor(45 * (1 + sin(i * 94 + layer)))
      const x = i * 75
      c.fillStyle = layer ? '#100f2a' : '#412152'
      c.fillRect(x, y, 74, 340)
      c.fillRect(x + 6, y - 13, 32, 20)
      c.fillRect(x + 29, y - 47, 2, 50)
      c.fillStyle = '#ff8e79'
      c.fillRect(x + 29, y - 49, 3, 3)
      c.fillRect(x, y, 2, 148)
      for (let j = 0; j < 8; j++)
        for (let k = 0; k < 6; k++) {
          c.fillStyle = sin(i * 8 + j + 4 * k) > 0.5 ? (k % 2 ? '#4de3ff' : '#ff9d60') : '#322154'
          c.fillRect(x + 9 + j * 8, y + 12 + k * 15, 4, 7)
        }
    }
    return buffer
  }
  const layers = [towers(0), towers(1)]
  function city(x) {
    for (let j = 0; j < 2; j++) {
      const offset = (((x * (j ? 0.34 : 0.135)) % 900) + 900) % 900
      for (let k = -offset; k < w; k += 900) g.drawImage(layers[j], k, 488 + j * 52, 900, 350)
    }
    rect('#100c24', 0, ground, w, h)
    for (let k = -(x % 128) - 128; k < w; k += 128) {
      rect('#2f2048', k, ground, 126, 122)
      rect('#ed5777', k, ground, 126, 3)
      rect('#120d28', k, ground + 7, 126, 114)
      for (let i = 0; i < 5; i++)
        path('#aa4061', [
          k + 10 + i * 22,
          ground + 11,
          k + i * 22,
          ground + 24,
          k + 8 + i * 22,
          ground + 24,
          k + 18 + i * 22,
          ground + 11,
        ])
      rect('#474477', k, ground + 30, 118, 2)
    }
  }
  function waterfront(s, motion) {
    const shift = scroll * 0.46
    const phase = s.t / 60
    for (let k = -((shift % 970) + 970) % 970; k < w; k += 970) {
      const c = '#1d1539'
      g.save()
      g.translate(k, 0)
      // Concrete viaduct and two stay fans framing the harbor.
      for (const center of [200, 610]) {
        for (const side of [-1, 1]) {
          for (let i = 1; i < 8; i++)
            path('#612b58', [center, 431 + i * 10, center + side * i * 27, 568], 1.4)
          path(c, [center + side * 14, 607, center + side * 3, 419], 5)
        }
        rect('#ff8869', center - 3, 417, 6, 3)
        if (motion) oval('#ff654866', center, 418, 5 + sin(clock * 5) * 2)
      }
      rect(c, 0, 568, 971, 13)
      for (let n = 0; n < 12; n++) {
        rect(c, n * 85, 578, 9, 56)
        rect('#f8b15f', n * 85, 567, 13, 2)
      }
      for (const px of [20, 380, 806, 845]) {
        g.save()
        g.translate(px, 605)
        g.scale(px === 845 ? 0.68 : 1, px === 845 ? 0.68 : 1)
        path(c, [-8, 0, -2, -81, 7, -99, 5, -60, 3, 0])
        for (let i = -3; i <= 3; i++) {
          const a = i * 0.55 + (motion ? 0.04 * sin(i + phase * 2) : 0)
          g.save()
          g.translate(5, -90)
          g.rotate(a)
          path(c, [-2, 1, -10, -22, -7, -42, 2, -54, 0, -32, 4, -35, 4, -25, 8, -27, 6, -14, 2, 1])
          g.restore()
        }
        g.restore()
      }
      g.restore()
    }
    for (let k = -(((shift + phase * 101) % 1470) + 1470) % 1470; k < w; k += 1470) {
      for (let i = 0; i < 4; i++) {
        const x = k + i * 105
        rect(ink, x, 546, 104, 21)
        rect('#804267', x + 1, 547, 102, 4)
        for (let j = 0; j < 8; j++)
          rect((j + i) % 3 ? '#ffc694' : '#c393a0', x + 5 + j * 12, 553, 8, 7)
        rect('#ff765e', x, 563, 101, 2)
        if (!i) path('#ffe59f55', [x, 558, x - 56, 565, x, 561])
      }
    }
    // Rooftop spectators react to a running streak.
    for (let k = -(((scroll * 0.72) % 430) + 430) % 430; k < w; k += 430) {
      for (let i = 0; i < 7; i++) {
        const x = k + 12 * i,
          y =
            608 +
            sin(i) * 4 -
            (motion ? Math.abs(sin(clock * 6 + i * 0.5)) * (s.streak >= 3 ? 10 : 3) : 0)
        oval(ink, x, y, 5)
        rect(ink, x - 4, y + 4, 8, 28)
        path(ink, [x - 7, y - 5, x, y + 11, x + 7, y - 6], 3)
        rect(i % 2 ? mint : gold, x + 6, y - 12, 2, 8)
      }
      rect('#271238', k + 108, 587, 5, 40)
      path('#ec2357', [k + 109, 588, k + 149, 593, k + 109, 604])
      star(k + 120, 596, 4, milk)
    }
  }
  function portal(s, a) {
    const x = a.x + 20 - scroll,
      y = 525
    if (x < -48 || x > w + 48) return
    g.save()
    g.translate(x, y)
    const on = s.dive && a.i === s.used
    oval('#f0217677', 0, 0, 28, 42)
    for (const r of [31, 26]) {
      g.beginPath()
      g.ellipse(0, 0, r * 0.68, r, 0, 0, tau)
      g.strokeStyle = r === 31 ? ink : on ? milk : '#ff37a4'
      g.lineWidth = r === 31 ? 9 : 6
      g.stroke()
    }
    for (let i = 0; i < 5; i++) {
      const p = clock * 3 + (i * tau) / 5
      star(24 * cos(p), 36 * sin(p), 4, milk)
    }
    label('+850', 0, 6, 16, milk)
    g.restore()
  }

  function beacon(x, y, active, good, pink) {
    const c = pink ? '#ff58b3' : good ? gold : active ? mint : '#d1bfff'
    path('#22113977', [x, -80, x, y], 2)
    g.save()
    g.translate(x, y)
    const a = clock * (active ? 4 : 2)
    oval(ink, 0, 0, 16)
    ring(c, 0, 0, 13, 3)
    ring(c, 0, 0, active ? 22 : 19, 2, a, a + 1.85)
    ring(c, 0, 0, active ? 22 : 19, 2, a + PI, a + 5)
    star(0, 0, 7, c)
    if (active) ring(c, 0, 0, 24 + sin(clock * 9) * 2, 1)
    g.restore()
  }
  function guard(s, motion) {
    const at = s.t - AMBUSH
    if (at < -70) return
    const x = w * 0.744 + Math.max(0, -at) * 2.28,
      y = 271 + sin(clock * 2.9) * 24
    if (!s.armor) {
      const px = s.x - scroll - 47,
        py = s.y - 46 + sin(clock * 7) * 6
      const f = Math.min(1, (s.t - s.strike) / 38)
      companion(x + (px - x) * f, y + (py - y) * f)
      if (f < 1 && motion)
        for (let j = 0; j < 20; j++)
          star(
            x + sin(j * 3) * f * 122,
            y + cos(j * 3) * f * 122,
            11 * (1 - f),
            j % 2 ? gold : mint,
          )
      return
    }
    const impact = s.t - s.strike
    if (impact < 14) {
      const bx = s.x - scroll,
        by = s.y
      path('#47f4ff9a', [bx, by, x, y], 13)
      path(milk, [bx, by, x, y], 4)
    }
    g.save()
    g.translate(x, y + (motion && impact < 9 ? sin(impact * 3) * 7 : 0))
    for (let d of [-1, 1]) {
      g.save()
      g.scale(d, 1)
      g.rotate(sin(clock * 5) * 0.24 - 0.08)
      for (let i = 0; i < 4; i++) {
        g.rotate(0.15)
        const p = 90 - i * 13
        path(ink, [15, -6, p, -57, p - 9, -22, 22, 13])
        path(i === 0 ? '#fd8454' : '#515182', [17, -6, p - 4, -51, p - 13, -25, 24, 10])
        path('#1d1638', [22, -1, p - 10, -37, 23, 9])
        path('#ffc052', [24, -9, p - 5, -48, 39, -14])
      }
      g.restore()
    }
    path(ink, [-36, -24, -25, -38, 0, -24, 27, -38, 37, -24, 26, 25, 0, 47, -27, 24])
    oval('#59214d', 0, 0, 32)
    oval('#110f34', 0, 0, 26)
    companion(0, 1)
    for (let j = -1; j < 2; j++) path('#adaaff99', [j * 13, -22, j * 13, 21], 2)
    ring(impact < 10 ? milk : hot, 0, 0, 27, 4)
    for (let i = 0; i < 4; i++) {
      rect(ink, -39 + i * 20, 50, 20, 11)
      rect(i < s.armor ? hot : '#513659', -37 + i * 20, 52, 16, 7)
    }
    g.restore()
  }
  function companion(x, y) {
    oval(gold, x, y, 16, 14)
    path(mint, [x - 1, y - 12, x + 5, y - 21, x + 10, y - 20, x + 3, y - 12])
    oval(ink, x - 7, y - 1, 2, 4)
    oval(ink, x + 5, y - 1, 2, 4)
    path('#ff6321', [x - 6, y + 4, x + 4, y + 4, x - 1, y + 9])
    for (const d of [-1, 1]) oval('#fff1a9', x + d * 15, y + 4, 8, 4, d * sin(clock * 19) * 0.8)
  }
  function atmosphere(s, motion) {
    const dark = Math.min(0.55, s.t / 3100)
    g.save()
    g.globalAlpha = dark
    rect(fade(0, 0, 632, '#09185b', '#4b196f'), 0, -300, w, h + 600)
    g.restore()
    for (let i = 0; i < 5; i++) {
      const v = w + 150 - ((s.x * 0.25 + 170 * i) % (w + 260)),
        y = 244 + sin(i * 56) * 46
      const flap = motion ? sin(clock * 8 + i) * 5 : 1
      path(
        '#311b46aa',
        [v - 7, y + flap, v - 3, y - 2, v, y + 1, v + 4, y - 2, v + 8, y + flap],
        1.5,
      )
    }
    if (s.dash && motion) {
      const f = s.dash / 25
      g.save()
      g.globalAlpha = 0.42 * f
      for (let i = 0; i < 12; i++) {
        const x = w * (i / 12),
          z = 30 + sin(i * 23) * 24
        path(milk, [x, 65, x + 17, 65, x * 0.85, 65 + z])
        path(milk, [x, 623, x + 24, 623, x * 0.76, 625 - z])
      }
      g.restore()
    }
  }

  function drone(x, y) {
    const a = sin(clock * 9) * 3
    g.save()
    g.translate(x, y + a)
    for (const d of [-1, 1]) {
      path(ink, [0, 5, d * 20, -10, d * 26, -7, d * 19, 10, 0, 13])
      path('#ff3456', [d * 9, 0, d * 22, -7, d * 18, 6])
      oval(ink, d * 21, -10, 12, 2)
      oval('#ff9093', d * 21, -11, 10, 1)
    }
    oval(ink, 0, 0, 16, 15)
    oval('#a22552', 0, -3, 13, 10)
    oval(ink, 0, 1, 13, 8)
    oval('#ff002d', 0, 1, 10, 5)
    oval('#fff9c5', 0, 1, 6, 2)
    path('#ffeea6', [-12, 12, -7, 20, -5, 11, 7, 11, 8, 20, 13, 11])
    g.restore()
  }
  function burst(s, event) {
    const big = event === 'hurt' || event === 'smash' || event === 'ring'
    for (let j = 0; j < (big ? 26 : 8); j++) {
      const a = Math.random() * tau,
        v = Math.random() * 220
      sparks.push({
        x: s.x,
        y: s.y,
        vx: cos(a) * v,
        vy: sin(a) * v,
        t: 0.22 + Math.random() * 0.22,
        c: j % 2 ? milk : event === 'ring' ? '#ff58b3' : big ? hot : gold,
      })
    }
  }
  function draw(s, ghost, dt, color, motion, friend) {
    clock += dt
    g.clearRect(0, 0, w, h)
    g.save()
    const offset = (h - 750) / 2
    g.translate(0, offset)
    scroll = s.x - Math.min(w * 0.278, 300)
    const focus = target(s)
    atmosphere(s, motion)
    city(scroll)
    waterfront(s, motion)
    guard(s, motion)
    if (motion) {
      for (let i = 0; i < 18; i++) {
        const xx = w - ((i * 191 + clock * 25 + scroll * 0.25) % w),
          yy = 221 + sin(i + clock * 0.66) * 128
        star(xx, yy, 1.55 + sin(i + clock * 2), '#ffefb4')
      }
    }
    if (s.hook >= 0) {
      const a = s.map.hooks[s.hook],
        c = ready(s) ? gold : mint
      const tilt = Math.atan2(s.vy, s.vx) * 0.43 - (s.dash ? 0.25 : 0),
        reach = (a.x - s.x) * 0.12 + 18
      const handX = s.x + cos(tilt) * reach + sin(tilt) * 30,
        handY = s.y + sin(tilt) * reach - cos(tilt) * 30
      path(ink, [a.x - scroll, a.y, handX - scroll, handY], 6)
      path(c, [a.x - scroll, a.y, handX - scroll, handY], 3)
      if (motion)
        for (let i = 0; i < 5; i++) {
          const f = (i / 5 + clock * 2) % 1
          oval(milk, a.x - scroll + (handX - a.x) * f, a.y + (handY - a.y) * f, 2)
        }
    }
    for (const a of s.map.hooks) {
      const x = a.x - scroll
      if (x < -30 || x > w + 30 || (a.i <= s.used && a.i !== s.hook)) continue
      beacon(
        x,
        a.y,
        s.hook === a.i || (s.hook < 0 && a === focus),
        s.hook === a.i && ready(s),
        s.hook === a.i && diveWindow(s),
      )
    }
    s.map.items.forEach((o, i) => {
      const x = o.x - scroll
      if (x < -40 || x > w + 40 || s.hit.has(i)) return
      if (o.drone) {
        drone(x, o.y)
        return
      }
      const y = o.y + 3 * sin(i + clock * 5)
      oval('#ffeba854', x, y, 15)
      path(ink, [x, y - 13, x + 10, y, x, y + 13, x - 10, y])
      path(gold, [x, y - 10, x + 7, y, x, y + 10, x - 7, y])
      path('#fffadc', [x, y - 10, x, y + 3, x - 7, y])
    })
    // The beacon retires on release. Its target must remain until landing.
    for (const a of s.map.hooks) {
      const flying = s.dive && s.used === a.i
      if (flying || (fork(s, a.i) && (s.hook === a.i || s.used < a.i))) portal(s, a)
    }
    if (ghost && !ghost.ended) {
      const x = ghost.x - scroll,
        y = ghost.y
      if (x > 0 && x < w) {
        g.save()
        g.translate(x, y)
        g.globalAlpha = 0.53
        cat(ghost, mint, motion)
        g.restore()
        label(friend, x, y - 46, 15, mint)
      } else label(x < 0 ? '◀ ' + friend : friend + ' ▶', x < 0 ? 64 : w - 64, y, 14, mint)
    }
    if (motion && s.dash) {
      for (let j = 0; j < 10; j++) {
        const x = w - ((clock * 1190 + j * 297) % w),
          y = s.y + sin(j * 49) * 146
        path('#ffecd38a', [x, y, x + 44, y - 3], 1.6)
      }
    }
    const x = s.x - scroll
    if (motion) {
      if (!trail.length || trail[0].t !== s.t) trail.unshift({ x: s.x, y: s.y, t: s.t })
      if (trail.length > 17) trail.pop()
      for (let i = 1; i < trail.length; i++) {
        const a = trail[i - 1],
          b = trail[i]
        g.globalAlpha = 1 - i / trail.length
        path(
          s.dash ? milk : color,
          [a.x - scroll, a.y, b.x - scroll, b.y],
          (s.dash ? 21 : 6) * (1 - i / trail.length),
        )
      }
      g.globalAlpha = 1
    }
    g.save()
    g.translate(x, s.y)
    if (s.guard && s.t % 8 < 4) g.globalAlpha = 0.43
    if (s.dash) {
      const angle = clock * 12
      ring(mint, 0, 0, 44, 5, angle, angle + 4)
      ring(milk, 0, 0, 38, 2, -angle, -angle + 4)
    }
    cat(s, color, motion)
    g.restore()
    if (diveWindow(s)) {
      const x2 = s.map.hooks[s.hook].x + 20 - scroll
      for (let i = 1; i <= 6; i++) {
        const p = i / 7
        oval('#ffcefd', x + (x2 - x) * p, s.y + (525 - s.y) * p * p, 2 + i * 0.36)
      }
    }
    if (s.hook >= 0 && ready(s)) {
      const remain = (54 + s.map.hooks[s.hook].x - s.x) / 90
      ring(gold, x, s.y, 39, 3, -PI / 2, -PI / 2 + tau * remain)
      if (Math.abs(remain - 0.5) < 0.14) ring(milk, x, s.y, 43, 2)
    }
    if (motion)
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i]
        p.t -= dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.vy += 220 * dt
        if (p.t <= 0) sparks.splice(i, 1)
        else if (Math.abs(p.x - s.x) + Math.abs(p.y - s.y) > 21)
          star(p.x - scroll, p.y, p.t * 12, p.c)
      }
    g.restore()
  }
  return {
    draw,
    portrait(surface, tint, t) {
      const primary = g
      g = surface.getContext('2d')
      g.save()
      try {
        g.clearRect(0, 0, surface.width, surface.height)
        g.translate(353, 198 + 8 * sin(t * 3))
        g.scale(3.92, 3.92)
        g.lineJoin = g.lineCap = 'round'
        cat(
          { t: t * 60 + 1, x: 0, y: 0, hook: -1, vy: 24 * sin(t * 3), vx: 170, armor: 4 },
          tint,
          false,
        )
      } finally {
        g.restore()
        g = primary
      }
    },
    size,
    burst,
    reset() {
      sparks.length = trail.length = 0
    },
  }
}
