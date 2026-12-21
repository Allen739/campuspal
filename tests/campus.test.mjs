import test from 'node:test'
import assert from 'node:assert/strict'
import { createApp } from '../server/index.mjs'
import { segment } from '../src/model.ts'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
test('Walking pace, invalid accuracy and stale samples', () => {
  const a = { latitude: 0, longitude: 0, accuracy: 5, time: 0 }
  const b = { ...a, time: 10000, latitude: 0.0001 }
  assert(Math.abs(segment(a, b) - 11.12) < 0.05)
  assert.equal(segment(a, { ...b, accuracy: 70 }), -1)
  assert.equal(segment(a, { ...b, time: 250 }), -1)
  assert.equal(segment(a, { ...b, time: 90000 }), -1)
  assert.equal(segment(a, { ...b, latitude: 0.00001 }), 0)
})
test('Two friends walk, earn, spend and share privately across a server restart', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'campus-test-')),
    path = join(dir, 'db')
  let now = Date.UTC(2026, 11, 12, 6),
    app
  async function boot() {
    app = createApp(path, () => now)
    await new Promise((r) => app.listen(0, '127.0.0.1', r))
  }
  async function stop() {
    await new Promise((r) => app.close(r))
  }
  await boot()
  t.after(async () => {
    await stop()
    rmSync(dir, { recursive: true, force: true })
  })
  async function request(endpoint, token = '', data = {}, expected = 200) {
    const r = await fetch('http://127.0.0.1:' + app.address().port + '/api/' + endpoint, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token },
      body: JSON.stringify(data),
    })
    const result = await r.json()
    assert.equal(r.status, expected, endpoint + ' ' + result.error)
    return result
  }
  const account = (name) => ({
    login: name,
    name,
    password: 'test-pass',
    circle: 'Campus',
    face: 0,
  })
  const a = await request('signup', '', account('Alex')),
    b = await request('signup', '', { ...account('Bella'), code: a.state.code }),
    c = await request('signup', '', account('Carl'))
  const A = (...args) => request(args[0], a.token, ...args.slice(1)),
    B = (...args) => request(args[0], b.token, ...args.slice(1))
  await request('state', '', {}, 401)
  await request('login', '', { ...account('Alex'), password: 'bad-login' }, 400)
  await request('signup', '', { ...account('Dean'), code: 'no-room' }, 400)
  await A('message', { to: c.state.id, kind: 'text', body: 'no' }, 400)
  const to = b.state.id
  await A('status', { place: 1, free: true })
  assert.equal((await B('state')).state.people[0].place, 1)
  await A('message', { to, kind: 'text', body: 'Hi' })
  const msg = (await B('state')).state.messages[0]
  assert.equal(msg.body, 'Hi')
  await B('seen', { to: a.state.id, last: msg.id })
  assert.equal((await A('state')).state.messages[0].seen, 1)
  const pic = (await A('message', { to, kind: 'photo', body: '/9j/2Q==' })).state.messages.at(-1).id
  await request('photo', c.token, { message: pic }, 404)
  assert.equal((await B('photo', { message: pic })).uri, 'data:image/jpeg;base64,/9j/2Q==')
  await A('wear', { item: 3 }, 400)
  await A('buy', { item: 0 }, 400)
  const invite = (await A('message', { to, kind: 'invite', body: 1 })).state.messages.at(-1)
  await A('accept', { message: invite.id }, 400)
  await B('accept', { message: invite.id })
  const start = (await A('start')).state.walking
  const walk = { start, meters: 2350, to, offset: 0 }
  await A('finish', walk, 400)
  now += 1800000
  const { state } = await A('finish', walk)
  assert.equal(state.balance, 2350)
  assert.equal(state.earned.filter(Boolean).length, 4)
  assert.equal(state.history[0].buddy, 'Bella')
  await A('finish', walk, 400)
  await A('buy', { item: 0 })
  await A('buy', { item: 0 }, 400)
  await A('wear', { item: 3 })
  await A('message', { kind: 'badge', body: 3, to })
  assert.equal((await B('state')).state.messages.at(-1).kind, 'badge')
  await stop()
  await boot()
  now += 8 * 86400000
  const restored = (await request('login', '', account('Alex'))).state
  assert.equal(restored.balance, 350)
  assert.equal(restored.people[0].place, -1)
  assert.deepEqual(restored.people[0].distances, [0, 2350, 2350])
  assert.equal(restored.people[0].gear, 0)
  assert.equal(restored.people[0].wear, 3)
  await B('delete', { password: 'wrong' }, 400)
  await B('delete', { password: 'test-pass' })
  await B('state', {}, 401)
  assert.equal((await A('state')).state.messages.length, 0)
  await A('logout')
  await A('state', {}, 401)
})
