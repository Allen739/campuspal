import { test } from 'node:test'
import assert from 'node:assert/strict'
import { start, tick, course, ready, points, encode, decode, END, attack } from '../play/flight.mjs'
test('the same moves reproduce collisions, score and finish tick over 100 courses', () => {
  for (let id = 1; id <= 100; id++) {
    const s = start(course(id))
    while (!s.ended) tick(s, s.hook >= 0 ? !ready(s) : s.y > 330 && s.vy >= 0)
    const replay = decode(encode(s, 'Juma 4'))
    assert.equal(replay.score, points(s))
    assert.equal(replay.ticks, s.t)
    assert.deepEqual([...replay.moves], s.moves)
    assert.equal(replay.name, 'Juma 4')
    assert.ok(s.perfect >= 5)
    assert.ok(s.shards > 0)
  }
})
test('holding forever earns no perfect launches and no-input runs end early', () => {
  for (const held of [true, false]) {
    const s = start(course(45))
    while (!s.ended) tick(s, held)
    assert.equal(s.perfect, 0)
    if (!held) assert.ok(s.t < END)
    const at = points(s)
    tick(s, true)
    assert.equal(points(s), at)
  }
})
test('a golden release launches, while cutting early gives no attack', () => {
  const s = start(course(8))
  tick(s, true)
  tick(s, false)
  assert.equal(s.dash, 0)
  while (!ready(s) && !s.ended) tick(s, true)
  tick(s, false)
  assert.equal(s.perfect, 1)
  assert.ok(s.dash > 0)
})
test('links reject invalid seeds, names, incomplete runs and input after elimination', () => {
  const s = start(course(8))
  assert.throws(() => encode(s, 'Kito'))
  while (!s.ended) tick(s, false)
  const c = encode(s, 'Kito')
  for (const bad of [
    c.slice(0, -1),
    c.replace('Kito', '%3Cscript%3E'),
    c.replace('.8.', '.0.'),
    c.slice(0, -1) + 'B',
    '%',
  ])
    assert.throws(() => decode(bad))
})

test('pink exits change altitude, reward controlled dives and retain deterministic replay', async () => {
  const { diveWindow } = await import('../play/flight.mjs')
  for (let seed = 1; seed < 30; seed++) {
    const s = start(course(seed))
    let count = 0,
      low = false
    while (!s.ended) {
      count = diveWindow(s) ? count + 1 : 0
      tick(s, !ready(s) && count !== 9)
      if (s.y > 470 && s.dive) low = true
    }
    assert.ok(s.rings > 0 && low)
    assert.equal(decode(encode(s, 'Kito')).score, points(s))
  }
})
test('legacy challenges never offer a pink exit', async () => {
  const { diveWindow } = await import('../play/flight.mjs')
  const s = start(course(301, 1))
  while (!s.ended) {
    assert.equal(diveWindow(s), false)
    tick(s, !ready(s))
  }
  const old = encode(s, 'Mango')
  assert.equal(old[0], '1')
  assert.equal(decode(old).score, points(s))
})

test('old links still play by the original shield and physics rules', () => {
  for (const v of [1, 2]) {
    const s = start(course(42, v))
    while (!s.ended) {
      assert.equal(attack(s), null)
      tick(s, !ready(s))
    }
    assert.equal(s.armor, 0)
    assert.equal(decode(encode(s, 'Kito')).score, 22456)
  }
})
test('gold alone cannot beat the guard, one missed return can be recovered', () => {
  for (const seed of [1, 2, 17, 42]) {
    const auto = start(course(seed))
    while (!auto.ended) tick(auto, !ready(auto))
    assert.ok(auto.armor > 0)
    const s = start(course(seed))
    while (!s.ended) {
      const a = attack(s)
      tick(s, a && a.left <= 30 ? (s.t < 901 ? !a.brace : a.brace) : !ready(s))
    }
    assert.ok(s.hp > 0)
    assert.equal(s.armor, 0)
    assert.equal(s.failed, 900)
    assert.equal(s.strike, 2040)
  }
})
test('a last instant switch fails, twelve ticks of clean input reflect the shot', () => {
  for (const lead of [11, 12]) {
    const s = start(course(11))
    while (s.t < 901) tick(s, s.t < 900 - lead)
    assert.equal(s.armor, lead === 12 ? 3 : 4)
  }
})
test('a freed Mango can intercept a drone once per sortie and replay the run', () => {
  for (let seed = 1; seed <= 24; seed++) {
    const s = start(course(seed)),
      struck = new Set()
    while (!s.ended) {
      const a = attack(s)
      tick(s, a && a.left <= 29 ? a.brace : s.hook < 0 || s.x - s.map.hooks[s.hook].x < 8)
      if (s.events.includes('assist')) {
        assert.equal(s.armor, 0)
        assert.ok(s.hit.has(s.quarry))
        assert.ok(s.map.items[s.quarry].drone)
        assert.ok(!struck.has(s.quarry))
        struck.add(s.quarry)
      }
    }
    assert.ok(s.assists > 0)
    assert.equal(s.assists, struck.size)
    assert.equal(decode(encode(s, 'Kito')).score, points(s))
  }
})
