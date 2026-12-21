import { test } from 'node:test'
import assert from 'node:assert/strict'
import { weekSummary, duration } from '../src/model.ts'

test('Week includes the last seven local dates and keeps a streak alive until midnight', () => {
  const today = new Date(2026, 11, 21, 0, 15)
  const n = Date.UTC(2026, 11, 21) / 86400000
  const days = [1, 2, 3, 6, 7].map((d) => ({
    localday: n - d,
    meters: 500,
    seconds: 300,
    walks: 2,
  }))
  const stats = weekSummary(days, today)
  assert.equal(stats.streak, 3)
  assert.equal(stats.meters, 2000)
  assert.equal(stats.walks, 8)
  assert.equal(stats.week[6].label, 'Mon')
  assert.equal(stats.week[6].meters, 0)
  assert.equal(stats.seconds, 1200)
  assert.equal(duration(7310), '2h 1m')
  assert.equal(weekSummary(days.slice(1), today).streak, 0)
  assert.equal(weekSummary([{ ...days[0], localday: n }, ...days], today).streak, 4)
})
