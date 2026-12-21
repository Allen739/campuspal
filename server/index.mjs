import { createServer } from 'node:http'
import { DatabaseSync } from 'node:sqlite'
import { randomBytes, createHash, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { mkdirSync, existsSync, createReadStream } from 'node:fs'
import { resolve, extname, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import { costs, places, activities, windows, products, goals } from '../src/model.ts'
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
export function createApp(file = 'data/campus.sqlite', now = Date.now, { localWeb = false } = {}) {
  const db = new DatabaseSync(file)
  db.exec(`PRAGMA journal_mode=WAL;
 CREATE TABLE IF NOT EXISTS circles(code TEXT PRIMARY KEY,title TEXT);
 CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY AUTOINCREMENT,login TEXT UNIQUE,salt TEXT,secret BLOB,name TEXT,face INTEGER,code TEXT,place INTEGER DEFAULT 7,until INTEGER DEFAULT 0,wear INTEGER DEFAULT -1,gear INTEGER DEFAULT -1,walking INTEGER DEFAULT 0);
 CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,uid INTEGER,expires INTEGER);
 CREATE TABLE IF NOT EXISTS purchases(uid INTEGER,item INTEGER,PRIMARY KEY(uid,item));
 CREATE TABLE IF NOT EXISTS walks(uid INTEGER,at INTEGER,meters INTEGER,seconds INTEGER,buddy INTEGER,hour INTEGER,localday INTEGER);
 CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY AUTOINCREMENT,src INTEGER,dst INTEGER,kind TEXT,body TEXT,at INTEGER,seen INTEGER DEFAULT 0,accepted INTEGER DEFAULT 0,photo BLOB);
 CREATE INDEX IF NOT EXISTS walks_by_user ON walks(uid,at);
 CREATE INDEX IF NOT EXISTS inbox ON messages(dst,src,id);
 CREATE INDEX IF NOT EXISTS outbox ON messages(src,dst,id);`)
  const get = (s, ...a) => db.prepare(s).get(...a),
    all = (s, ...a) => db.prepare(s).all(...a),
    run = (s, ...a) => db.prepare(s).run(...a)
  // Upgrade existing databases in place. Old invitations default to walks.
  function migrate(table, columns) {
    const present = all('PRAGMA table_info(' + table + ')').map((c) => c.name)
    for (const [name, type] of Object.entries(columns))
      if (!present.includes(name))
        db.exec('ALTER TABLE ' + table + ' ADD COLUMN ' + name + ' ' + type)
  }
  migrate('users', { activity: 'INTEGER DEFAULT 0', goal: 'INTEGER DEFAULT 5000' })
  migrate('messages', {
    activity: 'INTEGER DEFAULT 0',
    closed: 'INTEGER DEFAULT 0',
    note: "TEXT DEFAULT ''",
    heart: 'INTEGER DEFAULT 0',
    quote: 'TEXT',
    pin: 'TEXT',
  })
  migrate('purchases', { payer: 'INTEGER', price: 'INTEGER' })
  // Each purchase keeps the original price. Gifts remain charged if a recipient leaves.
  db.exec('CREATE TABLE IF NOT EXISTS spending(uid INTEGER, price INTEGER)')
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
    const u = get(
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
  function stats(id) {
    const walks = all('SELECT * FROM walks WHERE uid=? ORDER BY at,rowid', id),
      owned = all('SELECT item FROM purchases WHERE uid=?', id).map((v) => v.item)
    const earned = Array(9).fill(0),
      dates = new Set(),
      friends = new Set()
    let count = 0,
      total = 0,
      longest = 0,
      progress = Array(9).fill(0)
    for (const w of walks) {
      total += w.meters
      longest = Math.max(w.meters, longest)
      dates.add(w.localday)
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
    const paid = all('SELECT item,price FROM purchases WHERE uid=? AND payer IS NULL', id).reduce(
      (a, r) => a + (r.price ?? costs[r.item]),
      0,
    )
    const gifted = get('SELECT coalesce(sum(price),0) total FROM spending WHERE uid=?', id).total
    const days = all(
      'SELECT localday,sum(meters) meters,sum(seconds) seconds,count(*) walks FROM walks WHERE uid=? GROUP BY localday ORDER BY localday DESC LIMIT 366',
      id,
    )
    return { balance: total - paid - gifted, owned, earned, progress, days }
  }
  function snapshot(u) {
    const t = now(),
      id = u.id
    const people = all(
      'SELECT id,name,face,place,until,wear,gear,activity FROM users WHERE code=? ORDER BY id',
      u.code,
    ).map((p) => {
      if (p.until <= t) {
        p.until = 0
        p.place = -1
        p.activity = 0
      }
      const sums = get(
        'SELECT SUM(CASE WHEN at>=? THEN meters ELSE 0 END) w,SUM(CASE WHEN at>=? THEN meters ELSE 0 END) m,SUM(meters) y FROM walks WHERE uid=? AND at>=?',
        t - 7 * day,
        t - 30 * day,
        p.id,
        t - 365 * day,
      )
      return { ...p, distances: [sums.w || 0, sums.m || 0, sums.y || 0] }
    })
    // A meeting pin is visible only in the pair's messages, for the life of the invite.
    run(
      'UPDATE messages SET pin=NULL WHERE pin IS NOT NULL AND (closed!=0 OR max(at,accepted)<=?)',
      t - 7200000,
    )
    const messages = all(
      `SELECT id,src,dst,kind,body,at,seen,accepted,closed,pin,activity,heart,note,quote FROM (SELECT id,src,dst,kind,body,at,seen,accepted,closed,pin,activity,heart,note,quote,row_number() OVER (PARTITION BY CASE WHEN src=? THEN dst ELSE src END ORDER BY id DESC) AS row FROM messages WHERE src=? OR dst=?) WHERE row<=100 ORDER BY id`,
      id,
      id,
      id,
    )
    for (const m of messages) {
      m.pin = m.pin ? JSON.parse(m.pin) : null
      m.expires = (m.accepted || m.at) + 7200000
    }
    const history = all(
      'SELECT w.at,w.meters,w.seconds,u.name buddy FROM walks w LEFT JOIN users u ON u.id=w.buddy WHERE uid=? ORDER BY w.at DESC LIMIT 50',
      id,
    )
    return {
      id,
      people,
      messages,
      history,
      walking: u.walking,
      goal: u.goal,
      typing: people.filter((p) => typing.get(p.id + ':' + id) > t).map((p) => p.id),
      revision: revision(u.code),
      code: u.code,
      circle: get('SELECT title FROM circles WHERE code=?', u.code).title,
      ...stats(id),
    }
  }
  async function act(path, p, token, ip) {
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
      const user = get('SELECT * FROM users WHERE login=?', login),
        salt = user?.salt ?? key()
      const secret = await derive(p.password, salt, 64)
      let uid
      if (path === 'signup') {
        check(!get('SELECT id FROM users WHERE login=?', login), 'That username is taken.')
        const code = p.code
          ? string(p.code, 20).toUpperCase()
          : randomBytes(6).toString('hex').toUpperCase()
        const name = string(p.name, 20),
          face = index(p.face, 8)
        if (p.code)
          check(get('SELECT code FROM circles WHERE code=?', code), 'Check your invite code.')
        else run('INSERT INTO circles VALUES (?,?)', code, string(p.circle))
        check(get('SELECT count(*) n FROM users WHERE code=?', code).n < 32, 'This circle is full.')
        uid = run(
          'INSERT INTO users(login,salt,secret,name,face,code) VALUES (?,?,?,?,?,?)',
          login,
          salt,
          secret,
          name,
          face,
          code,
        ).lastInsertRowid
      } else {
        check(user && timingSafeEqual(user.secret, secret), 'Check your username and password.')
        uid = user.id
      }
      if (path === 'signup') publish(get('SELECT code FROM users WHERE id=?', uid).code)
      const session = key()
      run('DELETE FROM sessions WHERE expires<=?', t)
      run('INSERT INTO sessions VALUES (?,?,?)', hash(session), uid, t + 30 * day)
      return { token: session, state: snapshot(get('SELECT * FROM users WHERE id=?', uid)) }
    }
    const u = get(
      'SELECT users.* FROM sessions JOIN users ON uid=id WHERE token=? AND expires>?',
      hash(token),
      t,
    )
    check(u, 'Please sign in again.', 401)
    const id = u.id
    function peer() {
      check(
        Number.isSafeInteger(p.to) &&
          p.to !== id &&
          get('SELECT id FROM users WHERE code=? AND id=?', u.code, p.to),
        'Choose someone from your circle.',
      )
    }
    switch (path) {
      case 'state':
        break
      case 'delete': {
        limit('delete' + id, 5)
        check(typeof p.password === 'string' && p.password.length <= 128, 'Enter your password.')
        const secret = await derive(p.password, u.salt, 64)
        check(timingSafeEqual(secret, u.secret), 'Incorrect password.')
        db.exec('BEGIN')
        try {
          run('DELETE FROM messages WHERE src=? OR dst=?', id, id)
          run('UPDATE walks SET buddy=NULL WHERE buddy=?', id)
          run('DELETE FROM walks WHERE uid=?', id)
          run('DELETE FROM sessions WHERE uid=?', id)
          run('DELETE FROM spending WHERE uid=?', id)
          run('DELETE FROM purchases WHERE uid=?', id)
          run('DELETE FROM users WHERE id=?', id)
          run(
            'DELETE FROM circles WHERE code=? AND NOT EXISTS (SELECT 1 FROM users WHERE code=?)',
            u.code,
            u.code,
          )
          db.exec('COMMIT')
        } catch (e) {
          db.exec('ROLLBACK')
          throw e
        }
        publish(u.code)
        return {}
      }
      case 'logout':
        run('DELETE FROM sessions WHERE token=?', hash(token))
        run('UPDATE users SET until=0 WHERE id=?', id)
        publish(u.code)
        return {}
      case 'profile':
        run('UPDATE users SET name=?,face=? WHERE id=?', string(p.name, 20), index(p.face, 8), id)
        break
      case 'goal':
        check(goals.includes(p.goal))
        run('UPDATE users SET goal=? WHERE id=?', p.goal, id)
        break
      case 'status':
        check(windows.includes(p.minutes ?? 60) && typeof p.free === 'boolean')
        run(
          'UPDATE users SET place=?,until=?,activity=? WHERE id=?',
          index(p.place, places.length),
          p.free ? t + (p.minutes ?? 60) * 60000 : 0,
          index(p.activity ?? 0, activities.length),
          id,
        )
        break
      case 'start':
        check(!u.walking, 'Already recording.')
        run('UPDATE users SET walking=? WHERE id=?', t, id)
        break
      case 'cancel':
        check(!p.start || p.start === u.walking, 'This walk has already ended.')
        run('UPDATE users SET walking=0 WHERE id=?', id)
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
          peer()
          check(
            get(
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
        const local = u.walking - p.offset * 60000
        db.exec('BEGIN')
        try {
          run(
            'INSERT INTO walks VALUES (?,?,?,?,?,?,?)',
            id,
            t,
            p.meters,
            seconds,
            p.to || null,
            new Date(local).getUTCHours(),
            Math.floor(local / day),
          )
          run('UPDATE users SET walking=0 WHERE id=?', id)
          db.exec('COMMIT')
        } catch (e) {
          db.exec('ROLLBACK')
          throw e
        }
        break
      }
      case 'gift': {
        peer()
        const i = index(p.item, costs.length)
        check(stats(id).balance >= costs[i], 'Walk a little farther to send this gift.')
        check(
          !get('SELECT item FROM purchases WHERE uid=? AND item=?', p.to, i),
          'Your friend already owns this item.',
        )
        db.exec('BEGIN')
        try {
          run('INSERT INTO spending VALUES (?,?)', id, costs[i])
          run('INSERT INTO purchases(uid,item,payer,price) VALUES(?,?,?,?)', p.to, i, id, costs[i])
          run(
            "INSERT INTO messages(src,dst,kind,body,at) VALUES(?,?,'gift',?,?)",
            id,
            p.to,
            String(i),
            t,
          )
          db.exec('COMMIT')
        } catch (e) {
          db.exec('ROLLBACK')
          throw e
        }
        break
      }
      case 'buy': {
        const i = index(p.item, costs.length),
          s = stats(id)
        check(!s.owned.includes(i) && s.balance >= costs[i], 'Check your balance and wardrobe.')
        run('INSERT INTO purchases(uid,item,price) VALUES (?,?,?)', id, i, costs[i])
        run('UPDATE users SET gear=? WHERE id=?', i, id)
        break
      }
      case 'equip':
        check(p.item === -1 || stats(id).owned.includes(p.item), 'Get this item first.')
        run('UPDATE users SET gear=? WHERE id=?', p.item, id)
        break
      case 'wear':
        check(p.item === -1 || stats(id).earned[index(p.item, 9)], 'Earn this badge first.')
        run('UPDATE users SET wear=? WHERE id=?', p.item, id)
        break
      case 'heart':
        check(typeof p.active === 'boolean')
        check(
          run('UPDATE messages SET heart=? WHERE id=? AND dst=?', Number(p.active), p.message, id)
            .changes,
          'Message unavailable.',
          404,
        )
        break
      case 'typing': {
        peer()
        limit('typing' + id, 60)
        for (const [k, until] of typing) if (until <= t) typing.delete(k)
        typing.set(id + ':' + p.to, t + 3900)
        publish(u.code)
        return {}
      }
      case 'dismiss':
        check(
          run(
            "UPDATE messages SET closed=?,pin=NULL WHERE id=? AND kind='invite' AND (src=? OR dst=?) AND closed=0",
            t,
            p.message,
            id,
            id,
          ).changes,
          'Invitation unavailable.',
        )
        break
      case 'message': {
        peer()
        limit('msg' + id, 45)
        const kind = p.kind
        check(['text', 'invite', 'badge', 'photo', 'wave'].includes(kind))
        let body = '',
          photo = null
        if (kind === 'text') body = string(p.body, 1500)
        if (kind === 'badge') {
          check(stats(id).earned[index(p.body, 9)], 'Earn this badge first.')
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
          const m = get(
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
        run(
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
        break
      }
      case 'photo': {
        const msg = get(
          "SELECT photo FROM messages WHERE id=? AND kind='photo' AND (src=? OR dst=?)",
          p.message,
          id,
          id,
        )
        check(msg, 'Photo unavailable.', 404)
        return { uri: 'data:image/jpeg;base64,' + Buffer.from(msg.photo).toString('base64') }
      }
      case 'seen':
        peer()
        run('UPDATE messages SET seen=1 WHERE dst=? AND src=? AND id<=?', id, p.to, p.last)
        break
      case 'accept':
        check(
          run(
            "UPDATE messages SET accepted=? WHERE id=? AND kind='invite' AND dst=? AND accepted=0 AND closed=0 AND at>?",
            t,
            p.message,
            id,
            t - 7200000,
          ).changes,
          'Invitation expired or already accepted.',
        )
        break
      default:
        check(false, 'Not found.', 404)
    }
    if (path !== 'state') publish(u.code)
    return { state: snapshot(get('SELECT * FROM users WHERE id=?', id)) }
  }
  const server = createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    try {
      const path = new URL(req.url, 'http://localhost').pathname
      if (req.method === 'GET' && path === '/health') {
        get('SELECT 1')
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ ok: true }))
        return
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
          res.setHeader('Access-Control-Allow-Headers', 'content-type, authorization')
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
        check(bytes <= 1500000, 'Photo too large.', 413)
        chunks.push(buf)
      }
      const p = JSON.parse(Buffer.concat(chunks).toString())
      check(p && typeof p === 'object')
      if (path === '/api/changes') {
        const bearer = req.headers.authorization?.replace(/^Bearer /, '') || ''
        await changes(bearer, p.revision, res)
        if (res.destroyed) return
        const result = await act('state', {}, bearer, req.socket.remoteAddress)
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify(result))
        return
      }
      const result = await act(
        path.slice(5),
        p,
        req.headers.authorization?.replace(/^Bearer /, '') || '',
        req.socket.remoteAddress,
      )
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify(result))
    } catch (e) {
      res.statusCode = e.status || (e instanceof SyntaxError ? 400 : 500)
      if (res.statusCode === 500) console.error(e)
      res.end(JSON.stringify({ error: e.status ? e.message : 'Could not complete request.' }))
    }
  })
  server.on('close', () => db.close())
  return server
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  mkdirSync('data', { recursive: true })
  const port = Number(process.env.PORT || 8787)
  createApp().listen(port, '0.0.0.0', () => console.log('CampusPal listening on port ' + port))
}
