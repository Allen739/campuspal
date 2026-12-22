// A circle owns its discoveries. Each member can revisit any one of them independently.
export const routes = [
  {
    name: 'Campus Green',
    at: 0,
    story:
      'A boat waits on the campus lake. Take a 15-second breather or walk 100 m to set sail with your circle.',
  },
  {
    name: 'Baobab Bay',
    at: 1,
    story:
      'The lighthouse keeper left you the keys. Paint your cottage while the boat rocks by the pier.',
  },
  {
    name: 'Koi Garden',
    biome: 8,
    at: 3,
    story:
      'Two koi circle the bridge. Take a quiet minute at the pagoda while the cherry blossoms fall.',
  },
  {
    name: 'Willow Woods',
    at: 8,
    biome: 2,
    story:
      'The mill is open for breakfast. Meet your pals by the willows before the last train leaves.',
  },
  {
    name: 'Neon Crossing',
    biome: 9,
    at: 14,
    story:
      'Catch the train as it slips past the tower. Switch to night to see the shopfronts glow.',
  },
  {
    name: 'Coral Cove',
    biome: 3,
    at: 24,
    story:
      'A flower taller than your cottage rises above the reef. Follow the sandy trail to its petals.',
  },
  {
    name: 'Amber Valley',
    biome: 4,
    at: 50,
    story:
      'The orchard is heavy with fruit. Take the long way past the mill before the snow rolls in.',
  },
  {
    name: 'Snowbell Peak',
    biome: 5,
    at: 90,
    story:
      'The pines are wearing snow caps. Through the trees, you can just see the next island above the clouds.',
  },
  {
    name: 'Cloudhaven',
    biome: 6,
    at: 150,
    story:
      'The balloon is ready to lift off. Look down for a violet shore and a single giant flower.',
  },
  {
    name: 'Moonflower Isle',
    biome: 7,
    at: 240,
    story:
      'A moonflower marks the edge of the chart. Every 60 sparks takes your circle to another island.',
  },
]
const last = routes.length - 1
const interval = 60
export function frontier(sparks: number) {
  if (sparks >= routes[last]!.at) return last + Math.floor((sparks - routes[last]!.at) / interval)
  return routes.findIndex((r) => r.at > sparks) - 1
}
export function destination(index: number) {
  const route = routes[index]
  if (route) return { ...route, biome: route.biome ?? index }
  const n = index - last
  // Stable per index, even after a restart or a change of device.
  const template = 1 + ((n * 5) % last)
  const biome = routes[template]!.biome ?? template
  const name =
    ['', 'Mango', 'Fern', 'Pearl', 'Honey', 'Frost', 'Nimbus', 'Star', 'Sakura', 'Metro'][biome] +
    ' Isle ' +
    n
  return {
    name,
    biome,
    at: routes[last]!.at + n * interval,
    story:
      'Your circle reached island ' +
      n +
      ' beyond the chart. Keep walking or focusing together to discover the next shore.',
  }
}
export function voyage(sparks: number) {
  const level = frontier(sparks)
  const here = destination(level),
    next = destination(level + 1)
  return {
    level,
    here,
    next,
    left: next.at - sparks,
    fraction: (sparks - here.at) / (next.at - here.at),
  }
}
export const sessions = [
  { seconds: 15, reward: 1 },
  { seconds: 300, reward: 2 },
  { seconds: 900, reward: 6 },
  { seconds: 1500, reward: 10 },
]
export const roofs = ['#ff785f', '#6399ff', '#a884ff', '#40ba92', '#f9ac32']
export type Journey = {
  delivery?: { day: number; pieces: number }
  trail?: Trail
  total: number
  meters: number
  focus: number
  started: number
  length: number
  island: number
  roof: number
  now: number
  receivedAt?: number
}

// A trail is a private virtual trip. It never changes a meeting pin or GPS credit.
export const homeStop = 7
export const stopCount = 15
export type Trail = { spot: number; stamps: number }
export function neighbours(spot: number) {
  return [spot - 3, spot + 1, spot + 3, spot - 1].filter(
    (n) =>
      n >= 0 &&
      n < stopCount &&
      (Math.abs(n - spot) === 3 || Math.floor(n / 3) === Math.floor(spot / 3)),
  )
}
export function stampCount(mask: number) {
  let total = 0
  for (let n = mask; n; n >>>= 1) total += n & 1
  return total
}
export function trailhead(trail?: Trail) {
  return trail ?? { spot: homeStop, stamps: 0 }
}

// The whole circle gets the same three destinations each UTC day, across time zones.
export function deliveryRoute(island: number, day: number) {
  const n = (((day + island * 31) % 14) + 14) % 14
  return [n, (n + 5) % 14, (n + 10) % 14].map((i) => (i >= homeStop ? i + 1 : i))
}
