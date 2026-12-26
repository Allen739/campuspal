import { cup } from './sabotage.mjs'
import { arcade } from './arcade.mjs'
import { enqueue, forget, register, startSender } from './push.mjs'
import {
  deliveryRoute,
  frontier,
  sessions,
  roofs,
  trailhead,
  neighbours,
  stampCount,
} from '../src/journey.ts'
import { createServer } from 'node:http'
import { sqlite, hostedDatabase } from './storage.mjs'
import { randomBytes, createHash, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { mkdirSync, existsSync, createReadStream } from 'node:fs'
import { resolve, extname, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import { costs, places, activities, windows, products, goals, awards } from '../src/model.ts'
const derive = promisify(scrypt),
  key = () => randomBytes(24).toString('hex'),
  hash = (t) => createHash('sha256').update(t).digest('hex'),
  day = 86400000
function check(ok, message = 'Invalid request.', status = 400) {
  if (!ok) throw Object.assign(new Error(message), { status })
}
function string(v, n = 40) {
  check(typeof v === 'string' && v.trim() && v.length <= n)
  return v.trim()
}
function index(n, count) {
  check(Number.isInteger(n) && n >= 0 && n < count)
  return n
}
// Beta 2 indexes a fixed array of nine badges when it renders a chat.
// Only adjust the outgoing snapshot. The stored messages and wearables stay intact.
function encodeResponse(result, format) {
  const s = result?.state
  if (s && !format) {
    s.earned = s.earned.slice(0, 9)
    s.progress = s.progress.slice(0, 9)
    for (const p of s.people) if (p.wear >= 9) p.wear = -1
    for (const m of s.messages) {
      if (m.kind === 'postcard') {
        m.kind = 'text'
        m.body = 'Wish you were here! Update CampusPal to see this postcard.'
      } else if (m.kind === 'badge' && +m.body >= 9) {
        m.kind = 'text'
        m.body = 'Badge earned · ' + awards[+m.body][0]
      }
    }
  }
  return JSON.stringify(result)
}
export function createApp(
  file = 'data/campus.sqlite',
  now = Date.now,
  { localWeb = false, storage } = {},
) {
  const db = storage ?? sqlite(file)
  const { get, all, run } = db
  const revisions = new Map(),
    listeners = new Map(),
    typing = new Map()
  function revision(code) {
    if (!revisions.has(code)) revisions.set(code, key())
    return revisions.get(code)
  }
  function publish(code) {
    revisions.set(code, key())
    for (const wake of listeners.get(code) || []) wake()
  }
  async function changes(token, rev, res) {
    const u = await get(
      'SELECT code FROM sessions JOIN users ON users.id=sessions.uid WHERE token=? AND expires>?',
      hash(token),
      now(),
    )
    check(u, 'Please sign in again.', 401)
    if (rev !== revision(u.code)) return
    await new Promise((resolve) => {
      const queue = listeners.get(u.code) || new Set()
      listeners.set(u.code, queue)
      function wake() {
        clearTimeout(timer)
        queue.delete(wake)
        if (!queue.size) listeners.delete(u.code)
        res.off('close', wake)
        resolve()
      }
      const timer = setTimeout(wake, 10000)
      res.on('close', wake)
      queue.add(wake)
    })
  }
  const limits = new Map()
  function limit(k, n) {
    const t = now()
    let row = limits.get(k)
    if (!row || row.until < t) {
      row = { count: 0, until: t + 60000 }
      limits.set(k, row)
    }
    check(++row.count <= n, 'Try again in a minute.', 429)
    if (limits.size > 2000) for (const [key, v] of limits) if (v.until < t) limits.delete(key)
  }
  async function grant(uid, item) {
    await run(
      'INSERT INTO milestones(uid,item,at) VALUES(?,?,?) ON CONFLICT(uid,item) DO NOTHING',
      uid,
      item,
      now(),
    )
  }
  async function stats(id) {
    const walks = await all(
        `SELECT meters,seconds,localday,buddy,hour,at FROM walks WHERE uid=? ORDER BY at,${db.walkOrder}`,
        id,
      ),
      purchases = await all('SELECT item,price,payer FROM purchases WHERE uid=?', id),
      owned = purchases.map((v) => v.item)
    const earned = Array(9).fill(0),
      dates = new Map(),
      friends = new Set()
    let count = 0,
      total = 0,
      longest = 0,
      progress = Array(9).fill(0)
    for (const w of walks) {
      total += w.meters
      longest = Math.max(w.meters, longest)
      const entry = dates.get(w.localday) ?? {
        localday: w.localday,
        meters: 0,
        seconds: 0,
        walks: 0,
      }
      entry.meters += w.meters
      entry.seconds += w.seconds
      entry.walks++
      dates.set(w.localday, entry)
      if (w.buddy) friends.add(w.buddy)
      progress = [
        total / 100,
        longest / 2000,
        +(w.hour < 8),
        +!!w.buddy,
        ++count / 5,
        total / 100000,
        dates.size / 3,
        +(w.hour >= 19),
        friends.size / 3,
      ].map((v, i) => {
        if (v >= 1 && !earned[i]) earned[i] = w.at
        return earned[i] ? 1 : v
      })
    }
    const paid = purchases.reduce(
      (a, r) => (r.payer === null ? a + (r.price ?? costs[r.item]) : a),
      0,
    )
    const gifted = (await get('SELECT coalesce(sum(price),0) total FROM spending WHERE uid=?', id))
      .total
    const days = Array.from(dates.values())
      .sort((a, b) => b.localday - a.localday)
      .slice(0, 366)
    const extra = await all('SELECT item,at FROM milestones WHERE uid=?', id)
    const explorer = await get('SELECT focus FROM explorers WHERE uid=?', id)
    const saved = await all('SELECT stamps FROM trails WHERE uid=?', id)
    const totalTrips = saved.length
    const visited = saved.reduce((best, r) => Math.max(best, stampCount(r.stamps)), 0)
    progress.push(
      explorer.focus,
      explorer.focus / 10,
      visited / 3,
      visited / 7,
      visited / 15,
      0,
      0,
      0,
      totalTrips / 3,
    )
    for (let i = 9; i < awards.length; i++) {
      earned[i] = extra.find((row) => row.item === i)?.at ?? 0
      progress[i] = earned[i] ? 1 : Math.min(0.99, progress[i])
    }
    return { balance: total - paid - gifted, owned, earned, progress, days }
  }
  async function journey(u) {
    return get(
      'SELECT meters,focus,started,length,island,roof,total FROM explorers JOIN voyages ON voyages.code=? WHERE uid=?',
      u.code,
      u.id,
    )
  }
  async function trail(uid, island) {
    return trailhead(
      await get('SELECT spot,stamps FROM trails WHERE uid=? AND island=?', uid, island),
    )
  }
  async function delivery(id, island, t) {
    const today = Math.floor(t / day)
    const row = await get(
      'SELECT pieces FROM postcards WHERE uid=? AND island=? AND day=?',
      id,
      island,
      today,
    )
    return { day: today, pieces: row?.pieces ?? 0 }
  }
  async function snapshot(u) {
    const trip = await journey(u)
    const t = now(),
      id = u.id
    const people = (
      await all(
        `SELECT u.id,u.name,u.face,u.place,u.until,u.wear,u.gear,u.activity,
        SUM(CASE WHEN w.at>=? THEN meters ELSE 0 END) w,
        SUM(CASE WHEN w.at>=? THEN meters ELSE 0 END) m,SUM(meters) y
        FROM users u LEFT JOIN walks w ON w.uid=u.id AND w.at>=?
        WHERE u.code=? GROUP BY u.id ORDER BY u.id`,
        t - 7 * day,
        t - 30 * day,
        t - 365 * day,
        u.code,
      )
    ).map(({ w, m, y, ...p }) => {
      if (p.until <= t) {
        p.until = 0
        p.place = -1
        p.activity = 0
      }
      return { ...p, distances: [w || 0, m || 0, y || 0] }
    })
    // A meeting pin is visible only in the pair's messages, for the life of the invite.
    await run(
      'UPDATE messages SET pin=NULL WHERE pin IS NOT NULL AND (closed!=0 OR CASE WHEN accepted>at THEN accepted ELSE at END<=?)',
      t - 7200000,
    )
    const messages = await all(
      `SELECT id,src,dst,kind,body,at,seen,accepted,closed,pin,activity,heart,note,quote FROM (SELECT id,src,dst,kind,body,at,seen,accepted,closed,pin,activity,heart,note,quote,row_number() OVER (PARTITION BY CASE WHEN src=? THEN dst ELSE src END ORDER BY id DESC) AS rn FROM messages WHERE src=? OR dst=?) AS recent WHERE rn<=100 ORDER BY id`,
      id,
      id,
      id,
    )
    for (const m of messages) {
      m.pin = m.pin ? JSON.parse(m.pin) : null
      m.expires = (m.accepted || m.at) + 7200000
    }
    const history = await all(
      'SELECT w.at,w.meters,w.seconds,u.name buddy FROM walks w LEFT JOIN users u ON u.id=w.buddy WHERE uid=? ORDER BY w.at DESC LIMIT 50',
      id,
    )
    return {
      id,
      people,
      messages,
      history,
      journey: {
        ...trip,
        trail: await trail(u.id, trip.island),
        delivery: await delivery(u.id, trip.island, t),
        now: t,
      },
      walking: u.walking,
      goal: u.goal,
      typing: people.filter((p) => typing.get(p.id + ':' + id) > t).map((p) => p.id),
      revision: revision(u.code),
      code: u.code,
      circle: (await get('SELECT title FROM circles WHERE code=?', u.code)).title,
      ...(await stats(id)),
    }
  }
  async function act(path, p, token, ip) {
    let changed
    const result = await db.transaction(
      () =>
        handle(path, p, token, ip, (code) => {
          changed = code
        }),
      path !== 'state' &&
        path !== 'photo' &&
        !(path === 'arcade' && ['progress', 'board', 'replay'].includes(p.op)),
    )
    // Wake listeners only after the database has committed their next snapshot.
    if (changed) {
      publish(changed)
      if (result.state) result.state.revision = revision(changed)
    }
    return result
  }
  async function handle(path, p, token, ip, markChanged) {
    const t = now()
    if (path === 'signup' || path === 'login') {
      limit('auth' + ip, 20)
      const login = string(p.login, 30).toLowerCase()
      check(
        /^[a-z0-9_.-]{3,30}$/.test(login),
        'Choose a username of 3–30 letters, digits, dots, dashes or underscores.',
      )
      check(
        typeof p.password === 'string' && p.password.length >= 8 && p.password.length <= 128,
        'Enter a password of 8–128 characters.',
      )
      const user = await get('SELECT * FROM users WHERE login=?', login),
        salt = user?.salt ?? key()
      const secret = await derive(p.password, salt, 64)
      let uid
      if (path === 'signup') {
        check(!(await get('SELECT id FROM users WHERE login=?', login)), 'That username is taken.')
        const code = p.code
          ? string(p.code, 20).toUpperCase()
          : randomBytes(6).toString('hex').toUpperCase()
        const name = string(p.name, 20),
          face = index(p.face, 8)
        if (p.code)
          check(await get('SELECT code FROM circles WHERE code=?', code), 'Check your invite code.')
        else await run('INSERT INTO circles VALUES (?,?)', code, string(p.circle))
        check(
          (await get('SELECT count(*) n FROM users WHERE code=?', code)).n < 32,
          'This circle is full.',
        )
        uid = (
          await get(
            'INSERT INTO users(login,salt,secret,name,face,code) VALUES (?,?,?,?,?,?) RETURNING id',
            login,
            salt,
            secret,
            name,
            face,
            code,
          )
        ).id
        await run('INSERT INTO explorers(uid) VALUES (?)', uid)
        await run('INSERT INTO voyages(code) VALUES (?) ON CONFLICT DO NOTHING', code)
      } else {
        check(user && timingSafeEqual(user.secret, secret), 'Check your username and password.')
        uid = user.id
      }
      if (path === 'signup') markChanged((await get('SELECT code FROM users WHERE id=?', uid)).code)
      const session = key()
      await run('DELETE FROM sessions WHERE expires<=?', t)
      await run('INSERT INTO sessions VALUES (?,?,?)', hash(session), uid, t + 30 * day)
      return {
        token: session,
        state: await snapshot(await get('SELECT * FROM users WHERE id=?', uid)),
      }
    }
    const u = await get(
      'SELECT users.* FROM sessions JOIN users ON uid=id WHERE token=? AND expires>?',
      hash(token),
      t,
    )
    check(u, 'Please sign in again.', 401)
    const id = u.id
    async function peer() {
      check(
        Number.isSafeInteger(p.to) &&
          p.to !== id &&
          (await get('SELECT id FROM users WHERE code=? AND id=?', u.code, p.to)),
        'Choose someone from your circle.',
      )
    }
    switch (path) {
      case 'arcade': {
        limit('arcade' + id, 80)
        return arcade(db, u, p, t, check, markChanged)
      }
      case 'device': {
        limit('device' + id, 15)
        check(typeof p.chats === 'boolean' && typeof p.plans === 'boolean')
        if (p.chats || p.plans)
          check(
            typeof p.device === 'string' &&
              /^(?:Exponent|Expo)PushToken\[[a-zA-Z0-9_-]{6,180}\]$/.test(p.device),
            'Invalid notification token.',
          )
        await register(db, hash(token), id, p)
        return { state: await snapshot(u) }
      }
      case 'preferences': {
        const device = await get('SELECT chats,plans FROM devices WHERE session_key=?', hash(token))
        return {
          chats: !!device?.chats,
          plans: !!device?.plans,
          enabled: process.env.CAMPUSPAL_PUSH === 'on',
        }
      }
      case 'state':
        break
      case 'delete': {
        limit('delete' + id, 5)
        check(typeof p.password === 'string' && p.password.length <= 128, 'Enter your password.')
        const secret = await derive(p.password, u.salt, 64)
        check(timingSafeEqual(secret, u.secret), 'Incorrect password.')

        await run(
          'DELETE FROM deliveries WHERE sender=? OR session_key IN(SELECT session_key FROM devices WHERE uid=?)',
          id,
          id,
        )
        await run('DELETE FROM devices WHERE uid=?', id)
        await run('DELETE FROM messages WHERE src=? OR dst=?', id, id)
        await run('UPDATE walks SET buddy=NULL WHERE buddy=?', id)
        await run('DELETE FROM walks WHERE uid=?', id)
        await run('DELETE FROM sessions WHERE uid=?', id)
        await run('DELETE FROM spending WHERE uid=?', id)
        await run('DELETE FROM purchases WHERE uid=?', id)
        await run('DELETE FROM milestones WHERE uid=?', id)
        await run('DELETE FROM postcards WHERE uid=?', id)
        await run('DELETE FROM trails WHERE uid=?', id)
        await run('DELETE FROM explorers WHERE uid=?', id)
        await run('DELETE FROM game_cups WHERE uid=?', id)
        await run('DELETE FROM game_players WHERE uid=?', id)
        await run('DELETE FROM users WHERE id=?', id)
        await run(
          'DELETE FROM voyages WHERE code=? AND NOT EXISTS (SELECT 1 FROM users WHERE code=?)',
          u.code,
          u.code,
        )
        await run(
          'DELETE FROM circles WHERE code=? AND NOT EXISTS (SELECT 1 FROM users WHERE code=?)',
          u.code,
          u.code,
        )

        markChanged(u.code)
        return {}
      }
      case 'logout':
        await forget(db, hash(token))
        await run('DELETE FROM sessions WHERE token=?', hash(token))
        await run('UPDATE users SET until=0 WHERE id=?', id)
        markChanged(u.code)
        return {}
      case 'profile':
        await run(
          'UPDATE users SET name=?,face=? WHERE id=?',
          string(p.name, 20),
          index(p.face, 8),
          id,
        )
        break
      case 'goal':
        check(goals.includes(p.goal))
        await run('UPDATE users SET goal=? WHERE id=?', p.goal, id)
        break
      case 'status':
        check(windows.includes(p.minutes ?? 60) && typeof p.free === 'boolean')
        await run(
          'UPDATE users SET place=?,until=?,activity=? WHERE id=?',
          index(p.place, places.length),
          p.free ? t + (p.minutes ?? 60) * 60000 : 0,
          index(p.activity ?? 0, activities.length),
          id,
        )
        break
      case 'focus': {
        const j = await journey(u)
        check(!j.started, 'Your timer is already running.')
        check(!u.walking, 'Finish your walk first.')
        check(
          sessions.some((o) => o.seconds === p.seconds) && (p.seconds !== 15 || !j.focus),
          'Choose a focus time.',
        )
        await run('UPDATE explorers SET started=?, length=? WHERE uid=?', t, p.seconds, id)
        break
      }
      case 'collect':
      case 'stopFocus': {
        const j = await journey(u)
        check(j.started && j.started === p.start, 'This timer has already ended.')
        const reward = path === 'collect' ? sessions.find((o) => o.seconds === j.length).reward : 0
        if (reward) {
          await grant(id, 9)
          if (j.focus + reward >= 10) await grant(id, 10)
          check(t >= j.started + j.length * 1000, 'Your timer is still running.')
          await run('UPDATE voyages SET total=total+? WHERE code=?', reward, u.code)
        }
        await run('UPDATE explorers SET started=0,length=0,focus=focus+? WHERE uid=?', reward, id)
        break
      }
      case 'discover': {
        const current = await journey(u)
        check(current.island === p.island, 'Reopen this world to explore it.')
        const { spot, stamps } = await trail(id, current.island)
        // A trip between two stops costs one round trip, even across the entire map.
        const path = p.path ?? [p.spot]
        check(Array.isArray(path) && path.length > 0 && path.length <= 6 && path.at(-1) === p.spot)
        check(p.from === spot || p.spot === spot, 'Your pal moved. Reopen this trail.')
        let visited = stamps | (1 << spot)
        if (p.from === spot) {
          for (const [i, stop] of path.entries()) {
            const last = i === 0 ? spot : path[i - 1]
            check(
              neighbours(last).includes(stop) || (path.length === 1 && stop === spot),
              'Follow a connecting path from your current stop.',
            )
            visited |= 1 << stop
          }
        }
        await run(
          'INSERT INTO trails(uid,island,spot,stamps) VALUES(?,?,?,?) ON CONFLICT(uid,island) DO UPDATE SET spot=excluded.spot,stamps=excluded.stamps',
          id,
          current.island,
          p.spot,
          visited,
        )
        const mail = await delivery(id, current.island, t)
        const pieces = deliveryRoute(current.island, mail.day).reduce(
          (mask, stop, i) =>
            (p.from === spot ? path : [spot]).includes(stop) ? mask | (1 << i) : mask,
          mail.pieces,
        )
        if (pieces !== mail.pieces) {
          await run(
            'INSERT INTO postcards(uid,island,day,pieces) VALUES(?,?,?,?) ON CONFLICT(uid,island,day) DO UPDATE SET pieces=excluded.pieces',
            id,
            current.island,
            mail.day,
            pieces,
          )
          await run('DELETE FROM postcards WHERE uid=? AND day<? AND pieces!=7', id, mail.day)
        }
        const count = stampCount(visited)
        for (const [goal, item] of [
          [3, 11],
          [7, 12],
          [15, 13],
        ])
          if (count >= goal && stampCount(stamps) < goal) await grant(id, item)
        if (!stamps && (await get('SELECT count(*) n FROM trails WHERE uid=?', id)).n >= 3)
          await grant(id, 17)
        return { state: await snapshot(u) }
      }
      case 'travel': {
        const j = await journey(u)
        check(
          Number.isSafeInteger(p.island) && p.island >= 0 && p.island <= frontier(j.total),
          'That world is still locked.',
        )
        await run('UPDATE explorers SET island=? WHERE uid=?', p.island, id)
        break
      }
      case 'paint':
        if ((await journey(u)).roof !== p.roof) await grant(id, 16)
        await run('UPDATE explorers SET roof=? WHERE uid=?', index(p.roof, roofs.length), id)
        break
      case 'start':
        check(!(await journey(u)).started, 'End your focus timer first.')
        check(!u.walking, 'Already recording.')
        await run('UPDATE users SET walking=? WHERE id=?', t, id)
        break
      case 'cancel':
        check(!p.start || p.start === u.walking, 'This walk has already ended.')
        await run('UPDATE users SET walking=0 WHERE id=?', id)
        break
      case 'finish': {
        const paused = p.paused ?? 0
        check(Number.isSafeInteger(paused) && paused >= 0)
        const seconds = Math.floor((t - u.walking) / 1000) - paused
        check(u.walking && p.start === u.walking, 'This walk has already ended.')
        check(
          Number.isSafeInteger(p.meters) &&
            p.meters >= 10 &&
            p.meters <= Math.min(50000, seconds * 3.8 + 5),
          'Keep walking until at least 10 m are recorded at walking pace.',
        )
        check(Number.isInteger(p.offset) && Math.abs(p.offset) <= 840)
        if (p.to) {
          await peer()
          check(
            await get(
              "SELECT id FROM messages WHERE kind='invite' AND (closed=0 OR closed>=?) AND accepted>0 AND accepted BETWEEN ? AND ? AND ((src=? AND dst=?) OR (src=? AND dst=?))",
              u.walking,
              u.walking - 2 * 3600000,
              u.walking,
              id,
              p.to,
              p.to,
              id,
            ),
            'Accept a fresh walk invitation before starting together.',
          )
        }
        const { meters } = await journey(u)
        const sparks = Math.floor((meters + p.meters) / 100) - Math.floor(meters / 100)
        await run('UPDATE explorers SET meters=meters+? WHERE uid=?', p.meters, id)
        if (sparks) await run('UPDATE voyages SET total=total+? WHERE code=?', sparks, u.code)
        const local = u.walking - p.offset * 60000

        await run(
          'INSERT INTO walks(uid,at,meters,seconds,buddy,hour,localday) VALUES (?,?,?,?,?,?,?)',
          id,
          t,
          p.meters,
          seconds,
          p.to || null,
          new Date(local).getUTCHours(),
          Math.floor(local / day),
        )
        await run('UPDATE users SET walking=0 WHERE id=?', id)

        break
      }
      case 'gift': {
        await peer()
        await enqueue(db, p.to, id, 'gift', t)
        await grant(id, 15)
        const i = index(p.item, costs.length)
        check((await stats(id)).balance >= costs[i], 'Walk a little farther to send this gift.')
        check(
          !(await get('SELECT item FROM purchases WHERE uid=? AND item=?', p.to, i)),
          'Your friend already owns this item.',
        )

        await run('INSERT INTO spending VALUES (?,?)', id, costs[i])
        await run(
          'INSERT INTO purchases(uid,item,payer,price) VALUES(?,?,?,?)',
          p.to,
          i,
          id,
          costs[i],
        )
        await run(
          "INSERT INTO messages(src,dst,kind,body,at) VALUES(?,?,'gift',?,?)",
          id,
          p.to,
          String(i),
          t,
        )

        break
      }
      case 'buy': {
        const i = index(p.item, costs.length),
          s = await stats(id)
        check(!s.owned.includes(i) && s.balance >= costs[i], 'Check your balance and wardrobe.')
        await run('INSERT INTO purchases(uid,item,price) VALUES (?,?,?)', id, i, costs[i])
        await run('UPDATE users SET gear=? WHERE id=?', i, id)
        break
      }
      case 'equip':
        check(p.item === -1 || (await stats(id)).owned.includes(p.item), 'Get this item first.')
        await run('UPDATE users SET gear=? WHERE id=?', p.item, id)
        break
      case 'wear':
        check(
          p.item === -1 || (await stats(id)).earned[index(p.item, awards.length)],
          'Earn this badge first.',
        )
        await run('UPDATE users SET wear=? WHERE id=?', p.item, id)
        break
      case 'heart':
        check(typeof p.active === 'boolean')
        check(
          (
            await run(
              'UPDATE messages SET heart=? WHERE id=? AND dst=?',
              Number(p.active),
              p.message,
              id,
            )
          ).changes,
          'Message unavailable.',
          404,
        )
        break
      case 'typing': {
        await peer()
        limit('typing' + id, 60)
        for (const [k, until] of typing) if (until <= t) typing.delete(k)
        typing.set(id + ':' + p.to, t + 3900)
        markChanged(u.code)
        return {}
      }
      case 'dismiss':
        check(
          (
            await run(
              "UPDATE messages SET closed=?,pin=NULL WHERE id=? AND kind='invite' AND (src=? OR dst=?) AND closed=0",
              t,
              p.message,
              id,
              id,
            )
          ).changes,
          'Invitation unavailable.',
        )
        break
      case 'message': {
        await peer()
        limit('msg' + id, 45)
        const kind = p.kind
        check(['text', 'invite', 'badge', 'photo', 'wave', 'postcard'].includes(kind))
        let body = '',
          photo = null
        if (kind === 'text') body = string(p.body, 1500)
        if (kind === 'postcard') {
          check(
            Number.isSafeInteger(p.body) &&
              p.body >= 0 &&
              (await get(
                'SELECT day FROM postcards WHERE uid=? AND island=? AND pieces=7',
                id,
                p.body,
              )),
            'Find all three letters first.',
          )
          body = String(p.body)
        }
        if (kind === 'badge') {
          check((await stats(id)).earned[index(p.body, awards.length)], 'Earn this badge first.')
          body = String(p.body)
        }
        let pin = null,
          note = '',
          activity = 0,
          quote = null
        if (kind === 'invite') {
          body = places[index(p.body, places.length)]
          activity = index(p.activity ?? 0, activities.length)
          if (p.note) note = string(p.note, 60)
          if (p.pin) {
            const { latitude, longitude } = p.pin
            check(
              Number.isFinite(latitude) &&
                Number.isFinite(longitude) &&
                Math.abs(latitude) <= 90 &&
                Math.abs(longitude) <= 180,
            )
            pin = JSON.stringify({ latitude, longitude })
          }
        }
        if (p.reply) {
          const m = await get(
            'SELECT kind,body FROM messages WHERE id=? AND ((src=? AND dst=?) OR (src=? AND dst=?))',
            p.reply,
            id,
            p.to,
            p.to,
            id,
          )
          check(m, 'Cannot reply to this message.')
          quote =
            m.kind === 'gift'
              ? products[+m.body]
              : m.kind === 'text'
                ? m.body.slice(0, 100)
                : m.kind === 'invite'
                  ? m.body
                  : m.kind
        }
        if (kind === 'photo') {
          photo = Buffer.from(string(p.body, 1400000), 'base64')
          check(
            photo[0] === 255 && photo[1] === 216 && photo[2] === 255,
            'Choose a smaller JPEG photo.',
          )
        }
        await run(
          'INSERT INTO messages(src,dst,kind,body,at,photo,activity,note,pin,quote) VALUES(?,?,?,?,?,?,?,?,?,?)',
          id,
          p.to,
          kind,
          body,
          t,
          photo,
          activity,
          note,
          pin,
          quote,
        )
        typing.delete(id + ':' + p.to)
        await enqueue(db, p.to, id, kind === 'invite' ? 'invite' : 'chat', t)
        break
      }
      case 'photo': {
        const msg = await get(
          "SELECT photo FROM messages WHERE id=? AND kind='photo' AND (src=? OR dst=?)",
          p.message,
          id,
          id,
        )
        check(msg, 'Photo unavailable.', 404)
        return { uri: 'data:image/jpeg;base64,' + Buffer.from(msg.photo).toString('base64') }
      }
      case 'seen':
        await peer()
        await run(
          "DELETE FROM deliveries WHERE kind='chat' AND sender=? AND attempts=0 AND session_key IN (SELECT session_key FROM devices WHERE uid=?) AND NOT EXISTS(SELECT 1 FROM messages WHERE src=? AND dst=? AND id>?)",
          p.to,
          id,
          p.to,
          id,
          p.last,
        )
        await run('UPDATE messages SET seen=1 WHERE dst=? AND src=? AND id<=?', id, p.to, p.last)
        break
      case 'accept':
        check(
          (
            await run(
              "UPDATE messages SET accepted=? WHERE id=? AND kind='invite' AND dst=? AND accepted=0 AND closed=0 AND at>?",
              t,
              p.message,
              id,
              t - 7200000,
            )
          ).changes,
          'Invitation expired or already accepted.',
        )
        const sender = (await get('SELECT src FROM messages WHERE id=?', p.message)).src
        await grant(id, 14)
        await grant(sender, 14)
        await enqueue(db, sender, id, 'accepted', t)
        break
      default:
        check(false, 'Not found.', 404)
    }
    if (path !== 'state') markChanged(u.code)
    return { state: await snapshot(await get('SELECT * FROM users WHERE id=?', id)) }
  }
  const server = createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    try {
      const path = new URL(req.url, 'http://localhost').pathname
      if (req.method === 'GET' && path === '/health') {
        // Avoid waking a sleeping hosted database on every infrastructure health probe.
        if (!storage) await get('SELECT 1')
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ ok: true, service: 'campuspal', version: 1 }))
        return
      }
      if (path === '/api/sabotage') {
        // Public, isolated daily board. Never send cookies or account credentials.
        res.setHeader('Access-Control-Allow-Origin', '*')
        if (req.method === 'OPTIONS') {
          res.setHeader('Access-Control-Allow-Methods', 'POST')
          res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
          return res.writeHead(204).end()
        }
      }
      // Only local Metro development needs cross-origin API requests.
      if (
        localWeb &&
        path.startsWith('/api/') &&
        ['http://localhost:8081', 'http://127.0.0.1:8081'].includes(req.headers.origin)
      ) {
        res.setHeader('Access-Control-Allow-Origin', req.headers.origin)
        res.setHeader('Vary', 'Origin')
        if (req.method === 'OPTIONS') {
          res.setHeader('Access-Control-Allow-Methods', 'POST')
          res.setHeader(
            'Access-Control-Allow-Headers',
            'content-type, authorization, x-campuspal-format',
          )
          res.writeHead(204).end()
          return
        }
      }
      if (req.method === 'GET') {
        const root = resolve('dist'),
          file = resolve(root, '.' + (path === '/' ? '/index.html' : path))
        check(file.startsWith(root + sep) && existsSync(file), 'Not found.', 404)
        const type = {
          '.js': 'application/javascript',
          '.html': 'text/html',
          '.png': 'image/png',
          '.ico': 'image/x-icon',
          '.ttf': 'font/ttf',
          '.css': 'text/css',
          '.jpg': 'image/jpeg',
        }[extname(file)]
        res.setHeader('Content-Type', type || 'application/octet-stream')
        createReadStream(file)
          .on('error', () => res.destroy())
          .pipe(res)
        return
      }
      check(req.method === 'POST' && path.startsWith('/api/'), 'Not found.', 404)
      const chunks = []
      let bytes = 0
      for await (const buf of req) {
        bytes += buf.length
        if (path === '/api/arcade' || path === '/api/sabotage')
          check(bytes <= 2048, 'Game request too large.', 413)
        check(bytes <= 1500000, 'Photo too large.', 413)
        chunks.push(buf)
      }
      const p = JSON.parse(Buffer.concat(chunks).toString())
      check(p && typeof p === 'object')
      if (path === '/api/sabotage') {
        limit('cup:' + req.socket.remoteAddress, 300)
        const result = await db.transaction(() => cup(db, now(), p, check))
        res.setHeader('Content-Type', 'application/json')
        return res.end(JSON.stringify(result))
      }
      if (path === '/api/changes') {
        const bearer = req.headers.authorization?.replace(/^Bearer /, '') || ''
        await changes(bearer, p.revision, res)
        if (res.destroyed) return
        const result = await act('state', {}, bearer, req.socket.remoteAddress)
        res.setHeader('Content-Type', 'application/json')
        res.end(encodeResponse(result, req.headers['x-campuspal-format']))
        return
      }
      const result = await act(
        path.slice(5),
        p,
        req.headers.authorization?.replace(/^Bearer /, '') || '',
        req.socket.remoteAddress,
      )
      res.setHeader('Content-Type', 'application/json')
      res.end(encodeResponse(result, req.headers['x-campuspal-format']))
    } catch (e) {
      res.statusCode = e.status || (e instanceof SyntaxError ? 400 : 500)
      if (res.statusCode === 500) console.error(e)
      res.end(JSON.stringify({ error: e.status ? e.message : 'Could not complete request.' }))
    }
  })
  const stopPush = process.env.CAMPUSPAL_PUSH === 'on' ? startSender(db, now) : null
  server.on('close', () => {
    stopPush?.()
    db.close()
  })
  return server
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  mkdirSync('data', { recursive: true })
  const port = Number(process.env.PORT || 8787)
  const storage =
    process.env.DATABASE_URL || process.env.RENDER
      ? await hostedDatabase(process.env.DATABASE_URL)
      : undefined
  createApp(undefined, Date.now, { storage }).listen(port, '0.0.0.0', () =>
    console.log('CampusPal listening on port ' + port),
  )
}
