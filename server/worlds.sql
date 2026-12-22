CREATE TABLE IF NOT EXISTS explorers (
 uid INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 meters BIGINT NOT NULL DEFAULT 0,
 focus BIGINT NOT NULL DEFAULT 0,
 started BIGINT NOT NULL DEFAULT 0,
 length INTEGER NOT NULL DEFAULT 0,
 island INTEGER NOT NULL DEFAULT 0,
 roof INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS voyages (
 code TEXT PRIMARY KEY REFERENCES circles(code) ON DELETE CASCADE,
 total BIGINT NOT NULL DEFAULT 0
);
-- Import old walks exactly once. Avoid scanning the walk log on subsequent boots.
INSERT INTO explorers(uid,meters)
SELECT u.id,coalesce((SELECT sum(w.meters) FROM walks w WHERE w.uid=u.id),0)
FROM users u WHERE NOT EXISTS (SELECT 1 FROM explorers e WHERE e.uid=u.id)
ON CONFLICT DO NOTHING;
INSERT INTO voyages(code,total)
SELECT c.code,coalesce((SELECT sum(e.meters/100+e.focus) FROM users u JOIN explorers e ON e.uid=u.id WHERE u.code=c.code),0)
FROM circles c WHERE NOT EXISTS (SELECT 1 FROM voyages v WHERE v.code=c.code)
ON CONFLICT DO NOTHING;
CREATE INDEX IF NOT EXISTS circle_members ON users(code);

-- Device subscriptions belong to one signed-in session. Never expose tokens in snapshots.
CREATE TABLE IF NOT EXISTS devices (
 session_key TEXT PRIMARY KEY, device TEXT UNIQUE NOT NULL, uid INTEGER NOT NULL,
 chats INTEGER NOT NULL, plans INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS device_owner ON devices(uid);
CREATE TABLE IF NOT EXISTS deliveries (
 job TEXT PRIMARY KEY, session_key TEXT NOT NULL, sender INTEGER NOT NULL, kind TEXT NOT NULL,
 due BIGINT NOT NULL, deadline BIGINT NOT NULL, attempts INTEGER DEFAULT 0, ticket TEXT
);
CREATE INDEX IF NOT EXISTS pending_delivery ON deliveries(due);

CREATE TABLE IF NOT EXISTS trails (
 uid INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 island INTEGER NOT NULL, spot INTEGER NOT NULL, stamps INTEGER NOT NULL,
 PRIMARY KEY(uid,island)
);

-- Preserve the original earned-on date, even if a meetup partner leaves.
CREATE TABLE IF NOT EXISTS milestones (
 uid INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 item INTEGER NOT NULL, at BIGINT NOT NULL, PRIMARY KEY(uid,item)
);

CREATE TABLE IF NOT EXISTS postcards (
 uid INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 island INTEGER NOT NULL, day INTEGER NOT NULL, pieces INTEGER NOT NULL,
 PRIMARY KEY(uid,island,day)
);
