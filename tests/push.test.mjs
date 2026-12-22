import test from 'node:test'
import assert from 'node:assert/strict'
import { sqlite } from '../server/storage.mjs'
import { drain } from '../server/push.mjs'
import { createApp } from '../server/index.mjs'
test('Push respects opt-in, message privacy, receipts, retries, and logout', async (t) => {
  let time = Date.now()
  const db = sqlite(':memory:')
  const app = createApp(':memory:', () => time, { storage: db })
  await new Promise((r) => app.listen(0, '127.0.0.1', r))
  t.after(() => app.close())
  async function call(path, token, data) {
    const result = await fetch('http://127.0.0.1:' + app.address().port + '/api/' + path, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token },
      body: JSON.stringify(data),
    })
    const body = await result.json()
    assert.equal(result.status, 200, body.error)
    return body
  }
  const signup = (login, code) =>
    call('signup', '', {
      login,
      name: login,
      circle: 'Friends',
      face: 1,
      password: 'testing-password',
      code,
    })
  const a = await signup('marta'),
    b = await signup('dani', a.state.code)
  const message = () =>
    call('message', a.token, { kind: 'text', body: 'private secret', to: b.state.id })
  const count = () => db.get('SELECT count(*) n FROM deliveries').n
  await message()
  assert.equal(count(), 0)
  const prefs = { device: 'ExponentPushToken[test-1234]', chats: false, plans: true }
  await call('device', b.token, prefs)
  await message()
  assert.equal(count(), 0)
  prefs.chats = true
  await call('device', b.token, prefs)
  await message()
  await message()
  assert.equal(count(), 1)
  time += 5000
  await drain(
    db,
    () => time,
    async () => [],
  )
  time += 20000
  let payload
  await drain(
    db,
    () => time,
    async (_, batch) => {
      payload = batch
      return [{ id: 'ticket', status: 'ok' }]
    },
  )
  assert.equal(payload.length, 1)
  assert(!JSON.stringify(payload).includes('private secret'))
  assert.equal(payload[0].data.friend, a.state.id)
  time += 901000
  await drain(
    db,
    () => time,
    async () => ({ ticket: { status: 'error', details: { error: 'DeviceNotRegistered' } } }),
  )
  assert.equal(count(), 0)
  assert.equal((await call('preferences', b.token, {})).plans, false)
  await call('device', b.token, prefs)
  await message()
  await call('logout', b.token, {})
  assert.equal(count(), 0)
})
