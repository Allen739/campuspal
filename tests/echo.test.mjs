import { test } from 'node:test'
import assert from 'node:assert/strict'
import { create, locked, take, length, challenge, invite } from '../play/echo.mjs'
test('a trio rewards varied choices, resets on a repeat or lap boundary', () => {
  const r = create(99)
  const color = (n) => take(r, r.gates[r.tape.length % length].indexOf(n))
  assert.equal(color(1), 1)
  assert.equal(color(2), 2)
  assert.equal(color(2), 2)
  assert.equal(color(5), 5)
  assert.equal(color(1), 13)
  assert.deepEqual(r.chain, [])
  for (let i = 5; i < length; i++) color(1)
  assert.deepEqual(r.chain, [])
})
test('a collision does not advance the route and a steal opens a second final choice once', () => {
  const r = create(198)
  for (let i = 0; i < length; i++) take(r, 0)
  const previous = structuredClone(r)
  assert.equal(take(r, 0), 0)
  assert.deepEqual(r, previous)
  assert.ok(take(r, 0, true))
  assert.equal(take(r, 0, true), 0)
  for (let i = 1; i < length; i++) take(r, 1)
  assert.equal(locked(r, 0, 1), false)
  assert.equal(locked(r, 0, 2), false)
  assert.equal(locked(r, 1, 1), true)
  assert.equal(locked(r, 1, 2), false)
})
test('replay scores and inherited blocks agree across seeds and legal routes', () => {
  for (let n = 1; n <= 200; n++) {
    const r = create(n)
    for (let i = 0; i < length * 3; i++) {
      const k = i % length
      const lane =
        [0, 1, 2].find((l) => r.gates[k][l] === 5 && r.steal) ??
        [2, 1, 0].find((l) => !locked(r, k, l))
      assert.ok(take(r, lane, true))
    }
    const friend = invite(challenge(r, 'Mañgo'))
    assert.equal(friend.target, r.score)
    const copy = create(friend.seed)
    for (const c of friend.first) take(copy, +c)
    assert.deepEqual(copy.gates, r.gates)
    for (let i = 0; i < length; i++) assert.ok(locked(copy, i, +r.tape[i]))
    assert.throws(() => take(r, 0))
  }
})
test('reject malformed or impossible tapes, invalid seeds, and names containing markup', () => {
  for (const code of [
    '%',
    'X.1.222',
    'X.1.' + '0'.repeat(27),
    '%3Cimg%3E.5.' + '012'.repeat(9),
    'X.1.' + '9'.repeat(27),
    'X.4294967296.' + '0'.repeat(27),
  ])
    assert.throws(() => invite(code))
  assert.throws(() => challenge(create(1), 'Mango'))
})
