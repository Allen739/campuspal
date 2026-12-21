export const places = [
  'Library',
  'Café',
  'Lake',
  'Sports field',
  'Main gate',
  'Gardens',
  'Study hall',
  'Quad',
]
export const awards = [
  ['Slow and steady', 'Finish your first 100 m.'],
  ['Long way home', 'Walk 2 km in one outing.'],
  ['Early bird', 'Out of the door before eight.'],
  ['First steps', 'Your very first walk with somebody.'],
  ['Regular route', 'Finish five walks.'],
  ['Century club', 'Walk 100 km in total.'],
  ['On a roll', 'Walk on three different days.'],
  ['After dark', 'Set off after the streetlights come on.'],
  ['Better together', 'Walk with three different friends.'],
] as const
export const products = ['Bow tie', 'Shades', 'Headphones', 'Heart glasses', 'Star glasses']
export const costs = [2000, 3000, 14000, 5000, 8000]
export const periods = ['Week', 'Month', 'Year']
export const activities = ['Walk', 'Lunch', 'Study', 'Coffee'] as const
export const windows = [15, 30, 60, 120]
export type Pin = { latitude: number; longitude: number }
export type Person = {
  id: number
  name: string
  activity: number
  face: number
  place: number
  until: number
  wear: number
  gear: number
  distances: number[]
}
export type Message = {
  id: number
  src: number
  dst: number
  kind: 'gift' | 'text' | 'badge' | 'invite' | 'photo' | 'wave'
  body: string
  at: number
  seen: number
  accepted: number
  activity: number
  pin: Pin | null
  closed: number
  heart: number
  quote: string | null
  note: string
  expires: number
}
export type Snapshot = {
  id: number
  revision: string
  typing: number[]
  goal: number
  days: { localday: number; meters: number; seconds: number; walks: number }[]
  code: string
  circle: string
  people: Person[]
  messages: Message[]
  owned: number[]
  balance: number
  earned: number[]
  progress: number[]
  history: { at: number; meters: number; seconds: number; buddy: string | null }[]
  walking: number
}
export function km(m: number) {
  return (m / 1000).toFixed(1) + ' km'
}
export function distance(m: number) {
  return m < 1000 ? Math.round(m) + ' m' : km(m)
}
export function ordinal(n: number) {
  return n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th')
}
export type Point = { latitude: number; longitude: number; accuracy: number | null; time: number }
export function segment(a: Point, b: Point) {
  const rad = Math.PI / 180
  const h =
    Math.sin(((a.latitude - b.latitude) * rad) / 2) ** 2 +
    Math.cos(a.latitude * rad) *
      Math.cos(b.latitude * rad) *
      Math.sin(((a.longitude - b.longitude) * rad) / 2) ** 2
  const m = 12742000 * Math.asin(Math.min(1, Math.sqrt(h)))
  const sec = (b.time - a.time) / 1000
  if (sec <= 0 || sec > 60 || m / sec > 3.8 || Math.max(a.accuracy ?? 99, b.accuracy ?? 99) > 30)
    return -1
  return m < Math.max(5, Math.min(12, (b.accuracy ?? 0) * 0.55)) ? 0 : m
}
