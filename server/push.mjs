import { randomUUID } from 'node:crypto'

const copy = {
  chat: 'You have a new message.',
  invite: 'A friend invited you to meet up.',
  accepted: 'Your meetup is confirmed.',
  gift: 'A gift arrived in your circle.',
}
export async function forget(db, session) {
  await db.run('DELETE FROM deliveries WHERE session_key=?', session)
  await db.run('DELETE FROM devices WHERE session_key=?', session)
}
export async function register(db, session, uid, { device, chats, plans }) {
  await forget(db, session)
  if (!chats && !plans) return
  const previous = await db.get('SELECT session_key FROM devices WHERE device=?', device)
  if (previous) await forget(db, previous.session_key)
  await db.run(
    'INSERT INTO devices(session_key,device,uid,chats,plans) VALUES(?,?,?,?,?)',
    session,
    device,
    uid,
    +chats,
    +plans,
  )
}
export async function enqueue(db, uid, sender, kind, t) {
  const column = kind === 'chat' ? 'chats' : 'plans'
  const targets = await db.all(
    'SELECT session_key FROM devices d JOIN sessions s ON d.session_key=s.token WHERE d.uid=? AND s.expires>? AND ' +
      column +
      '=1',
    uid,
    t,
  )
  for (const { session_key } of targets) {
    // Collapse unread bursts from the same chat while still waiting to send.
    if (
      kind === 'chat' &&
      (await db.get(
        "SELECT job FROM deliveries WHERE sender=? AND session_key=? AND kind='chat' AND attempts=0",
        sender,
        session_key,
      ))
    )
      continue
    await db.run(
      'INSERT INTO deliveries(job,session_key,sender,kind,due,deadline) VALUES(?,?,?,?,?,?)',
      randomUUID(),
      session_key,
      sender,
      kind,
      t + 1800,
      t + 3600000,
    )
  }
}

async function expo(path, payload) {
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' }
  if (process.env.EXPO_ACCESS_TOKEN)
    headers.Authorization = 'Bearer ' + process.env.EXPO_ACCESS_TOKEN
  const result = await fetch('https://exp.host/--/api/v2/push/' + path, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(9000),
  })
  if (!result.ok) throw Error('Push provider unavailable')
  return (await result.json()).data
}

// Lease jobs inside a short transaction. Network requests never hold the database lock.
export async function drain(db, now, request = expo) {
  const t = now()
  const jobs = await db.transaction(async () => {
    await db.run(
      'DELETE FROM devices WHERE NOT EXISTS (SELECT 1 FROM sessions WHERE token=session_key AND expires>?)',
      t,
    )
    await db.run(
      'DELETE FROM deliveries WHERE deadline<=? OR NOT EXISTS (SELECT 1 FROM devices WHERE devices.session_key=deliveries.session_key)',
      t,
    )
    const rows = await db.all(
      'SELECT deliveries.*,device,uid FROM deliveries JOIN devices USING(session_key) WHERE due<=? ORDER BY due LIMIT 80',
      t,
    )
    for (const r of rows)
      await db.run('UPDATE deliveries SET due=?,attempts=attempts+1 WHERE job=?', t + 60000, r.job)
    return rows
  })
  for (const checking of [false, true]) {
    const batch = jobs.filter((r) => !!r.ticket === checking)
    if (!batch.length) continue
    let response
    try {
      response = checking
        ? await request('getReceipts', { ids: batch.map((r) => r.ticket) })
        : await request(
            'send',
            batch.map((r) => ({
              to: r.device,
              title: 'CampusPal',
              body: copy[r.kind],
              channelId: 'circle',
              sound: 'default',
              ttl: Math.max(1, Math.floor((Number(r.deadline) - t) / 1000)),
              data: { friend: r.sender, recipient: r.uid },
            })),
          )
    } catch {
      console.warn('CampusPal push service unavailable. Retrying pending notifications.')
    }
    await db.transaction(async () => {
      for (const [i, r] of batch.entries()) {
        const status = response?.[checking ? r.ticket : i]
        const reason = status?.details?.error
        if (reason === 'DeviceNotRegistered') {
          if (
            await db.get(
              'SELECT uid FROM devices WHERE device=? AND session_key=?',
              r.device,
              r.session_key,
            )
          )
            await forget(db, r.session_key)
        } else if (!checking && status?.status === 'ok' && status.id) {
          await db.run(
            'UPDATE deliveries SET ticket=?,attempts=0,due=?,deadline=? WHERE job=?',
            status.id,
            t + 900000,
            t + 86400000,
            r.job,
          )
        } else if (
          status?.status === 'ok' ||
          r.attempts >= 5 ||
          (status?.status === 'error' && reason !== 'MessageRateExceeded')
        ) {
          if (status?.status !== 'ok')
            console.warn('CampusPal push delivery failed', reason ?? 'timeout')
          await db.run('DELETE FROM deliveries WHERE job=?', r.job)
        } else
          await db.run(
            'UPDATE deliveries SET due=? WHERE job=?',
            t + (checking ? 900000 : 10000) * 2 ** r.attempts,
            r.job,
          )
      }
    })
  }
}
export function startSender(db, now) {
  let busy = false
  const tick = async () => {
    if (busy) return
    busy = true
    try {
      await drain(db, now)
    } catch {
      console.warn('Could not process pending deliveries')
    } finally {
      busy = false
    }
  }
  const timer = setInterval(tick, 5000)
  timer.unref()
  return () => clearInterval(timer)
}
