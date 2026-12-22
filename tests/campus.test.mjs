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
      headers: { 'X-CampusPal-Format': '2', Authorization: 'Bearer ' + token },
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
  await A('finish', { ...walk, paused: 1700 }, 400)
  await A('finish', { ...walk, paused: -20 }, 400)
  await A('cancel', { start: start - 1 }, 400)
  const { state } = await A('finish', { ...walk, paused: 120 })
  assert.equal(state.history[0].seconds, 1680)
  assert.equal(state.balance, 2350)
  assert.equal(state.earned.slice(0, 9).filter(Boolean).length, 4)
  assert.ok(state.earned[14])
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

test('Live plans, private directions, replies, reactions, dismissal and gifting', async (t) => {
  let time = Date.UTC(2026, 10, 18, 9)
  const server = createApp(':memory:', () => time)
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  t.after(() => server.close())
  async function post(token, path, body = {}, expected = 200) {
    const r = await fetch('http://127.0.0.1:' + server.address().port + '/api/' + path, {
      method: 'POST',
      headers: { 'X-CampusPal-Format': '2', Authorization: 'Bearer ' + token },
      body: JSON.stringify(body),
    })
    const result = await r.json()
    assert.equal(r.status, expected, path + ' ' + JSON.stringify(result.error))
    return result
  }
  const join = (login, code) =>
    post('', 'signup', {
      name: login,
      login,
      code,
      password: 'test-only',
      circle: 'Campus',
      face: 1,
    })
  const a = await join('Asha'),
    b = await join('Ben', a.state.code),
    c = await join('Cleo', a.state.code)
  const A = (...args) => post(a.token, ...args),
    B = (...args) => post(b.token, ...args)
  const to = b.state.id,
    revision = (await B('state')).state.revision
  const waiting = B('changes', { revision })
  await A('status', { free: true, minutes: 30, place: 1, activity: 3 })
  const other = (await waiting).state.people[0]
  assert.equal(other.until, time + 1800000)
  assert.equal(other.activity, 3)
  await A('goal', { goal: 444 }, 400)
  assert.equal((await A('goal', { goal: 10000 })).state.goal, 10000)
  const bad = {
    to,
    kind: 'invite',
    body: 0,
    activity: 2,
    note: 'South steps',
    pin: { latitude: 100, longitude: 30 },
  }
  await A('message', bad, 400)
  const pin = { latitude: -6.8, longitude: 39.2 }
  const plan = (await A('message', { ...bad, pin })).state.messages.at(-1)
  assert.deepEqual(plan.pin, pin)
  assert.equal((await post(c.token, 'state')).state.messages.length, 0)
  await post(c.token, 'dismiss', { message: plan.id }, 400)
  await post(c.token, 'message', { kind: 'text', to, reply: plan.id, body: 'Hi' }, 400)
  await A('heart', { message: plan.id, active: true }, 404)
  await B('heart', { message: plan.id, active: true })
  await B('message', { to: a.state.id, kind: 'text', reply: plan.id, body: 'I can make it!' })
  const chat = (await A('state')).state.messages
  assert.equal(chat[0].heart, 1)
  assert.equal(chat[1].quote, 'Library')
  await B('dismiss', { message: plan.id })
  await B('accept', { message: plan.id }, 400)
  assert.equal((await A('state')).state.messages[0].pin, null)
  await A('message', { ...bad, pin })
  const start = (await A('start')).state.walking
  time += 7200001
  const result = await A('finish', { meters: 4000, start, offset: 0 })
  assert.equal(result.state.messages.at(-1).pin, null)
  assert.equal(result.state.days[0].meters, 4000)
  await B('gift', { to: a.state.id, item: 0 }, 400)
  await A('gift', { to, item: 0 })
  await A('gift', { to, item: 0 }, 400)
  const receiver = (await B('state')).state
  assert.deepEqual(receiver.owned, [0])
  assert.equal(receiver.balance, 0)
  assert.equal(receiver.messages.at(-1).kind, 'gift')
  assert.equal((await A('state')).state.balance, 2000)
  await B('delete', { password: 'test-only' })
  assert.equal((await A('state')).state.balance, 2000)
})
