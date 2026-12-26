import { nameOK } from './rules.mjs'
export const comboBonus = 12
export const length = 9
export const multipliers = [1, 2, 4]
export const beats = [1.56, 1.32, 1.1]

// Each ring has three treasures. A route is an ordered list of lane choices.
// A repeated choice spends the one steal. An illegal hit never advances the tape.
export function create(seed) {
  if (!Number.isInteger(seed) || seed < 1 || seed > 0xffffffff) throw Error('Invalid island')
  let n = seed
  const rand = () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0
    return n / 4294967296
  }
  const gates = Array.from({ length }, () => {
    const a = [1, 2, 5]
    for (let i = 2; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  })
  return { seed, gates, tape: '', score: 0, steal: true, chain: /** @type {number[]} */ ([]) }
}
export function locked(run, gate, lane) {
  for (let i = gate; i < run.tape.length; i += length) if (+run.tape[i] === lane) return true
  return false
}
export function take(run, lane, armed = false) {
  if (!Number.isInteger(lane) || lane < 0 || lane > 2 || run.tape.length >= 3 * length)
    throw Error('Invalid move')
  const i = run.tape.length % length,
    lap = Math.floor(run.tape.length / length)
  const steal = locked(run, i, lane)
  if (steal && !(run.steal && armed)) return 0
  if (steal) run.steal = false
  const color = run.gates[i][lane]
  if (run.chain.includes(color)) run.chain.length = 0
  run.chain.push(color)
  const combo = run.chain.length === 3
  const points = color * multipliers[lap] + (combo ? comboBonus : 0)
  if (combo || i === length - 1) run.chain.length = 0
  run.tape += lane
  run.score += points
  return points
}
export function invite(code) {
  if (typeof code !== 'string' || code.length > 300) throw Error('Invalid challenge')
  const [by, id, tape, ...rest] = code.split('.')
  const name = decodeURIComponent(by)
  if (
    rest.length ||
    !nameOK(name) ||
    !/^\d{1,10}$/.test(id) ||
    !/^[012]+$/.test(tape) ||
    tape.length !== 3 * length
  )
    throw Error('Invalid route')
  const run = create(+id)
  for (const lane of tape) if (!take(run, +lane, true)) throw Error('Impossible route')
  return { name, seed: +id, target: run.score, first: tape.slice(0, length) }
}
export function challenge(run, name) {
  const code = [encodeURIComponent(name), run.seed, run.tape].join('.')
  invite(code)
  return code
}
