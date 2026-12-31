import { nameOK } from './rules.mjs'
// Units per second, simulated at 60 Hz. Input is one bit per tick.
// Challenge format 1 depends on the exact rules below.
export const AMBUSH = 24 * 60,
  HZ = 60,
  END = 36 * HZ,
  ground = 625
export function course(seed, version = 2) {
  if (!Number.isInteger(seed) || seed < 1 || seed > 0xffffffff) throw Error('Invalid seed')
  let n = seed
  function rnd() {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0
    return n / 4294967296
  }
  const hooks = [],
    items = []
  for (let x = 135, i = 0; x < 14500; i++, x += 168 + Math.floor(rnd() * 52)) {
    let y = 128 + Math.floor(54 * rnd())
    hooks.push({ x, y, i })
    let belt = i < 2 ? 348 : 300 + Math.floor(rnd() * 188)
    for (let k = -1; k <= 1; k++)
      items.push({ x: x + 41 * k, y: belt + (k === 0 ? 12 : 0), drone: false })
    if (i > 1 && (i % 2 === 0 || i > 22))
      items.push({ x: x + 95, y: i === 4 ? 325 : 254 + Math.floor(rnd() * 260), drone: true })
  }
  return { hooks, items, seed, version }
}
export function start(map) {
  return {
    map,
    armor: 4,
    dive: 0,
    rings: 0,
    flip: 0,
    strike: -100,
    x: 0,
    y: 403,
    vx: 177,
    vy: 0,
    t: 0,
    score: 0,
    hp: 3,
    streak: 0,
    best: 0,
    dash: 0,
    guard: 0,
    shards: 0,
    kills: 0,
    perfect: 0,
    hook: -1,
    used: -1,
    rope: 0,
    held: false,
    ended: false,
    hit: new Set(),
    moves: /** @type {number[]} */ ([]),
    events: /** @type {string[]} */ ([]),
  }
}
export function target(s) {
  const hooks = s.map.hooks
  let i = s.used + 1
  while (hooks[i] && hooks[i].x < s.x - 30) i++
  return hooks[i] && hooks[i].x - s.x < 239 ? hooks[i] : null
}
export function ready(s) {
  if (s.hook < 0) return false
  const dx = s.x - s.map.hooks[s.hook].x
  return dx >= -36 && dx <= 54
}
// Pink is an optional early exit on marked hooks. The lower ring is
// part of the physics course, not a separate cutscene or score roll.
export function fork(s, i) {
  return s.map.version === 2 && i >= 9 && i % 6 === 3 && s.t < AMBUSH - 60
}
export function diveWindow(s) {
  if (!fork(s, s.hook)) return false
  const dx = s.map.hooks[s.hook].x - s.x
  return dx >= 70 && dx <= 138 && s.y < 486
}
function release(s, auto) {
  if (!auto && diveWindow(s)) {
    s.vx = 277
    s.vy = (525 - s.y) / 0.46 - 172
    s.dive = 32
    s.hook = -1
    s.dash = 0
    s.events.push('dive')
    return
  }
  if (!auto && ready(s)) {
    s.dash = 25
    s.vx = Math.min(335, s.vx + 78)
    s.streak++
    s.best = Math.max(s.streak, s.best)
    s.perfect++
    const bullseye = Math.abs(s.x - s.map.hooks[s.hook].x - 9) <= 12
    if (bullseye) s.score += 75
    s.score += 50 * Math.min(5, s.streak)
    s.events.push(bullseye ? 'bullseye' : 'dash')
    if (s.t >= AMBUSH && s.armor > 0) {
      s.strike = s.t
      s.armor--
      if (!s.armor) s.score += 1500
      s.events.push(s.armor ? 'strike' : 'rescue')
    }
  } else {
    s.streak = 0
    s.events.push('cut')
  }
  s.vy = Math.max(-270, Math.min(-85, s.vy - 125))
  s.hook = -1
}
function hurt(s) {
  if (s.guard > 0) return
  s.hp--
  s.streak = 0
  s.guard = 82
  s.vx = 161
  s.dash = 0
  s.events.push('hurt')
  if (s.hp <= 0) s.ended = true
}
export function tick(s, down) {
  if (s.ended) return
  s.events.length = 0
  if (s.held !== down) {
    s.moves.push(s.t)
    s.held = down
    if (!down && s.hook >= 0) release(s, false)
  }
  if (down && s.hook < 0 && !s.dive && s.flip < 10) {
    const a = target(s)
    if (a) {
      s.used = s.hook = a.i
      s.rope = Math.hypot(a.x - s.x, a.y - s.y)
      s.events.push('hook')
    }
  }
  const base = 168 + (76 * s.t) / END
  s.vx += (base - s.vx) * 0.029
  s.vy = Math.min(490, s.vy + 12.4)
  if (s.hook >= 0) {
    const a = s.map.hooks[s.hook]
    const dx = a.x - s.x,
      dy = a.y - s.y
    // A powered reel shortens the tether. Only outward radial motion
    // contributes to tension. Limit the force so a late save feels heavy.
    const len = Math.max(1, Math.hypot(dx, dy))
    s.rope = Math.max(138, s.rope - 4.15)
    const radial = -(dx * s.vx + dy * s.vy) / len
    const force = Math.max(0, Math.min(2500, (len - s.rope) * 62 + radial * 9))
    s.vy += (force * dy) / len / HZ
    s.vx = Math.max(base * 0.83, Math.min(316, s.vx + (force * dx) / len / HZ))
    if (dx < -92) release(s, true)
  }
  s.x += s.vx / HZ
  s.y += s.vy / HZ
  if (s.flip) s.flip--
  if (s.dive) {
    s.dive--
    const ring = s.map.hooks[s.used].x + 20
    if (Math.hypot(s.x - ring, s.y - 525) < 40) {
      s.score += 850
      s.rings++
      s.vy = -485
      s.vx = 302
      s.flip = 22
      s.dash = 25
      s.dive = 0
      s.events.push('ring')
    } else if (!s.dive) {
      s.streak = 0
      s.events.push('miss')
    }
  }
  if (s.y < 194) {
    s.y = 194
    s.vy = Math.max(0, s.vy)
  }
  if (s.y >= ground - 18) {
    hurt(s)
    s.y = ground - 19
    s.vy = -470
    s.hook = -1
    s.events.push('bounce')
  }
  const items = s.map.items
  for (let i = 0; i < items.length; i++) {
    const o = items[i],
      dx = o.x - s.x
    if (dx > 90) break
    if (dx < -90 || s.hit.has(i)) continue
    const dy = o.y - s.y
    const radius = o.drone ? (s.dash ? 78 : 32) : s.dash ? 81 : 41
    if (dx * dx + dy * dy > radius * radius) continue
    s.hit.add(i)
    if (o.drone) {
      if (s.dash) {
        s.score += 240
        s.kills++
        s.events.push('smash')
      } else hurt(s)
    } else {
      s.shards++
      s.score += 20
      s.events.push('shard')
    }
  }
  if (s.guard) s.guard--
  if (s.dash) s.dash--
  s.t++
  if (s.t === END) {
    s.ended = true
    if (s.hp) s.score += s.hp * 150
  }
}
export function points(s) {
  return Math.floor(s.x / 10) + s.score
}
export function encode(s, name) {
  if (!s.ended || !nameOK(name)) throw Error('Invalid race')
  const bits = new Uint8Array(END / 8)
  for (const t of s.moves) bits[t >> 3] |= 1 << (t & 7)
  return [
    s.map.version,
    s.map.seed,
    encodeURIComponent(name),
    btoa(String.fromCharCode(...bits))
      .replaceAll('+', '-')
      .replaceAll('/', '_'),
  ].join('.')
}
export function decode(code) {
  if (typeof code !== 'string' || code.length > 600) throw Error('Invalid input')
  const [version, id, raw, tape, ...rest] = code.split('.')
  const name = decodeURIComponent(raw)
  if (
    rest.length ||
    !['1', '2'].includes(version) ||
    !/^\d{1,10}$/.test(id) ||
    !nameOK(name) ||
    !tape ||
    !/^[A-Za-z0-9_-]{360}$/.test(tape)
  )
    throw Error('Invalid link')
  const map = course(+id, +version),
    s = start(map)
  const bits = atob(tape.replaceAll('-', '+').replaceAll('_', '/'))
  for (let t = 0; t < END; t++) {
    const change = bits.charCodeAt(t >> 3) & (1 << (t & 7))
    if (change && s.ended) throw Error('Moves after finish')
    tick(s, change ? !s.held : s.held)
  }
  return { map, name, moves: new Set(s.moves), score: points(s), ticks: s.t }
}
