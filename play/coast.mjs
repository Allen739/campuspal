// All scene timing is derived from the flight. A ghost can never move the
// camera or change the weather. Distances are in logical screen units.
const { sin, cos, PI } = Math
const mix = (a, b, t) => a + (b - a) * t
function ramp(t, a, b) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)))
  return u * u * (3 - 2 * u)
}
export function light(s) {
  const market = ramp(s.t, 285, 370)
  const squall = ramp(s.t, 730, 851)
  const dawn = s.armor ? 0 : ramp(s.t - s.strike, 5, 77)
  return [1 - market, market - squall, squall * (1 - dawn), dawn]
}
export function coast(g) {
  const load = (name) => {
    const img = new Image()
    img.src = name + '.webp'
    return img
  }
  const plates = ['harbor', 'rooftops', 'storm', 'lagoon'].map(load)
  const props = load('coast')
  const flame = document.createElement('canvas')
  flame.width = flame.height = 96
  const c = flame.getContext('2d')
  const glow = c.createRadialGradient(48, 48, 0, 48, 48, 48)
  glow.addColorStop(0, '#ffeb97f0')
  glow.addColorStop(0.18, '#ffad4270')
  glow.addColorStop(1, '#ec620000')
  c.fillStyle = glow
  c.fillRect(0, 0, 96, 96)
  function halo(x, y, r) {
    g.drawImage(flame, x - r, y - r, 2 * r, 2 * r)
  }
  function prop(i, x, y, size, angle = 0, flip = false) {
    if (!props.naturalWidth) return
    g.save()
    g.translate(x, y)
    g.rotate(angle)
    if (flip) g.scale(-1, 1)
    g.drawImage(
      props,
      (i % 2) * 512 + 2,
      Math.floor(i / 2) * 512 + 2,
      508,
      508,
      -size / 2,
      -size / 2,
      size,
      size,
    )
    g.restore()
  }
  // Preserve the horizon in landscape. Overscan the sides to pan past
  // individual landmarks rather than stretching a portrait illustration.
  function plate(i, s, w, h, clock, depth) {
    const img = plates[i]
    if (!img.naturalWidth) return false
    const wide = i !== 0
    const margin = (h - 750) / 2 + 12
    const width = Math.max(
      wide ? w * 1.12 : w,
      (Math.max(h + 32, 810) * img.naturalWidth) / img.naturalHeight,
    )
    const height = (width * img.naturalHeight) / img.naturalWidth
    const horizon = [0.66, 0.68, 0.756, 0.78][i]
    const y = Math.max(750 + margin - height, Math.min(-margin, 505 - height * horizon + depth))
    const phase = [s.x / 1850, (s.x - 1210) / 2440, (s.x - 3310) / 4400, (s.t - s.strike) / 390][i]
    const x = -(width - w) * Math.max(0, Math.min(1, phase))
    g.drawImage(img, x, y, width, height)
    // The lamp, beam, windows and reflections share the plate transform.
    if (i === 2) {
      const bx = x + 0.762 * width,
        by = y + 0.46 * height
      const a = cos(clock * 1.83)
      g.save()
      g.translate(bx, by)
      g.rotate(-0.14 + 0.1 * sin(clock))
      const beam = g.createLinearGradient(0, 0, 650 * a || 1, 0)
      beam.addColorStop(0, '#fff4b59c')
      beam.addColorStop(1, '#ffcf7400')
      g.fillStyle = beam
      g.beginPath()
      g.moveTo(0, -3)
      g.lineTo(650 * a, -80)
      g.lineTo(650 * a, 88)
      g.lineTo(0, 4)
      g.fill()
      halo(0, 0, 47 + sin(clock * 3) * 9)
      g.restore()
    }
    if (i === 3) halo(x + 0.743 * width, y + 0.605 * height, 115)
    return true
  }
  function back(s, w, h, clock, scroll, motion, weights) {
    const depth = motion ? (370 - s.y) * 0.059 : 0
    g.save()
    let drawn = false
    // At most two adjacent paintings are visible in a transition.
    for (let i = 0; i < 4; i++) {
      if (weights[i] === 0) continue
      g.globalAlpha = drawn ? weights[i] : 1
      drawn = plate(i, s, w, h, clock, depth) || drawn
    }
    g.globalAlpha = 1
    const [harbor, market, rain, dawn] = weights
    const sky = g.createLinearGradient(0, 0, 0, 685)
    sky.addColorStop(0, '#03101ddd')
    sky.addColorStop(0.2, '#09112325')
    sky.addColorStop(0.57, '#05102104')
    sky.addColorStop(0.78, '#06142134')
    sky.addColorStop(1, '#061321ae')
    g.fillStyle = sky
    g.fillRect(0, -h, w, h * 3)
    // Two speeds of scenery. The game plane is reserved for readable targets.
    const repeat = (speed, gap, draw) => {
      const d = scroll * speed
      for (let i = Math.floor(d / gap) - 2; i <= (d + w) / gap + 1; i++) {
        const x = i * gap - d
        if (x > -650 && x < w + 340) draw(x, i)
      }
    }
    if (market > 0.001) {
      g.globalAlpha = market
      repeat(0.36, 245, (x, i) => {
        const height = 172 + 47 * sin(5 * i)
        prop(2, x, 642 + depth * 0.6, height, 0, i % 2 === 0)
      })
      repeat(0.61, 332, (x, i) => {
        const y = 643 + sin(i * 20) * 23
        prop(1, x, y, 231, 0.046 * sin(clock * 2 + i), i % 2 === 0)
        prop(2, x + 124, y + 46, 258, 0, i % 2 !== 0)
      })
    }
    if (harbor + dawn > 0.001) {
      g.globalAlpha = harbor + dawn
      repeat(0.175, 342, (x, i) => {
        const size = 109 + 34 * cos(i * 17)
        const water = 601 + depth + 9 * sin(2 * i) + sin(clock * 2 + i) * 3
        prop(0, x + 74, water - 0.43 * size, size, sin(clock * 1.85 + i) * 0.044)
        g.fillStyle = '#ffdaa58a'
        for (let j = 0; j < 12; j++)
          g.fillRect(
            x + 74 + sin(j * 9 + i) * size * 0.35,
            water + sin(j + clock * 2) * 2 + j * 1.8,
            7 + 5 * cos(j * 3 + clock * 3),
            1,
          )
      })
      g.globalAlpha = 0.94 * (harbor + dawn)
      repeat(0.57, 573, (x, i) =>
        prop(1, x + 410, 651, 245 + 32 * sin(i * 7), 0.026 * sin(clock), i % 2 === 0),
      )
    }
    if (rain > 0.001) {
      g.globalAlpha = rain * 0.62
      // Surface flecks blow away from the windward side of each breaker.
      g.fillStyle = '#b5e4ea'
      for (let i = 0; i < 50; i++) {
        const u = (i * 0.618 + clock * 0.86) % 1
        const x =
          ((((i * 131.7 + 9999 - scroll * 0.47) % (w + 100)) + w + 100) % (w + 100)) - u * 84
        const y = 622 - 32 * sin(u * PI) * (0.6 + sin(i * 47) * 0.5) + sin(i * 8.7) * 14
        g.fillRect(x, y, 1 + 4 * (1 - u), 1.2)
      }
    }
    g.globalAlpha = 1
    const fog = g.createLinearGradient(0, 596, 0, 704)
    fog.addColorStop(0, '#06141c00')
    fog.addColorStop(1, '#051018')
    g.fillStyle = fog
    g.fillRect(0, 596, w, h)
    // Suspended brass lamps pendulate on a cable. During the storm the
    // shoreline disappears. Keep the same sea-level danger boundary.
    if (1 - rain > 0.001) {
      g.globalAlpha = 1 - rain
      repeat(0.84, 326, (x, i) => {
        const y = 601 + sin(i) * 6
        g.beginPath()
        g.moveTo(x, y)
        g.quadraticCurveTo(x + 163, 673, x + 326, 601 + sin(i + 1) * 6)
        g.lineWidth = 2
        g.strokeStyle = '#0c141c'
        g.stroke()
        for (let n = 0; n < 4; n++) {
          const f = n / 4,
            xx = x + 326 * f,
            yy = mix(y, 601 + sin(i + 1) * 6, f) + 144 * f * (1 - f)
          const tilt = 0.2 * sin(clock * 2.6 + xx * 0.007)
          const size = n === 0 ? 62 : 26
          g.save()
          g.translate(xx, yy)
          g.rotate(tilt)
          prop(3, 0, size * 0.46, size)
          halo(0, size * 0.5, size * 0.84)
          g.restore()
        }
      })
    }
    g.restore()
  }
  return { back, prop, halo }
}
