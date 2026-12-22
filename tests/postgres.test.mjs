import { PGlite } from '@electric-sql/pglite'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createApp } from '../server/index.mjs'
import { postgres } from '../server/storage.mjs'

test('Postgres preserves beta accounts, gifts, plans and balances between server instances', async (t) => {
  const db = new PGlite()
  t.after(() => db.close())
  let now = Date.now()
  const pool = {
    query: async (sql, args) => {
      if (!args && sql.startsWith('CREATE TABLE')) return db.exec(sql)
      const res = await db.query(sql, args)
      return { rows: res.rows, rowCount: res.affectedRows }
    },
    connect: async () => ({ ...pool, release: () => {} }),
    end: () => {},
  }
  async function boot() {
    const server = createApp(undefined, () => now, { storage: await postgres(pool) })
    await new Promise((r) => server.listen(0, '127.0.0.1', r))
    t.after(() => server.close())
    return async (path, token = '', payload = {}, status = 200) => {
      const res = await fetch('http://127.0.0.1:' + server.address().port + '/api/' + path, {
        method: 'POST',
        headers: { 'X-CampusPal-Format': '2', Authorization: 'Bearer ' + token },
        body: JSON.stringify(payload),
      })
      const body = await res.json()
      assert.equal(res.status, status, path + ' ' + body.error)
      return body
    }
  }
  const post = await boot()
  const account = {
    login: 'sana',
    name: 'Sana',
    face: 1,
    circle: 'Campus',
    password: 'test-password',
  }
  const a = await post('signup', '', account)
  const b = await post('signup', '', { ...account, code: a.state.code, name: 'Leo', login: 'leo' })
  const to = b.state.id
  const invite = (await post('message', a.token, { to, kind: 'invite', body: 1 })).state.messages[0]
  await post('accept', b.token, { message: invite.id })
  await post('discover', a.token, { from: 7, spot: 4, island: 0 })
  await post('discover', a.token, { from: 4, spot: 1, island: 0 })
  const start = (await post('start', a.token)).state.walking
  now += 1800000
  await post('finish', a.token, { to, meters: 3500, start, offset: 0 })
  await post('gift', a.token, { to, item: 0 })
  await post('gift', a.token, { to, item: 0 }, 400)
  await post('message', a.token, { to, kind: 'photo', body: '/9j/2Q==' })
  await post('focus', a.token, { seconds: 300 })
  now += 300000
  const second = await boot()
  const { state } = await second('login', '', account)
  assert.equal(state.balance, 1500)
  assert.equal(state.journey.trail.spot, 1)
  assert.ok(state.earned[11] && state.earned[14] && state.earned[15])
  assert.equal(state.journey.total, 35)
  const claim = await second('collect', a.token, { start: state.journey.started })
  assert.equal(claim.state.journey.total, 37)
  assert.equal(state.history[0].buddy, 'Leo')
  assert.equal(state.people[0].distances[0], 3500)
  assert.deepEqual((await second('state', b.token)).state.owned, [0])
  assert.equal(
    (await second('photo', b.token, { message: state.messages.at(-1).id })).uri,
    'data:image/jpeg;base64,/9j/2Q==',
  )
})
