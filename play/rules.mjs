// All positions use ticks and integer tenths of a pixel. Identical in browsers and Node.
export const END = 1200,
  STEP = 74,
  FIRST = 92,
  SLOTS = 15,
  SPEED = 3.25
export const stages = [
  ['Palm Pier', '..c...c...c....'],
  ['Crab Club', '.c..p...c..p...'],
  ['Tide Pools', '..g..c.g...pc..'],
  ['Coconut Cove', '.p.c..g.c.p..g.'],
  ['Sunset Market', '..b..c..b.p..g.'],
  ['Mango Express', '.pg..b..cp..gb.'],
  ['Kite Parade', '..d.gc..b.dp..c'],
  ['Honey Heights', '.gd.b.pc..bd.g.'],
  ['Moonrise', '..t..pd.t.cg..b'],
  ['Jelly Junction', '.tc.b.dgpt..gb.'],
  ['Midnight Dash', 't.bd.gpc.tb.dgp'],
  ['Star Summit', 'ctpgdbgtcpbdgtc'],
]
export const traps = { c: 'Crab', p: 'Spikes', g: 'Gap', b: 'Puffer', d: 'Drone', t: 'Totem' }
export const dayId = (now = Date.now()) => Math.floor(now / 86400000)
export function pattern(level) {
  if (Number.isInteger(level) && level >= 0 && level < stages.length) return stages[level][1]
  if (!Number.isInteger(level) || level < 19000 || level > 90000) throw Error('Unknown course')
  let seed = level
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  return Array.from({ length: SLOTS }, (_, i) =>
    i % 4 === 1 ? '.' : 'ccgpdbt'[Math.floor(rnd() * 7)],
  ).join('')
}
export const slotTick = (i) => FIRST + i * STEP
export function nameOK(s) {
  return (
    typeof s === 'string' && /^[\p{L}\p{N} _-]{1,12}$/u.test(s) && s === s.trim() && s.length > 0
  )
}
export function course(level, added = []) {
  const tiles = pattern(level).split(''),
    authors = []
  if (!Array.isArray(added) || added.length > SLOTS) throw Error('Too many traps')
  for (const trap of added) {
    if (!Array.isArray(trap) || trap.length !== 3) throw Error('Bad trap')
    const [i, k, n] = trap
    if (
      !Number.isInteger(i) ||
      tiles[i] !== '.' ||
      typeof k !== 'string' ||
      !Object.hasOwn(traps, k) ||
      !nameOK(n)
    )
      throw Error('Bad placement')
    tiles[i] = k
    authors[i] = n
  }
  const gems = []
  tiles.forEach((k, i) => {
    const high = k === 't' || k === 'b'
    const ys =
      k === 'd'
        ? [17, 17, 17]
        : k === '.'
          ? i % 3 === 0
            ? [50, 98, 50]
            : [17, 17, 17]
          : high
            ? [92, 161, 118]
            : [65, 102, 65]
    ys.forEach((y, j) => gems.push({ tick: slotTick(i) + (j - 1) * 12, y, star: j === 1 }))
  })
  return {
    level,
    tiles,
    authors,
    gems,
    added,
    theme: level >= 19000 ? level % 3 : Math.floor(level / 4),
  }
}
export function start(c) {
  return {
    c,
    tick: 0,
    y: 0,
    v: 0,
    jumps: 0,
    combo: 0,
    peak: 0,
    points: 0,
    stars: 0,
    hits: new Set(),
    taps: [],
    dead: false,
    won: false,
  }
}
export const puffer = (t) => 25 + Math.round(49 * Math.abs(Math.sin(t * 0.055)))
export function step(s, jump = false) {
  if (s.dead || s.won) return
  if (jump && s.jumps < 2) {
    s.taps.push(s.tick)
    s.v = 94
    s.jumps++
  }
  s.tick++
  s.y += s.v
  s.v -= 5
  if (s.y <= 0) {
    s.v = s.y = s.jumps = 0
  }
  const y = s.y / 10,
    t = s.tick,
    i = Math.round((t - FIRST) / STEP),
    k = s.c.tiles[i],
    dx = Math.abs(t - slotTick(i)) * SPEED
  if (k && k !== '.') {
    const hit =
      k === 'c'
        ? dx < 23 && y < 26
        : k === 'g'
          ? dx < 34 && y === 0
          : k === 'p'
            ? dx < 25 && y < 30
            : k === 't'
              ? dx < 22 && y < 99
              : k === 'd'
                ? dx < 24 && y + 28 > 60 && y < 90
                : dx < 25 && Math.abs(y + 14 - puffer(t)) < 27
    if (hit) {
      s.dead = true
      s.cause = i
      return
    }
  }
  for (let j = Math.max(0, i * 3); j < Math.min(s.c.gems.length, i * 3 + 3); j++) {
    const g = s.c.gems[j],
      d = t - g.tick
    if (s.hits.has(j)) continue
    if (d === 8) {
      s.combo = 0
      continue
    }
    if (Math.abs(d) <= 7 && (d * SPEED) ** 2 + (y + 17 - g.y) ** 2 <= 23 ** 2) {
      s.hits.add(j)
      s.combo++
      s.peak = Math.max(s.peak, s.combo)
      if (g.star) s.stars++
      s.points += (g.star ? 50 : 10) + Math.min(s.combo - 1, 10) * 2
    }
  }
  if (t === END) {
    s.won = true
    s.points += 500
  }
}
export function replay(c, taps, finish = true) {
  if (
    !Array.isArray(taps) ||
    taps.length > 80 ||
    taps.some((t, i) => !Number.isInteger(t) || t < 0 || t >= END || (i && t <= taps[i - 1]))
  )
    throw Error('Invalid replay')
  const s = start(c)
  while (!s.dead && !s.won) step(s, s.tick === taps[s.taps.length])
  if (finish && (!s.won || s.taps.length !== taps.length)) throw Error('Incomplete replay')
  return s
}
export function unpack(data) {
  if (!Array.isArray(data) || data.length !== 5 || data[0] !== 1 || !nameOK(data[3]))
    throw Error('Invalid link')
  const [, level, added, by, taps] = data,
    c = course(level, added)
  return { c, by, taps, score: replay(c, taps).points }
}
export function encode(c, by, taps) {
  const data = [1, c.level, c.added, by, taps]
  unpack(data)
  return btoa(
    Array.from(new TextEncoder().encode(JSON.stringify(data)), (b) => String.fromCharCode(b)).join(
      '',
    ),
  )
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '')
}
export function decode(code) {
  if (!code || code.length > 2400) throw Error('Invalid link')
  return unpack(
    JSON.parse(
      new TextDecoder().decode(
        Uint8Array.from(atob(code.replaceAll('-', '+').replaceAll('_', '/')), (c) =>
          c.charCodeAt(0),
        ),
      ),
    ),
  )
}
