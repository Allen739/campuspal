import { DatabaseSync } from 'node:sqlite'
import { AsyncLocalStorage } from 'node:async_hooks'
import { readFileSync } from 'node:fs'

const worlds = ['worlds', 'arcade', 'sabotage']
  .map((file) => readFileSync(new URL('./' + file + '.sql', import.meta.url), 'utf8'))
  .join('\n')
export function sqlite(file) {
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

  db.exec(worlds)
  // Serialize asynchronous handlers so other requests cannot observe partial changes.
  let last = Promise.resolve()
  function transaction(work) {
    const next = last.then(async () => {
      db.exec('BEGIN IMMEDIATE')
      try {
        const result = await work()
        db.exec('COMMIT')
        return result
      } catch (err) {
        db.exec('ROLLBACK')
        throw err
      }
    })
    last = next.catch(() => {})
    return next
  }
  return { get, all, run, transaction, close: () => db.close(), walkOrder: 'rowid' }
}

// A pool lease spans just one request. Never hold a connection while waiting for updates.
export async function postgres(pool) {
  const storage = new AsyncLocalStorage()
  const schema = readFileSync(new URL('./schema.sql', import.meta.url), 'utf8')
  await pool.query(schema + worlds)
  const query = async (sql, args) => {
    let i = 0
    const text = sql.replaceAll('?', () => '$' + ++i)
    const client = storage.getStore() ?? pool
    const { rows, rowCount } = await client.query(text, args)
    // PostgreSQL returns bigint timestamps and sums as text by default.
    for (const r of rows)
      for (const field of [
        'at',
        'accepted',
        'closed',
        'until',
        'walking',
        'started',
        'focus',
        'total',
        'n',
        'meters',
        'seconds',
        'walks',
        'w',
        'm',
        'y',
      ]) {
        if (typeof r[field] === 'string') r[field] = Number(r[field])
      }
    return { rows, changes: rowCount }
  }
  async function transaction(work, write = true) {
    const client = await pool.connect()
    try {
      await client.query('BEGIN')
      // Enforce balance and ownership checks across overlapping deployments too.
      if (write) await client.query('SELECT pg_advisory_xact_lock(624371)')
      const result = await storage.run(client, work)
      await client.query('COMMIT')
      return result
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {})
      throw err
    } finally {
      client.release()
    }
  }
  return {
    transaction,
    walkOrder: 'walk_id',
    close: () => pool.end(),
    get: async (sql, ...args) => (await query(sql, args)).rows[0],
    all: async (sql, ...args) => (await query(sql, args)).rows,
    run: async (sql, ...args) => query(sql, args),
  }
}

export async function hostedDatabase(connectionString) {
  if (!connectionString) throw Error('Set DATABASE_URL before starting the hosted service')
  const { Pool } = await import('pg')
  const pool = new Pool({
    connectionString,
    max: 5,
    connectionTimeoutMillis: 12000,
    idleTimeoutMillis: 15000,
  })
  pool.on('error', (err) => console.error('Database connection closed', err.code))
  return postgres(pool)
}
