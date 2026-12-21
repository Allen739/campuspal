import test from 'node:test'
import assert from 'node:assert/strict'
import { createApp } from '../server/index.mjs'

test('Development permits local Metro only and production keeps web requests same-origin', async (t) => {
  for (const localWeb of [true, false]) {
    const api = createApp(':memory:', Date.now, { localWeb })
    await new Promise((r) => api.listen(0, '127.0.0.1', r))
    t.after(() => new Promise((resolve) => api.close(resolve)))
    const base = 'http://127.0.0.1:' + api.address().port
    assert.deepEqual(await (await fetch(base + '/health')).json(), {
      ok: true,
      service: 'campuspal',
      version: 1,
    })
    for (const origin of ['http://localhost:8081', 'https://example.com']) {
      const r = await fetch(base + '/api/state', { method: 'OPTIONS', headers: { origin } })
      const allowed = localWeb && origin === 'http://localhost:8081'
      assert.equal(r.status, allowed ? 204 : 404)
      assert.equal(r.headers.get('access-control-allow-origin'), allowed ? origin : null)
    }
  }
})
