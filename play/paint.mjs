import { coast, light } from './coast.mjs'
import { pose, drawKito, landing } from './rig.mjs'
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
  const kit = new Image()
  kit.src = 'kit.webp'
  const bird = new Image()
  bird.src = 'mango.webp'
  const gear = new Image()
  gear.src = 'gear.webp'
  const atlas = new Image()
  atlas.src = 'warden.webp'
  const faces = new Image()
  faces.src = 'faces.webp'
  let g = canvas.getContext('2d')
  const world = coast(g)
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
    drawKito(g, s, tint, motion, rig, faces, gear, kit, { oval, path, ring })
  }
  // Composite Kito once, then use the same alpha for directional rim
  // lighting. The light follows the whole silhouette including the silk.
  const runner = document.createElement('canvas')
  const edge = document.createElement('canvas')
  const density = devicePixelRatio > 1.5 ? 3 : 2
  edge.width = runner.width = 192 * density
  edge.height = runner.height = 224 * density
  const layer = runner.getContext('2d')
  const rim = edge.getContext('2d')
  layer.setTransform(density, 0, 0, density, 116 * density, 112 * density)
  layer.lineJoin = layer.lineCap = 'round'
  function litCat(s, tint, motion, rig, rain) {
    const main = g
    g = layer
    try {
      g.clearRect(-116, -112, 192, 224)
      cat(s, tint, motion, rig)
    } finally {
      g = main
    }
    g.drawImage(runner, -116, -112, 192, 224)
    // Separate surfaces let the GPU retain its texture between passes.
    rim.globalCompositeOperation = 'copy'
    rim.drawImage(runner, 0, 0)
    rim.globalCompositeOperation = 'source-in'
    rim.fillStyle = rain > 0.5 ? '#a9efff' : '#ffdf90'
    rim.fillRect(0, 0, edge.width, edge.height)
    rim.globalCompositeOperation = 'destination-out'
    rim.drawImage(runner, -density, density * 1.35)
    g.save()
    g.globalAlpha *= 0.86
    g.drawImage(edge, -116, -112, 192, 224)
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
  function tether(s, handX, handY, anchor, color, motion) {
    // Wind the line straight over six ticks, then let it vibrate and
    // settle under tension. The visual line always starts at the cuff.
    const age = s.t - s.caught
    const u = motion ? Math.min(1, age / 6) : 1
    const dx = anchor.x - scroll - handX,
      dy = anchor.y - handY
    const t = 1 - (1 - u) ** 2
    const x = handX + dx * t,
      y = handY + dy * t
    const whip = motion ? sin(age * 0.8) * 26 * Math.max(0, 1 - age / 14) : 0
    for (const [c, l] of [
      [ink, 4.2],
      [color, 2.1],
      ['#fff5d3', 0.7],
    ]) {
      g.beginPath()
      g.moveTo(handX, handY)
      g.quadraticCurveTo((x + handX) / 2 + whip, (y + handY) / 2 + Math.abs(whip), x, y)
      g.strokeStyle = c
      g.lineWidth = l
      g.stroke()
    }
    if (kit.naturalWidth) {
      g.save()
      g.translate(x, y)
      g.rotate(Math.atan2(dy, dx) + PI / 2)
      g.drawImage(kit, 68, 386, 248, 380, -12, u < 1 ? -19 : 6, 24, 37)
      g.restore()
    }
    if (age >= 6 && age < 16 && motion) ring(color, x, y, 16 + (age - 6) * 1.55, 1)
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
    const heave = motion && s.armor ? Math.max(0, 1 - impact / 30) : 0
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
      ring(ink, bx, by, 66, 5)
      ring(c, bx, by, 66, 3, -PI / 2, -PI / 2 + tau * f)
      if (wave.charged) ring(milk, bx, by, 70, 1.6)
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
      const px = s.x - scroll - 54 + sin(clock * 4) * 6,
        py = s.y - 66 + sin(clock * 7) * 6 - Math.max(-25, Math.min(28, s.vy * 0.092))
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
          for (let j = 0; j < 7; j++) {
            const n = Math.max(0, age - j - 1),
              f = Math.min(1, n / 12),
              r = Math.max(0, (n - 12) / 15)
            const tx = px + (dx - px) * f * (1 - r),
              ty = py + (dy - py) * f * (1 - r) - 66 * sin(PI * (f + r))
            star(tx, ty, 5 - j * 0.6, j % 2 ? gold : milk)
          }
          if (age >= 12)
            for (let i = 0; i < 10; i++)
              star(
                dx + sin(i * 2.4) * v * 80,
                dy + cos(i * 2.4) * v * 80,
                10 * reach,
                i % 2 ? milk : gold,
              )
        }
        companion(ax, ay, true, age >= 12, true)
      } else {
        const u = f * f * (3 - 2 * f)
        companion(x + (px - x) * u, y + (py - y) * u - 70 * sin(f * PI), true, f < 0.88)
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
  // Per-frame neck registration keeps the body centered through a wingbeat.
  function companion(x, y, free, reverse = false, diving = false, beat = clock) {
    g.save()
    g.translate(x, y)
    if (reverse || !free) g.scale(-1, 1)
    if (free) g.rotate(0.14 * sin(beat * 6) + (diving ? 0.25 : 0))
    if (bird.naturalWidth) {
      const frame = free ? (diving ? 1 : [0, 0, 1, 2, 2, 1, 1, 1][Math.floor(beat * 24) % 8]) : 3
      const [cx, cy, size] = [
        [0.61, 0.59, 64],
        [0.66, 0.53, 68],
        [0.64, 0.387, 64],
        [0.56, 0.48, 53],
      ][frame]
      g.drawImage(
        bird,
        (frame % 2) * 384 + 2,
        Math.floor(frame / 2) * 384 + 2,
        380,
        380,
        -cx * size,
        -cy * size,
        size,
        size,
      )
    } else if (atlas.naturalWidth) g.drawImage(atlas, 0, 385, 379, 380, -24, -22, 47, 47)
    else oval(gold, 0, 0, 13)
    g.restore()
  }
  function atmosphere(s, motion, eclipse) {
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
      g.globalAlpha = eclipse * 0.4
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
    const origin =
      event === 'smash' ? s.map.items[s.contact] : event === 'assist' ? s.map.items[s.quarry] : s
    for (let j = 0; j < (big ? 26 : 8); j++) {
      const a = Math.random() * tau,
        v = Math.random() * 220
      sparks.push({
        x: origin.x,
        y: origin.y,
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
    const strike = s.t - s.strike
    const strikeZoom = motion ? Math.max(0, 1 - strike / 26) ** 2 : 0
    scroll = s.x - Math.min(w * 0.303, 300)
    const weights = light(s)
    world.back(s, w, h, clock, scroll, motion, weights)
    const focus = target(s)
    atmosphere(s, motion, weights[2])
    if (strikeZoom) {
      const zoom = 1 + 0.11 * strikeZoom
      g.translate((1 - zoom) * (s.x - scroll), (1 - zoom) * s.y)
      g.scale(zoom, zoom)
    }
    const rig = pose(s, motion, clock)
    const wave = attack(s)
    const intro = motion ? Math.max(0, 1 - s.t / 23) ** 2 : 0
    const heroScale = 1.28 + intro * 1.28
    const heroX = s.x - scroll + intro * (w * 0.46 - (s.x - scroll))
    const heroY = s.y - intro * 12
    if (intro) {
      const edge = heroX + 39 * heroScale,
        floor = heroY + heroScale * 36 + (1 - intro) * 37
      g.save()
      g.globalAlpha = Math.min(1, intro * 3)
      world.prop(2, edge - 205, floor + 131, 450)
      path(ink, [0, floor, edge, floor, edge - 7, floor + 19, 0, floor + 32])
      path('#865633', [0, floor, edge, floor, edge - 2, floor + 7, 0, floor + 14])
      path('#ffd89a', [0, floor, edge, floor, edge - 1, floor + 2, 0, floor + 4])
      for (let j = 0; j < 6; j++) oval('#281e19', edge - j * 45 - 15, floor + 6 + j * 0.5, 2)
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
      tether(s, heroX + rig.key[2] * heroScale, heroY + rig.key[3] * heroScale, a, c, motion)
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
        g.scale(1.28, 1.28)
        g.globalAlpha = 0.46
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
    if (s.guard && motion && s.t - s.wounded > 12) g.globalAlpha = 0.8 + 0.2 * cos(clock * 25)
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
    litCat(s, color, motion, rig, weights[2])
    g.restore()
    if (motion && s.t - s.punched < 15) {
      const o = s.map.items[s.contact],
        f = (s.t - s.punched) / 15
      const x = o.x - scroll,
        y = o.y
      world.halo(x, y, 66 * (1 - f))
      for (let i = 0; i < 10; i++) {
        const a = i * 2.4,
          r = 10 + f * (57 + 29 * sin(i * 16))
        g.save()
        g.translate(x + cos(a) * r, y + sin(a) * r + 34 * f * f)
        g.rotate(a + f * 5)
        g.scale(1 - f, 1 - f)
        path(ink, [-7, 2, 23, -8, 4, 5])
        path(i % 2 ? hot : gold, [-6, 1, 20, -7, 4, 3])
        g.restore()
      }
    }
    if (diveWindow(s)) {
      const x2 = s.map.hooks[s.hook].x + 20 - scroll
      for (let i = 1; i <= 6; i++) {
        const p = i / 7
        oval('#ffcefd', x + (x2 - x) * p, s.y + (525 - s.y) * p * p, 2 + i * 0.36)
      }
    }
    if (s.hook >= 0 && ready(s) && !wave) {
      const remain = (54 + s.map.hooks[s.hook].x - s.x) / 90
      ring(gold, x, s.y, 66, 2.5, -PI / 2, -PI / 2 + tau * remain)
      if (Math.abs(remain - 0.5) < 0.14) ring(milk, x, s.y, 70, 1.7)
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
    ending(surface, tint, time, saved) {
      const primary = g
      g = surface.getContext('2d')
      g.save()
      try {
        g.clearRect(0, 0, surface.width, surface.height)
        g.scale(2, 2)
        g.lineCap = g.lineJoin = 'round'
        const r = landing(time, saved)
        path('#15202a', [0, 112, 57, 110, 75, 106, 255, 106, 278, 112, 330, 114, 330, 116, 0, 116])
        path('#af7342', [70, 106, 257, 106, 269, 110, 62, 110])
        path('#ffdd94', [69, 106, 254, 106], 1.6)
        oval('#0f0a1990', r.x, 107, 39, 3)
        g.save()
        g.translate(r.x, r.y)
        litCat({ x: 0, y: 0, t: 0, vy: 0 }, tint, true, r, saved ? 0 : 1)
        g.restore()
        const dust = (time - 0.21) * 2.8
        if (dust > 0 && dust < 1) {
          g.globalAlpha = 1 - dust
          for (let i = 0; i < 16; i++)
            oval(
              i % 2 ? gold : milk,
              r.x + (i % 2 ? -1 : 1) * (14 + 5 * i * dust),
              105 - (8 + i) * sin(dust * PI),
              1 + (i % 3),
              0.8,
            )
          g.globalAlpha = 1
        }
        if (saved) {
          const u = Math.min(1, Math.max(0, (time - 0.26) / 0.68))
          const bx = r.x + r.key[2] + 152 * (1 - u) ** 2
          const by = r.y + r.key[3] - 17 - 37 * (1 - u) - 20 * sin(u * PI)
          companion(bx, by, u < 1, true, false, time)
          const shine = (time - 0.94) * 1.4
          if (shine > 0 && shine < 1) star(bx + 20, by - 10 - shine * 13, 6 * sin(PI * shine), milk)
        }
      } finally {
        g.restore()
        g = primary
      }
    },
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
      clock = 0
      sparks.length = trail.length = 0
    },
  }
}
