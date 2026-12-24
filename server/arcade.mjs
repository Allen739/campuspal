import { levels, shoot, tally, valid, cup } from '../src/arcade/game.ts'

// Every score is reconstructed here. The user id, circle and UTC day come from the server.
export async function arcade(db, u, p, t, check, changed) {
  const { get, all, run } = db,
    day = Math.floor(t / 86400000),
    id = u.id
  const profile = () => get('SELECT * FROM game_players WHERE uid=?', id)
  const mine = await profile()
  const story = JSON.parse(mine?.routes ?? '[]')
  if (p.op === 'board') {
    check(
      Number.isInteger(p.period) && p.period >= 0 && p.period <= 4 && typeof p.world === 'boolean',
    )
    const span = [0, 1, 7, 30, 365][p.period]
    const scores = span ? 'COALESCE(c.pts,0)' : 'g.points'
    const source = span
      ? 'LEFT JOIN (SELECT uid,SUM(points) AS pts FROM game_cups WHERE day BETWEEN ? AND ? GROUP BY uid) c ON c.uid=g.uid'
      : ''
    const where = p.world ? 'g.listed=1' : 'u.code=?'
    // Calculate rank and next distinct score before trimming the global result.
    const rows = await all(
      `WITH totals AS (
    SELECT u.id,u.name,u.face,u.gear,u.wear,${scores} AS total
    FROM game_players g JOIN users u ON u.id=g.uid ${source} WHERE ${where}
   ), places AS (
    SELECT *,CAST(RANK() OVER (ORDER BY total DESC) AS INTEGER) AS place,
    ROW_NUMBER() OVER (ORDER BY total DESC,id) AS pos,
    MIN(total) OVER (ORDER BY total GROUPS BETWEEN 1 FOLLOWING AND 1 FOLLOWING) AS higher
    FROM totals WHERE total>0
   )
   SELECT id,name,face,gear,wear,total,place,higher,
    (SELECT name FROM totals WHERE total=places.higher ORDER BY id LIMIT 1) AS rival
    FROM places WHERE pos<=50 OR id=? ORDER BY pos`,
      ...(span ? [day - span + 1, day] : []),
      ...(p.world ? [] : [u.code]),
      id,
    )
    const self = rows.find((r) => r.id === id)
    const entries = rows.map(({ id, name, face, gear, wear, total, place }) => ({
      id,
      name,
      face,
      gear,
      wear,
      total,
      place,
    }))
    return {
      rows: entries,
      day,
      me: entries.find((r) => r.id === id),
      gap: self?.higher ? Number(self.higher) - self.total + 1 : undefined,
      above: self?.rival,
    }
  }
  if (p.op === 'replay') {
    check(Number.isSafeInteger(p.id) && p.id > 0)
    const other = await get(
      'SELECT g.routes,c.shots FROM game_players g JOIN users u ON u.id=g.uid LEFT JOIN game_cups c ON c.uid=g.uid AND c.day=? WHERE g.uid=? AND (g.listed=1 OR u.code=?)',
      day,
      p.id,
      u.code,
    )
    check(other, 'Replay unavailable.', 404)
    return { day, story: JSON.parse(other.routes), daily: JSON.parse(other.shots ?? '[]') }
  }
  if (p.op === 'story') {
    check(
      Number.isInteger(p.route) &&
        p.route >= 0 &&
        p.route < levels.length &&
        p.route <= story.length &&
        valid(p.angle),
      'Finish the previous route first.',
    )
    const l = levels[p.route],
      result = shoot(l, p.angle)
    check(result.won, 'That shot missed a letter.')
    if (story[p.route] === undefined || result.score > shoot(l, story[p.route]).score) {
      story[p.route] = p.angle
      await run(
        'INSERT INTO game_players(uid,routes,points) VALUES (?,?,?) ON CONFLICT(uid) DO UPDATE SET routes=excluded.routes,points=excluded.points',
        id,
        JSON.stringify(story),
        tally(story),
      )
      changed(u.code)
    }
  } else if (p.op === 'cup') {
    check(p.day === day, 'A new Daily Cup has started. Return to Play.', 409)
    check(
      Array.isArray(p.shots) && p.shots.length > 0 && p.shots.length <= 11 && p.shots.every(valid),
    )
    let result
    try {
      result = cup(day, p.shots)
    } catch {
      check(false, 'This run ended earlier.')
    }
    check(result.points > 0, 'Complete a delivery to post a score.')
    if (!mine) await run('INSERT INTO game_players(uid) VALUES (?) ON CONFLICT(uid) DO NOTHING', id)
    const saved = await run(
      'INSERT INTO game_cups(uid,day,shots,points,complete) VALUES (?,?,?,?,?) ON CONFLICT(uid,day) DO UPDATE SET points=excluded.points,shots=excluded.shots,complete=excluded.complete WHERE excluded.points>game_cups.points OR (excluded.complete>game_cups.complete AND excluded.points=game_cups.points)',
      id,
      day,
      JSON.stringify(result.wins),
      result.points,
      Number(result.wins.length === 7),
    )
    if (saved.changes) changed(u.code)
  } else if (p.op === 'visibility') {
    check(typeof p.listed === 'boolean')
    await run(
      'INSERT INTO game_players(uid,listed) VALUES (?,?) ON CONFLICT(uid) DO UPDATE SET listed=excluded.listed',
      id,
      Number(p.listed),
    )
    changed(u.code)
  } else check(p.op === 'progress', 'Unknown game action.')
  const stats = await get(
    'SELECT COALESCE(MAX(CASE WHEN day=? THEN points END),0) AS current_pts, COALESCE(MAX(points),0) AS best, COALESCE(SUM(complete),0) AS clears FROM game_cups WHERE uid=?',
    day,
    id,
  )
  return {
    day,
    story,
    listed: p.op === 'visibility' ? p.listed : !!mine?.listed,
    today: stats.current_pts,
    best: stats.best,
    clears: Number(stats.clears),
  }
}
