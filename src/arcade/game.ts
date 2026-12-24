// Coordinates are device independent. Flight, aiming, scoring and replays all use this simulation.
export const W = 340,
  H = 480,
  edge = 21
export type Point = { x: number; y: number }
export const point = (x: number, y: number) => ({ x, y })
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
export const worlds = [1, 2, 7, 4]
export const names = ['Baobab Bay', 'Koi Garden', 'Snowbell Peak', 'Neon Crossing']
export const chapters = [
  ['First light', 'The squall scattered our mail. Bring the lighthouse keeper three letters.'],
  ['Across the bay', 'The keeper found a sketch of a bridge. One corner is missing.'],
  ['Last boat', 'A pink petal fell from the envelope. The post boat turns east.'],
  ['Petal current', 'Priya is waiting at the bridge. She has a clue about the missing post.'],
  ['Lily lane', 'The lilies are in bloom. Bounce off a pad to turn a corner.'],
  ['Paper cranes', 'Three paper cranes point north. Someone is writing from the snow.'],
  ['Cold snap', 'The ink is frozen. Gather the pieces before the wind picks up.'],
  ['Ice garden', 'The old keeper’s son drew these lights. He wants to come home.'],
  ['Northern lights', 'A train ticket to Neon Crossing was hiding under the stamp.'],
  ['Night shift', 'The last train is leaving. Find the letters under the city lights.'],
  ['After hours', 'The ticket is for two. The keeper has been waiting for this trip.'],
  ['Homebound', 'The last letters hold a promise. Bring them together for the reunion.'],
] as const
export const letters = [
  'Someone drew a bridge on the back. I haven’t crossed it since my boy left home.',
  'That’s his drawing! He always leaves a tiny sun in the corner.',
  'Follow the pink petals, Pal. Priya folds the post at Koi Garden.',
  'He came this way, looking for the first snow of the year.',
  'He left us a trail of paper cranes, one at every bend.',
  'The last crane has a return address. Snowbell Peak, cabin seven.',
  'I kept writing home, but the wind carried every letter away.',
  'Those are the lights from my dad’s tower. I drew them from memory.',
  'I’ve saved two seats on the night train. Will you meet me there?',
  'I see his old green cap on the platform. He still wears it!',
  'Take these last three letters to the pier. I’ll follow the light.',
  'The keeper lit the whole bay when we sailed in. Thanks for bringing me home.',
]
export type Pad = Point & { r: number }
export type Lake = { start: Point; pads: Pad[]; length: number }
export type Course = Lake & {
  index: number
  island: number
  angle: number
  mail: Point[]
  gold: Point
}
export type FlightPoint = Point & { d: number; bank?: boolean }
export function trace(lake: Lake, angle: number) {
  const rad = (angle * Math.PI) / 1800
  let dx = Math.sin(rad),
    dy = -Math.cos(rad),
    x = lake.start.x,
    y = lake.start.y,
    d = 0
  const line: FlightPoint[] = [{ x, y, d }]
  for (let i = 0; i < 7 && d < lake.length; i++) {
    const tx = Math.abs(dx) < 1e-9 ? Infinity : ((dx > 0 ? W - edge : edge) - x) / dx
    const ty = Math.abs(dy) < 1e-9 ? Infinity : ((dy > 0 ? H - edge : edge) - y) / dy
    let t = Math.min(tx, ty, lake.length - d),
      pad: Pad | undefined
    for (const p of lake.pads) {
      const ax = x - p.x,
        ay = y - p.y,
        b = ax * dx + ay * dy,
        c = ax * ax + ay * ay - (p.r + 14) ** 2,
        disc = b * b - c
      if (b < 0 && disc > 0) {
        const impact = -b - Math.sqrt(disc)
        if (impact > 0.00001 && impact < t) {
          t = impact
          pad = p
        }
      }
    }
    x += dx * t
    y += dy * t
    d += t
    line.push({ x, y, d, bank: d < lake.length - 0.001 })
    if (pad) {
      const nx = (x - pad.x) / (pad.r + 14),
        ny = (y - pad.y) / (pad.r + 14)
      const k = 2 * (dx * nx + dy * ny)
      dx -= k * nx
      dy -= k * ny
    } else {
      if (Math.abs(t - tx) < 1e-6) dx = -dx
      if (Math.abs(t - ty) < 1e-6) dy = -dy
    }
  }
  return line
}
export function at(line: FlightPoint[], d: number) {
  const i = line.findIndex((p) => p.d >= d)
  if (i < 0) return line[line.length - 1]!
  if (!i) return line[0]!
  const a = line[i - 1]!,
    b = line[i]!,
    t = (d - a.d) / (b.d - a.d)
  return point(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)
}
function hit(path: FlightPoint[], p: Point, r: number) {
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1]!,
      b = path[i]!,
      dx = b.x - a.x,
      dy = b.y - a.y
    const t = Math.max(
      0,
      Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)),
    )
    const delta = distance(point(a.x + dx * t, a.y + dy * t), p)
    if (delta <= r) return { d: a.d + (b.d - a.d) * t, delta }
  }
  return { d: Infinity, delta: r }
}
export function shoot(l: Course, angle: number) {
  const line = trace(l, angle),
    mail = l.mail.map((p) => hit(line, p, 33)),
    gold = hit(line, l.gold, 26)
  const last = Math.max(...mail.map((a) => a.d)),
    won = Number.isFinite(last),
    end = won ? last : line[line.length - 1]!.d
  const stamp = gold.d <= end
  const banks = line.filter((a) => a.bank && a.d < end).length
  const accuracy = mail.reduce((n, h) => n + Math.round(100 * (1 - h.delta / 33)), 0)
  return {
    line,
    mail,
    stamp,
    gold,
    won,
    end,
    banks,
    score: won ? 600 + accuracy + (stamp ? 300 : 0) : 0,
  }
}
// Routes are authored as bank shots. Place pickups along each route far enough apart for thumb play.
const layouts: [number, number, number, number, number[], number[][]][] = [
  [170, 420, 0, 490, [95, 178, 265, 358], []],
  [75, 407, -424, 550, [131, 237, 348, 469], []],
  [266, 420, -206, 705, [116, 246, 394, 568], []],
  [85, 370, 276, 768, [127, 269, 431, 622], [[114, 137]]],
  [98, 412, 196, 770, [79, 203, 338, 487], [[176, 144]]],
  [
    256,
    408,
    -352,
    880,
    [110, 282, 469, 677],
    [
      [83, 204],
      [213, 105],
    ],
  ],
  [
    70,
    416,
    132,
    940,
    [101, 269, 455, 662],
    [
      [186, 212],
      [264, 373],
    ],
  ],
  [
    175,
    382,
    -54,
    960,
    [120, 307, 512, 739],
    [
      [200, 171],
      [91, 284],
    ],
  ],
  [
    69,
    402,
    660,
    1090,
    [127, 325, 542, 782],
    [
      [161, 150],
      [283, 331],
    ],
  ],
  [
    237,
    407,
    -366,
    1090,
    [240, 437, 643, 867],
    [
      [122, 148],
      [241, 257],
    ],
  ],
  [
    96,
    421,
    -212,
    1150,
    [139, 355, 591, 852],
    [
      [247, 121],
      [92, 203],
      [169, 314],
    ],
  ],
  [
    170,
    404,
    -544,
    1260,
    [133, 358, 608, 888],
    [
      [103, 122],
      [247, 181],
      [123, 293],
    ],
  ],
]
export function course(index: number): Course {
  const [x, y, angle, length, ds, raw] = layouts[index]!
  const lake = {
    start: point(x, y),
    length,
    pads: raw.map(([a, b]) => ({ ...point(a!, b!), r: 29 })),
  }
  const path = trace(lake, angle)
  const marks = ds.map((d) => at(path, d))
  const gold = marks.splice(2, 1)[0]!
  return { ...lake, index, island: Math.floor(index / 3), angle, mail: marks, gold }
}
export const levels = layouts.map((_, i) => course(i))

export const today = () => Math.floor(Date.now() / 86400000)
export function daily(day: number, round = 0) {
  const choices = [
    [1, 2],
    [2, 3],
    [4, 5],
    [5, 6],
    [7, 8],
    [9, 10],
    [11, 11],
  ]
  const level = levels[choices[round]![Math.floor(day / 2 ** round) % 2]!]!
  day += round * 19
  const flip = Math.floor(day / 11) % 2
  const mirror = (p: Point) => point(flip ? W - p.x : p.x, p.y)
  const angle = flip ? -level.angle : level.angle
  // Shift the prizes along the same proven route each morning.
  const line = trace(level, level.angle)
  const offset = (day % 15) - 7
  const ds = layouts[level.index]![4]
  const targets = ds.map((d) => mirror(at(line, d + offset)))
  return {
    ...level,
    start: mirror(level.start),
    angle,
    mail: [targets[0]!, targets[1]!, targets[3]!],
    gold: targets[2]!,
    pads: level.pads.map((p) => ({ ...mirror(p), r: p.r })),
  }
}

// Round numbers are derived from successful deliveries, never from the client clock.
export function cup(day: number, shots: number[]) {
  let lives = 3,
    chain = 0,
    points = 0,
    restored = 0
  const wins: number[] = []
  for (const a of shots) {
    if (lives === 0 || wins.length === 7 || !valid(a)) throw Error('Invalid cup run')
    const shot = shoot(daily(day, wins.length), a)
    if (!shot.won) {
      lives--
      chain = 0
      continue
    }
    wins.push(a)
    points += shot.score
    chain = shot.stamp ? chain + 1 : 0
    if (chain === 3) {
      if (lives < 3) {
        lives++
        restored++
      }
      chain = 0
    }
  }
  return { wins, points, lives, chain, restored, done: !lives || wins.length === 7 }
}
export const valid = (a: unknown): a is number =>
  typeof a === 'number' && Number.isInteger(a) && Math.abs(a) <= 1800
export const periods = ['Story', 'Today', '7 days', '30 days', 'Year']
export type Progress = {
  day: number
  story: number[]
  today: number
  best: number
  clears: number
  listed: boolean
}
export type Player = { id: number; name: string; face: number; gear: number; wear: number }
export type Entry = Player & { place: number; total: number }
export type Board = { rows: Entry[]; me?: Entry; gap?: number; above?: string; day: number }
export type Replay = { story: number[]; daily: number[]; day: number }
export const tally = (angles: number[]) =>
  angles.reduce((n, a, i) => n + shoot(levels[i]!, a).score, 0)
export function trophies(p: Progress) {
  const results = p.story.map((a, i) => shoot(levels[i]!, a))
  const stars = results.filter((s) => s.stamp).length
  const banks = results.reduce((sum, r) => sum + r.banks, 0)
  const perfect = results.filter((s) => s.score === 1200).length
  return [
    ['First class', 'Deliver your first letter bundle', p.story.length, 1, 2],
    ['Skipping stones', 'Bank 5 times across your best shots', banks, 5, 1],
    ['Petal post', 'Complete Koi Garden', p.story.length, 6, 3],
    ['Star catcher', 'Collect 9 story stars', stars, 9, 7],
    ['Bullseye', 'Make 3 perfect deliveries', perfect, 3, 4],
    ['Home again', 'Finish all four islands', p.story.length, 12, 8],
    ['Cup rookie', 'Score 3,000 in one Daily Cup', p.best, 3000, 0],
    ['Seven seas', 'Finish all 7 cup routes', p.clears, 1, 5],
    ['High tide', 'Score 8,000 in one Daily Cup', p.best, 8000, 6],
  ] as const
}
