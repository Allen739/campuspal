import test from 'node:test'
import assert from 'node:assert/strict'
import { course, start, tick, ready, attack, END } from '../play/flight.mjs'
import { light } from '../play/coast.mjs'
import { pose, landing } from '../play/rig.mjs'

test('the lighthouse stays in the storm until Mango escapes', () => {
  for (let t = 0; t <= END; t++) {
    const sky = light({ t, armor: 1, strike: 900 })
    assert.ok(sky.every((v) => v >= 0 && v <= 1))
    assert.ok(Math.abs(sky.reduce((a, b) => a + b) - 1) < 1e-9)
    if (t > 851) assert.deepEqual(sky, [0, 0, 1, 0])
  }
  for (const strike of [1764, 2040]) {
    const at = (age) => light({ t: strike + age, strike, armor: 0 })
    assert.equal(at(0)[3], 0)
    assert.equal(at(41)[3], 0.5)
    assert.equal(at(77)[3], 1)
  }
})

test('both counters read differently, with no change to a replay', () => {
  const s = start(course(17)),
    twin = start(course(17))
  const counters = new Map()
  while (!s.ended) {
    const wave = attack(s)
    const held = wave && wave.left <= 30 ? wave.brace : !ready(s)
    tick(s, held)
    tick(twin, held)
    const r = pose(s, true)
    assert.ok(r.key.every(Number.isFinite))
    assert.equal(r.grip, s.hook >= 0)
    assert.equal(pose(s, false).spin, 0)
    if (s.t - s.strike === 8) counters.set(s.blocked, r.key)
  }
  assert.equal(s.armor, 0)
  assert.equal(s.t, END)
  assert.deepEqual(s, twin)
  assert.equal(counters.size, 2)
  assert.ok(counters.get(true)[6] > counters.get(false)[6] + 20)
  assert.ok(counters.get(false)[2] > counters.get(true)[2] + 15)
})

test('landing absorbs the impact without sliding below the roof', () => {
  for (const saved of [true, false]) {
    for (let t = 12; t <= 150; t++) {
      const r = landing(t / 60, saved)
      assert.equal(r.y + r.key[7], 103)
      assert.equal(r.y + r.key[9], 103)
    }
    assert.equal(landing(2, saved).face, saved ? 3 : 2)
  }
})
