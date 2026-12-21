// A circle owns its discoveries. Each member can revisit any one of them independently.
export const routes = [
  {
    name: 'Campus Green',
    at: 0,
    story: 'A tiny boat is waiting at the lake. Give it a spark to reach the first island.',
  },
  {
    name: 'Baobab Bay',
    at: 1,
    story:
      'The old baobabs are full of sleeping birds. Light the harbour so they can find their way home.',
  },
  {
    name: 'Koi Garden',
    biome: 8,
    at: 3,
    story:
      'A red bridge links the temple to a quiet pond. Sit with the koi for a moment as the cherry blossoms fall.',
  },
  {
    name: 'Willow Woods',
    at: 8,
    biome: 2,
    story: 'A little mill turns under the willows. The baker needs a breeze for the morning bread.',
  },
  {
    name: 'Neon Crossing',
    biome: 9,
    at: 14,
    story: 'The last train glides past the lanterns. Switch to night to see the streets glow.',
  },
  {
    name: 'Coral Cove',
    biome: 3,
    at: 24,
    story: 'A reef of pink shells hides a pearl. Follow the bubbles to the diving tower.',
  },
  {
    name: 'Amber Valley',
    biome: 4,
    at: 50,
    story: 'The orchards are ripe. Bring the windmill to life for the harvest feast.',
  },
  {
    name: 'Snowbell Peak',
    biome: 5,
    at: 90,
    story: 'The snow has muffled every sound. Wake the bells on the hill.',
  },
  {
    name: 'Cloudhaven',
    biome: 6,
    at: 150,
    story: 'A sky sailor has lost the wind. Help the balloons drift above the clouds.',
  },
  {
    name: 'Moonflower Isle',
    biome: 7,
    at: 240,
    story: 'A flower opens once in a blue moon. Its seeds point to islands beyond the chart.',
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
  return { name, biome, at: routes[last]!.at + n * interval, story: routes[template]!.story }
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
