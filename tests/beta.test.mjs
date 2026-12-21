import test from 'node:test'
import assert from 'node:assert/strict'
import { renderOrigin } from '../src/beta.ts'
test('Beta accepts a Render service origin and rejects credentials, paths and lookalikes', () => {
  assert.equal(
    renderOrigin(' HTTPS://campuspal-abc.ONRENDER.com/ '),
    'https://campuspal-abc.onrender.com',
  )
  for (const value of [
    'http://app.onrender.com',
    'a@b.onrender.com',
    'app.onrender.com/api',
    'a.onrender.com.invalid',
    'app.onrender.com:444',
    'a.onrender.com?example.com',
    'a.b.onrender.com',
    '127.0.0.1',
    '',
  ])
    assert.equal(renderOrigin(value), null)
})
