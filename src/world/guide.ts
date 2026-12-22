import { destination, neighbours } from '../journey'

export const width = 360,
  height = 400
export function point(id: number) {
  return { x: ((id % 3) - 1) * width, y: (Math.floor(id / 3) - 2) * height }
}
export function route(from: number, to: number) {
  const todo = [[from]],
    seen = new Set([from])
  while (todo.length) {
    const path = todo.shift()!
    const end = path.at(-1)!
    if (end === to) return path.slice(1)
    for (const next of neighbours(end))
      if (!seen.has(next)) {
        seen.add(next)
        todo.push([...path, next])
      }
  }
  return []
}
const themes = [
  [
    'Campus Green',
    'Clock Hall',
    'Reading Room',
    'Varsity Café',
    'Rowing Club',
    '#b4df8b',
    '#58ae62',
    '#27785c',
    '#ed7153',
    '#ffd389',
  ],
  [
    'Baobab Bay',
    'Harbour Light',
    'Sailmakers',
    'Coconut Bar',
    'Dhow Wharf',
    '#ffdf9a',
    '#7fc052',
    '#398565',
    '#e35c3d',
    '#ffefd0',
  ],
  [
    'Willow Woods',
    'Willow Mill',
    'Tree Library',
    'Moss Kitchen',
    'Fern Bank',
    '#91cd83',
    '#3ca573',
    '#177565',
    '#be7250',
    '#ffdd9e',
  ],
  [
    'Coral Cove',
    'Shell Light',
    'Reef Lookout',
    'Coral Shack',
    'Shell Beach',
    '#ffe2aa',
    '#58c990',
    '#1f9e90',
    '#f2757a',
    '#fff3d3',
  ],
  [
    'Amber Valley',
    'Cider Mill',
    'Orchard House',
    'Apple Cart',
    'Copper Ford',
    '#efc777',
    '#ee8933',
    '#ad5632',
    '#a84938',
    '#ffd793',
  ],
  [
    'Snowbell Peak',
    'Summit Lodge',
    'Ice Observatory',
    'Cocoa Hut',
    'Blue Lake',
    '#e9f7fc',
    '#58ad9b',
    '#428697',
    '#7187ce',
    '#c3d4fa',
  ],
  [
    'Cloudhaven',
    'Cloud Station',
    'Sky Library',
    'Sunrise Bakery',
    'Mist Falls',
    '#c8ebef',
    '#90acd9',
    '#7775c3',
    '#e6796d',
    '#ffdd99',
  ],
  [
    'Moonflower Isle',
    'Moon Temple',
    'Lunar Archive',
    'Violet Tea',
    'Mirror Pool',
    '#ad99de',
    '#7764bb',
    '#54378a',
    '#58458d',
    '#ffc8ab',
  ],
  [
    'Koi Garden',
    'Sakura Pagoda',
    'Bamboo Shrine',
    'Matcha House',
    'Koi Bridge',
    '#b7df9a',
    '#ffadbb',
    '#dc6892',
    '#364d66',
    '#e9563f',
  ],
  [
    'Neon Crossing',
    'Midnight Line',
    'Signal Tower',
    'Ramen Alley',
    'Canal Arcade',
    '#9296bd',
    '#5cd8c7',
    '#396a8b',
    '#5264a3',
    '#ffd076',
  ],
] as const
export function guide(island: number) {
  const { biome, name } = destination(island)
  const [, heart, library, cafe, water, lawn, leaf, shade, roof, wall] = themes[biome]!
  // Rotate attractions between numbered islands without changing saved stop IDs.
  const stops = [
    ['Hilltop Post', 'Send a note to a friend you haven’t seen this week.', 'chats'],
    [
      library,
      'Put your phone down for five minutes. Your circle earns two sparks when you collect.',
      'focus',
    ],
    [
      'Windmill Rise',
      'A breeze spins the sails. Take a short walk outside to power the next crossing.',
      'walk',
    ],
    ['Lantern Row', 'The lanterns are best after sunset. Try the other time of day.', 'light'],
    [cafe, 'Got a break between classes? Tell your friends when you’re free.', 'status'],
    [
      'Outfit Studio',
      'Every kilometre you record is a kilometre you can spend on accessories.',
      'shop',
    ],
    [
      'Guest House',
      'A spare key hangs by the door. Invite someone to your private circle.',
      'profile',
    ],
    [
      heart,
      'Follow the paths to stamp your passport. Your pal moves here without using GPS.',
      'atlas',
    ],
    [water, 'Follow the water to the footbridge, or take a quiet break here.', 'focus'],
    ['Garden Market', 'An afternoon off? Pick a real meeting spot for your circle.', 'status'],
    ['Ferry Steps', 'Your circle opens new shores together. Pick your next destination.', 'atlas'],
    ['Signal House', 'Invite a friend for a real walk. Both of you can record it.', 'chats'],
    ['Print Workshop', 'Look back at your walks and choose a goal for the week.', 'stats'],
    ['South Gate', 'The path continues outside. Every 100 m you record earns a spark.', 'walk'],
    ['Sunset Terrace', 'Watch the lights come on over the rooftops.', 'light'],
  ] as const
  return {
    name,
    biome,
    lawn,
    leaf,
    shade,
    roof,
    wall,
    stops: stops.map(
      (_, i) =>
        stops[
          i === 7
            ? 7
            : (7 + (((i - 7) * (island > 9 ? [1, 2, 4, 7][island % 4]! : 1) + 150) % 15)) % 15
        ]!,
    ),
  }
}
