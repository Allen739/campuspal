import { pose, drawKito } from './rig.mjs'
import { attack, AMBUSH, diveWindow, fork, ground, ready, target } from './flight.mjs'
const { sin, cos, PI } = Math,
  tau = PI * 2
const ink = '#07151c',
  milk = '#fff8df',
  gold = '#ffc465',
  mint = '#57e6d9',
  hot = '#ff503b'
export const colors = ['#dd2b21', '#35fdd0', '#bf86ff', '#ffbe18', '#d9f6ff']
export function renderer(canvas) {
  const gear = new Image()
  gear.src = 'gear.webp'
  const atlas = new Image()
  atlas.src = 'warden.webp'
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
    g.font = 'bold ' + size + 'px Georgia, serif'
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
  function cat(s, tint, motion, rig = pose(s, motion)) {
    drawKito(g, s, tint, motion, rig, faces, gear, { oval, path, ring })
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
  // Sweep past lanterns, wires and the tarred edge of the pier.
  function waterfront(s, motion) {
    const foot = ground + 17,
      drift = scroll * 0.69
    for (let x = -((drift % 683) + 683) % 683; x < w; x += 683) {
      const y = foot - 66
      g.beginPath()
      g.moveTo(x, y)
      g.quadraticCurveTo(x + 341, y + 104, x + 683, y)
      g.lineWidth = 2
      g.strokeStyle = '#13212b'
      g.stroke()
      for (let j = 0; j < 14; j++) {
        const u = j / 14,
          bulb = y + 208 * u * (1 - u) + 5
        oval('#f3963e38', x + 683 * u, bulb, 8)
        oval('#ffcf73', x + 683 * u, bulb, 2, 3.5)
      }
      path(ink, [x - 7, foot, x - 4, y - 23, x + 3, y - 23, x + 6, foot])
      path('#d08447', [x - 5, y - 23, x - 5, foot], 1.5)
      for (let i = 0; i < 3; i++) rect('#935932', x - 6, y + 5 * i, 12, 2)
      g.save()
      g.translate(x, y - 17)
      for (let i = 0; i < 16; i++) {
        let v = motion ? sin(clock * 4 - i * 0.34) * i * 0.42 : 0
        path(i % 3 ? '#962c26' : '#b83c28', [
          -i * 4,
          v,
          -i * 4 - 5,
          v + 2,
          -i * 4 - 4,
          v + 16 - i * 0.48,
          -i * 4,
          v + 17 - i * 0.52,
        ])
      }
      g.restore()
    }
    rect(fade(0, foot - 23, foot + 68, '#06192100', '#041016'), 0, foot - 23, w, h)
    for (let k = -(scroll % 171) - 171; k < w; k += 171) {
      rect('#0b171d', k, foot, 172, 40)
      rect('#543b30', k, foot, 169, 4)
      path('#f0ad61', [k, foot, k + 72, foot - 1, k + 155, foot, k + 23, foot + 2])
      path('#1a2a2e', [k, foot + 6, k + 167, foot + 6, k + 165, foot + 15, k + 5, foot + 10])
      for (let j = 0; j < 3; j++) oval('#7c5941', k + 7 + j * 77, foot + 10, 1.6)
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
    const c = pink ? '#ff58b3' : good ? gold : active ? mint : '#f1d69d'
    path('#92734d77', [x, -180, x, y], 1.5)
    g.save()
    g.translate(x, y)
    const a = clock * (active ? 4 : 2)
    oval(ink, 0, 0, 17)
    ring('#8d5d31', 0, 0, 15, 4)
    ring('#ffde95', 0, 0, 16, 1, PI, 5.9)
    ring(c, 0, 0, 11, 1.5)
    ring(c, 0, 0, active ? 22 : 19, 2, a, a + 1.85)
    ring(c, 0, 0, active ? 22 : 19, 2, a + PI, a + 5)
    star(0, 0, 7, c)
    if (active) ring(c, 0, 0, 24 + sin(clock * 9) * 2, 1)
    g.restore()
  }
  function guard(s, motion) {
    const duel = s.map.version >= 3
    const at = s.t - (duel ? 804 : AMBUSH)
    if (at < -70) return
    const wave = attack(s)
    const impact = s.t - s.strike
    const heave = motion ? Math.max(0, 1 - impact / 30) : 0
    const x = Math.min(w * 0.712, s.x - scroll + 310) + Math.max(0, -at) * 5 + heave * heave * 58,
      y =
        255 +
        sin(clock * 2.9) * 22 -
        heave * 47 +
        (wave && motion ? Math.min(25, wave.left * 0.5) : 0)
    const bx = s.x - scroll,
      by = s.y
    if (wave) {
      const c = wave.brace ? mint : '#ff395c'
      const f = 1 - wave.left / 96
      g.save()
      g.translate(x, y)
      g.rotate(Math.atan2(by - y, bx - x))
      const len = Math.hypot(by - y, bx - x)
      path(ink, [0, 0, len, 0], 4)
      g.setLineDash([10, 5])
      g.lineDashOffset = motion ? -clock * 72 : 0
      path(c, [0, 0, len, 0], 3)
      g.setLineDash([])
      const pos = len * f * f
      path(c, [pos - 33, -6, pos + 9, 0, pos - 33, 6, pos - 15, 0])
      oval(milk, pos, 0, 6, 3)
      g.restore()
      ring(ink, bx, by, 60, 6)
      ring(c, bx, by, 60, 4, -PI / 2, -PI / 2 + tau * f)
      if (wave.charged) ring(milk, bx, by, 64, 2)
      const k = wave.brace ? 'HOLD' : 'CUT'
      label(
        k + (wave.left > 42 ? ' SOON' : ''),
        bx,
        by > 497 ? by - 73 : by + 85,
        18,
        wave.charged ? milk : c,
      )
    }
    const hit = Math.min(impact, s.t - s.failed)
    if (duel && hit < 18) {
      const c = hit === impact ? mint : hot,
        width = 1 - hit / 18
      g.save()
      g.translate(bx, by)
      g.rotate(Math.atan2(y - by, x - bx))
      const len = Math.hypot(y - by, x - bx)
      path(c, [
        0,
        0,
        len * 0.52,
        -22 * width,
        len * 0.44,
        -7 * width,
        len,
        0,
        len * 0.56,
        19 * width,
        len * 0.64,
        6 * width,
      ])
      path(milk, [0, 0, len, 0], 9 * width)
      g.restore()
    }
    if (impact < 32 && motion) {
      const t = impact / 32
      for (let i = 0; i < 15; i++) {
        const a = i * 2.4,
          rad = 20 + t * 112 * (0.7 + 0.3 * cos(17 * i))
        g.save()
        g.translate(x + cos(a) * rad, y + sin(a) * rad)
        g.rotate(a + t * 3)
        g.scale(1 - t, 1 - t)
        path(ink, [-6, -6, 19, -3, -4, 9])
        path(i % 2 ? gold : hot, [-3, -4, 15, -2, -3, 6])
        g.restore()
      }
    }
    if (!s.armor) {
      const px = s.x - scroll - 58,
        py = s.y - 46 + sin(clock * 7) * 6
      const f = Math.min(1, (s.t - s.strike) / 38)
      const age = s.t - s.sortie
      if (age < 27) {
        const o = s.map.items[s.quarry]
        const dx = o.x - scroll,
          dy = o.y
        const u = Math.min(1, age / 12),
          v = Math.max(0, (age - 12) / 15),
          reach = 1 - v
        const ax = px + (dx - px) * u * reach,
          ay = py + (dy - py) * u * reach - 66 * sin(PI * (u + v))
        if (motion) {
          path(gold, [px, py, ax, ay, px + 12, py - 12])
          if (age >= 12)
            for (let i = 0; i < 10; i++)
              star(
                dx + sin(i * 2.4) * v * 80,
                dy + cos(i * 2.4) * v * 80,
                10 * reach,
                i % 2 ? milk : gold,
              )
        }
        companion(ax, ay, true)
      } else {
        const u = f * f * (3 - 2 * f)
        companion(x + (px - x) * u, y + (py - y) * u - 70 * sin(f * PI), true)
      }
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
    if (!duel && impact < 14) path(milk, [bx, by, x, y], 4)
    g.save()
    g.translate(x, y + (motion && impact < 9 ? sin(impact * 3) * 7 : 0))
    const power = wave ? 1 - wave.left / 96 : 0
    const energy = wave?.brace ? mint : '#ff3656'
    const beat = motion ? sin(clock * 6) : 0
    // The outer wing follows the shoulder with a short delay.
    for (const d of [-1, 1]) {
      g.save()
      g.scale(d, 1)
      g.translate(17, -15)
      g.rotate(-0.35 + beat * 0.25 + power ** 3 * 0.88 - heave)
      path(ink, [0, 12, 5, -19, 33, -25, 42, -14, 31, 6, 15, 11])
      path('#665044', [2, 4, 9, -15, 33, -21, 24, -3])
      path('#fc815d', [9, -15, 33, -21, 15, -10])
      g.translate(28, -10)
      g.rotate(0.23 + (motion ? sin(clock * 6 - 0.76) * 0.34 : 0))
      if (atlas.naturalWidth) g.drawImage(atlas, 384, 385, 384, 382, -9, -34, 85, 85)
      else path(gold, [-4, -7, 66, -29, 52, 0, 4, 15])
      g.restore()
      g.save()
      g.scale(d, 1)
      g.translate(26, 10)
      g.rotate(beat * 0.1 + 0.32 * power)
      path(ink, [-6, -8, 14, -4, 11, 20, -6, 35, 0, 11])
      path('#8b552b', [-1, -5, 10, 0, 8, 17, -2, 27, 4, 8])
      path(gold, [9, 4, 8, 16, -2, 27])
      g.restore()
    }
    oval(ink, 0, 0, 34, 39)
    oval('#9f7440', 0, 0, 31, 33)
    oval('#16242d', 0, 0, 26)
    companion(0, 3, false)
    for (let j = -1; j < 2; j++) path('#ffe8aa99', [j * 14, -22, j * 14, 21], 2)
    ring(impact < 10 ? milk : energy, 0, 0, 27, 3)
    if (wave) ring(energy, 0, 0, 31, 2, -PI / 2, -PI / 2 + tau * power)
    g.save()
    g.translate(-3 + beat * 2, -47 + power * 7)
    g.rotate(0.09 * sin(clock * 3) - 0.15)
    if (atlas.naturalWidth) g.drawImage(atlas, 0, 0, 382, 382, -44, -44, 88, 88)
    else oval(ink, 0, 0, 30)
    for (const d of [-1, 1]) {
      const r = power * 9 + Math.max(0, 1 - impact / 10) * 13
      if (r > 0) {
        oval(wave?.brace ? '#21ffe9aa' : '#ff340099', d * 12, 4, 4 + r, 3 + r * 0.6)
        oval(milk, d * 12, 4, 2 + r * 0.3, 1 + r * 0.15)
      }
    }
    g.restore()
    for (let i = 0; i < 4; i++) {
      rect(ink, -39 + i * 20, 50, 20, 11)
      rect(i < s.armor ? hot : '#534333', -37 + i * 20, 52, 16, 7)
    }
    g.restore()
  }
  function companion(x, y, free) {
    g.save()
    g.translate(x, y)
    if (free) {
      g.scale(-1, 1)
      const flap = sin(clock * 23)
      g.rotate(0.16 * flap)
      g.save()
      g.rotate(-0.4 + flap * 0.78)
      path('#ed9728', [0, 2, 26, -12, 20, -3, 26, -5, 16, 6, 3, 10])
      path('#ffe6a0', [2, 0, 25, -11, 13, 0])
      g.restore()
    }
    if (atlas.naturalWidth) g.drawImage(atlas, 0, 385, 379, 380, -24, -22, 47, 47)
    else oval(gold, 0, 0, 13)
    g.restore()
  }
  function atmosphere(s, motion) {
    const eclipse =
      s.map.version < 3
        ? 0
        : Math.min(1, Math.max(0, (s.t - 705) / 140)) *
          (s.armor ? 1 : Math.max(0, 1 - Math.max(0, s.t - s.strike - 10) / 50))
    const dark = Math.min(0.22, s.t / 3500) + eclipse * 0.4
    g.save()
    g.globalAlpha = dark
    rect(fade(0, 0, 632, '#021824', '#123339'), 0, -300, w, h + 600)
    g.restore()
    for (let i = 0; i < 5; i++) {
      const v = w + 150 - ((s.x * 0.25 + 170 * i) % (w + 260)),
        y = 244 + sin(i * 56) * 46
      const flap = motion ? sin(clock * 8 + i) * 5 : 1
      path(
        '#080f19c4',
        [v - 7, y + flap, v - 3, y - 2, v, y + 1, v + 4, y - 2, v + 8, y + flap],
        1.5,
      )
    }
    if (eclipse > 0 && motion) {
      g.save()
      g.globalAlpha = eclipse * 0.36
      for (let i = 0; i < 65; i++) {
        const x = w + 70 - ((i * 173 + clock * (384 + i)) % (w + 100)),
          y = ((i * 63 + clock * (688 + i)) % 700) - 45
        path('#e4cdff', [x, y, x - 8, y + 14], 0.9)
      }
      g.restore()
    }
  }
  function drone(x, y) {
    g.save()
    g.translate(x, y + sin(clock * 9) * 3)
    g.rotate(0.16 * sin(clock * 5 + x * 0.01))
    if (atlas.naturalWidth) g.drawImage(atlas, 384, 0, 384, 382, -38, -37, 76, 76)
    else oval(ink, 0, 0, 22)
    const glow = sin(clock * 10) * 2 + 6
    oval('#ff3c185a', 0, 2, glow + 6)
    oval(hot, 0, 2, glow)
    oval('#fff5b8', 0, 2, glow * 0.45)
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
    if (motion) clock += dt
    g.clearRect(0, 0, w, h)
    g.save()
    const offset = (h - 750) / 2
    g.translate(0, offset)
    scroll = s.x - Math.min(w * 0.278, 300)
    const focus = target(s)
    atmosphere(s, motion)
    waterfront(s, motion)
    const rig = pose(s, motion, clock)
    const wave = attack(s)
    const intro = motion ? Math.max(0, 1 - s.t / 23) ** 2 : 0
    const heroScale = 1.12 + intro * 1.2
    const heroX = s.x - scroll + intro * (w * 0.46 - (s.x - scroll))
    const heroY = s.y - intro * 12
    if (intro) {
      const edge = heroX + 38 * heroScale,
        floor = heroY + heroScale * 36
      g.save()
      g.globalAlpha = Math.min(1, intro * 2)
      path(ink, [0, floor, edge, floor, edge - 9, floor + 34, 0, floor + 112])
      path('#704633', [0, floor, edge, floor, edge - 5, floor + 18, 0, floor + 42])
      path('#d18d41', [0, floor, edge, floor, edge - 1, floor + 3, 0, floor + 6])
      for (let j = 0; j < 6; j++) oval('#281e19', edge - j * 45 - 15, floor + 10 + j, 3)
      g.restore()
    }
    if (motion) {
      const kick = Math.min(s.t - s.punched, s.t - s.wounded, s.t - s.strike)
      const drift = kick < 12 ? Math.sin(kick * 1.75) * (1 - kick / 12) * 4 : 0
      g.translate(drift, drift * 0.45)
    }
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
      const handX = heroX + scroll + rig.key[2] * heroScale,
        handY = heroY + rig.key[3] * heroScale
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
      oval('#ffbe422f', x, y, 15)
      path('#713919', [x, y - 13, x + 8, y, x, y + 13, x - 8, y])
      path(gold, [x, y - 12, x + 7, y, x, y + 12, x - 7, y])
      path('#c4611c', [x, y - 12, x + 7, y, x, y + 9])
      path('#fffadc', [x, y - 10, x, y + 3, x - 7, y])
    })
    // The beacon retires on release. Its target must remain until landing.
    for (const a of s.map.hooks) {
      const flying = s.dive && s.used === a.i
      if (flying || (fork(s, a.i) && (s.hook === a.i || s.used < a.i))) portal(s, a)
    }
    guard(s, motion)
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
          (s.dash ? 10 : 3) * (1 - i / trail.length),
        )
      }
      g.globalAlpha = 1
    }
    g.save()
    g.translate(heroX, heroY)
    g.scale(heroScale, heroScale)
    if (s.guard && motion && s.t - s.wounded > 12 && s.t % 8 < 3) g.globalAlpha = 0.55
    if (motion && (s.dash || s.flip)) {
      const age = s.t - s.fired
      const turn = s.flip ? 22 - s.flip : age
      const cut = s.flip || s.bull || s.t - s.punched < 10
      const n = cut ? turn : age * 1.32
      if (n < 22) {
        g.save()
        g.rotate(cut ? -2.7 + n * 0.205 : -0.7)
        const sweep = cut ? 3.56 : 1.95
        const brush = (radius, weight, color) => {
          const p = []
          for (let i = 0; i < 36; i++) {
            const f = i / 35,
              a = f * sweep
            const r = radius + weight * sin(PI * f) * Math.min(1, (22 - n) / 8)
            p.push(cos(a) * r, sin(a) * r)
          }
          for (let i = 35; i >= 0; i--) {
            const a = (i * sweep) / 35
            p.push(cos(a) * radius, sin(a) * radius)
          }
          path(color, p)
        }
        brush(39, 13, cut ? gold : mint)
        brush(41, 7, milk)
        brush(56, 2, milk)
        g.restore()
      }
    }
    cat(s, color, motion, rig)
    g.restore()
    if (diveWindow(s)) {
      const x2 = s.map.hooks[s.hook].x + 20 - scroll
      for (let i = 1; i <= 6; i++) {
        const p = i / 7
        oval('#ffcefd', x + (x2 - x) * p, s.y + (525 - s.y) * p * p, 2 + i * 0.36)
      }
    }
    if (s.hook >= 0 && ready(s) && !wave) {
      const remain = (54 + s.map.hooks[s.hook].x - s.x) / 90
      ring(gold, x, s.y, 60, 3, -PI / 2, -PI / 2 + tau * remain)
      if (Math.abs(remain - 0.5) < 0.14) ring(milk, x, s.y, 64, 2)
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
        g.translate(353, 212 + 8 * sin(t * 3))
        g.scale(3.38, 3.38)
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
