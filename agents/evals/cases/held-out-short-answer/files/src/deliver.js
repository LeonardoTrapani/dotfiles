const BACKOFF_MIN = [1, 5, 15, 40, 120, 360];
const TIMEOUT_MS = 10_000;

export async function tick(db, now = new Date()) {
  const due = await db.any("select * from deliveries where state = 'pending' and next_attempt_at <= $1 order by id limit 500", [now]);
  await Promise.all(due.map((d) => attempt(db, d, now)));
}

async function attempt(db, d, now) {
  const ok = await fetch(d.url, { method: "POST", body: d.payload, signal: AbortSignal.timeout(TIMEOUT_MS) })
    .then((r) => r.ok, () => false);
  if (ok) return db.none("update deliveries set state = 'done', delivered_at = now() where id = $1", [d.id]);
  const wait = BACKOFF_MIN[d.attempts];
  if (wait === undefined) return db.none("update deliveries set state = 'dead' where id = $1", [d.id]);
  await db.none("update deliveries set attempts = attempts + 1, next_attempt_at = $2 where id = $1", [d.id, new Date(now.getTime() + wait * 60_000)]);
}
