import { mail } from "./mail.js";

export async function sendPending(db) {
  const rows = await db.any("select * from outbox where sent_at is null order by id limit 100");
  for (const row of rows) {
    await mail(row);
    await db.none("update outbox set sent_at = now() where id = $1", [row.id]);
  }
}
