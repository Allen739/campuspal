import test from 'node:test'
import assert from 'node:assert/strict'
import { PGlite } from '@electric-sql/pglite'
import { createApp } from '../server/index.mjs'
import { postgres } from '../server/storage.mjs'
import { shoot, levels, daily, cup, trophies } from '../src/arcade/game.ts'
const perfect = (day) => Array.from({ length: 7 }, (_, i) => daily(day, i).angle)
test('each campaign shot and a full year of daily courses can be mastered', () => {
  for (const level of levels) assert.equal(shoot(level, level.angle).score, 1200)
  for (let day = 20500; day < 20865; day++) assert.equal(cup(day, perfect(day)).points, 8400)
  const prizes = trophies({ story: levels.map((l) => l.angle), clears: 1, best: 8400 })
  assert.ok(prizes.every(([, , progress, target]) => progress >= target))
})
test('three consecutive stars restore a heart but a finished cup never accepts another launch', () => {
  const day = 20500,
    shots = perfect(day)
  assert.equal(cup(day, [0, ...shots.slice(0, 3)]).lives, 3)
  assert.equal(cup(day, [0, 0, 0]).done, true)
  assert.throws(() => cup(day, [0, 0, 0, ...shots]))
  assert.throws(() => cup(day, [...shots, 0]))
})
for (const engine of ['SQLite', 'PostgreSQL']) {
  test(
    engine + ': rankings, permissions, replay integrity, rollover and account deletion',
    async (t) => {
      let time = Date.now(),
        storage
      if (engine === 'PostgreSQL') {
        const db = new PGlite()
        t.after(() => db.close())
        const pool = {
          query: async (sql, args) => {
            if (!args && sql.startsWith('CREATE TABLE')) return db.exec(sql)
            const r = await db.query(sql, args)
            return { rows: r.rows, rowCount: r.affectedRows }
          },
          connect: async () => ({ ...pool, release: () => {} }),
          end: () => {},
        }
        storage = await postgres(pool)
      }
      const s = createApp(':memory:', () => time, { storage })
      await new Promise((r) => s.listen(0, '127.0.0.1', r))
      t.after(() => s.close())
      async function req(token, data, status = 200, path = 'arcade') {
        const res = await fetch('http://127.0.0.1:' + s.address().port + '/api/' + path, {
          method: 'POST',
          headers: { 'X-CampusPal-Format': '2', Authorization: 'Bearer ' + token },
          body: JSON.stringify(data),
        })
        const result = await res.json()
        assert.equal(res.status, status, JSON.stringify([data, result.error]))
        return result
      }
      const password = 'sample-password'
      const signup = (login, code) =>
        req('', { login, name: login, face: 1, password, code, circle: 'Coast' }, 200, 'signup')
      const a = await signup('milo'),
        b = await signup('jaya', a.state.code),
        c = await signup('taya', a.state.code),
        x = await signup('luna')
      const story = (route, angle) => ({
        op: 'story',
        angle,
        route,
        score: 9999999,
        id: x.state.id,
      })
      const board = { op: 'board', period: 0, world: false }
      await req('', board, 401)
      await req(a.token, story(2, levels[2].angle), 400)
      await req(a.token, story(0, 900), 400)
      await req(a.token, story(0, 0.1), 400)
      const day = (await req(a.token, story(0, 0))).day
      await req(a.token, story(0, 12))
      await req(b.token, story(0, 0))
      await req(c.token, story(0, 12))
      const ranks = await req(c.token, board)
      assert.deepEqual(
        ranks.rows.map((r) => r.place),
        [1, 1, 3],
      )
      assert.equal(ranks.gap, 1201 - ranks.me.total)
      assert.equal(ranks.rows[0].total, 1200)
      assert.equal((await req(x.token, board)).rows.length, 0)
      const global = { ...board, world: true },
        replay = { op: 'replay', id: a.state.id }
      assert.deepEqual((await req(x.token, global)).rows, [])
      await req(x.token, replay, 404)
      await req(a.token, { op: 'visibility', listed: true })
      assert.equal((await req(x.token, global)).rows.length, 1)
      assert.deepEqual((await req(x.token, replay)).story, [0])
      await req(a.token, { op: 'visibility', listed: false })
      await req(x.token, replay, 404)
      const run = { op: 'cup', shots: perfect(day), day }
      await req(a.token, { ...run, day: day + 1 }, 409)
      await req(a.token, { ...run, shots: [0, 0, 0, ...run.shots] }, 400)
      await req(a.token, run)
      await req(a.token, run)
      assert.equal((await req(a.token, { ...run, shots: run.shots.slice(0, 2) })).today, 8400)
      assert.deepEqual((await req(b.token, replay)).daily, run.shots)
      assert.equal((await req(b.token, { ...board, period: 1 })).rows[0].total, 8400)
      time += 86400000
      assert.equal((await req(b.token, { ...board, period: 1 })).rows.length, 0)
      assert.equal((await req(b.token, { ...board, period: 2 })).rows[0].total, 8400)
      await req(a.token, { password }, 200, 'delete')
      assert.equal((await req(b.token, { ...board, period: 2 })).rows.length, 0)
      assert.deepEqual((await req(b.token, {}, 200, 'state')).state.people[0].distances, [0, 0, 0])
    },
  )
}
