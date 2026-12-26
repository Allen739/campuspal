import { createHash } from 'node:crypto'
import { course, dayId, replay } from '../play/rules.mjs'

// No public free text or permanent social profile. A different alias each UTC day.
function alias(id) {
  const n = parseInt(id.slice(0, 6), 16)
  return (
    ['Sunny', 'Wild', 'Bouncy', 'Sleepy', 'Mint', 'Rapid', 'Cheeky', 'Lucky'][n % 8] +
    ' ' +
    ['Kiwi', 'Sprout', 'Finch', 'Bean', 'Mango', 'Puff', 'Peach', 'Lime'][(n >> 3) & 7] +
    ' ' +
    (100 + (n % 900))
  )
}
export async function cup(db, now, p, check) {
  const day = dayId(now)
  check(typeof p.key === 'string' && /^[0-9a-f]{48}$/.test(p.key), 'Invalid player key.')
  const id = createHash('sha256')
    .update(day + ':' + p.key)
    .digest('hex')
  check(p.day === day, 'The cup changed. Try today’s course.', 409)
  check(['read', 'post', 'remove'].includes(p.action))
  if (p.action === 'post') {
    let score
    try {
      score = replay(course(day), p.taps).points
    } catch {
      check(false, 'A completed run is required.')
    }
    await db.run(
      `INSERT INTO sabotage_cup(day,player,score,taps) VALUES(?,?,?,?)
 ON CONFLICT(day,player) DO UPDATE SET score=excluded.score,taps=excluded.taps
 WHERE sabotage_cup.score<excluded.score`,
      day,
      id,
      score,
      JSON.stringify(p.taps),
    )
    await db.run('DELETE FROM sabotage_cup WHERE day<?', day - 1)
  }
  if (p.action === 'remove')
    await db.run('DELETE FROM sabotage_cup WHERE day=? AND player=?', day, id)
  const rows = await db.all(
    `SELECT player,score,taps,place FROM (
 SELECT player,score,taps,rank() OVER(ORDER BY score DESC) AS place,
 row_number() OVER(ORDER BY score DESC,player) AS position FROM sabotage_cup WHERE day=?
 ) ranked WHERE position<=30 OR player=? ORDER BY place,player`,
    day,
    id,
  )
  return {
    day,
    alias: alias(id),
    rows: rows.map((r) => ({
      name: alias(r.player),
      me: r.player === id,
      score: r.score,
      taps: JSON.parse(r.taps),
      rank: Number(r.place),
    })),
  }
}
