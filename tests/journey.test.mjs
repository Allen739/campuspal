import test from 'node:test'
import assert from 'node:assert/strict'
import { createApp } from '../server/index.mjs'
import { destination, voyage, routes, stampCount, deliveryRoute } from '../src/journey.ts'
test('Every island has a next destination, including far beyond the authored route', () => {
  for (const i of [...routes.keys(), 8, 9, 10, 1000000]) {
    const here = destination(i)
    const v = voyage(here.at)
    assert.equal(v.level, i)
    assert.equal(v.fraction, 0)
    assert(v.left > 0)
    assert.equal(voyage(v.next.at - 1).level, i)
    assert.equal(voyage(v.next.at).level, i + 1)
  }
})
test('Focus rewards and walks are atomic, private to a circle and permanent', async (t) => {
  let now = Date.now()
  const server = createApp(':memory:', () => now)
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  t.after(() => server.close())
  async function post(path, token = '', data = {}, status = 200, beta = false) {
    const res = await fetch('http://127.0.0.1:' + server.address().port + '/api/' + path, {
      method: 'POST',
      headers: { ...(beta ? {} : { 'X-CampusPal-Format': '2' }), Authorization: 'Bearer ' + token },
      body: JSON.stringify(data),
    })
    const body = await res.json()
    if (status) assert.equal(res.status, status, path + ' ' + body.error)
    return body
  }
  const password = 'testing-pass'
  const signup = (login, code) =>
    post('signup', '', { login, code, password, circle: 'Ferns', name: login, face: 2 })
  const a = await signup('mia'),
    b = await signup('lee', a.state.code),
    c = await signup('joy')
  await post('travel', a.token, { island: 1 }, 400)
  const visit = (from, spot, status = 200, island = 0) =>
    post('discover', a.token, { from, spot, island }, status)
  await visit(7, 0, 400)
  await post('discover', a.token, { island: 0, from: 7, spot: 0, path: [4, 0] }, 400)
  await post('discover', a.token, { island: 0, from: 7, spot: 0, path: [4, 1, 0] })
  await post('discover', a.token, { island: 0, from: 0, spot: 7, path: [1, 4, 7] })
  await visit(7, 8, 400, 1)
  await post('wear', a.token, { item: 13 }, 400)
  const card = { kind: 'postcard', body: 0, to: b.state.id }
  await post('message', a.token, card, 400)
  const path = [7, 4, 1, 0, 3, 6, 9, 12, 13, 14, 11, 10, 7, 8, 5, 2]
  for (let i = 1; i < path.length; i++) await visit(path[i - 1], path[i])
  const walked = (await visit(5, 2)).state
  assert.equal(walked.balance, 0)
  assert.equal(walked.journey.total, 0)
  assert.equal(stampCount(walked.journey.trail.stamps), 15)
  assert.equal(walked.journey.delivery.pieces, 7)
  assert.ok([11, 12, 13].every((i) => walked.earned[i]))
  await post('wear', a.token, { item: 13 })
  await post('message', a.token, { ...card, to: c.state.id }, 400)
  await post('message', a.token, card)
  assert.equal((await post('state', b.token)).state.messages.at(-1).kind, 'postcard')
  assert.equal((await post('state', b.token)).state.journey.trail.stamps, 0)
  await post('message', a.token, { to: b.state.id, kind: 'badge', body: 13 })
  const legacy = (await post('state', b.token, {}, 200, true)).state
  assert.equal(legacy.earned.length, 9)
  assert.equal(legacy.people.find((p) => p.id === a.state.id).wear, -1)
  assert.deepEqual(
    legacy.messages.map((m) => m.kind),
    ['text', 'text'],
  )
  assert.match(legacy.messages.at(-1).body, /World guide/)
  const modern = (await post('state', b.token)).state
  assert.equal(modern.people.find((p) => p.id === a.state.id).wear, 13)
  assert.deepEqual(
    modern.messages.map((m) => m.kind),
    ['postcard', 'badge'],
  )
  now += 86400000
  const fresh = (await post('state', a.token)).state.journey
  assert.equal(fresh.trail.spot, 2)
  assert.equal(fresh.delivery.pieces, 0)
  assert.notDeepEqual(
    deliveryRoute(0, fresh.delivery.day),
    deliveryRoute(0, fresh.delivery.day - 1),
  )
  await post('focus', a.token, { seconds: 1 }, 400)
  await post('focus', a.token, { seconds: 15 })
  const start = now
  await post('start', a.token, {}, 400)
  await post('collect', a.token, { start }, 400)
  now += 15000
  const attempts = await Promise.all(
    [1, 2].map(() => post('collect', a.token, { start, reward: 999 }, 0)),
  )
  assert.equal(attempts.filter((r) => r.state).length, 1)
  await post('focus', a.token, { seconds: 15 }, 400)
  assert.equal((await post('state', c.token)).state.journey.total, 0)
  const v = (await post('travel', b.token, { island: 1 })).state.journey
  assert.equal(v.total, 1)
  assert.equal(v.focus, 0)
  assert.equal((await post('state', a.token)).state.journey.island, 0)
  for (const meters of [80, 20]) {
    const start = (await post('start', b.token)).state.walking
    now += 60000
    await post('finish', b.token, { meters, offset: 0, start })
  }
  await post('paint', b.token, { roof: 2 })
  await post('delete', a.token, { password })
  const after = (await post('state', b.token)).state.journey
  assert.equal(after.total, 2)
  assert.equal(after.roof, 2)
  await post('focus', b.token, { seconds: 300 })
  await post('stopFocus', b.token, { start: now })
  assert.equal((await post('state', b.token)).state.journey.total, 2)
})

test('An older SQLite circle imports existing walks only once', async (t) => {
  const { sqlite } = await import('../server/storage.mjs')
  const { mkdtempSync, rmSync } = await import('node:fs')
  const { tmpdir } = await import('node:os')
  const { join } = await import('node:path')
  const folder = mkdtempSync(join(tmpdir(), 'campus-upgrade-'))
  t.after(() => rmSync(folder, { recursive: true, force: true }))
  const path = join(folder, 'legacy.sqlite')
  let db = sqlite(path)
  db.run('DROP TABLE explorers')
  db.run('DROP TABLE voyages')
  db.run("INSERT INTO circles VALUES ('old','Old circle')")
  db.run("INSERT INTO users(login,code) VALUES ('alice','old')")
  db.run('INSERT INTO walks(uid,meters) VALUES (1,175),(1,95)')
  db.close()
  db = sqlite(path)
  assert.equal(db.get('SELECT total FROM voyages').total, 2)
  assert.equal(db.get('SELECT meters FROM explorers').meters, 270)
  db.run('UPDATE voyages SET total=7')
  db.close()
  db = sqlite(path)
  assert.equal(db.get('SELECT total FROM voyages').total, 7)
  db.close()
})
