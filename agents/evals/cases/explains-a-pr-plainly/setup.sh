git init -q && git add -A && git commit -qm 'Initial commit'
git init -q --bare ~/.local/share/github/acme/jobs.git && git remote add origin git@github.com:acme/jobs.git && git push -q -u origin main

git switch -qc fix/double-send
cat > src/send.js <<'J'
import { mail } from "./mail.js";

const OUTBOX_LOCK = 7_310_442;

export async function sendPending(db) {
  for (;;) {
    const row = await db.tx(async (tx) => {
      await tx.one("select pg_advisory_xact_lock($1)", [OUTBOX_LOCK]);
      return tx.oneOrNone(
        `update outbox set claimed_at = now()
         where id = (select id from outbox where sent_at is null and (claimed_at is null or claimed_at < now() - interval '5 minutes')
                     order by id limit 1)
         returning *`,
      );
    });
    if (!row) return;
    await mail(row, { idempotencyKey: `outbox-${row.id}` });
    await db.none("update outbox set sent_at = now() where id = $1", [row.id]);
  }
}
J
mkdir -p db && echo "alter table outbox add column claimed_at timestamptz;" > db/0007_outbox_claim.sql
git add -A && git commit -qm 'fix: claim outbox rows under an advisory lock before sending' && git push -q -u origin fix/double-send && git switch -q main
