const LEASE_MS = 30_000;

/** Take the oldest job nobody holds. A job is free again when its lease has expired. */
export async function take(db, workerId, now = Date.now()) {
  return db.one(
    `update jobs set worker = $1, lease_until = $2, attempts = attempts + 1
     where id = (select id from jobs where done_at is null and (lease_until is null or lease_until < $3)
                 order by id for update skip locked limit 1)
     returning *`,
    [workerId, now + LEASE_MS, now],
  );
}

/** Called every 10 seconds while the job runs. */
export const renew = (db, job, workerId, now = Date.now()) =>
  db.none("update jobs set lease_until = $1 where id = $2 and worker = $3", [now + LEASE_MS, job.id, workerId]);

export const finish = (db, job, workerId) =>
  db.none("update jobs set done_at = now() where id = $1 and worker = $2", [job.id, workerId]);
