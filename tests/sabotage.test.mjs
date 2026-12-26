import test from 'node:test'
import assert from 'node:assert/strict'
import { course, stages, replay, slotTick, encode, decode, dayId } from '../play/rules.mjs'
import { createApp } from '../server/index.mjs'
import { postgres } from '../server/storage.mjs'
import { PGlite } from '@electric-sql/pglite'
function jumps(c) {
  return c.tiles.flatMap((k, i) => {
    const t = slotTick(i)
    return k === 'd' || k === '.' ? [] : ['t', 'b'].includes(k) ? [t - 30, t - 15] : [t - 19]
  })
}
test('all stages and 366 daily courses are winnable at full speed', () => {
  for (const level of [...stages.keys(), ...Array.from({ length: 366 }, (_, i) => dayId() + i)]) {
    const c = course(level)
    assert.equal(c.tiles.length, 15)
    assert.equal(replay(c, jumps(c)).won, true)
  }
})
test('a full sabotage chain keeps credits, rejects a forged win and validates placement', () => {
  const additions = []
  for (const [i, k] of course(0).tiles.entries())
    if (k === '.') {
      additions.push([i, 'cpgtbd'[i % 6], 'Ana ' + i])
      const c = course(0, additions),
        proof = jumps(c)
      const unpacked = decode(encode(c, 'Kito', proof))
      assert.deepEqual(unpacked.c, c)
      assert.throws(() => encode(c, 'Kito', []))
      assert.throws(() => course(0, [...additions, additions.at(-1)]))
    }
  assert.throws(() => course(0, [[0, 'c', '<script>']]))
  assert.throws(() => decode('junk'))
  assert.throws(() => replay(course(0), [1, 1]))
})
for (const pg of [false, true])
  test(
    'daily board validates runs, shares ties, removes and expires ' + (pg ? 'Postgres' : 'SQLite'),
    async (t) => {
      let storage,
        time = Date.now()
      if (pg) {
        const db = new PGlite()
        t.after(() => db.close())
        const pool = {
          query: async (sql, args) => {
            if (!args && sql.startsWith('CREATE TABLE')) return db.exec(sql)
            const r = await db.query(sql, args)
            return { rows: r.rows, rowCount: r.affectedRows }
          },
          connect: async () => ({ ...pool, release() {} }),
          end() {},
        }
        storage = await postgres(pool)
      }
      const s = createApp(':memory:', () => time, { storage })
      await new Promise((r) => s.listen(0, '127.0.0.1', r))
      t.after(() => s.close())
      const day = dayId(time),
        taps = jumps(course(day))
      async function call(action, k = 'a', data = {}, expected = 200) {
        let r = await fetch('http://127.0.0.1:' + s.address().port + '/api/sabotage', {
          method: 'POST',
          body: JSON.stringify({ action, day, key: k.repeat(48), taps, ...data }),
        })
        assert.equal(r.status, expected)
        return r.json()
      }
      await call('post', 'a', { taps: [] }, 400)
      let a = await call('post', 'a', { score: 99999 })
      assert.equal(a.rows[0].score, replay(course(day), taps).points)
      let b = await call('post', 'b')
      assert.deepEqual(
        b.rows.map((r) => r.rank),
        [1, 1],
      )
      assert.equal(b.rows.filter((r) => r.me).length, 1)
      assert.equal((await call('remove', 'a')).rows.length, 1)
      time += 86400000
      await call('post', 'a', {}, 409)
      assert.equal((await call('read', 'a', { day: day + 1 })).rows.length, 0)
    },
  )
